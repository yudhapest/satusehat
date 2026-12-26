import { globSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, test } from "node:test";

import ts from "typescript";

import { expect } from "./helpers/expect";

/** What each layer may import, next to its own files. See docs/architecture.md. */
const LAYER_DEPENDENCIES: Record<string, string[]> = {
  core: [],
  terminology: [],
  schemas: ["terminology"],
  http: ["core"],
  endpoints: ["core", "http", "schemas"],
  builders: ["core", "schemas", "terminology"],
  client: ["core", "http", "endpoints"],
};

const PUBLIC_INDEX = "src/index.ts";
const sourceFiles = globSync("src/**/*.ts")
  .filter((file) => file !== PUBLIC_INDEX)
  .sort();

const modules = new Map(sourceFiles.map((file) => [file, readModule(file)]));

function readModule(file: string) {
  const source = ts.createSourceFile(
    file,
    readFileSync(file, "utf8"),
    ts.ScriptTarget.Latest,
    true,
  );
  const imports: string[] = [];
  const exports: Array<{ name: string; kind: "type" | "function" | "class" | "constant" }> = [];

  for (const statement of source.statements) {
    if (
      (ts.isImportDeclaration(statement) || ts.isExportDeclaration(statement)) &&
      statement.moduleSpecifier &&
      ts.isStringLiteral(statement.moduleSpecifier) &&
      statement.moduleSpecifier.text.startsWith(".")
    ) {
      imports.push(`${join(dirname(file), statement.moduleSpecifier.text)}.ts`);
    }

    if (
      !ts.canHaveModifiers(statement) ||
      !ts.getModifiers(statement)?.some(({ kind }) => kind === ts.SyntaxKind.ExportKeyword)
    ) {
      continue;
    }

    if (ts.isVariableStatement(statement)) {
      for (const { name, initializer } of statement.declarationList.declarations) {
        const isFunction = initializer !== undefined && ts.isArrowFunction(initializer);
        exports.push({ name: name.getText(), kind: isFunction ? "function" : "constant" });
      }
    } else if (ts.isInterfaceDeclaration(statement) || ts.isTypeAliasDeclaration(statement)) {
      exports.push({ name: statement.name.text, kind: "type" });
    } else if (ts.isFunctionDeclaration(statement) && statement.name) {
      exports.push({ name: statement.name.text, kind: "function" });
    } else if (ts.isClassDeclaration(statement) && statement.name) {
      exports.push({ name: statement.name.text, kind: "class" });
    }
  }

  return { imports, exports };
}

const layerOf = (file: string): string => file.split("/")[1] ?? "";

function findCycle(): string[] | undefined {
  const finished = new Set<string>();

  const visit = (file: string, trail: string[]): string[] | undefined => {
    if (trail.includes(file)) {
      return [...trail.slice(trail.indexOf(file)), file];
    }

    if (finished.has(file)) {
      return undefined;
    }

    for (const imported of modules.get(file)?.imports ?? []) {
      const cycle = visit(imported, [...trail, file]);

      if (cycle) {
        return cycle;
      }
    }

    finished.add(file);
    return undefined;
  };

  for (const file of sourceFiles) {
    const cycle = visit(file, []);

    if (cycle) {
      return cycle;
    }
  }

  return undefined;
}

describe("architecture", () => {
  test("every source file belongs to a known layer", () => {
    expect(sourceFiles.filter((file) => !(layerOf(file) in LAYER_DEPENDENCIES))).toEqual([]);
  });

  test("a layer only imports the layers below it", () => {
    const violations = [...modules].flatMap(([file, { imports }]) =>
      imports
        .filter(
          (imported) =>
            layerOf(imported) !== layerOf(file) &&
            !LAYER_DEPENDENCIES[layerOf(file)]?.includes(layerOf(imported)),
        )
        .map((imported) => `${file} -> ${imported}`),
    );

    expect(violations).toEqual([]);
  });

  test("modules do not import each other in a circle", () => {
    expect(findCycle()).toBeUndefined();
  });

  test("file names are kebab-case", () => {
    expect(
      sourceFiles.filter((file) => !/^[a-z0-9-]+\.ts$/.test(file.split("/")[2] ?? "")),
    ).toEqual([]);
  });

  test("exported names follow the naming rules", () => {
    const patterns = {
      type: /^[A-Z][A-Za-z0-9]*$/,
      class: /^[A-Z][A-Za-z0-9]*$/,
      function: /^[a-z][A-Za-z0-9]*$/,
      constant: /^([A-Z][A-Z0-9]*(_[A-Z0-9]+)*|[A-Z][A-Za-z0-9]*Schema)$/,
    };
    const violations = [...modules].flatMap(([file, { exports }]) =>
      exports
        .filter(({ name, kind }) => !patterns[kind].test(name))
        .map(({ name }) => `${file}: ${name}`),
    );

    expect(violations).toEqual([]);
  });

  test("an exported name is declared in one module only", () => {
    const owners = new Map<string, string[]>();

    for (const [file, { exports }] of modules) {
      for (const { name } of exports) {
        owners.set(name, [...(owners.get(name) ?? []), file]);
      }
    }

    expect([...owners].filter(([, files]) => files.length > 1)).toEqual([]);
  });

  test("every resource client is part of the public API", () => {
    const publicIndex = readFileSync(PUBLIC_INDEX, "utf8");
    const missing = [...modules]
      .filter(([file]) => layerOf(file) === "endpoints")
      .flatMap(([, { exports }]) => exports)
      .filter(({ name, kind }) => kind === "type" && /[a-z]Client$/.test(name))
      .filter(({ name }) => !new RegExp(`\\b${name}\\b`).test(publicIndex))
      .map(({ name }) => name);

    expect(missing).toEqual([]);
  });
});
