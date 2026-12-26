import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  CodeableConceptSchema,
  IdentifierSchema,
  MetaSchema,
  PeriodSchema,
  ReferenceSchema,
} from "./data-types";
import {
  DosageSchema,
  DoseAndRateSchema,
  DoseQuantitySchema,
  DoseRangeSchema,
  DoseRatioSchema,
  TimingRepeatSchema,
  TimingSchema,
} from "./dosage";
import type { ReplacePatchInput, ReplacePatchOperation } from "./patch";
import { createOfficialIdentifiersSchema, requireOneOf, RESOURCE_FIELDS } from "./resource";
import { COMMON_SEARCH_PARAMS } from "./search-params";

export const MedicationRequestIdentifierSchema = IdentifierSchema.extend({
  system: z
    .string()
    .refine(
      (value) =>
        /^http:\/\/sys-ids\.kemkes\.go\.id\/prescription\/[^/]+(?:\/[^/]+)?$/.test(value) ||
        /^http:\/\/sys-ids\.kemkes\.go\.id\/prescription-item\/[^/]+$/.test(value),
      "MedicationRequest identifier.system must use http://sys-ids.kemkes.go.id/prescription/{organization-ihs-number} or http://sys-ids.kemkes.go.id/prescription-item/{organization-ihs-number}",
    ),
  value: z.string().min(1),
});

export const MedicationRequestStatusSchema = z.enum([
  "active",
  "on-hold",
  "cancelled",
  "completed",
  "entered-in-error",
  "stopped",
  "draft",
  "unknown",
]);

export const MedicationRequestIntentSchema = z.enum([
  "proposal",
  "plan",
  "order",
  "original-order",
  "reflex-order",
  "filler-order",
  "instance-order",
  "option",
]);

export const MedicationRequestPrioritySchema = z.enum(["routine", "urgent", "asap", "stat"]);

export const MedicationRequestCodingSchema = z.object({
  system: z.string().min(1),
  version: z.string().optional(),
  code: z.string().min(1),
  display: z.string().optional(),
  userSelected: z.boolean().optional(),
});

export const MedicationRequestQuantitySchema = DoseQuantitySchema;

export const MedicationRequestRangeSchema = DoseRangeSchema;

export const MedicationRequestRatioSchema = DoseRatioSchema;

export const MedicationRequestNoteSchema = z.object({
  authorReference: ReferenceSchema.optional(),
  authorString: z.string().min(1).optional(),
  time: z.string().optional(),
  text: z.string().min(1),
});

export const MedicationRequestTimingRepeatSchema = TimingRepeatSchema;

export const MedicationRequestTimingSchema = TimingSchema;

export const MedicationRequestDoseAndRateSchema = DoseAndRateSchema;

export const MedicationRequestDosageInstructionSchema = DosageSchema;

export const MedicationRequestDispenseRequestSchema = z.object({
  initialFill: z
    .object({
      quantity: MedicationRequestQuantitySchema.optional(),
      duration: MedicationRequestQuantitySchema.optional(),
    })
    .optional(),
  dispenseInterval: MedicationRequestQuantitySchema.optional(),
  validityPeriod: PeriodSchema.optional(),
  numberOfRepeatsAllowed: z.number().int().min(0).optional(),
  quantity: MedicationRequestQuantitySchema.optional(),
  expectedSupplyDuration: MedicationRequestQuantitySchema.optional(),
  performer: ReferenceSchema.optional(),
});

export const MedicationRequestSubstitutionSchema = z.object({
  allowedBoolean: z.boolean().optional(),
  allowedCodeableConcept: CodeableConceptSchema.optional(),
  reason: CodeableConceptSchema.optional(),
});

export const MedicationRequestSearchParamsSchema = z
  .object({
    ...COMMON_SEARCH_PARAMS,
    subject: z.string().min(1).optional(),
    encounter: z.guid().optional(),
    identifier: z.string().min(1).optional(),
  })
  .superRefine((value, ctx) => {
    if (value.subject || value.encounter || value.identifier) {
      return;
    }

    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message:
        "Use at least one MedicationRequest search parameter: subject, encounter, or identifier",
      path: ["subject"],
    });
  });

