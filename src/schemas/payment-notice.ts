import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  CodeableConceptSchema,
  IdentifierSchema,
  LogicalReferenceSchema,
  MoneySchema,
} from "./data-types";
import { RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { createSearchParamsSchema } from "./search-params";

// Notifikasi pembayaran.
export const PaymentNoticeBaseSchema = z.object({
  resourceType: z.literal("PaymentNotice"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  status: z.string().optional(),
  request: LogicalReferenceSchema.optional(),
  response: LogicalReferenceSchema.optional(),
  created: z.string().optional(),
  provider: LogicalReferenceSchema.optional(),
  payment: LogicalReferenceSchema.optional(),
  paymentDate: z.string().optional(),
  payee: LogicalReferenceSchema.optional(),
  recipient: LogicalReferenceSchema.optional(),
  amount: MoneySchema.optional(),
  paymentStatus: CodeableConceptSchema.optional(),
});

/** Submitted PaymentNotice: the mandatory elements of the SATUSEHAT guide are required. */
export const PaymentNoticeCreateSchema = PaymentNoticeBaseSchema.required({
  status: true,
  created: true,
  payment: true,
  recipient: true,
  amount: true,
});

export const PaymentNoticeSchema = PaymentNoticeBaseSchema.extend(STORED_RESOURCE_FIELDS);
export const PaymentNoticeBundleSchema = createSearchBundleSchema(PaymentNoticeSchema);

export const PaymentNoticeSearchParamsSchema = createSearchParamsSchema("PaymentNotice", {
  identifier: z.string().min(1).optional(),
  request: z.string().min(1).optional(),
});

export type PaymentNotice = z.infer<typeof PaymentNoticeSchema>;
export type PaymentNoticeCreateInput = z.infer<typeof PaymentNoticeCreateSchema>;
export type PaymentNoticeSearchParams = z.infer<typeof PaymentNoticeSearchParamsSchema>;
export type PaymentNoticeSearchResponse = z.infer<typeof PaymentNoticeBundleSchema>;
