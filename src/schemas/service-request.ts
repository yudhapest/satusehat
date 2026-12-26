import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  CodeableConceptSchema,
  IdentifierSchema,
  LogicalReferenceSchema,
  MetaSchema,
  PeriodSchema,
  QuantityComparatorSchema,
  ReferenceSchema,
} from "./data-types";
import type { ReplacePatchInput, ReplacePatchOperation } from "./patch";
import { createOfficialIdentifiersSchema, RESOURCE_FIELDS } from "./resource";
import { DateParamSchema, COMMON_SEARCH_PARAMS } from "./search-params";

const ServiceRequestOrderIdentifierSchema = IdentifierSchema.extend({
  system: z
    .string()
    .regex(
      /^http:\/\/sys-ids\.kemkes\.go\.id\/servicerequest\/.+$/,
      "ServiceRequest identifier.system must use http://sys-ids.kemkes.go.id/servicerequest/{organization-ihs-number}",
    ),
  value: z.string().min(1),
});

const ServiceRequestAccessionIdentifierSchema = IdentifierSchema.extend({
  system: z
    .string()
    .regex(
      /^http:\/\/sys-ids\.kemkes\.go\.id\/(?:acsn|accessionno)\/.+$/,
      "ServiceRequest accession identifier.system must use http://sys-ids.kemkes.go.id/acsn/{organization-ihs-number}",
    ),
  value: z.string().min(1),
});

export const ServiceRequestIdentifierSchema = z.union([
  ServiceRequestOrderIdentifierSchema,
  ServiceRequestAccessionIdentifierSchema,
]);

export const ServiceRequestStatusSchema = z.enum([
  "draft",
  "active",
  "on-hold",
  "revoked",
  "completed",
  "entered-in-error",
  "unknown",
]);

export const ServiceRequestIntentSchema = z.enum([
  "proposal",
  "plan",
  "directive",
  "order",
  "original-order",
  "reflex-order",
  "filler-order",
  "instance-order",
  "option",
]);

export const ServiceRequestPrioritySchema = z.enum(["routine", "urgent", "asap", "stat"]);

export const ServiceRequestCodingSchema = z.object({
  system: z.string().min(1),
  version: z.string().optional(),
  code: z.string().min(1),
  display: z.string().optional(),
  userSelected: z.boolean().optional(),
});

export const ServiceRequestRequiredCodeableConceptSchema = CodeableConceptSchema.extend({
  coding: z.array(ServiceRequestCodingSchema).min(1),
});

export const ServiceRequestQuantitySchema = z.object({
  value: z.union([z.number(), z.string()]),
  comparator: QuantityComparatorSchema.optional(),
  unit: z.string().optional(),
  system: z.string().optional(),
  code: z.string().optional(),
});

export const ServiceRequestRangeSchema = z.object({
  low: ServiceRequestQuantitySchema.optional(),
  high: ServiceRequestQuantitySchema.optional(),
});

export const ServiceRequestRatioSchema = z.object({
  numerator: ServiceRequestQuantitySchema.optional(),
  denominator: ServiceRequestQuantitySchema.optional(),
});

export const ServiceRequestNoteSchema = z.object({
  authorReference: ReferenceSchema.optional(),
  authorString: z.string().min(1).optional(),
  time: z.string().optional(),
  text: z.string().min(1),
});

export const ServiceRequestSearchParamsSchema = z
  .object({
    ...COMMON_SEARCH_PARAMS,
    subject: z.string().min(1).optional(),
    encounter: z.guid().optional(),
    // "{system}|{value}", for example a referral number or an accession number.
    identifier: z.string().min(1).optional(),
    performer: z.string().min(1).optional(),
    requester: z.string().min(1).optional(),
    category: z.string().min(1).optional(),
    status: z.string().min(1).optional(),
    occurrence: DateParamSchema.optional(),
  })
  .superRefine((value, ctx) => {
    if (value.subject || value.encounter || value.identifier || value.performer) {
      return;
    }

    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message:
        "Use at least one ServiceRequest search parameter: subject, encounter, identifier, or performer",
      path: ["subject"],
    });
  });

