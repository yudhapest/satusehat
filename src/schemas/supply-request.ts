import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  CodeableConceptSchema,
  IdentifierSchema,
  PeriodSchema,
  QuantitySchema,
  RangeSchema,
  ReferenceSchema,
} from "./data-types";
import type { ReplacePatchInput } from "./patch";
import { requireOneOf, RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { createSearchParamsSchema } from "./search-params";

// Permintaan stok (obat, bahan, atau alat kesehatan).
export const SupplyRequestBaseSchema = z.object({
  resourceType: z.literal("SupplyRequest"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  status: z
    .enum(["draft", "active", "suspended", "cancelled", "completed", "entered-in-error", "unknown"])
    .optional(),
  category: CodeableConceptSchema.optional(),
  priority: z.enum(["routine", "urgent", "asap", "stat"]).optional(),
  itemCodeableConcept: CodeableConceptSchema.optional(),
  itemReference: ReferenceSchema.optional(),
  quantity: QuantitySchema.optional(),
  parameter: z
    .array(
      z.object({
        code: CodeableConceptSchema.optional(),
        valueCodeableConcept: CodeableConceptSchema.optional(),
        valueQuantity: QuantitySchema.optional(),
        valueRange: RangeSchema.optional(),
        valueBoolean: z.boolean().optional(),
      }),
    )
    .optional(),
  occurrenceDateTime: z.string().optional(),
  occurrencePeriod: PeriodSchema.optional(),
  occurrenceTiming: z.unknown().optional(),
  authoredOn: z.string().optional(),
  requester: ReferenceSchema.optional(),
  supplier: z.array(ReferenceSchema).optional(),
  reasonCode: z.array(CodeableConceptSchema).optional(),
  reasonReference: z.array(ReferenceSchema).optional(),
  deliverFrom: ReferenceSchema.optional(),
  deliverTo: ReferenceSchema.optional(),
});

// Elements the guide marks mandatory (*) but FHIR leaves optional are required on submission only.
export const SupplyRequestCreateSchema = SupplyRequestBaseSchema.superRefine(
  requireOneOf("SupplyRequest", ["itemReference", "itemCodeableConcept"]),
);

export const SupplyRequestSchema = SupplyRequestBaseSchema.extend(STORED_RESOURCE_FIELDS);
export const SupplyRequestBundleSchema = createSearchBundleSchema(SupplyRequestSchema);

// Standard FHIR search parameters, not yet confirmed against the SATUSEHAT API.
export const SupplyRequestSearchParamsSchema = createSearchParamsSchema("SupplyRequest", {
  identifier: z.string().min(1).optional(),
  requester: z.string().min(1).optional(),
  status: z.string().min(1).optional(),
});

export type SupplyRequest = z.infer<typeof SupplyRequestSchema>;
export type SupplyRequestCreateInput = z.infer<typeof SupplyRequestCreateSchema>;
export type SupplyRequestPatchInput = ReplacePatchInput;
export type SupplyRequestSearchParams = z.infer<typeof SupplyRequestSearchParamsSchema>;
export type SupplyRequestSearchResponse = z.infer<typeof SupplyRequestBundleSchema>;
