import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  CodeableConceptSchema,
  IdentifierSchema,
  MetaSchema,
  PeriodSchema,
  QuantityComparatorSchema,
  ReferenceSchema,
} from "./data-types";
import type { ReplacePatchInput, ReplacePatchOperation } from "./patch";
import { createOfficialIdentifiersSchema, RESOURCE_FIELDS } from "./resource";
import { EncounterIdParamSchema, COMMON_SEARCH_PARAMS } from "./search-params";

export const ObservationIdentifierSchema = IdentifierSchema.extend({
  system: z
    .string()
    .regex(
      /^http:\/\/sys-ids\.kemkes\.go\.id\/observation\/.+$/,
      "Observation identifier.system must use http://sys-ids.kemkes.go.id/observation/{organization-ihs-number}",
    ),
  value: z.string().min(1),
});

export const ObservationStatusSchema = z.enum([
  "registered",
  "preliminary",
  "final",
  "amended",
  "corrected",
  "cancelled",
  "entered-in-error",
  "unknown",
]);

export const ObservationCodingSchema = z.object({
  system: z.string().min(1),
  version: z.string().optional(),
  code: z.string().min(1),
  display: z.string().optional(),
  userSelected: z.boolean().optional(),
});

export const ObservationRequiredCodeableConceptSchema = CodeableConceptSchema.extend({
  coding: z.array(ObservationCodingSchema).min(1),
});

export const ObservationQuantitySchema = z.object({
  value: z.number(),
  comparator: QuantityComparatorSchema.optional(),
  unit: z.string().optional(),
  system: z.string().optional(),
  code: z.string().optional(),
});

export const ObservationRangeSchema = z.object({
  low: ObservationQuantitySchema.optional(),
  high: ObservationQuantitySchema.optional(),
});

export const ObservationRatioSchema = z.object({
  numerator: ObservationQuantitySchema.optional(),
  denominator: ObservationQuantitySchema.optional(),
});

export const ObservationReferenceRangeSchema = z.object({
  low: ObservationQuantitySchema.optional(),
  high: ObservationQuantitySchema.optional(),
  type: CodeableConceptSchema.optional(),
  appliesTo: z.array(CodeableConceptSchema).optional(),
  age: ObservationRangeSchema.optional(),
  text: z.string().optional(),
});

export const ObservationComponentSchema = z.object({
  code: ObservationRequiredCodeableConceptSchema,
  valueQuantity: ObservationQuantitySchema.optional(),
  valueCodeableConcept: CodeableConceptSchema.optional(),
  valueString: z.string().optional(),
  valueBoolean: z.boolean().optional(),
  valueInteger: z.number().int().optional(),
  valueRange: ObservationRangeSchema.optional(),
  valueRatio: ObservationRatioSchema.optional(),
  valueSampledData: z.unknown().optional(),
  valueTime: z.string().optional(),
  valueDateTime: z.string().optional(),
  valuePeriod: PeriodSchema.optional(),
  dataAbsentReason: CodeableConceptSchema.optional(),
  interpretation: z.array(CodeableConceptSchema).optional(),
  referenceRange: z.array(ObservationReferenceRangeSchema).optional(),
});

export const ObservationNoteSchema = z.object({
  authorReference: ReferenceSchema.optional(),
  authorString: z.string().min(1).optional(),
  time: z.string().optional(),
  text: z.string().min(1),
});

export const ObservationSearchParamsSchema = z
  .object({
    ...COMMON_SEARCH_PARAMS,
    subject: z.string().min(1).optional(),
    encounter: EncounterIdParamSchema.optional(),
    code: z.string().min(1).optional(),
    performer: z.string().min(1).optional(),
    "based-on": z.guid().optional(),
  })
  .superRefine((value, ctx) => {
    const hasSubject = Boolean(value.subject);
    const hasEncounter = Boolean(value.encounter);
    const hasBasedOn = Boolean(value["based-on"]);

    if (hasBasedOn && !hasSubject) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Observation search with "based-on" also requires "subject"',
        path: ["subject"],
      });
      return;
    }

    if (hasSubject || hasEncounter) {
      return;
    }

    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message:
        'Use one Observation search mode: subject and/or encounter, or subject with "based-on"',
      path: ["subject"],
    });
  });

