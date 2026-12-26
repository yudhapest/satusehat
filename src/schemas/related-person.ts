import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  AttachmentSchema,
  CodeableConceptSchema,
  CodedConceptSchema,
  ContactPointSchema,
  FhirAddressSchema,
  HumanNameSchema,
  IdentifierSchema,
  LogicalReferenceSchema,
  PeriodSchema,
  ELEMENT_FIELDS,
} from "./data-types";
import { RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { createSearchParamsSchema } from "./search-params";

// Keluarga atau penanggung jawab pasien.
export const RelatedPersonCommunicationSchema = z.object({
  ...ELEMENT_FIELDS,
  language: CodeableConceptSchema.optional(),
  preferred: z.boolean().optional(),
});

export const RelatedPersonBaseSchema = z.object({
  resourceType: z.literal("RelatedPerson"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  active: z.boolean().optional(),
  patient: LogicalReferenceSchema.optional(),
  relationship: z.array(CodeableConceptSchema).optional(),
  name: z.array(HumanNameSchema).optional(),
  telecom: z.array(ContactPointSchema).optional(),
  gender: z.enum(["male", "female", "other", "unknown"]).optional(),
  birthDate: z.string().optional(),
  address: z.array(FhirAddressSchema).optional(),
  photo: z.array(AttachmentSchema).optional(),
  period: PeriodSchema.optional(),
  communication: z.array(RelatedPersonCommunicationSchema).optional(),
});

export const RelatedPersonCommunicationCreateSchema = RelatedPersonCommunicationSchema.extend({
  language: CodedConceptSchema,
});

/** Submitted RelatedPerson: the mandatory elements of the SATUSEHAT guide are required. */
export const RelatedPersonCreateSchema = RelatedPersonBaseSchema.required({ patient: true }).extend(
  {
    communication: z.array(RelatedPersonCommunicationCreateSchema).optional(),
  },
);

export const RelatedPersonSchema = RelatedPersonBaseSchema.extend(STORED_RESOURCE_FIELDS);
export const RelatedPersonBundleSchema = createSearchBundleSchema(RelatedPersonSchema);

// SATUSEHAT ignores some filters it does not know and then returns records of other patients, so
// only the filters that were seen to work on staging are accepted.
export const RelatedPersonSearchParamsSchema = createSearchParamsSchema("RelatedPerson", {
  _id: z.string().min(1).optional(),
  identifier: z.string().min(1).optional(),
  patient: z.string().min(1).optional(),
});

export type RelatedPerson = z.infer<typeof RelatedPersonSchema>;
export type RelatedPersonCreateInput = z.infer<typeof RelatedPersonCreateSchema>;
export type RelatedPersonSearchParams = z.infer<typeof RelatedPersonSearchParamsSchema>;
export type RelatedPersonSearchResponse = z.infer<typeof RelatedPersonBundleSchema>;
