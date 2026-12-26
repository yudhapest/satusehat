import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  AnnotationSchema,
  AttachmentSchema,
  CodeableConceptSchema,
  IdentifierSchema,
  LogicalReferenceSchema,
  PeriodSchema,
  ELEMENT_FIELDS,
} from "./data-types";
import { RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { createSearchParamsSchema } from "./search-params";

// Permintaan komunikasi.
export const CommunicationRequestPayloadSchema = z.object({
  ...ELEMENT_FIELDS,
  contentString: z.string().optional(),
  contentAttachment: AttachmentSchema.optional(),
  contentReference: LogicalReferenceSchema.optional(),
});

export const CommunicationRequestBaseSchema = z.object({
  resourceType: z.literal("CommunicationRequest"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  basedOn: z.array(LogicalReferenceSchema).optional(),
  replaces: z.array(LogicalReferenceSchema).optional(),
  groupIdentifier: IdentifierSchema.optional(),
  status: z.string().optional(),
  statusReason: CodeableConceptSchema.optional(),
  category: z.array(CodeableConceptSchema).optional(),
  priority: z.string().optional(),
  doNotPerform: z.boolean().optional(),
  medium: z.array(CodeableConceptSchema).optional(),
  subject: LogicalReferenceSchema.optional(),
  about: z.array(LogicalReferenceSchema).optional(),
  encounter: LogicalReferenceSchema.optional(),
  payload: z.array(CommunicationRequestPayloadSchema).optional(),
  occurrenceDateTime: z.string().optional(),
  occurrencePeriod: PeriodSchema.optional(),
  authoredOn: z.string().optional(),
  requester: LogicalReferenceSchema.optional(),
  recipient: z.array(LogicalReferenceSchema).optional(),
  sender: LogicalReferenceSchema.optional(),
  reasonCode: z.array(CodeableConceptSchema).optional(),
  reasonReference: z.array(LogicalReferenceSchema).optional(),
  note: z.array(AnnotationSchema).optional(),
});

/** Submitted CommunicationRequest: the mandatory elements of the SATUSEHAT guide are required. */
export const CommunicationRequestCreateSchema = CommunicationRequestBaseSchema.required({
  status: true,
});

export const CommunicationRequestSchema =
  CommunicationRequestBaseSchema.extend(STORED_RESOURCE_FIELDS);
export const CommunicationRequestBundleSchema = createSearchBundleSchema(
  CommunicationRequestSchema,
);

// SATUSEHAT ignores some filters it does not know and then returns records of other patients, so
// only the filters that were seen to work on staging are accepted.
export const CommunicationRequestSearchParamsSchema = createSearchParamsSchema(
  "CommunicationRequest",
  {
    _id: z.string().min(1).optional(),
    identifier: z.string().min(1).optional(),
    subject: z.string().min(1).optional(),
    patient: z.string().min(1).optional(),
    encounter: z.string().min(1).optional(),
    sender: z.string().min(1).optional(),
  },
);

export type CommunicationRequest = z.infer<typeof CommunicationRequestSchema>;
export type CommunicationRequestCreateInput = z.infer<typeof CommunicationRequestCreateSchema>;
export type CommunicationRequestSearchParams = z.infer<
  typeof CommunicationRequestSearchParamsSchema
>;
export type CommunicationRequestSearchResponse = z.infer<typeof CommunicationRequestBundleSchema>;
