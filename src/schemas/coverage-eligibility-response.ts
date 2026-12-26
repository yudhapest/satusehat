import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  CodeableConceptSchema,
  CodedConceptSchema,
  IdentifierSchema,
  LogicalReferenceSchema,
  MoneySchema,
  PeriodSchema,
  ELEMENT_FIELDS,
} from "./data-types";
import { RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { createSearchParamsSchema } from "./search-params";

// Respons eligibilitas peserta.
export const CoverageEligibilityResponseBenefitSchema = z.object({
  ...ELEMENT_FIELDS,
  type: CodeableConceptSchema.optional(),
  allowedUnsignedInt: z.number().int().nonnegative().optional(),
  allowedString: z.string().optional(),
  allowedMoney: MoneySchema.optional(),
  usedUnsignedInt: z.number().int().nonnegative().optional(),
  usedString: z.string().optional(),
  usedMoney: MoneySchema.optional(),
});

export const CoverageEligibilityResponseItemSchema = z.object({
  ...ELEMENT_FIELDS,
  category: CodeableConceptSchema.optional(),
  productOrService: CodeableConceptSchema.optional(),
  modifier: z.array(CodeableConceptSchema).optional(),
  provider: LogicalReferenceSchema.optional(),
  excluded: z.boolean().optional(),
  name: z.string().optional(),
  description: z.string().optional(),
  network: CodeableConceptSchema.optional(),
  unit: CodeableConceptSchema.optional(),
  term: CodeableConceptSchema.optional(),
  benefit: z.array(CoverageEligibilityResponseBenefitSchema).optional(),
  authorizationRequired: z.boolean().optional(),
  authorizationSupporting: z.array(CodeableConceptSchema).optional(),
  authorizationUrl: z.string().optional(),
});

export const CoverageEligibilityResponseInsuranceSchema = z.object({
  ...ELEMENT_FIELDS,
  coverage: LogicalReferenceSchema.optional(),
  inforce: z.boolean().optional(),
  benefitPeriod: PeriodSchema.optional(),
  item: z.array(CoverageEligibilityResponseItemSchema).optional(),
});

export const CoverageEligibilityResponseErrorSchema = z.object({
  ...ELEMENT_FIELDS,
  code: CodeableConceptSchema.optional(),
});

export const CoverageEligibilityResponseBaseSchema = z.object({
  resourceType: z.literal("CoverageEligibilityResponse"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  status: z.string().optional(),
  purpose: z.array(z.enum(["auth-requirements", "benefits", "discovery", "validation"])).optional(),
  patient: LogicalReferenceSchema.optional(),
  servicedDate: z.string().optional(),
  servicedPeriod: PeriodSchema.optional(),
  created: z.string().optional(),
  requestor: LogicalReferenceSchema.optional(),
  request: LogicalReferenceSchema.optional(),
  outcome: z.enum(["queued", "complete", "error", "partial"]).optional(),
  disposition: z.string().optional(),
  insurer: LogicalReferenceSchema.optional(),
  insurance: z.array(CoverageEligibilityResponseInsuranceSchema).optional(),
  preAuthRef: z.string().optional(),
  form: CodeableConceptSchema.optional(),
  error: z.array(CoverageEligibilityResponseErrorSchema).optional(),
});

export const CoverageEligibilityResponseBenefitCreateSchema =
  CoverageEligibilityResponseBenefitSchema.extend({
    type: CodedConceptSchema,
  });

export const CoverageEligibilityResponseItemCreateSchema =
  CoverageEligibilityResponseItemSchema.extend({
    benefit: z.array(CoverageEligibilityResponseBenefitCreateSchema).optional(),
  });

export const CoverageEligibilityResponseInsuranceCreateSchema =
  CoverageEligibilityResponseInsuranceSchema.required({ coverage: true }).extend({
    item: z.array(CoverageEligibilityResponseItemCreateSchema).optional(),
  });

export const CoverageEligibilityResponseErrorCreateSchema =
  CoverageEligibilityResponseErrorSchema.extend({
    code: CodedConceptSchema,
  });

/** Submitted CoverageEligibilityResponse: the mandatory elements of the SATUSEHAT guide are required. */
export const CoverageEligibilityResponseCreateSchema =
  CoverageEligibilityResponseBaseSchema.required({
    status: true,
    patient: true,
    created: true,
    request: true,
    outcome: true,
    insurer: true,
  }).extend({
    purpose: z.array(z.enum(["auth-requirements", "benefits", "discovery", "validation"])).min(1),
    insurance: z.array(CoverageEligibilityResponseInsuranceCreateSchema).optional(),
    error: z.array(CoverageEligibilityResponseErrorCreateSchema).optional(),
  });

export const CoverageEligibilityResponseSchema =
  CoverageEligibilityResponseBaseSchema.extend(STORED_RESOURCE_FIELDS);
export const CoverageEligibilityResponseBundleSchema = createSearchBundleSchema(
  CoverageEligibilityResponseSchema,
);

// SATUSEHAT ignores some filters it does not know and then returns records of other patients, so
// only the filters that were seen to work on staging are accepted.
export const CoverageEligibilityResponseSearchParamsSchema = createSearchParamsSchema(
  "CoverageEligibilityResponse",
  {
    _id: z.string().min(1).optional(),
    identifier: z.string().min(1).optional(),
    request: z.string().min(1).optional(),
    patient: z.string().min(1).optional(),
  },
);

export type CoverageEligibilityResponse = z.infer<typeof CoverageEligibilityResponseSchema>;
export type CoverageEligibilityResponseCreateInput = z.infer<
  typeof CoverageEligibilityResponseCreateSchema
>;
export type CoverageEligibilityResponseSearchParams = z.infer<
  typeof CoverageEligibilityResponseSearchParamsSchema
>;
export type CoverageEligibilityResponseSearchResponse = z.infer<
  typeof CoverageEligibilityResponseBundleSchema
>;
