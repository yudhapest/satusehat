import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  CodeableConceptSchema,
  ContactPointSchema,
  IdentifierSchema,
  MetaSchema,
  PeriodSchema,
  ReferenceSchema,
} from "./data-types";
import type { ReplacePatchInput, ReplacePatchOperation } from "./patch";
import { RESOURCE_FIELDS } from "./resource";
import { COMMON_SEARCH_PARAMS } from "./search-params";

export const PractitionerRoleAvailableTimeSchema = z.object({
  daysOfWeek: z
    .array(z.enum(["mon", "tue", "wed", "thu", "fri", "sat", "sun"]))
    .min(1)
    .optional(),
  allDay: z.boolean().optional(),
  availableStartTime: z.string().optional(),
  availableEndTime: z.string().optional(),
});

export const PractitionerRoleNotAvailableSchema = z.object({
  description: z.string().min(1),
  during: PeriodSchema.optional(),
});

export const PractitionerRoleSearchParamsSchema = z
  .object({
    ...COMMON_SEARCH_PARAMS,
    practitioner: z.string().min(1).optional(),
    organization: z.string().min(1).optional(),
    identifier: z.string().min(1).optional(),
  })
  .superRefine((value, ctx) => {
    if (!value.practitioner && !value.identifier) {
      ctx.addIssue({
        code: "custom",
        message: "Use at least one PractitionerRole search parameter: practitioner or identifier",
        path: ["practitioner"],
      });
    }
  });

export const PractitionerRoleBaseSchema = z.object({
  resourceType: z.literal("PractitionerRole"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  active: z.boolean().optional(),
  period: PeriodSchema.optional(),
  practitioner: ReferenceSchema.optional(),
  organization: ReferenceSchema.optional(),
  code: z.array(CodeableConceptSchema).optional(),
  specialty: z.array(CodeableConceptSchema).optional(),
  location: z.array(ReferenceSchema).optional(),
  healthcareService: z.array(ReferenceSchema).optional(),
  telecom: z.array(ContactPointSchema).optional(),
  availableTime: z.array(PractitionerRoleAvailableTimeSchema).optional(),
  notAvailable: z.array(PractitionerRoleNotAvailableSchema).optional(),
  availabilityExceptions: z.string().min(1).optional(),
  endpoint: z.array(ReferenceSchema).optional(),
});

export const PractitionerRoleCreateSchema = PractitionerRoleBaseSchema;

export const PractitionerRoleSchema = PractitionerRoleBaseSchema.extend({
  id: z.string().min(1),
  meta: MetaSchema.optional(),
});

export const PractitionerRoleBundleSchema = createSearchBundleSchema(PractitionerRoleSchema);

export type PractitionerRoleAvailableTime = z.infer<typeof PractitionerRoleAvailableTimeSchema>;
export type PractitionerRoleNotAvailable = z.infer<typeof PractitionerRoleNotAvailableSchema>;
export type PractitionerRolePatchOperation = ReplacePatchOperation;
export type PractitionerRolePatchInput = ReplacePatchInput;
export type PractitionerRole = z.infer<typeof PractitionerRoleSchema>;
export type PractitionerRoleCreateInput = z.infer<typeof PractitionerRoleCreateSchema>;
export type PractitionerRoleSearchParams = z.infer<typeof PractitionerRoleSearchParamsSchema>;
export type PractitionerRoleSearchResponse = z.infer<typeof PractitionerRoleBundleSchema>;
