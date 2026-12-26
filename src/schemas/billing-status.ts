import { z } from "zod";

import { IdentifierSchema, LogicalReferenceSchema } from "./data-types";
import { RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";

// Status tagihan. Bukan resource FHIR R4: strukturnya mengikuti halaman portal dan contoh resmi SATUSEHAT.
export const BillingStatusBaseSchema = z.object({
  resourceType: z.literal("BillingStatus"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  status: z.string().optional(),
  insurer: LogicalReferenceSchema.optional(),
  recipient: LogicalReferenceSchema.optional(),
  subject: LogicalReferenceSchema.optional(),
  request: LogicalReferenceSchema.optional(),
});

/** Submitted BillingStatus: the mandatory elements of the SATUSEHAT guide are required. */
export const BillingStatusCreateSchema = BillingStatusBaseSchema;

export const BillingStatusSchema = BillingStatusBaseSchema.extend(STORED_RESOURCE_FIELDS);

export type BillingStatus = z.infer<typeof BillingStatusSchema>;
export type BillingStatusCreateInput = z.infer<typeof BillingStatusCreateSchema>;
