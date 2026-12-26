import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  CodeableConceptSchema,
  IdentifierSchema,
  PeriodSchema,
  QuantitySchema,
  ReferenceSchema,
  ResourceExtensionSchema,
} from "./data-types";
import type { ReplacePatchInput } from "./patch";
import { RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { createSearchParamsSchema } from "./search-params";

// Pengiriman stok.
export const SupplyDeliveryBaseSchema = z.object({
  resourceType: z.literal("SupplyDelivery"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  basedOn: z.array(ReferenceSchema).optional(),
  partOf: z.array(ReferenceSchema).optional(),
  status: z.enum(["in-progress", "completed", "abandoned", "entered-in-error"]).optional(),
  patient: ReferenceSchema.optional(),
  type: CodeableConceptSchema.optional(),
  suppliedItem: z
    .object({
      extension: z.array(ResourceExtensionSchema).optional(),
      quantity: QuantitySchema.optional(),
      itemCodeableConcept: CodeableConceptSchema.optional(),
      itemReference: ReferenceSchema.optional(),
    })
    .optional(),
  occurrenceDateTime: z.string().optional(),
  occurrencePeriod: PeriodSchema.optional(),
  occurrenceTiming: z.unknown().optional(),
  supplier: ReferenceSchema.optional(),
  destination: ReferenceSchema.optional(),
  receiver: z.array(ReferenceSchema).optional(),
});

// Elements the guide marks mandatory (*) but FHIR leaves optional are required on submission only.
export const SupplyDeliveryCreateSchema = SupplyDeliveryBaseSchema.extend({
  basedOn: z.array(ReferenceSchema).min(1),
});

export const SupplyDeliverySchema = SupplyDeliveryBaseSchema.extend(STORED_RESOURCE_FIELDS);
export const SupplyDeliveryBundleSchema = createSearchBundleSchema(SupplyDeliverySchema);

// Standard FHIR search parameters, not yet confirmed against the SATUSEHAT API.
export const SupplyDeliverySearchParamsSchema = createSearchParamsSchema("SupplyDelivery", {
  identifier: z.string().min(1).optional(),
  patient: z.string().min(1).optional(),
});

export type SupplyDelivery = z.infer<typeof SupplyDeliverySchema>;
export type SupplyDeliveryCreateInput = z.infer<typeof SupplyDeliveryCreateSchema>;
export type SupplyDeliveryPatchInput = ReplacePatchInput;
export type SupplyDeliverySearchParams = z.infer<typeof SupplyDeliverySearchParamsSchema>;
export type SupplyDeliverySearchResponse = z.infer<typeof SupplyDeliveryBundleSchema>;
