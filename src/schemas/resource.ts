import { z } from "zod";

import { IdentifierSchema, MetaSchema, ResourceExtensionSchema } from "./data-types";

/** A resource embedded in `contained` and referenced as "#id". Its own fields are kept as is. */
export const ContainedResourceSchema = z
  .object({ resourceType: z.string().min(1), id: z.string().min(1).optional() })
  .passthrough();

/** Fields every stored resource has. */
export const STORED_RESOURCE_FIELDS = {
  id: z.string().min(1),
  meta: MetaSchema.optional(),
};

/** Adds an issue unless exactly one of the choice elements (FHIR `[x]`) is filled. */
export function requireOneOf<TValue extends object>(
  resourceType: string,
  fields: [keyof TValue & string, ...(keyof TValue & string)[]],
) {
  return (value: TValue, ctx: z.RefinementCtx): void => {
    if (fields.filter((field) => value[field] !== undefined).length !== 1) {
      ctx.addIssue({
        code: "custom",
        message: `${resourceType} requires exactly one of: ${fields.join(", ")}`,
        path: [fields[0]],
      });
    }
  };
}

/** Elements every SATUSEHAT resource may carry when it is sent. */
export const RESOURCE_FIELDS = {
  meta: MetaSchema.optional(),
  text: z.object({ status: z.string().min(1), div: z.string().min(1) }).optional(),
  contained: z.array(ContainedResourceSchema).optional(),
  extension: z.array(ResourceExtensionSchema).optional(),
  modifierExtension: z.array(ResourceExtensionSchema).optional(),
  language: z.string().min(1).optional(),
  implicitRules: z.string().min(1).optional(),
};

/**
 * Identifiers of a submitted resource. At least one must use the official SATUSEHAT system of the
 * resource; others, such as a SITB number or a DICOM study UID, may be sent next to it.
 */
export function createOfficialIdentifiersSchema(officialSchema: z.ZodType) {
  return z
    .array(IdentifierSchema.extend({ system: z.string().min(1), value: z.string().min(1) }))
    .superRefine((identifiers, ctx) => {
      const results = identifiers.map((identifier) => officialSchema.safeParse(identifier));

      if (results.some((result) => result.success)) {
        return;
      }

      results.forEach((result, index) => {
        result.error?.issues.forEach((issue) => {
          ctx.addIssue({ code: "custom", message: issue.message, path: [index, ...issue.path] });
        });
      });
    });
}
