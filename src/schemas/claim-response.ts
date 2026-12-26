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
import { RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { createSearchParamsSchema } from "./search-params";

// Respons klaim.
export const ClaimResponseAdjudicationSchema = z.object({
  ...ELEMENT_FIELDS,
  category: CodeableConceptSchema.optional(),
  reason: CodeableConceptSchema.optional(),
  amount: MoneySchema.optional(),
  value: z.number().optional(),
});

export const ClaimResponseSubDetailSchema = z.object({
  ...ELEMENT_FIELDS,
  subDetailSequence: z.number().int().positive().optional(),
  noteNumber: z.array(z.number().int().positive()).optional(),
  adjudication: z.array(ClaimResponseAdjudicationSchema).optional(),
});

export const ClaimResponseDetailSchema = z.object({
  ...ELEMENT_FIELDS,
  detailSequence: z.number().int().positive().optional(),
  noteNumber: z.array(z.number().int().positive()).optional(),
  adjudication: z.array(ClaimResponseAdjudicationSchema).optional(),
  subDetail: z.array(ClaimResponseSubDetailSchema).optional(),
});

export const ClaimResponseItemSchema = z.object({
  ...ELEMENT_FIELDS,
  itemSequence: z.number().int().positive().optional(),
  noteNumber: z.array(z.number().int().positive()).optional(),
  adjudication: z.array(ClaimResponseAdjudicationSchema).optional(),
  detail: z.array(ClaimResponseDetailSchema).optional(),
});

export const ClaimResponseSubDetail1Schema = z.object({
  ...ELEMENT_FIELDS,
  productOrService: CodeableConceptSchema.optional(),
  modifier: z.array(CodeableConceptSchema).optional(),
  quantity: FhirQuantitySchema.optional(),
  unitPrice: MoneySchema.optional(),
  factor: z.number().optional(),
  net: MoneySchema.optional(),
  noteNumber: z.array(z.number().int().positive()).optional(),
  adjudication: z.array(ClaimResponseAdjudicationSchema).optional(),
});

export const ClaimResponseDetail1Schema = z.object({
  ...ELEMENT_FIELDS,
  productOrService: CodeableConceptSchema.optional(),
  modifier: z.array(CodeableConceptSchema).optional(),
  quantity: FhirQuantitySchema.optional(),
  unitPrice: MoneySchema.optional(),
  factor: z.number().optional(),
  net: MoneySchema.optional(),
  noteNumber: z.array(z.number().int().positive()).optional(),
  adjudication: z.array(ClaimResponseAdjudicationSchema).optional(),
  subDetail: z.array(ClaimResponseSubDetail1Schema).optional(),
});

export const ClaimResponseAddItemSchema = z.object({
  ...ELEMENT_FIELDS,
  itemSequence: z.array(z.number().int().positive()).optional(),
  detailSequence: z.array(z.number().int().positive()).optional(),
  subdetailSequence: z.array(z.number().int().positive()).optional(),
  provider: z.array(LogicalReferenceSchema).optional(),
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
  bodySite: CodeableConceptSchema.optional(),
  subSite: z.array(CodeableConceptSchema).optional(),
  noteNumber: z.array(z.number().int().positive()).optional(),
  adjudication: z.array(ClaimResponseAdjudicationSchema).optional(),
  detail: z.array(ClaimResponseDetail1Schema).optional(),
});

export const ClaimResponseTotalSchema = z.object({
  ...ELEMENT_FIELDS,
  category: CodeableConceptSchema.optional(),
  amount: MoneySchema.optional(),
});

export const ClaimResponsePaymentSchema = z.object({
  ...ELEMENT_FIELDS,
  type: CodeableConceptSchema.optional(),
  adjustment: MoneySchema.optional(),
  adjustmentReason: CodeableConceptSchema.optional(),
  date: z.string().optional(),
  amount: MoneySchema.optional(),
  identifier: IdentifierSchema.optional(),
});

export const ClaimResponseProcessNoteSchema = z.object({
  ...ELEMENT_FIELDS,
  number: z.number().int().positive().optional(),
  type: z.enum(["display", "print", "printoper"]).optional(),
  text: z.string().optional(),
  language: CodeableConceptSchema.optional(),
});

export const ClaimResponseInsuranceSchema = z.object({
  ...ELEMENT_FIELDS,
  sequence: z.number().int().positive().optional(),
  focal: z.boolean().optional(),
  coverage: LogicalReferenceSchema.optional(),
  businessArrangement: z.string().optional(),
  claimResponse: LogicalReferenceSchema.optional(),
});

export const ClaimResponseErrorSchema = z.object({
  ...ELEMENT_FIELDS,
  itemSequence: z.number().int().positive().optional(),
  detailSequence: z.number().int().positive().optional(),
  subDetailSequence: z.number().int().positive().optional(),
  code: CodeableConceptSchema.optional(),
});

export const ClaimResponseBaseSchema = z.object({
  resourceType: z.literal("ClaimResponse"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  status: z.string().optional(),
  type: CodeableConceptSchema.optional(),
  subType: CodeableConceptSchema.optional(),
  use: z.string().optional(),
  patient: LogicalReferenceSchema.optional(),
  created: z.string().optional(),
  insurer: LogicalReferenceSchema.optional(),
  requestor: LogicalReferenceSchema.optional(),
  request: LogicalReferenceSchema.optional(),
  outcome: z.string().optional(),
  disposition: z.string().optional(),
  preAuthRef: z.string().optional(),
  preAuthPeriod: PeriodSchema.optional(),
  payeeType: CodeableConceptSchema.optional(),
  item: z.array(ClaimResponseItemSchema).optional(),
  addItem: z.array(ClaimResponseAddItemSchema).optional(),
  adjudication: z.array(ClaimResponseAdjudicationSchema).optional(),
  total: z.array(ClaimResponseTotalSchema).optional(),
  payment: ClaimResponsePaymentSchema.optional(),
  fundsReserve: CodeableConceptSchema.optional(),
  formCode: CodeableConceptSchema.optional(),
  form: AttachmentSchema.optional(),
  processNote: z.array(ClaimResponseProcessNoteSchema).optional(),
  communicationRequest: z.array(LogicalReferenceSchema).optional(),
  insurance: z.array(ClaimResponseInsuranceSchema).optional(),
  error: z.array(ClaimResponseErrorSchema).optional(),
});

export const ClaimResponseAdjudicationCreateSchema = ClaimResponseAdjudicationSchema.extend({
  category: CodedConceptSchema,
});

export const ClaimResponseSubDetailCreateSchema = ClaimResponseSubDetailSchema.required({
  subDetailSequence: true,
}).extend({
  adjudication: z.array(ClaimResponseAdjudicationCreateSchema).optional(),
});

export const ClaimResponseDetailCreateSchema = ClaimResponseDetailSchema.required({
  detailSequence: true,
}).extend({
  adjudication: z.array(ClaimResponseAdjudicationCreateSchema).min(1),
  subDetail: z.array(ClaimResponseSubDetailCreateSchema).optional(),
});

export const ClaimResponseItemCreateSchema = ClaimResponseItemSchema.required({
  itemSequence: true,
}).extend({
  adjudication: z.array(ClaimResponseAdjudicationCreateSchema).min(1),
  detail: z.array(ClaimResponseDetailCreateSchema).optional(),
});

export const ClaimResponseSubDetail1CreateSchema = ClaimResponseSubDetail1Schema.extend({
  productOrService: CodedConceptSchema,
  adjudication: z.array(ClaimResponseAdjudicationCreateSchema).min(1),
});

export const ClaimResponseDetail1CreateSchema = ClaimResponseDetail1Schema.extend({
  productOrService: CodedConceptSchema,
  adjudication: z.array(ClaimResponseAdjudicationCreateSchema).min(1),
  subDetail: z.array(ClaimResponseSubDetail1CreateSchema).optional(),
});

export const ClaimResponseAddItemCreateSchema = ClaimResponseAddItemSchema.extend({
  productOrService: CodedConceptSchema,
  adjudication: z.array(ClaimResponseAdjudicationCreateSchema).min(1),
  detail: z.array(ClaimResponseDetail1CreateSchema).optional(),
});

export const ClaimResponseTotalCreateSchema = ClaimResponseTotalSchema.required({
  amount: true,
}).extend({
  category: CodedConceptSchema,
});

export const ClaimResponsePaymentCreateSchema = ClaimResponsePaymentSchema.required({
  amount: true,
}).extend({
  type: CodedConceptSchema,
});

export const ClaimResponseProcessNoteCreateSchema = ClaimResponseProcessNoteSchema.required({
  text: true,
});

export const ClaimResponseInsuranceCreateSchema = ClaimResponseInsuranceSchema.required({
  sequence: true,
  focal: true,
  coverage: true,
});

export const ClaimResponseErrorCreateSchema = ClaimResponseErrorSchema.required({ code: true });

/** Submitted ClaimResponse: the mandatory elements of the SATUSEHAT guide are required. */
export const ClaimResponseCreateSchema = ClaimResponseBaseSchema.required({
  status: true,
  use: true,
  patient: true,
  created: true,
  insurer: true,
  outcome: true,
}).extend({
  type: CodedConceptSchema,
  item: z.array(ClaimResponseItemCreateSchema).optional(),
  addItem: z.array(ClaimResponseAddItemCreateSchema).optional(),
  adjudication: z.array(ClaimResponseAdjudicationCreateSchema).optional(),
  total: z.array(ClaimResponseTotalCreateSchema).optional(),
  payment: ClaimResponsePaymentCreateSchema.optional(),
  processNote: z.array(ClaimResponseProcessNoteCreateSchema).optional(),
  insurance: z.array(ClaimResponseInsuranceCreateSchema).optional(),
  error: z.array(ClaimResponseErrorCreateSchema).optional(),
});

export const ClaimResponseSchema = ClaimResponseBaseSchema.extend(STORED_RESOURCE_FIELDS);
export const ClaimResponseBundleSchema = createSearchBundleSchema(ClaimResponseSchema);

// SATUSEHAT ignores some filters it does not know and then returns records of other patients, so
// only the filters that were seen to work on staging are accepted.
export const ClaimResponseSearchParamsSchema = createSearchParamsSchema("ClaimResponse", {
  _id: z.string().min(1).optional(),
  identifier: z.string().min(1).optional(),
  request: z.string().min(1).optional(),
  patient: z.string().min(1).optional(),
});

export type ClaimResponse = z.infer<typeof ClaimResponseSchema>;
export type ClaimResponseCreateInput = z.infer<typeof ClaimResponseCreateSchema>;
export type ClaimResponseSearchParams = z.infer<typeof ClaimResponseSearchParamsSchema>;
export type ClaimResponseSearchResponse = z.infer<typeof ClaimResponseBundleSchema>;
