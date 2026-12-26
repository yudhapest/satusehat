import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  AttachmentSchema,
  CodeableConceptSchema,
  CodedConceptSchema,
  FhirAddressSchema,
  FhirQuantitySchema,
  IdentifierSchema,
  LogicalReferenceSchema,
  MoneySchema,
  PeriodSchema,
  ELEMENT_FIELDS,
} from "./data-types";
import { requireOneOf, RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { COMMON_SEARCH_PARAMS } from "./search-params";

// Pengajuan klaim.
export const ClaimRelatedSchema = z.object({
  ...ELEMENT_FIELDS,
  claim: LogicalReferenceSchema.optional(),
  relationship: CodeableConceptSchema.optional(),
  reference: IdentifierSchema.optional(),
});

export const ClaimPayeeSchema = z.object({
  ...ELEMENT_FIELDS,
  type: CodeableConceptSchema.optional(),
  party: LogicalReferenceSchema.optional(),
});

export const ClaimCareTeamSchema = z.object({
  ...ELEMENT_FIELDS,
  sequence: z.number().int().positive().optional(),
  provider: LogicalReferenceSchema.optional(),
  responsible: z.boolean().optional(),
  role: CodeableConceptSchema.optional(),
  qualification: CodeableConceptSchema.optional(),
});

export const ClaimSupportingInfoSchema = z.object({
  ...ELEMENT_FIELDS,
  sequence: z.number().int().positive().optional(),
  category: CodeableConceptSchema.optional(),
  code: CodeableConceptSchema.optional(),
  timingDate: z.string().optional(),
  timingPeriod: PeriodSchema.optional(),
  valueBoolean: z.boolean().optional(),
  valueString: z.string().optional(),
  valueQuantity: FhirQuantitySchema.optional(),
  valueAttachment: AttachmentSchema.optional(),
  valueReference: LogicalReferenceSchema.optional(),
  reason: CodeableConceptSchema.optional(),
});

export const ClaimDiagnosisSchema = z.object({
  ...ELEMENT_FIELDS,
  sequence: z.number().int().positive().optional(),
  diagnosisCodeableConcept: CodeableConceptSchema.optional(),
  diagnosisReference: LogicalReferenceSchema.optional(),
  type: z.array(CodeableConceptSchema).optional(),
  onAdmission: CodeableConceptSchema.optional(),
  packageCode: CodeableConceptSchema.optional(),
});

export const ClaimProcedureSchema = z.object({
  ...ELEMENT_FIELDS,
  sequence: z.number().int().positive().optional(),
  type: z.array(CodeableConceptSchema).optional(),
  date: z.string().optional(),
  procedureCodeableConcept: CodeableConceptSchema.optional(),
  procedureReference: LogicalReferenceSchema.optional(),
  udi: z.array(LogicalReferenceSchema).optional(),
});

export const ClaimInsuranceSchema = z.object({
  ...ELEMENT_FIELDS,
  sequence: z.number().int().positive().optional(),
  focal: z.boolean().optional(),
  identifier: IdentifierSchema.optional(),
  coverage: LogicalReferenceSchema.optional(),
  businessArrangement: z.string().optional(),
  preAuthRef: z.array(z.string()).optional(),
  claimResponse: LogicalReferenceSchema.optional(),
});

export const ClaimAccidentSchema = z.object({
  ...ELEMENT_FIELDS,
  date: z.string().optional(),
  type: CodeableConceptSchema.optional(),
  locationAddress: FhirAddressSchema.optional(),
  locationReference: LogicalReferenceSchema.optional(),
});

export const ClaimSubDetailSchema = z.object({
  ...ELEMENT_FIELDS,
  sequence: z.number().int().positive().optional(),
  revenue: CodeableConceptSchema.optional(),
  category: CodeableConceptSchema.optional(),
  productOrService: CodeableConceptSchema.optional(),
  modifier: z.array(CodeableConceptSchema).optional(),
  programCode: z.array(CodeableConceptSchema).optional(),
  quantity: FhirQuantitySchema.optional(),
  unitPrice: MoneySchema.optional(),
  factor: z.number().optional(),
  net: MoneySchema.optional(),
  udi: z.array(LogicalReferenceSchema).optional(),
});

export const ClaimDetailSchema = z.object({
  ...ELEMENT_FIELDS,
  sequence: z.number().int().positive().optional(),
  revenue: CodeableConceptSchema.optional(),
  category: CodeableConceptSchema.optional(),
  productOrService: CodeableConceptSchema.optional(),
  modifier: z.array(CodeableConceptSchema).optional(),
  programCode: z.array(CodeableConceptSchema).optional(),
  quantity: FhirQuantitySchema.optional(),
  unitPrice: MoneySchema.optional(),
  factor: z.number().optional(),
  net: MoneySchema.optional(),
  udi: z.array(LogicalReferenceSchema).optional(),
  subDetail: z.array(ClaimSubDetailSchema).optional(),
});

export const ClaimItemSchema = z.object({
  ...ELEMENT_FIELDS,
  sequence: z.number().int().positive().optional(),
  careTeamSequence: z.array(z.number().int().positive()).optional(),
  diagnosisSequence: z.array(z.number().int().positive()).optional(),
  procedureSequence: z.array(z.number().int().positive()).optional(),
  informationSequence: z.array(z.number().int().positive()).optional(),
  revenue: CodeableConceptSchema.optional(),
  category: CodeableConceptSchema.optional(),
  productOrService: CodeableConceptSchema.optional(),
  modifier: z.array(CodeableConceptSchema).optional(),
  programCode: z.array(CodeableConceptSchema).optional(),
  servicedDate: z.string().optional(),
  servicedPeriod: PeriodSchema.optional(),
  locationCodeableConcept: CodeableConceptSchema.optional(),
  locationAddress: FhirAddressSchema.optional(),
  locationReference: LogicalReferenceSchema.optional(),
  quantity: FhirQuantitySchema.optional(),
  unitPrice: MoneySchema.optional(),
  factor: z.number().optional(),
  net: MoneySchema.optional(),
  udi: z.array(LogicalReferenceSchema).optional(),
  bodySite: CodeableConceptSchema.optional(),
  subSite: z.array(CodeableConceptSchema).optional(),
  encounter: z.array(LogicalReferenceSchema).optional(),
  detail: z.array(ClaimDetailSchema).optional(),
});

export const ClaimBaseSchema = z.object({
  resourceType: z.literal("Claim"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  status: z.string().optional(),
  type: CodeableConceptSchema.optional(),
  subType: CodeableConceptSchema.optional(),
  use: z.enum(["claim", "preauthorization", "predetermination"]).optional(),
  patient: LogicalReferenceSchema.optional(),
  billablePeriod: PeriodSchema.optional(),
  created: z.string().optional(),
  enterer: LogicalReferenceSchema.optional(),
  insurer: LogicalReferenceSchema.optional(),
  provider: LogicalReferenceSchema.optional(),
  priority: CodeableConceptSchema.optional(),
  fundsReserve: CodeableConceptSchema.optional(),
  related: z.array(ClaimRelatedSchema).optional(),
  prescription: LogicalReferenceSchema.optional(),
  originalPrescription: LogicalReferenceSchema.optional(),
  payee: ClaimPayeeSchema.optional(),
  referral: LogicalReferenceSchema.optional(),
  facility: LogicalReferenceSchema.optional(),
  careTeam: z.array(ClaimCareTeamSchema).optional(),
  supportingInfo: z.array(ClaimSupportingInfoSchema).optional(),
  diagnosis: z.array(ClaimDiagnosisSchema).optional(),
  procedure: z.array(ClaimProcedureSchema).optional(),
  insurance: z.array(ClaimInsuranceSchema).optional(),
  accident: ClaimAccidentSchema.optional(),
  item: z.array(ClaimItemSchema).optional(),
  total: MoneySchema.optional(),
});

export const ClaimPayeeCreateSchema = ClaimPayeeSchema.extend({
  type: CodedConceptSchema,
});

export const ClaimCareTeamCreateSchema = ClaimCareTeamSchema.required({
  sequence: true,
  provider: true,
});

export const ClaimSupportingInfoCreateSchema = ClaimSupportingInfoSchema.required({
  sequence: true,
}).extend({
  category: CodedConceptSchema,
});

export const ClaimDiagnosisCreateSchema = ClaimDiagnosisSchema.required({
  sequence: true,
}).superRefine(requireOneOf("Claim.Diagnosis", ["diagnosisCodeableConcept", "diagnosisReference"]));

export const ClaimProcedureCreateSchema = ClaimProcedureSchema.required({
  sequence: true,
}).superRefine(requireOneOf("Claim.Procedure", ["procedureCodeableConcept", "procedureReference"]));

export const ClaimInsuranceCreateSchema = ClaimInsuranceSchema.required({
  sequence: true,
  focal: true,
  coverage: true,
});

export const ClaimAccidentCreateSchema = ClaimAccidentSchema.required({ date: true });

export const ClaimSubDetailCreateSchema = ClaimSubDetailSchema.required({ sequence: true }).extend({
  productOrService: CodedConceptSchema,
});

export const ClaimDetailCreateSchema = ClaimDetailSchema.required({ sequence: true }).extend({
  productOrService: CodedConceptSchema,
  subDetail: z.array(ClaimSubDetailCreateSchema).optional(),
});

export const ClaimItemCreateSchema = ClaimItemSchema.required({ sequence: true }).extend({
  productOrService: CodedConceptSchema,
  detail: z.array(ClaimDetailCreateSchema).optional(),
});

/** Submitted Claim: the mandatory elements of the SATUSEHAT guide are required. */
export const ClaimCreateSchema = ClaimBaseSchema.required({
  status: true,
  use: true,
  patient: true,
  created: true,
  provider: true,
}).extend({
  type: CodedConceptSchema,
  priority: CodedConceptSchema,
  payee: ClaimPayeeCreateSchema.optional(),
  careTeam: z.array(ClaimCareTeamCreateSchema).optional(),
  supportingInfo: z.array(ClaimSupportingInfoCreateSchema).optional(),
  diagnosis: z.array(ClaimDiagnosisCreateSchema).optional(),
  procedure: z.array(ClaimProcedureCreateSchema).optional(),
  insurance: z.array(ClaimInsuranceCreateSchema).min(1),
  accident: ClaimAccidentCreateSchema.optional(),
  item: z.array(ClaimItemCreateSchema).optional(),
});

export const ClaimSchema = ClaimBaseSchema.extend(STORED_RESOURCE_FIELDS);
export const ClaimBundleSchema = createSearchBundleSchema(ClaimSchema);

export const ClaimSearchParamsSchema = z.object({
  ...COMMON_SEARCH_PARAMS,
  identifier: z.string().min(1),
});

export type Claim = z.infer<typeof ClaimSchema>;
export type ClaimCreateInput = z.infer<typeof ClaimCreateSchema>;
export type ClaimSearchParams = z.infer<typeof ClaimSearchParamsSchema>;
export type ClaimSearchResponse = z.infer<typeof ClaimBundleSchema>;