export const MedicationRequestBaseSchema = z.object({
  resourceType: z.literal("MedicationRequest"),
  ...RESOURCE_FIELDS,
  identifier: createOfficialIdentifiersSchema(MedicationRequestIdentifierSchema).optional(),
  basedOn: z.array(ReferenceSchema).optional(),
  status: MedicationRequestStatusSchema,
  statusReason: CodeableConceptSchema.optional(),
  intent: MedicationRequestIntentSchema,
  category: z.array(CodeableConceptSchema).optional(),
  priority: MedicationRequestPrioritySchema.optional(),
  doNotPerform: z.boolean().optional(),
  reportedBoolean: z.boolean().optional(),
  reportedReference: ReferenceSchema.optional(),
  medicationCodeableConcept: CodeableConceptSchema.optional(),
  medicationReference: ReferenceSchema.optional(),
  subject: ReferenceSchema,
  encounter: ReferenceSchema.optional(),
  supportingInformation: z.array(ReferenceSchema).optional(),
  authoredOn: z.string().optional(),
  requester: ReferenceSchema.optional(),
  performer: ReferenceSchema.optional(),
  performerType: CodeableConceptSchema.optional(),
  recorder: ReferenceSchema.optional(),
  reasonCode: z.array(CodeableConceptSchema).optional(),
  reasonReference: z.array(ReferenceSchema).optional(),
  instantiatesCanonical: z.array(z.string().min(1)).optional(),
  instantiatesUri: z.array(z.string().min(1)).optional(),
  groupIdentifier: IdentifierSchema.optional(),
  courseOfTherapyType: CodeableConceptSchema.optional(),
  insurance: z.array(ReferenceSchema).optional(),
  note: z.array(MedicationRequestNoteSchema).optional(),
  dosageInstruction: z.array(MedicationRequestDosageInstructionSchema).optional(),
  dispenseRequest: MedicationRequestDispenseRequestSchema.optional(),
  substitution: MedicationRequestSubstitutionSchema.optional(),
  priorPrescription: ReferenceSchema.optional(),
  detectedIssue: z.array(ReferenceSchema).optional(),
  eventHistory: z.array(ReferenceSchema).optional(),
});

export const MedicationRequestCreateSchema = MedicationRequestBaseSchema.superRefine(
  requireOneOf("MedicationRequest", ["medicationReference", "medicationCodeableConcept"]),
);

export const MedicationRequestSchema = MedicationRequestBaseSchema.extend({
  id: z.string().min(1),
  meta: MetaSchema.optional(),
  identifier: z.array(IdentifierSchema).optional(),
});

export const MedicationRequestBundleSchema = createSearchBundleSchema(MedicationRequestSchema);

export type MedicationRequestIdentifier = z.infer<typeof MedicationRequestIdentifierSchema>;
export type MedicationRequestStatus = z.infer<typeof MedicationRequestStatusSchema>;
export type MedicationRequestIntent = z.infer<typeof MedicationRequestIntentSchema>;
export type MedicationRequestPriority = z.infer<typeof MedicationRequestPrioritySchema>;
export type MedicationRequestCoding = z.infer<typeof MedicationRequestCodingSchema>;
export type MedicationRequestQuantity = z.infer<typeof MedicationRequestQuantitySchema>;
export type MedicationRequestRange = z.infer<typeof MedicationRequestRangeSchema>;
export type MedicationRequestRatio = z.infer<typeof MedicationRequestRatioSchema>;
export type MedicationRequestTimingRepeat = z.infer<typeof MedicationRequestTimingRepeatSchema>;
export type MedicationRequestTiming = z.infer<typeof MedicationRequestTimingSchema>;
export type MedicationRequestDoseAndRate = z.infer<typeof MedicationRequestDoseAndRateSchema>;
export type MedicationRequestDosageInstruction = z.infer<
  typeof MedicationRequestDosageInstructionSchema
>;
export type MedicationRequestDispenseRequest = z.infer<
  typeof MedicationRequestDispenseRequestSchema
>;
export type MedicationRequestSubstitution = z.infer<typeof MedicationRequestSubstitutionSchema>;
export type MedicationRequestNote = z.infer<typeof MedicationRequestNoteSchema>;
export type MedicationRequestPatchOperation = ReplacePatchOperation;
export type MedicationRequestPatchInput = ReplacePatchInput;
export type MedicationRequest = z.infer<typeof MedicationRequestSchema>;
export type MedicationRequestCreateInput = z.infer<typeof MedicationRequestCreateSchema>;
export type MedicationRequestSearchParams = z.infer<typeof MedicationRequestSearchParamsSchema>;
export type MedicationRequestSearchResponse = z.infer<typeof MedicationRequestBundleSchema>;
