import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  AttachmentSchema,
  CodeableConceptSchema,
  ContactPointSchema,
  FhirAddressSchema,
  HumanNameSchema,
  IdentifierSchema,
  LogicalReferenceSchema,
  PeriodSchema,
  ELEMENT_FIELDS,
} from "./data-types";
import { requireOneOf, RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { COMMON_SEARCH_PARAMS } from "./search-params";

// Pasien.
export const PatientIdentifierSchema = IdentifierSchema;

export const PatientContactSchema = z.object({
  ...ELEMENT_FIELDS,
  relationship: z.array(CodeableConceptSchema).optional(),
  name: HumanNameSchema.optional(),
  telecom: z.array(ContactPointSchema).optional(),
  address: FhirAddressSchema.optional(),
  gender: z.enum(["male", "female", "other", "unknown"]).optional(),
  organization: LogicalReferenceSchema.optional(),
  period: PeriodSchema.optional(),
});

export const PatientCommunicationSchema = z.object({
  ...ELEMENT_FIELDS,
  language: CodeableConceptSchema.optional(),
  preferred: z.boolean().optional(),
});

export const PatientLinkSchema = z.object({
  ...ELEMENT_FIELDS,
  other: LogicalReferenceSchema.optional(),
  type: z.enum(["replaced-by", "replaces", "refer", "seealso"]).optional(),
});

export const PatientBaseSchema = z.object({
  resourceType: z.literal("Patient"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  active: z.boolean().optional(),
  name: z.array(HumanNameSchema).optional(),
  telecom: z.array(ContactPointSchema).optional(),
  gender: z.enum(["male", "female", "other", "unknown"]).optional(),
  birthDate: z.string().optional(),
  /** Holds the patient-birthTime extension. */
  _birthDate: z.object(ELEMENT_FIELDS).optional(),
  deceasedBoolean: z.boolean().optional(),
  deceasedDateTime: z.string().optional(),
  address: z.array(FhirAddressSchema).optional(),
  maritalStatus: CodeableConceptSchema.optional(),
  multipleBirthBoolean: z.boolean().optional(),
  multipleBirthInteger: z.number().int().optional(),
  photo: z.array(AttachmentSchema).optional(),
  contact: z.array(PatientContactSchema).optional(),
  communication: z.array(PatientCommunicationSchema).optional(),
  generalPractitioner: z.array(LogicalReferenceSchema).optional(),
  managingOrganization: LogicalReferenceSchema.optional(),
  link: z.array(PatientLinkSchema).optional(),
});

export const PatientCommunicationCreateSchema = PatientCommunicationSchema.required({
  language: true,
});

export const PatientLinkCreateSchema = PatientLinkSchema.required({ other: true, type: true });

/** Submitted Patient: the mandatory elements of the SATUSEHAT guide are required. */
export const PatientCreateSchema = PatientBaseSchema.extend({
  identifier: z.array(IdentifierSchema).min(1),
  name: z.array(HumanNameSchema).min(1),
  communication: z.array(PatientCommunicationCreateSchema).optional(),
  link: z.array(PatientLinkCreateSchema).optional(),
}).superRefine(requireOneOf("Patient", ["multipleBirthBoolean", "multipleBirthInteger"]));

export const PatientSchema = PatientBaseSchema.extend(STORED_RESOURCE_FIELDS);

/** JSON Patch body for Patient. The official examples guard a change with a `test` operation. */
export const PatientPatchSchema = z
  .array(
    z.object({
      op: z.enum(["test", "add", "replace"]),
      path: z.string().min(1),
      value: z.unknown(),
    }),
  )
  .min(1);

export const PatientSearchParamsSchema = z
  .object({
    ...COMMON_SEARCH_PARAMS,
    identifier: z
      .string()
      .regex(
        /^https:\/\/fhir\.kemkes\.go\.id\/id\/(nik|nik-ibu)\|.+$/,
        "Invalid SATUSEHAT identifier format",
      )
      .optional(),
    name: z.string().min(3).optional(),
    birthdate: z
      .string()
      .regex(/^\d{4}(-\d{2}){0,2}$/, "birthdate must use YYYY, YYYY-MM, or YYYY-MM-DD format")
      .optional(),
    gender: z.enum(["male", "female"]).optional(),
    nik: z
      .string()
      .regex(/^\d{16}$/, "nik must contain 16 digits")
      .optional(),
  })
  .superRefine((value, ctx) => {
    const hasIdentifier = Boolean(value.identifier);
    const hasNameBirthdateNik = Boolean(value.name && value.birthdate && value.nik);
    const hasNameBirthdateGender = Boolean(value.name && value.birthdate && value.gender);

    if (hasIdentifier || hasNameBirthdateNik || hasNameBirthdateGender) {
      return;
    }

    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message:
        "Use one SATUSEHAT patient search mode: identifier, name+birthdate+nik, or name+birthdate+gender",
      path: ["identifier"],
    });
  });

export const PatientBundleSchema = createSearchBundleSchema(PatientSchema);

export type PatientIdentifier = z.infer<typeof PatientIdentifierSchema>;
export type Patient = z.infer<typeof PatientSchema>;
export type PatientCreateInput = z.infer<typeof PatientCreateSchema>;
export type PatientPatchInput = z.infer<typeof PatientPatchSchema>;
export type PatientSearchParams = z.infer<typeof PatientSearchParamsSchema>;
export type PatientSearchResponse = z.infer<typeof PatientBundleSchema>;
