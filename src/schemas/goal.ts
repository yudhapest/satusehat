import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  AnnotationSchema,
  CodeableConceptSchema,
  IdentifierSchema,
  QuantitySchema,
  RangeSchema,
  RatioSchema,
  ReferenceSchema,
} from "./data-types";
import type { ReplacePatchInput } from "./patch";
import { RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { COMMON_SEARCH_PARAMS } from "./search-params";

// Tujuan perawatan (Bab Pengiriman Data Tujuan Perawatan).
export const GoalBaseSchema = z.object({
  resourceType: z.literal("Goal"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  lifecycleStatus: z.enum([
    "proposed",
    "planned",
    "accepted",
    "active",
    "on-hold",
    "completed",
    "cancelled",
    "entered-in-error",
    "rejected",
  ]),
  achievementStatus: CodeableConceptSchema.optional(),
  category: z.array(CodeableConceptSchema).optional(),
  priority: CodeableConceptSchema.optional(),
  description: CodeableConceptSchema,
  subject: ReferenceSchema,
  startDate: z.string().optional(),
  startCodeableConcept: CodeableConceptSchema.optional(),
  target: z
    .array(
      z.object({
        measure: CodeableConceptSchema.optional(),
        detailQuantity: QuantitySchema.optional(),
        detailRange: RangeSchema.optional(),
        detailCodeableConcept: CodeableConceptSchema.optional(),
        detailString: z.string().optional(),
        detailBoolean: z.boolean().optional(),
        detailInteger: z.number().int().optional(),
        detailRatio: RatioSchema.optional(),
        dueDate: z.string().optional(),
        dueDuration: QuantitySchema.optional(),
      }),
    )
    .optional(),
  statusDate: z.string().optional(),
  statusReason: z.string().optional(),
  expressedBy: ReferenceSchema.optional(),
  addresses: z.array(ReferenceSchema).optional(),
  note: z.array(AnnotationSchema).optional(),
  outcomeCode: z.array(CodeableConceptSchema).optional(),
  outcomeReference: z.array(ReferenceSchema).optional(),
});

export const GoalCreateSchema = GoalBaseSchema;

export const GoalSchema = GoalBaseSchema.extend(STORED_RESOURCE_FIELDS);
export const GoalBundleSchema = createSearchBundleSchema(GoalSchema);

// Standard FHIR search parameters, not yet confirmed against the SATUSEHAT API.
export const GoalSearchParamsSchema = z.object({
  ...COMMON_SEARCH_PARAMS,
  subject: z.string().min(1),
  category: z.string().min(1).optional(),
});

export type Goal = z.infer<typeof GoalSchema>;
export type GoalCreateInput = z.infer<typeof GoalCreateSchema>;
export type GoalPatchInput = ReplacePatchInput;
export type GoalSearchParams = z.infer<typeof GoalSearchParamsSchema>;
export type GoalSearchResponse = z.infer<typeof GoalBundleSchema>;
