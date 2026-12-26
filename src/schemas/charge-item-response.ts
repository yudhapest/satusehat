import { z } from "zod";

import {
  ApprovedAmountSchema,
  CodeableConceptSchema,
  FhirQuantitySchema,
  IdentifierSchema,
  LogicalReferenceSchema,
} from "./data-types";
import { RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";

// Persetujuan tindakan dan layanan oleh penjamin. Bukan resource FHIR R4: strukturnya mengikuti halaman portal dan contoh resmi SATUSEHAT.
export const ChargeItemResponseBaseSchema = z.object({
  resourceType: z.literal("ChargeItemResponse"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  status: CodeableConceptSchema.optional(),
  chargeItem: LogicalReferenceSchema.optional(),
  coverage: LogicalReferenceSchema.optional(),
  subject: LogicalReferenceSchema.optional(),
  encounter: LogicalReferenceSchema.optional(),
  payor: LogicalReferenceSchema.optional(),
  unitPriceOverride: ApprovedAmountSchema.optional(),
  factorOverride: z.number().optional(),
  overrideReason: z.union([z.string(), z.object({ text: z.string() })]).optional(),
  quantity: z.union([z.number(), FhirQuantitySchema]).optional(),
  total: ApprovedAmountSchema.optional(),
  excess: ApprovedAmountSchema.optional(),
});

/** Submitted ChargeItemResponse: the mandatory elements of the SATUSEHAT guide are required. */
export const ChargeItemResponseCreateSchema = ChargeItemResponseBaseSchema;

export const ChargeItemResponseSchema = ChargeItemResponseBaseSchema.extend(STORED_RESOURCE_FIELDS);

export type ChargeItemResponse = z.infer<typeof ChargeItemResponseSchema>;
export type ChargeItemResponseCreateInput = z.infer<typeof ChargeItemResponseCreateSchema>;
