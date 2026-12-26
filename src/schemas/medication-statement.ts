import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  CodeableConceptSchema,
  IdentifierSchema,
  MetaSchema,
  PeriodSchema,
  ReferenceSchema,
} from "./data-types";
import type { ReplacePatchInput, ReplacePatchOperation } from "./patch";
import { ContainedResourceSchema, RESOURCE_FIELDS } from "./resource";
import { COMMON_SEARCH_PARAMS } from "./search-params";

export const MedicationStatementIdentifierSchema = IdentifierSchema.extend({
  value: z.string().min(1),
});

export const MedicationStatementStatusSchema = z.enum([
  "active",
  "completed",
  "entered-in-error",
  "intended",
  "stopped",
  "on-hold",
  "unknown",
  "not-taken",
]);

export const MedicationStatementNoteSchema = z.object({
  authorReference: ReferenceSchema.optional(),
  authorString: z.string().min(1).optional(),
  time: z.string().optional(),
  text: z.string().min(1),
});

export const MedicationStatementDosageSchema = z
  .object({
    sequence: z.number().int().positive().optional(),
    text: z.string().min(1).optional(),
    additionalInstruction: z.array(CodeableConceptSchema).optional(),
    patientInstruction: z.string().min(1).optional(),
    timing: z.unknown().optional(),
    asNeededBoolean: z.boolean().optional(),
    asNeededCodeableConcept: CodeableConceptSchema.optional(),
    site: CodeableConceptSchema.optional(),
    route: CodeableConceptSchema.optional(),
    method: CodeableConceptSchema.optional(),
    doseAndRate: z.array(z.unknown()).optional(),
    maxDosePerPeriod: z.unknown().optional(),
    maxDosePerAdministration: z.unknown().optional(),
    maxDosePerLifetime: z.unknown().optional(),
  })
  .passthrough();

export const MedicationStatementSearchParamsSchema = z
  .object({
    ...COMMON_SEARCH_PARAMS,
    subject: z.string().min(1).optional(),
    context: z.guid().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.subject || value.context) {
      return;
    }

    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Use at least one MedicationStatement search parameter: subject or context",
      path: ["subject"],
    });
  });

// Contained resources, for example the Medication referenced as "#id" by medicationReference
// when the drug came from the same facility (Ketentuan Pengisian Riwayat Pengobatan).
export const MedicationStatementContainedResourceSchema = ContainedResourceSchema;

const MedicationStatementBaseObjectSchema = z.object({
  resourceType: z.literal("MedicationStatement"),
  ...RESOURCE_FIELDS,
  contained: z.array(MedicationStatementContainedResourceSchema).optional(),
  identifier: z.array(MedicationStatementIdentifierSchema).optional(),
  basedOn: z.array(ReferenceSchema).optional(),
  partOf: z.array(ReferenceSchema).optional(),
  status: MedicationStatementStatusSchema,
  statusReason: z.array(CodeableConceptSchema).optional(),
  category: CodeableConceptSchema.optional(),
  medicationCodeableConcept: CodeableConceptSchema.optional(),
  medicationReference: ReferenceSchema.optional(),
  subject: ReferenceSchema,
  context: ReferenceSchema.optional(),
  effectiveDateTime: z.string().optional(),
  effectivePeriod: PeriodSchema.optional(),
  dateAsserted: z.string().optional(),
  informationSource: ReferenceSchema.optional(),
  derivedFrom: z.array(ReferenceSchema).optional(),
  reasonCode: z.array(CodeableConceptSchema).optional(),
  reasonReference: z.array(ReferenceSchema).optional(),
  note: z.array(MedicationStatementNoteSchema).optional(),
  dosage: z.array(MedicationStatementDosageSchema).optional(),
});

function validateMedicationStatementInvariants(
  value: z.infer<typeof MedicationStatementBaseObjectSchema>,
  ctx: z.RefinementCtx,
) {
  const hasMedicationCodeableConcept = Boolean(value.medicationCodeableConcept);
  const hasMedicationReference = Boolean(value.medicationReference);

  if (!hasMedicationCodeableConcept && !hasMedicationReference) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message:
        "MedicationStatement requires either medicationCodeableConcept or medicationReference",
      path: ["medicationReference"],
    });
  }

  if (hasMedicationCodeableConcept && hasMedicationReference) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message:
        "MedicationStatement accepts only one of medicationCodeableConcept or medicationReference",
      path: ["medicationReference"],
    });
  }

  const hasEffectiveDateTime = Boolean(value.effectiveDateTime);
  const hasEffectivePeriod = Boolean(value.effectivePeriod);

  if (hasEffectiveDateTime && hasEffectivePeriod) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "MedicationStatement accepts only one of effectiveDateTime or effectivePeriod",
      path: ["effectivePeriod"],
    });
  }
}

export const MedicationStatementCreateSchema = MedicationStatementBaseObjectSchema.superRefine(
  validateMedicationStatementInvariants,
);

export const MedicationStatementSchema = MedicationStatementBaseObjectSchema.extend({
  id: z.string().min(1),
  meta: MetaSchema.optional(),
}).superRefine(validateMedicationStatementInvariants);

export const MedicationStatementBundleSchema = createSearchBundleSchema(MedicationStatementSchema);

export type MedicationStatementIdentifier = z.infer<typeof MedicationStatementIdentifierSchema>;
export type MedicationStatementStatus = z.infer<typeof MedicationStatementStatusSchema>;
export type MedicationStatementNote = z.infer<typeof MedicationStatementNoteSchema>;
export type MedicationStatementDosage = z.infer<typeof MedicationStatementDosageSchema>;
export type MedicationStatementPatchOperation = ReplacePatchOperation;
export type MedicationStatementPatchInput = ReplacePatchInput;
export type MedicationStatement = z.infer<typeof MedicationStatementSchema>;
export type MedicationStatementCreateInput = z.infer<typeof MedicationStatementCreateSchema>;
export type MedicationStatementSearchParams = z.infer<typeof MedicationStatementSearchParamsSchema>;
export type MedicationStatementSearchResponse = z.infer<typeof MedicationStatementBundleSchema>;
