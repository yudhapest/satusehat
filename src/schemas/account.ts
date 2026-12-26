import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  CodeableConceptSchema,
  IdentifierSchema,
  LogicalReferenceSchema,
  PeriodSchema,
  ELEMENT_FIELDS,
} from "./data-types";
import { RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { COMMON_SEARCH_PARAMS } from "./search-params";

// Akun tagihan pasien.
export const AccountCoverageSchema = z.object({
  ...ELEMENT_FIELDS,
  coverage: LogicalReferenceSchema.optional(),
  priority: z.number().int().positive().optional(),
});

export const AccountGuarantorSchema = z.object({
  ...ELEMENT_FIELDS,
  party: LogicalReferenceSchema.optional(),
  onHold: z.boolean().optional(),
  period: PeriodSchema.optional(),
});

export const AccountBaseSchema = z.object({
  resourceType: z.literal("Account"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  status: z.enum(["active", "inactive", "entered-in-error", "on-hold", "unknown"]).optional(),
  type: CodeableConceptSchema.optional(),
  name: z.string().optional(),
  subject: z.array(LogicalReferenceSchema).optional(),
  servicePeriod: PeriodSchema.optional(),
  coverage: z.array(AccountCoverageSchema).optional(),
  owner: LogicalReferenceSchema.optional(),
  description: z.string().optional(),
  guarantor: z.array(AccountGuarantorSchema).optional(),
  partOf: LogicalReferenceSchema.optional(),
});

export const AccountCoverageCreateSchema = AccountCoverageSchema.required({ coverage: true });

export const AccountGuarantorCreateSchema = AccountGuarantorSchema.required({ party: true });

/** Submitted Account: the mandatory elements of the SATUSEHAT guide are required. */
export const AccountCreateSchema = AccountBaseSchema.required({ status: true }).extend({
  coverage: z.array(AccountCoverageCreateSchema).optional(),
  guarantor: z.array(AccountGuarantorCreateSchema).optional(),
});

export const AccountSchema = AccountBaseSchema.extend(STORED_RESOURCE_FIELDS);
export const AccountBundleSchema = createSearchBundleSchema(AccountSchema);

export const AccountSearchParamsSchema = z.object({
  ...COMMON_SEARCH_PARAMS,
  subject: z.string().min(1),
});

export type Account = z.infer<typeof AccountSchema>;
export type AccountCreateInput = z.infer<typeof AccountCreateSchema>;
export type AccountSearchParams = z.infer<typeof AccountSearchParamsSchema>;
export type AccountSearchResponse = z.infer<typeof AccountBundleSchema>;