export const ObservationBaseSchema = z.object({
  resourceType: z.literal("Observation"),
  ...RESOURCE_FIELDS,
  identifier: createOfficialIdentifiersSchema(ObservationIdentifierSchema).optional(),
  basedOn: z.array(ReferenceSchema).optional(),
  partOf: z.array(ReferenceSchema).optional(),
  status: ObservationStatusSchema,
  category: z.array(CodeableConceptSchema).optional(),
  code: ObservationRequiredCodeableConceptSchema,
  subject: ReferenceSchema.optional(),
  focus: z.array(ReferenceSchema).optional(),
  encounter: ReferenceSchema.optional(),
  effectiveDateTime: z.string().optional(),
  effectivePeriod: PeriodSchema.optional(),
  effectiveTiming: z.unknown().optional(),
  effectiveInstant: z.string().optional(),
  issued: z.string().optional(),
  performer: z.array(ReferenceSchema).optional(),
  valueQuantity: ObservationQuantitySchema.optional(),
  valueCodeableConcept: CodeableConceptSchema.optional(),
  valueString: z.string().optional(),
  valueBoolean: z.boolean().optional(),
  valueInteger: z.number().int().optional(),
  valueRange: ObservationRangeSchema.optional(),
  valueRatio: ObservationRatioSchema.optional(),
  valueTime: z.string().optional(),
  valueDateTime: z.string().optional(),
  valuePeriod: PeriodSchema.optional(),
  valueSampledData: z.unknown().optional(),
  dataAbsentReason: CodeableConceptSchema.optional(),
  interpretation: z.array(CodeableConceptSchema).optional(),
  note: z.array(ObservationNoteSchema).optional(),
  bodySite: CodeableConceptSchema.optional(),
  method: CodeableConceptSchema.optional(),
  specimen: ReferenceSchema.optional(),
  device: ReferenceSchema.optional(),
  referenceRange: z.array(ObservationReferenceRangeSchema).optional(),
  hasMember: z.array(ReferenceSchema).optional(),
  derivedFrom: z.array(ReferenceSchema).optional(),
  component: z.array(ObservationComponentSchema).optional(),
});

// Drafts (builders may add the performer later).
export const ObservationDraftSchema = ObservationBaseSchema;

const KEMKES_TERMINOLOGY_SYSTEM = "http://terminology.kemkes.go.id";

// Facility figures, such as yearly drug needs and stock (Pelayanan Kefarmasian), describe no patient.
function isFacilityObservation(value: z.infer<typeof ObservationBaseSchema>): boolean {
  return (
    !value.subject &&
    !value.encounter &&
    value.code.coding.every((coding) => coding.system === KEMKES_TERMINOLOGY_SYSTEM) &&
    Boolean(
      value.category?.some((category) =>
        category.coding?.some((coding) => coding.code === "survey"),
      ),
    )
  );
}

// What client.observation.create/update send: the SATUSEHAT guides mark Observation.performer as
// mandatory. Stored resources are still read leniently.
export const ObservationCreateSchema = ObservationBaseSchema.superRefine((value, ctx) => {
  if (!value.performer?.length) {
    ctx.addIssue({
      code: "custom",
      message: "Observation.performer is required by SATUSEHAT",
      path: ["performer"],
    });
  }

  if (isFacilityObservation(value)) {
    return;
  }

  (["subject", "encounter"] as const).forEach((field) => {
    if (!value[field]) {
      ctx.addIssue({
        code: "custom",
        message: `Observation.${field} is required by SATUSEHAT`,
        path: [field],
      });
    }
  });
});

export const ObservationSchema = ObservationBaseSchema.extend({
  id: z.string().min(1),
  meta: MetaSchema.optional(),
  identifier: z.array(IdentifierSchema).optional(),
});

export const ObservationBundleSchema = createSearchBundleSchema(ObservationSchema);

export type ObservationIdentifier = z.infer<typeof ObservationIdentifierSchema>;
export type ObservationStatus = z.infer<typeof ObservationStatusSchema>;
export type ObservationCoding = z.infer<typeof ObservationCodingSchema>;
export type ObservationQuantity = z.infer<typeof ObservationQuantitySchema>;
export type ObservationRange = z.infer<typeof ObservationRangeSchema>;
export type ObservationReferenceRange = z.infer<typeof ObservationReferenceRangeSchema>;
export type ObservationComponent = z.infer<typeof ObservationComponentSchema>;
export type ObservationNote = z.infer<typeof ObservationNoteSchema>;
export type ObservationPatchOperation = ReplacePatchOperation;
export type ObservationPatchInput = ReplacePatchInput;
export type Observation = z.infer<typeof ObservationSchema>;
export type ObservationCreateInput = z.infer<typeof ObservationDraftSchema>;
export type ObservationSearchParams = z.infer<typeof ObservationSearchParamsSchema>;
export type ObservationSearchResponse = z.infer<typeof ObservationBundleSchema>;