export const ServiceRequestBaseSchema = z.object({
  resourceType: z.literal("ServiceRequest"),
  ...RESOURCE_FIELDS,
  identifier: createOfficialIdentifiersSchema(ServiceRequestIdentifierSchema).optional(),
  instantiatesCanonical: z.array(z.string().min(1)).optional(),
  instantiatesUri: z.array(z.string().min(1)).optional(),
  basedOn: z.array(ReferenceSchema).optional(),
  replaces: z.array(ReferenceSchema).optional(),
  requisition: IdentifierSchema.optional(),
  status: ServiceRequestStatusSchema,
  intent: ServiceRequestIntentSchema,
  category: z.array(CodeableConceptSchema).optional(),
  priority: ServiceRequestPrioritySchema.optional(),
  doNotPerform: z.boolean().optional(),
  code: ServiceRequestRequiredCodeableConceptSchema,
  orderDetail: z.array(CodeableConceptSchema).optional(),
  quantityQuantity: ServiceRequestQuantitySchema.optional(),
  quantityRatio: ServiceRequestRatioSchema.optional(),
  quantityRange: ServiceRequestRangeSchema.optional(),
  subject: ReferenceSchema,
  encounter: ReferenceSchema.optional(),
  occurrenceDateTime: z.string().optional(),
  occurrencePeriod: PeriodSchema.optional(),
  occurrenceTiming: z.unknown().optional(),
  asNeededBoolean: z.boolean().optional(),
  asNeededCodeableConcept: CodeableConceptSchema.optional(),
  authoredOn: z.string().optional(),
  requester: LogicalReferenceSchema.optional(),
  performerType: CodeableConceptSchema.optional(),
  performer: z.array(ReferenceSchema).optional(),
  locationCode: z.array(CodeableConceptSchema).optional(),
  locationReference: z.array(ReferenceSchema).optional(),
  reasonCode: z.array(CodeableConceptSchema).optional(),
  reasonReference: z.array(ReferenceSchema).optional(),
  insurance: z.array(ReferenceSchema).optional(),
  supportingInfo: z.array(ReferenceSchema).optional(),
  specimen: z.array(ReferenceSchema).optional(),
  bodySite: z.array(CodeableConceptSchema).optional(),
  note: z.array(ServiceRequestNoteSchema).optional(),
  patientInstruction: z.string().optional(),
  relevantHistory: z.array(ReferenceSchema).optional(),
});

export const ServiceRequestCreateSchema = ServiceRequestBaseSchema;

export const ServiceRequestSchema = ServiceRequestBaseSchema.extend({
  id: z.string().min(1),
  meta: MetaSchema.optional(),
  identifier: z.array(IdentifierSchema).optional(),
  // Some stored requests hold a single object instead of an array.
  reasonCode: z.preprocess(
    (value) => (value == null || Array.isArray(value) ? value : [value]),
    z.array(CodeableConceptSchema).optional(),
  ),
});

export const ServiceRequestBundleSchema = createSearchBundleSchema(ServiceRequestSchema);

export type ServiceRequestIdentifier = z.infer<typeof ServiceRequestIdentifierSchema>;
export type ServiceRequestStatus = z.infer<typeof ServiceRequestStatusSchema>;
export type ServiceRequestIntent = z.infer<typeof ServiceRequestIntentSchema>;
export type ServiceRequestPriority = z.infer<typeof ServiceRequestPrioritySchema>;
export type ServiceRequestCoding = z.infer<typeof ServiceRequestCodingSchema>;
export type ServiceRequestQuantity = z.infer<typeof ServiceRequestQuantitySchema>;
export type ServiceRequestRange = z.infer<typeof ServiceRequestRangeSchema>;
export type ServiceRequestRatio = z.infer<typeof ServiceRequestRatioSchema>;
export type ServiceRequestNote = z.infer<typeof ServiceRequestNoteSchema>;
export type ServiceRequestPatchOperation = ReplacePatchOperation;
export type ServiceRequestPatchInput = ReplacePatchInput;
export type ServiceRequest = z.infer<typeof ServiceRequestSchema>;
export type ServiceRequestCreateInput = z.infer<typeof ServiceRequestCreateSchema>;
export type ServiceRequestSearchParams = z.infer<typeof ServiceRequestSearchParamsSchema>;
export type ServiceRequestSearchResponse = z.infer<typeof ServiceRequestBundleSchema>;
