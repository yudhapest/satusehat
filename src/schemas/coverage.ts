import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  CodeableConceptSchema,
  CodedConceptSchema,
  FhirQuantitySchema,
  IdentifierSchema,
  LogicalReferenceSchema,
  MoneySchema,
  PeriodSchema,
  ELEMENT_FIELDS,
} from "./data-types";
import { requireOneOf, RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { COMMON_SEARCH_PARAMS } from "./search-params";

// Kepesertaan asuransi.
export const CoverageClassSchema = z.object({
  ...ELEMENT_FIELDS,
  type: CodeableConceptSchema.optional(),
  value: z.string().optional(),
  name: z.string().optional(),
});

export const CoverageExceptionSchema = z.object({
  ...ELEMENT_FIELDS,
  type: CodeableConceptSchema.optional(),
  period: PeriodSchema.optional(),
});

export const CoverageCostToBeneficiarySchema = z.object({
  ...ELEMENT_FIELDS,
  type: CodeableConceptSchema.optional(),
  valueQuantity: FhirQuantitySchema.optional(),
  valueMoney: MoneySchema.optional(),
  exception: z.array(CoverageExceptionSchema).optional(),
});

export const CoverageBaseSchema = z.object({
  resourceType: z.literal("Coverage"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  status: z.string().optional(),
  type: CodeableConceptSchema.optional(),
  policyHolder: LogicalReferenceSchema.optional(),
  subscriber: LogicalReferenceSchema.optional(),
  subscriberId: z.string().optional(),
  beneficiary: LogicalReferenceSchema.optional(),
  dependent: z.string().optional(),
  relationship: CodeableConceptSchema.optional(),
  period: PeriodSchema.optional(),
  payor: z.array(LogicalReferenceSchema).optional(),
  class: z.array(CoverageClassSchema).optional(),
  order: z.number().int().positive().optional(),
  network: z.string().optional(),
  costToBeneficiary: z.array(CoverageCostToBeneficiarySchema).optional(),
  subrogation: z.boolean().optional(),
  contract: z.array(LogicalReferenceSchema).optional(),
});

export const CoverageClassCreateSchema = CoverageClassSchema.required({ value: true }).extend({
  type: CodedConceptSchema,
});

export const CoverageExceptionCreateSchema = CoverageExceptionSchema.extend({
  type: CodedConceptSchema,
});

export const CoverageCostToBeneficiaryCreateSchema = CoverageCostToBeneficiarySchema.extend({
  exception: z.array(CoverageExceptionCreateSchema).optional(),
}).superRefine(requireOneOf("Coverage.CostToBeneficiary", ["valueQuantity", "valueMoney"]));

/** Submitted Coverage: the mandatory elements of the SATUSEHAT guide are required. */
export const CoverageCreateSchema = CoverageBaseSchema.required({
  status: true,
  beneficiary: true,
}).extend({
  payor: z.array(LogicalReferenceSchema).min(1),
  class: z.array(CoverageClassCreateSchema).optional(),
  costToBeneficiary: z.array(CoverageCostToBeneficiaryCreateSchema).optional(),
});

export const CoverageSchema = CoverageBaseSchema.extend(STORED_RESOURCE_FIELDS);
export const CoverageBundleSchema = createSearchBundleSchema(CoverageSchema);

// SATUSEHAT ignores some filters it does not know and then returns records of other patients, so
// only the filters that were seen to work on staging are accepted.
export const CoverageSearchParamsSchema = z.object({
  ...COMMON_SEARCH_PARAMS,
  patient: z.string().min(1),
  identifier: z.string().min(1).optional(),
});

export type Coverage = z.infer<typeof CoverageSchema>;
export type CoverageCreateInput = z.infer<typeof CoverageCreateSchema>;
export type CoverageSearchParams = z.infer<typeof CoverageSearchParamsSchema>;
export type CoverageSearchResponse = z.infer<typeof CoverageBundleSchema>;
