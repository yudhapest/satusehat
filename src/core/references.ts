import { SatuSehatConfigError } from "./errors";

export interface ReferenceIssue {
  message: string;
  path: (string | number)[];
}

// Type/id, optionally versioned. An unresolved id such as "undefined" is a frequent client bug.
const RELATIVE_REFERENCE =
  /^([A-Z][A-Za-z]+)\/(?!(?:undefined|null)$)[A-Za-z0-9.-]{1,64}(?:\/_history\/[A-Za-z0-9.-]{1,64})?$/;

/** Elements that point to one resource type wherever they occur. */
const TARGET_TYPES: Record<string, string> = { encounter: "Encounter", patient: "Patient" };

/** Links to a resource that SATUSEHAT returned: `createReference(encounter)` → `Encounter/{id}`. */
export function createReference(
  resource: { resourceType: string; id?: string | undefined },
  display?: string,
): { reference: string; display?: string } {
  const reference = `${resource.resourceType}/${resource.id ?? ""}`;

  if (!RELATIVE_REFERENCE.test(reference)) {
    throw new SatuSehatConfigError(
      `Cannot reference a ${resource.resourceType} without a valid id. Use the resource returned by SATUSEHAT.`,
    );
  }

  return { reference, ...(display ? { display } : {}) };
}

/** Finds references in a submitted resource or Bundle that cannot be resolved. */
export function findReferenceIssues(body: unknown): ReferenceIssue[] {
  const issues: ReferenceIssue[] = [];

  // A JSON Patch holds fragments, so its contained resources are unknown.
  if (Array.isArray(body)) {
    walk(body, { path: [], issues });
    return issues;
  }

  if (!isObject(body)) {
    return issues;
  }

  if (body.resourceType === "Bundle" && Array.isArray(body.entry)) {
    const fullUrls = new Set(
      body.entry.map((entry) => (isObject(entry) ? entry.fullUrl : undefined)),
    );

    body.entry.forEach((entry, index) => {
      const resource = isObject(entry) ? entry.resource : undefined;

      walk(resource, {
        path: ["entry", index, "resource"],
        issues,
        containedIds: containedIds(resource),
        fullUrls,
      });
    });
    return issues;
  }

  walk(body, { path: [], issues, containedIds: containedIds(body) });

  return issues;
}

interface WalkContext {
  path: (string | number)[];
  issues: ReferenceIssue[];
  containedIds?: Set<unknown>;
  fullUrls?: Set<unknown>;
}

function walk(value: unknown, context: WalkContext): void {
  if (Array.isArray(value)) {
    value.forEach((item, index) => walk(item, { ...context, path: [...context.path, index] }));
    return;
  }

  if (!isObject(value)) {
    return;
  }

  if (typeof value.reference === "string") {
    const message = describeProblem(value.reference, context);

    if (message) {
      context.issues.push({ message, path: [...context.path, "reference"] });
    }
  }

  for (const [key, field] of Object.entries(value)) {
    walk(field, { ...context, path: [...context.path, key] });
  }
}

function describeProblem(reference: string, context: WalkContext): string | undefined {
  if (reference.startsWith("#")) {
    const id = reference.slice(1);

    return !id || !context.containedIds || context.containedIds.has(id)
      ? undefined
      : `Reference "${reference}" has no matching resource in "contained"`;
  }

  if (reference.startsWith("urn:")) {
    return !context.fullUrls || context.fullUrls.has(reference)
      ? undefined
      : `Reference "${reference}" matches no entry.fullUrl in the Bundle`;
  }

  if (/^https?:\/\//.test(reference)) {
    return undefined;
  }

  const type = RELATIVE_REFERENCE.exec(reference)?.[1];

  if (!type) {
    return `Reference "${reference}" must look like "{ResourceType}/{id}"`;
  }

  const element = context.path.findLast((part) => typeof part === "string");
  const expected = typeof element === "string" ? TARGET_TYPES[element] : undefined;

  return expected && type !== expected
    ? `Reference "${reference}" must point to ${expected}`
    : undefined;
}

function containedIds(resource: unknown): Set<unknown> {
  const contained =
    isObject(resource) && Array.isArray(resource.contained) ? resource.contained : [];

  return new Set(contained.map((item) => (isObject(item) ? item.id : undefined)));
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
