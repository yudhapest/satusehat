import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  AnnotationSchema,
  CodeableConceptSchema,
  IdentifierSchema,
  LogicalReferenceSchema,
  MoneySchema,
  ELEMENT_FIELDS,
} from "./data-types";
import { requireOneOf, RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { createSearchParamsSchema } from "./search-params";

// Rincian tagihan.
export const InvoiceParticipantSchema = z.object({
  ...ELEMENT_FIELDS,
  role: CodeableConceptSchema.optional(),
  actor: LogicalReferenceSchema.optional(),
});

export const InvoicePriceComponentSchema = z.object({
  ...ELEMENT_FIELDS,
  type: z.enum(["base", "surcharge", "deduction", "discount", "tax", "informational"]).optional(),
  code: CodeableConceptSchema.optional(),
  factor: z.number().optional(),
  amount: MoneySchema.optional(),
});

export const InvoiceLineItemSchema = z.object({
  ...ELEMENT_FIELDS,
  sequence: z.number().int().positive().optional(),
  chargeItemReference: LogicalReferenceSchema.optional(),
  chargeItemCodeableConcept: CodeableConceptSchema.optional(),
  priceComponent: z.array(InvoicePriceComponentSchema).optional(),
});

export const InvoiceBaseSchema = z.object({
  resourceType: z.literal("Invoice"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  status: z.enum(["draft", "issued", "balanced", "cancelled", "entered-in-error"]).optional(),
  cancelledReason: z.string().optional(),
  type: CodeableConceptSchema.optional(),
  subject: LogicalReferenceSchema.optional(),
  recipient: LogicalReferenceSchema.optional(),
  date: z.string().optional(),
  participant: z.array(InvoiceParticipantSchema).optional(),
  issuer: LogicalReferenceSchema.optional(),
  account: LogicalReferenceSchema.optional(),
  lineItem: z.array(InvoiceLineItemSchema).optional(),
  totalPriceComponent: z.array(InvoicePriceComponentSchema).optional(),
  totalNet: MoneySchema.optional(),
  totalGross: MoneySchema.optional(),
  paymentTerms: z.string().optional(),
  note: z.array(AnnotationSchema).optional(),
});

export const InvoiceParticipantCreateSchema = InvoiceParticipantSchema.required({ actor: true });

export const InvoicePriceComponentCreateSchema = InvoicePriceComponentSchema.required({
  type: true,
});

export const InvoiceLineItemCreateSchema = InvoiceLineItemSchema.extend({
  priceComponent: z.array(InvoicePriceComponentCreateSchema).optional(),
}).superRefine(
  requireOneOf("Invoice.LineItem", ["chargeItemReference", "chargeItemCodeableConcept"]),
);

/** Submitted Invoice: the mandatory elements of the SATUSEHAT guide are required. */
export const InvoiceCreateSchema = InvoiceBaseSchema.required({ status: true }).extend({
  participant: z.array(InvoiceParticipantCreateSchema).optional(),
  lineItem: z.array(InvoiceLineItemCreateSchema).optional(),
  totalPriceComponent: z.array(InvoicePriceComponentCreateSchema).optional(),
});

export const InvoiceSchema = InvoiceBaseSchema.extend(STORED_RESOURCE_FIELDS);
export const InvoiceBundleSchema = createSearchBundleSchema(InvoiceSchema);

export const InvoiceSearchParamsSchema = createSearchParamsSchema("Invoice", {
  identifier: z.string().min(1).optional(),
  account: z.string().min(1).optional(),
});

export type Invoice = z.infer<typeof InvoiceSchema>;
export type InvoiceCreateInput = z.infer<typeof InvoiceCreateSchema>;
export type InvoiceSearchParams = z.infer<typeof InvoiceSearchParamsSchema>;
export type InvoiceSearchResponse = z.infer<typeof InvoiceBundleSchema>;
