import type { ZodTypeAny } from "zod";

import { SatuSehatValidationError } from "../core/errors";
import { findReferenceIssues } from "../core/references";
import type { QueryParams } from "../core/config";

export function validateQuery<TQuerySchema extends ZodTypeAny | undefined>(
  schema: TQuerySchema,
  input: unknown,
): QueryParams | undefined {
  if (!schema) {
    return input as QueryParams | undefined;
  }

  const parsed = schema.safeParse(input);

  if (!parsed.success) {
    throw new SatuSehatValidationError(
      "SATUSEHAT request query validation failed",
      parsed.error.issues,
    );
  }

  // A dropped filter would silently widen the search, so unknown parameters are an error.
  const known = parsed.data as QueryParams;
  const unknown = Object.entries(input ?? {})
    .filter(([key, value]) => value != null && !(key in known))
    .map(([key]) => key);

  if (unknown.length > 0) {
    throw new SatuSehatValidationError("SATUSEHAT request query validation failed", [
      {
        code: "unrecognized_keys",
        keys: unknown,
        message: `Unknown search parameter: ${unknown.join(", ")}`,
        path: [],
      },
    ]);
  }

  return known;
}

export function validateBody<TBodySchema extends ZodTypeAny | undefined>(
  schema: TBodySchema,
  input: unknown,
): unknown {
  if (!schema) {
    return input;
  }

  const parsed = schema.safeParse(input);

  if (!parsed.success) {
    throw new SatuSehatValidationError(
      "SATUSEHAT request body validation failed",
      parsed.error.issues,
    );
  }

  const referenceIssues = findReferenceIssues(parsed.data);

  if (referenceIssues.length > 0) {
    throw new SatuSehatValidationError(
      "SATUSEHAT request body validation failed",
      referenceIssues.map((issue) => ({ code: "custom", input: undefined, ...issue })),
    );
  }

  return parsed.data;
}
