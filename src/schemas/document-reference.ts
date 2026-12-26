import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  AttachmentSchema,
  CodeableConceptSchema,
  CodingSchema,
  IdentifierSchema,
  LogicalReferenceSchema,
  PeriodSchema,
  ELEMENT_FIELDS,
} from "./data-types";
import { RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { createSearchParamsSchema } from "./search-params";

// Referensi dokumen, misalnya resep nasional.
export const DocumentReferenceRelatesToSchema = z.object({
  ...ELEMENT_FIELDS,
  code: z.enum(["replaces", "transforms", "signs", "appends"]).optional(),
  target: LogicalReferenceSchema.optional(),
});

export const DocumentReferenceContentSchema = z.object({
  ...ELEMENT_FIELDS,
  attachment: AttachmentSchema.optional(),
  format: CodingSchema.optional(),
});

export const DocumentReferenceContextSchema = z.object({
  ...ELEMENT_FIELDS,
  encounter: z.array(LogicalReferenceSchema).optional(),
  event: z.array(CodeableConceptSchema).optional(),
  period: PeriodSchema.optional(),
  facilityType: CodeableConceptSchema.optional(),
  practiceSetting: CodeableConceptSchema.optional(),
  sourcePatientInfo: LogicalReferenceSchema.optional(),
  related: z.array(LogicalReferenceSchema).optional(),
});

export const DocumentReferenceBaseSchema = z.object({
  resourceType: z.literal("DocumentReference"),
  ...RESOURCE_FIELDS,
  masterIdentifier: IdentifierSchema.optional(),
  identifier: z.array(IdentifierSchema).optional(),
  status: z.enum(["current", "superseded", "entered-in-error"]).optional(),
  docStatus: z.string().optional(),
  type: CodeableConceptSchema.optional(),
  category: z.array(CodeableConceptSchema).optional(),
  subject: LogicalReferenceSchema.optional(),
  date: z.string().optional(),
  author: z.array(LogicalReferenceSchema).optional(),
  authenticator: LogicalReferenceSchema.optional(),
  custodian: LogicalReferenceSchema.optional(),
  relatesTo: z.array(DocumentReferenceRelatesToSchema).optional(),
  description: z.string().optional(),
  securityLabel: z.array(CodeableConceptSchema).optional(),
  content: z.array(DocumentReferenceContentSchema).optional(),
  context: DocumentReferenceContextSchema.optional(),
});

/** Submitted DocumentReference: the mandatory elements of the SATUSEHAT guide are required.
 * `identifier` is marked mandatory on the portal, but official examples leave it out, so it is optional.
 */
export const DocumentReferenceCreateSchema = DocumentReferenceBaseSchema.required({ status: true });

export const DocumentReferenceSchema = DocumentReferenceBaseSchema.extend(STORED_RESOURCE_FIELDS);
export const DocumentReferenceBundleSchema = createSearchBundleSchema(DocumentReferenceSchema);

// SATUSEHAT ignores some filters it does not know and then returns records of other patients, so
// only the filters that were seen to work on staging are accepted.
export const DocumentReferenceSearchParamsSchema = createSearchParamsSchema("DocumentReference", {
  _id: z.string().min(1).optional(),
  identifier: z.string().min(1).optional(),
  subject: z.string().min(1).optional(),
  patient: z.string().min(1).optional(),
  encounter: z.string().min(1).optional(),
});

export type DocumentReference = z.infer<typeof DocumentReferenceSchema>;
export type DocumentReferenceCreateInput = z.infer<typeof DocumentReferenceCreateSchema>;
export type DocumentReferenceSearchParams = z.infer<typeof DocumentReferenceSearchParamsSchema>;
export type DocumentReferenceSearchResponse = z.infer<typeof DocumentReferenceBundleSchema>;
