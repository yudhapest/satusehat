import { z } from "zod";

const RepeatableParamSchema = z.union([z.string().min(1), z.array(z.string().min(1)).min(1)]);

/** Date filter such as "2026-12-01" or "ge2026-12-01". Pass two values for a range. */
export const DateParamSchema = RepeatableParamSchema;

/** Encounter id, with or without the "Encounter/" prefix. */
export const EncounterIdParamSchema = z.union([
  z.guid(),
  z.templateLiteral(["Encounter/", z.guid()]),
]);

/** FHIR search parameters shared by every resource. */
export const COMMON_SEARCH_PARAMS = {
  _id: z.string().min(1).optional(),
  _lastUpdated: DateParamSchema.optional(),
  _count: z.union([z.string().min(1), z.number().int().positive()]).optional(),
  _sort: z.string().min(1).optional(),
  _include: RepeatableParamSchema.optional(),
  _revinclude: RepeatableParamSchema.optional(),
};

type OptionalStringShape = Record<string, z.ZodOptional<z.ZodString>>;

/** Search parameters where at least one of `shape` must be filled. */
export function createSearchParamsSchema<
  TShape extends OptionalStringShape,
  TExtra extends OptionalStringShape = {},
>(resourceType: string, shape: TShape, extra: TExtra = {} as TExtra) {
  return z.object({ ...extra, ...shape, ...COMMON_SEARCH_PARAMS }).superRefine((value, ctx) => {
    const names = Object.keys(shape);

    if (!names.some((name) => (value as Record<string, unknown>)[name])) {
      ctx.addIssue({
        code: "custom",
        message: `Use at least one ${resourceType} search parameter: ${names.join(", ")}`,
        path: [names[0] ?? ""],
      });
    }
  });
}
