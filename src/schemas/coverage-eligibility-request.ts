import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  CodeableConceptSchema,
  FhirQuantitySchema,
  IdentifierSchema,
  LogicalReferenceSchema,
  MoneySchema,
  PeriodSchema,
  ELEMENT_FIELDS,
} from "./data-types";
import { RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { createSearchParamsSchema } from "./search-params";

// Permintaan eligibilitas peserta.
export const CoverageEligibilityRequestSupportingInfoSchema = z.object({
  ...ELEMENT_FIELDS,
  sequence: z.number().int().positive().optional(),
  information: LogicalReferenceSchema.optional(),
  appliesToAll: z.boolean().optional(),
});

export const CoverageEligibilityRequestInsuranceSchema = z.object({
  ...ELEMENT_FIELDS,
  focal: z.boolean().optional(),
  coverage: LogicalReferenceSchema.optional(),
  businessArrangement: z.string().optional(),
});

export const CoverageEligibilityRequestDiagnosisSchema = z.object({
  ...ELEMENT_FIELDS,
  diagnosisCodeableConcept: CodeableConceptSchema.optional(),
  diagnosisReference: LogicalReferenceSchema.optional(),
});

export const CoverageEligibilityRequestItemSchema = z.object({
  ...ELEMENT_FIELDS,
  supportingInfoSequence: z.array(z.number().int().positive()).optional(),
  category: CodeableConceptSchema.optional(),
  productOrService: CodeableConceptSchema.optional(),
  modifier: z.array(CodeableConceptSchema).optional(),
  provider: LogicalReferenceSchema.optional(),
  quantity: FhirQuantitySchema.optional(),
  unitPrice: MoneySchema.optional(),
  facility: LogicalReferenceSchema.optional(),
  diagnosis: z.array(CoverageEligibilityRequestDiagnosisSchema).optional(),
  detail: z.array(LogicalReferenceSchema).optional(),
});

export const CoverageEligibilityRequestBaseSchema = z.object({
  resourceType: z.literal("CoverageEligibilityRequest"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  status: z.string().optional(),
  priority: CodeableConceptSchema.optional(),
  purpose: z.array(z.enum(["auth-requirements", "benefits", "discovery", "validation"])).optional(),
  patient: LogicalReferenceSchema.optional(),
  servicedDate: z.string().optional(),
  servicedPeriod: PeriodSchema.optional(),
  created: z.string().optional(),
  enterer: LogicalReferenceSchema.optional(),
  provider: LogicalReferenceSchema.optional(),
  insurer: LogicalReferenceSchema.optional(),
  facility: LogicalReferenceSchema.optional(),
  supportingInfo: z.array(CoverageEligibilityRequestSupportingInfoSchema).optional(),
  insurance: z.array(CoverageEligibilityRequestInsuranceSchema).optional(),
  item: z.array(CoverageEligibilityRequestItemSchema).optional(),
});

export const CoverageEligibilityRequestSupportingInfoCreateSchema =
  CoverageEligibilityRequestSupportingInfoSchema.required({ sequence: true, information: true });

export const CoverageEligibilityRequestInsuranceCreateSchema =
  CoverageEligibilityRequestInsuranceSchema.required({ coverage: true });

/** Submitted CoverageEligibilityRequest: the mandatory elements of the SATUSEHAT guide are required. */
export const CoverageEligibilityRequestCreateSchema = CoverageEligibilityRequestBaseSchema.required(
  { status: true, patient: true, created: true, insurer: true },
).extend({
  purpose: z.array(z.enum(["auth-requirements", "benefits", "discovery", "validation"])).min(1),
  supportingInfo: z.array(CoverageEligibilityRequestSupportingInfoCreateSchema).optional(),
  insurance: z.array(CoverageEligibilityRequestInsuranceCreateSchema).optional(),
});

export const CoverageEligibilityRequestSchema =
  CoverageEligibilityRequestBaseSchema.extend(STORED_RESOURCE_FIELDS);
export const CoverageEligibilityRequestBundleSchema = createSearchBundleSchema(
  CoverageEligibilityRequestSchema,
);

export const CoverageEligibilityRequestSearchParamsSchema = createSearchParamsSchema(
  "CoverageEligibilityRequest",
  { identifier: z.string().min(1).optional(), patient: z.string().min(1).optional() },
);

export type CoverageEligibilityRequest = z.infer<typeof CoverageEligibilityRequestSchema>;
export type CoverageEligibilityRequestCreateInput = z.infer<
  typeof CoverageEligibilityRequestCreateSchema
>;
export type CoverageEligibilityRequestSearchParams = z.infer<
  typeof CoverageEligibilityRequestSearchParamsSchema
>;
export type CoverageEligibilityRequestSearchResponse = z.infer<
  typeof CoverageEligibilityRequestBundleSchema
>;
