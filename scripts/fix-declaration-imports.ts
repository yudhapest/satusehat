// Adds ".js" to relative imports in dist/**/*.d.ts. Without it, projects that use
// `moduleResolution: "nodenext"` cannot resolve the types and silently get `any`.
import { existsSync } from "node:fs";
import { glob, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

for await (const file of glob("dist/**/*.d.ts")) {
  const source = await readFile(file, "utf8");
  const fixed = source.replace(
    /(\bfrom\s+|\bimport\()"(\.{1,2}\/[^"]+?)(?:\.js)?"/g,
    (_match, prefix: string, specifier: string) => {
      if (!existsSync(resolve(dirname(file), `${specifier}.d.ts`))) {
        throw new Error(`${file}: cannot resolve "${specifier}"`);
      }

      return `${prefix}"${specifier}.js"`;
    },
  );

  if (fixed !== source) {
    await writeFile(file, fixed);
  }
}
