import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  AnnotationSchema,
  AttachmentSchema,
  CodeableConceptSchema,
  IdentifierSchema,
  LogicalReferenceSchema,
  ELEMENT_FIELDS,
} from "./data-types";
import { RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { createSearchParamsSchema } from "./search-params";

// Komunikasi.
export const CommunicationPayloadSchema = z.object({
  ...ELEMENT_FIELDS,
  contentString: z.string().optional(),
  contentAttachment: AttachmentSchema.optional(),
  contentReference: LogicalReferenceSchema.optional(),
});

export const CommunicationBaseSchema = z.object({
  resourceType: z.literal("Communication"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  instantiatesCanonical: z.array(z.string()).optional(),
  instantiatesUri: z.array(z.string()).optional(),
  basedOn: z.array(LogicalReferenceSchema).optional(),
  partOf: z.array(LogicalReferenceSchema).optional(),
  inResponseTo: z.array(LogicalReferenceSchema).optional(),
  status: z.string().optional(),
  statusReason: CodeableConceptSchema.optional(),
  category: z.array(CodeableConceptSchema).optional(),
  priority: z.string().optional(),
  medium: z.array(CodeableConceptSchema).optional(),
  subject: LogicalReferenceSchema.optional(),
  topic: CodeableConceptSchema.optional(),
  about: z.array(LogicalReferenceSchema).optional(),
  encounter: LogicalReferenceSchema.optional(),
  sent: z.string().optional(),
  received: z.string().optional(),
  recipient: z.array(LogicalReferenceSchema).optional(),
  sender: LogicalReferenceSchema.optional(),
  reasonCode: z.array(CodeableConceptSchema).optional(),
  reasonReference: z.array(LogicalReferenceSchema).optional(),
  payload: z.array(CommunicationPayloadSchema).optional(),
  note: z.array(AnnotationSchema).optional(),
});

/** Submitted Communication: the mandatory elements of the SATUSEHAT guide are required. */
export const CommunicationCreateSchema = CommunicationBaseSchema.required({ status: true });

export const CommunicationSchema = CommunicationBaseSchema.extend(STORED_RESOURCE_FIELDS);
export const CommunicationBundleSchema = createSearchBundleSchema(CommunicationSchema);

// SATUSEHAT ignores some filters it does not know and then returns records of other patients, so
// only the filters that were seen to work on staging are accepted.
export const CommunicationSearchParamsSchema = createSearchParamsSchema("Communication", {
  _id: z.string().min(1).optional(),
  identifier: z.string().min(1).optional(),
  subject: z.string().min(1).optional(),
  patient: z.string().min(1).optional(),
  encounter: z.string().min(1).optional(),
  "based-on": z.string().min(1).optional(),
  sender: z.string().min(1).optional(),
});

export type Communication = z.infer<typeof CommunicationSchema>;
export type CommunicationCreateInput = z.infer<typeof CommunicationCreateSchema>;
export type CommunicationSearchParams = z.infer<typeof CommunicationSearchParamsSchema>;
export type CommunicationSearchResponse = z.infer<typeof CommunicationBundleSchema>;
