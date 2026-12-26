import { z } from "zod";

import { CodeableConceptSchema } from "./data-types";
import { ContainedResourceSchema } from "./resource";

export const BundleLinkSchema = z.object({
  relation: z.string().optional(),
  url: z.string().optional(),
});

export const BundleSearchSchema = z.object({
  mode: z.string().optional(),
});

export function createBundleEntrySchema<TResource extends z.ZodTypeAny>(resourceSchema: TResource) {
  return z.object({
    fullUrl: z.string().optional(),
    resource: resourceSchema,
    search: BundleSearchSchema.optional(),
  });
}

export const OperationOutcomeIssueSchema = z.object({
  severity: z.string().min(1),
  code: z.string().min(1),
  details: CodeableConceptSchema.optional(),
  diagnostics: z.string().optional(),
  expression: z.array(z.string()).optional(),
});

export const OperationOutcomeSchema = z.object({
  resourceType: z.literal("OperationOutcome"),
  id: z.string().optional(),
  issue: z.array(OperationOutcomeIssueSchema),
});

function entryResourceType(entry: unknown): unknown {
  return (entry as { resource?: { resourceType?: unknown } } | null)?.resource?.resourceType;
}

// SATUSEHAT mixes OperationOutcome entries (for example, results suppressed by
// consent rules) into search bundles. Move their resources to `outcomes` so
// `entry` only holds the searched resource type. Resources added by `_include` or `_revinclude`
// carry no marker other than their type, and move to `included`.
function splitMixedEntries(bundle: unknown, searchedType: string | undefined): unknown {
  if (typeof bundle !== "object" || bundle === null) {
    return bundle;
  }

  const entries = (bundle as { entry?: unknown }).entry;

  if (!Array.isArray(entries)) {
    return bundle;
  }

  const isOutcome = (entry: unknown) => entryResourceType(entry) === "OperationOutcome";
  const isIncluded = (entry: unknown) => {
    const type = entryResourceType(entry);

    return (
      searchedType !== undefined &&
      typeof type === "string" &&
      type !== searchedType &&
      type !== "OperationOutcome"
    );
  };
  const resourceOf = (entry: unknown) => (entry as { resource: unknown }).resource;

  if (!entries.some((entry) => isOutcome(entry) || isIncluded(entry))) {
    return bundle;
  }

  return {
    ...bundle,
    entry: entries.filter((entry) => !isOutcome(entry) && !isIncluded(entry)),
    ...(entries.some(isOutcome) ? { outcomes: entries.filter(isOutcome).map(resourceOf) } : {}),
    ...(entries.some(isIncluded) ? { included: entries.filter(isIncluded).map(resourceOf) } : {}),
  };
}

export function createSearchBundleSchema<TResource extends z.ZodTypeAny>(
  resourceSchema: TResource,
) {
  const searchedType = (resourceSchema as { shape?: { resourceType?: { value?: string } } }).shape
    ?.resourceType?.value;

  return z.preprocess(
    (bundle) => splitMixedEntries(bundle, searchedType),
    z.object({
      resourceType: z.literal("Bundle"),
      type: z.string().optional(),
      total: z.number().optional(),
      link: z.array(BundleLinkSchema).optional(),
      entry: z.array(createBundleEntrySchema(resourceSchema)).optional(),
      outcomes: z.array(OperationOutcomeSchema).optional(),
      /** Resources of other types, added by `_include` or `_revinclude`. */
      included: z.array(z.lazy(() => ContainedResourceSchema)).optional(),
    }),
  );
}

export type OperationOutcomeIssue = z.infer<typeof OperationOutcomeIssueSchema>;

export type OperationOutcome = z.infer<typeof OperationOutcomeSchema>;

const TransactionRequestSchema = z.object({
  method: z.enum(["GET", "POST", "PUT", "PATCH", "DELETE"]),
  url: z.string().min(1),
  ifMatch: z.string().optional(),
  ifModifiedSince: z.string().optional(),
  ifNoneExist: z.string().optional(),
  ifNoneMatch: z.string().optional(),
});

/** Resources are sent exactly as given: they are not checked against the resource schemas. */
export const BundleTransactionSchema = z.object({
  resourceType: z.literal("Bundle"),
  type: z.enum(["transaction", "batch"]),
  entry: z
    .array(
      z.object({
        fullUrl: z.string().min(1).optional(),
        resource: ContainedResourceSchema.optional(),
        request: TransactionRequestSchema,
      }),
    )
    .min(1),
});

/** A Bundle that mixes resource types: the answer of a transaction or of `$everything`. */
export const ResourceBundleSchema = z.object({
  resourceType: z.literal("Bundle"),
  id: z.string().optional(),
  type: z.string().optional(),
  total: z.number().optional(),
  link: z.array(BundleLinkSchema).optional(),
  entry: z
    .array(
      z.object({
        fullUrl: z.string().optional(),
        resource: ContainedResourceSchema.optional(),
        response: z
          .object({
            status: z.string(),
            location: z.string().optional(),
            etag: z.string().optional(),
            lastModified: z.string().optional(),
            resourceType: z.string().optional(),
            resourceID: z.string().optional(),
            outcome: ContainedResourceSchema.optional(),
          })
          .optional(),
      }),
    )
    .optional(),
});

export type BundleTransactionInput = z.infer<typeof BundleTransactionSchema>;

export type ResourceBundle = z.infer<typeof ResourceBundleSchema>;
