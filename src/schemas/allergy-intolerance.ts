import { z } from "zod";

import {
  ALLERGY_INTOLERANCE_CLINICAL_STATUSES,
  ALLERGY_INTOLERANCE_VERIFICATION_STATUSES,
} from "../terminology/allergy-intolerance";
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
import { RESOURCE_FIELDS } from "./resource";
import { COMMON_SEARCH_PARAMS } from "./search-params";

export const AllergyIntoleranceIdentifierSchema = IdentifierSchema;

export const AllergyIntoleranceCodingSchema = z.object({
  system: z.string().min(1),
  version: z.string().optional(),
  code: z.string().min(1),
  display: z.string().optional(),
  userSelected: z.boolean().optional(),
});

export const AllergyIntoleranceRequiredCodeableConceptSchema = CodeableConceptSchema.extend({
  coding: z.array(AllergyIntoleranceCodingSchema).min(1),
});

export const AllergyIntoleranceQuantitySchema = z.object({
  value: z.number(),
  comparator: QuantityComparatorSchema.optional(),
  unit: z.string().optional(),
  system: z.string().optional(),
  code: z.string().optional(),
});

export const AllergyIntoleranceRangeSchema = z.object({
  low: AllergyIntoleranceQuantitySchema.optional(),
  high: AllergyIntoleranceQuantitySchema.optional(),
});

export const AllergyIntoleranceNoteSchema = z.object({
  authorReference: ReferenceSchema.optional(),
  authorString: z.string().min(1).optional(),
  time: z.string().optional(),
  text: z.string().min(1),
});

// A manifestation needs a coding or a text. The SATUSEHAT sandbox currently rejects every coding
// system on reaction.manifestation (RuleNumber 11149) and only accepts text.
export const AllergyIntoleranceManifestationSchema = CodeableConceptSchema.refine(
  (value) => (value.coding?.length ?? 0) > 0 || Boolean(value.text),
  "AllergyIntolerance.reaction.manifestation needs a coding or a text",
);

export const AllergyIntoleranceReactionSchema = z.object({
  substance: CodeableConceptSchema.optional(),
  manifestation: z.array(AllergyIntoleranceManifestationSchema).min(1),
  description: z.string().optional(),
  onset: z.string().optional(),
  severity: z.enum(["mild", "moderate", "severe"]).optional(),
  exposureRoute: CodeableConceptSchema.optional(),
  note: z.array(AllergyIntoleranceNoteSchema).optional(),
});

export const AllergyIntoleranceSearchParamsSchema = z
  .object({
    ...COMMON_SEARCH_PARAMS,
    patient: z.string().min(1).optional(),
    code: z.string().min(1).optional(),
  })
  .superRefine((value, ctx) => {
    if (!value.patient) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Use one AllergyIntolerance search mode: patient, or patient+code",
        path: ["patient"],
      });
    }
  });

export const AllergyIntoleranceBaseSchema = z.object({
  resourceType: z.literal("AllergyIntolerance"),
  ...RESOURCE_FIELDS,
  identifier: z.array(AllergyIntoleranceIdentifierSchema).optional(),
  clinicalStatus: AllergyIntoleranceRequiredCodeableConceptSchema.optional(),
  verificationStatus: AllergyIntoleranceRequiredCodeableConceptSchema.optional(),
  type: z.enum(["allergy", "intolerance"]).optional(),
  category: z
    .array(z.enum(["food", "medication", "environment", "biologic"]))
    .min(1)
    .optional(),
  criticality: z.enum(["low", "high", "unable-to-assess"]).optional(),
  code: AllergyIntoleranceRequiredCodeableConceptSchema,
  patient: ReferenceSchema,
  encounter: ReferenceSchema.optional(),
  onsetDateTime: z.string().optional(),
  onsetAge: AllergyIntoleranceQuantitySchema.optional(),
  onsetPeriod: PeriodSchema.optional(),
  onsetRange: AllergyIntoleranceRangeSchema.optional(),
  onsetString: z.string().optional(),
  recordedDate: z.string().optional(),
  recorder: ReferenceSchema.optional(),
  asserter: ReferenceSchema.optional(),
  lastOccurrence: z.string().optional(),
  note: z.array(AllergyIntoleranceNoteSchema).optional(),
  reaction: z.array(AllergyIntoleranceReactionSchema).optional(),
});

