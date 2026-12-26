import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  CodeableConceptSchema,
  IdentifierSchema,
  LogicalReferenceSchema,
  MoneySchema,
  PeriodSchema,
  ELEMENT_FIELDS,
} from "./data-types";
import { RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { createSearchParamsSchema } from "./search-params";

// Rekonsiliasi pembayaran.
export const PaymentReconciliationDetailSchema = z.object({
  ...ELEMENT_FIELDS,
  identifier: IdentifierSchema.optional(),
  predecessor: IdentifierSchema.optional(),
  type: CodeableConceptSchema.optional(),
  request: LogicalReferenceSchema.optional(),
  submitter: LogicalReferenceSchema.optional(),
  response: LogicalReferenceSchema.optional(),
  date: z.string().optional(),
  responsible: LogicalReferenceSchema.optional(),
  payee: LogicalReferenceSchema.optional(),
  amount: MoneySchema.optional(),
});

export const PaymentReconciliationProcessNoteSchema = z.object({
  ...ELEMENT_FIELDS,
  type: z.enum(["display", "print", "printoper"]).optional(),
  text: z.string().optional(),
});

export const PaymentReconciliationBaseSchema = z.object({
  resourceType: z.literal("PaymentReconciliation"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  status: z.string().optional(),
  period: PeriodSchema.optional(),
  created: z.string().optional(),
  paymentIssuer: LogicalReferenceSchema.optional(),
  request: LogicalReferenceSchema.optional(),
  requestor: LogicalReferenceSchema.optional(),
  outcome: z.enum(["queued", "complete", "error", "partial"]).optional(),
  disposition: z.string().optional(),
  paymentDate: z.string().optional(),
  paymentAmount: MoneySchema.optional(),
  paymentIdentifier: IdentifierSchema.optional(),
  detail: z.array(PaymentReconciliationDetailSchema).optional(),
  formCode: CodeableConceptSchema.optional(),
  processNote: z.array(PaymentReconciliationProcessNoteSchema).optional(),
});

export const PaymentReconciliationDetailCreateSchema = PaymentReconciliationDetailSchema.required({
  type: true,
});

/** Submitted PaymentReconciliation: the mandatory elements of the SATUSEHAT guide are required. */
export const PaymentReconciliationCreateSchema = PaymentReconciliationBaseSchema.required({
  status: true,
  created: true,
  paymentDate: true,
  paymentAmount: true,
}).extend({
  detail: z.array(PaymentReconciliationDetailCreateSchema).optional(),
});

export const PaymentReconciliationSchema =
  PaymentReconciliationBaseSchema.extend(STORED_RESOURCE_FIELDS);
export const PaymentReconciliationBundleSchema = createSearchBundleSchema(
  PaymentReconciliationSchema,
);

export const PaymentReconciliationSearchParamsSchema = createSearchParamsSchema(
  "PaymentReconciliation",
  { identifier: z.string().min(1).optional(), "detail-request": z.string().min(1).optional() },
);

export type PaymentReconciliation = z.infer<typeof PaymentReconciliationSchema>;
export type PaymentReconciliationCreateInput = z.infer<typeof PaymentReconciliationCreateSchema>;
export type PaymentReconciliationSearchParams = z.infer<
  typeof PaymentReconciliationSearchParamsSchema
>;
export type PaymentReconciliationSearchResponse = z.infer<typeof PaymentReconciliationBundleSchema>;
