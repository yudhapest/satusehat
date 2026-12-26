import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  AttachmentSchema,
  CodeableConceptSchema,
  CodingSchema,
  IdentifierSchema,
  LogicalReferenceSchema,
  NestedElementSchema,
  PeriodSchema,
  ELEMENT_FIELDS,
} from "./data-types";
import { RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { createSearchParamsSchema } from "./search-params";

// Persetujuan pasien.
export const ConsentPolicySchema = z.object({
  ...ELEMENT_FIELDS,
  authority: z.string().optional(),
  uri: z.string().optional(),
});

export const ConsentVerificationSchema = z.object({
  ...ELEMENT_FIELDS,
  verified: z.boolean().optional(),
  verifiedWith: LogicalReferenceSchema.optional(),
  verificationDate: z.string().optional(),
});

export const ConsentActorSchema = z.object({
  ...ELEMENT_FIELDS,
  role: CodeableConceptSchema.optional(),
  reference: LogicalReferenceSchema.optional(),
});

export const ConsentDataSchema = z.object({
  ...ELEMENT_FIELDS,
  meaning: z.enum(["instance", "related", "dependents", "authoredby"]).optional(),
  reference: LogicalReferenceSchema.optional(),
});

export const ConsentProvisionSchema = z.object({
  ...ELEMENT_FIELDS,
  type: z.enum(["deny", "permit"]).optional(),
  period: PeriodSchema.optional(),
  actor: z.array(ConsentActorSchema).optional(),
  action: z.array(CodeableConceptSchema).optional(),
  securityLabel: z.array(CodingSchema).optional(),
  purpose: z.array(CodingSchema).optional(),
  class: z.array(CodingSchema).optional(),
  code: z.array(CodeableConceptSchema).optional(),
  dataPeriod: PeriodSchema.optional(),
  data: z.array(ConsentDataSchema).optional(),
  provision: z.array(NestedElementSchema).optional(),
});

export const ConsentBaseSchema = z.object({
  resourceType: z.literal("Consent"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  status: z
    .enum(["draft", "proposed", "active", "rejected", "inactive", "entered-in-error"])
    .optional(),
  scope: CodeableConceptSchema.optional(),
  category: z.array(CodeableConceptSchema).optional(),
  patient: LogicalReferenceSchema.optional(),
  dateTime: z.string().optional(),
  performer: z.array(LogicalReferenceSchema).optional(),
  organization: z.array(LogicalReferenceSchema).optional(),
  sourceAttachment: AttachmentSchema.optional(),
  sourceReference: LogicalReferenceSchema.optional(),
  policy: z.array(ConsentPolicySchema).optional(),
  policyRule: CodeableConceptSchema.optional(),
  verification: z.array(ConsentVerificationSchema).optional(),
  provision: ConsentProvisionSchema.optional(),
});

export const ConsentPolicyCreateSchema = ConsentPolicySchema.required({ uri: true });

export const ConsentVerificationCreateSchema = ConsentVerificationSchema.required({
  verified: true,
});

export const ConsentActorCreateSchema = ConsentActorSchema.required({
  role: true,
  reference: true,
});

export const ConsentDataCreateSchema = ConsentDataSchema.required({
  meaning: true,
  reference: true,
});

export const ConsentProvisionCreateSchema = ConsentProvisionSchema.extend({
  actor: z.array(ConsentActorCreateSchema).optional(),
  data: z.array(ConsentDataCreateSchema).optional(),
});

/** Submitted Consent: the mandatory elements of the SATUSEHAT guide are required.
 * `identifier` is marked mandatory on the portal, but official examples leave it out, so it is optional.
 */
export const ConsentCreateSchema = ConsentBaseSchema.required({ status: true, scope: true }).extend(
  {
    category: z.array(CodeableConceptSchema).min(1),
    policy: z.array(ConsentPolicyCreateSchema).min(1),
    verification: z.array(ConsentVerificationCreateSchema).optional(),
    provision: ConsentProvisionCreateSchema.optional(),
  },
);

export const ConsentSchema = ConsentBaseSchema.extend(STORED_RESOURCE_FIELDS);
export const ConsentBundleSchema = createSearchBundleSchema(ConsentSchema);

// SATUSEHAT ignores some filters it does not know and then returns records of other patients, so
// only the filters that were seen to work on staging are accepted.
export const ConsentSearchParamsSchema = createSearchParamsSchema("Consent", {
  _id: z.string().min(1).optional(),
  identifier: z.string().min(1).optional(),
  patient: z.string().min(1).optional(),
});

export type Consent = z.infer<typeof ConsentSchema>;
export type ConsentCreateInput = z.infer<typeof ConsentCreateSchema>;
export type ConsentSearchParams = z.infer<typeof ConsentSearchParamsSchema>;
export type ConsentSearchResponse = z.infer<typeof ConsentBundleSchema>;
