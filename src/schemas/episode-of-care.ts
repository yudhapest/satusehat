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
import { createOfficialIdentifiersSchema, RESOURCE_FIELDS } from "./resource";
import { COMMON_SEARCH_PARAMS } from "./search-params";

export const EpisodeOfCareIdentifierSchema = IdentifierSchema.extend({
  system: z
    .string()
    .regex(
      /^http:\/\/sys-ids\.kemkes\.go\.id\/episode-of-care\/[^/]+\/?$/,
      "EpisodeOfCare identifier.system must use http://sys-ids.kemkes.go.id/episode-of-care/{organization-ihs-number}",
    )
    .optional(),
  value: z.string().min(1),
});

export const EpisodeOfCareStatusSchema = z.enum([
  "planned",
  "waitlist",
  "active",
  "onhold",
  "finished",
  "cancelled",
  "entered-in-error",
]);

export const EpisodeOfCareStatusHistorySchema = z.object({
  status: EpisodeOfCareStatusSchema,
  period: PeriodSchema.extend({
    start: z.string().min(1),
  }),
});

export const EpisodeOfCareDiagnosisSchema = z.object({
  condition: ReferenceSchema,
  role: CodeableConceptSchema.optional(),
  rank: z.number().int().positive().optional(),
});

export const EpisodeOfCareSearchParamsSchema = z
  .object({
    ...COMMON_SEARCH_PARAMS,
    subject: z.string().min(1).optional(),
    patient: z.string().min(1).optional(),
    organization: z.string().min(1).optional(),
    "care-manager": z.string().min(1).optional(),
    identifier: z.string().min(1).optional(),
    // One status, or several separated by commas ("waitlist,active").
    status: z
      .string()
      .refine(
        (value) =>
          value.split(",").every((status) => EpisodeOfCareStatusSchema.safeParse(status).success),
        `EpisodeOfCare status must be one or more of: ${EpisodeOfCareStatusSchema.options.join(", ")}`,
      )
      .optional(),
    type: z.string().min(1).optional(),
  })
  .superRefine((value, ctx) => {
    if (
      value.subject ||
      value.patient ||
      value.organization ||
      value["care-manager"] ||
      value.identifier ||
      value.status ||
      value.type
    ) {
      return;
    }

    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message:
        "Use at least one EpisodeOfCare search parameter: subject, patient, organization, care-manager, identifier, status, or type",
      path: ["subject"],
    });
  });

const EpisodeOfCareBaseObjectSchema = z.object({
  resourceType: z.literal("EpisodeOfCare"),
  ...RESOURCE_FIELDS,
  identifier: createOfficialIdentifiersSchema(EpisodeOfCareIdentifierSchema).optional(),
  status: EpisodeOfCareStatusSchema,
  statusHistory: z.array(EpisodeOfCareStatusHistorySchema).optional(),
  type: z.array(CodeableConceptSchema).optional(),
  diagnosis: z.array(EpisodeOfCareDiagnosisSchema).optional(),
  patient: ReferenceSchema,
  managingOrganization: ReferenceSchema.optional(),
  period: PeriodSchema.optional(),
  referralRequest: z.array(ReferenceSchema).optional(),
  careManager: ReferenceSchema.optional(),
  team: z.array(ReferenceSchema).optional(),
  account: z.array(ReferenceSchema).optional(),
});

export const EpisodeOfCareCreateSchema = EpisodeOfCareBaseObjectSchema;

export const EpisodeOfCareSchema = EpisodeOfCareBaseObjectSchema.extend({
  id: z.string().min(1),
  meta: MetaSchema.optional(),
  identifier: z.array(IdentifierSchema).optional(),
  patient: ReferenceSchema.optional(),
});

export const EpisodeOfCareBundleSchema = createSearchBundleSchema(EpisodeOfCareSchema);

export type EpisodeOfCareIdentifier = z.infer<typeof EpisodeOfCareIdentifierSchema>;
export type EpisodeOfCareStatus = z.infer<typeof EpisodeOfCareStatusSchema>;
export type EpisodeOfCareStatusHistory = z.infer<typeof EpisodeOfCareStatusHistorySchema>;
export type EpisodeOfCareDiagnosis = z.infer<typeof EpisodeOfCareDiagnosisSchema>;
export type EpisodeOfCarePatchOperation = ReplacePatchOperation;
export type EpisodeOfCarePatchInput = ReplacePatchInput;
export type EpisodeOfCare = z.infer<typeof EpisodeOfCareSchema>;
export type EpisodeOfCareCreateInput = z.infer<typeof EpisodeOfCareCreateSchema>;
export type EpisodeOfCareSearchParams = z.infer<typeof EpisodeOfCareSearchParamsSchema>;
export type EpisodeOfCareSearchResponse = z.infer<typeof EpisodeOfCareBundleSchema>;