// The SATUSEHAT anamnesis guides (Rawat Jalan, IGD, Rawat Inap) mark category, encounter, and
// recorder as mandatory for Riwayat Alergi. Stored resources are still read leniently.
export const AllergyIntoleranceCreateSchema = AllergyIntoleranceBaseSchema.superRefine(
  (value, ctx) => {
    const required = [
      ["category", value.category?.length],
      ["encounter", value.encounter],
      ["recorder", value.recorder],
    ] as const;

    required.forEach(([field, present]) => {
      if (!present) {
        ctx.addIssue({
          code: "custom",
          message: `AllergyIntolerance.${field} is required by SATUSEHAT`,
          path: [field],
        });
      }
    });

    const statuses = [
      ["clinicalStatus", ALLERGY_INTOLERANCE_CLINICAL_STATUSES],
      ["verificationStatus", ALLERGY_INTOLERANCE_VERIFICATION_STATUSES],
    ] as const;

    statuses.forEach(([field, table]) => {
      const entries = Object.entries(table);
      const isOfficial = value[field]?.coding.some((coding) =>
        entries.some(([code, { system }]) => code === coding.code && system === coding.system),
      );

      if (value[field] && !isOfficial) {
        ctx.addIssue({
          code: "custom",
          message:
            `AllergyIntolerance.${field} must use ${entries[0]?.[1].system} with one of: ` +
            entries.map(([code]) => code).join(", "),
          path: [field, "coding"],
        });
      }
    });
  },
);

// Text-only concepts are valid FHIR, so one of them must not fail a whole search.
export const AllergyIntoleranceSchema = AllergyIntoleranceBaseSchema.extend({
  id: z.string().min(1),
  meta: MetaSchema.optional(),
  clinicalStatus: CodeableConceptSchema.optional(),
  verificationStatus: CodeableConceptSchema.optional(),
  code: CodeableConceptSchema,
});

export const AllergyIntoleranceBundleSchema = createSearchBundleSchema(AllergyIntoleranceSchema);

export type AllergyIntoleranceIdentifier = z.infer<typeof AllergyIntoleranceIdentifierSchema>;
export type AllergyIntoleranceCoding = z.infer<typeof AllergyIntoleranceCodingSchema>;
export type AllergyIntoleranceQuantity = z.infer<typeof AllergyIntoleranceQuantitySchema>;
export type AllergyIntoleranceRange = z.infer<typeof AllergyIntoleranceRangeSchema>;
export type AllergyIntoleranceNote = z.infer<typeof AllergyIntoleranceNoteSchema>;
export type AllergyIntoleranceReaction = z.infer<typeof AllergyIntoleranceReactionSchema>;
export type AllergyIntolerancePatchOperation = ReplacePatchOperation;
export type AllergyIntolerancePatchInput = ReplacePatchInput;
export type AllergyIntolerance = z.infer<typeof AllergyIntoleranceSchema>;
export type AllergyIntoleranceCreateInput = z.infer<typeof AllergyIntoleranceCreateSchema>;
/** A new payload, or a stored allergy read with getById/search. Validated like create. */
export type AllergyIntoleranceUpdateInput = AllergyIntoleranceCreateInput | AllergyIntolerance;
export type AllergyIntoleranceSearchParams = z.infer<typeof AllergyIntoleranceSearchParamsSchema>;
export type AllergyIntoleranceSearchResponse = z.infer<typeof AllergyIntoleranceBundleSchema>;
