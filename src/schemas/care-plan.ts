import { z } from "zod";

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

export const CarePlanIdentifierSchema = IdentifierSchema.extend({
  value: z.string().min(1).optional(),
});

export const CarePlanStatusSchema = z.enum([
  "draft",
  "active",
  "on-hold",
  "revoked",
  "completed",
  "entered-in-error",
  "unknown",
]);

export const CarePlanIntentSchema = z.enum(["proposal", "plan", "order", "option"]);

export const CarePlanActivityStatusSchema = z.enum([
  "not-started",
  "scheduled",
  "in-progress",
  "on-hold",
  "completed",
  "cancelled",
  "stopped",
  "unknown",
  "entered-in-error",
]);

export const CarePlanQuantitySchema = z.object({
  value: z.union([z.number(), z.string()]),
  comparator: QuantityComparatorSchema.optional(),
  unit: z.string().optional(),
  system: z.string().optional(),
  code: z.string().optional(),
});

export const CarePlanAnnotationSchema = z.object({
  authorReference: ReferenceSchema.optional(),
  authorString: z.string().min(1).optional(),
  time: z.string().optional(),
  text: z.string().min(1),
});

export const CarePlanActivityDetailSchema = z.object({
  kind: z.string().min(1).optional(),
  instantiatesCanonical: z.array(z.string().min(1)).optional(),
  instantiatesUri: z.array(z.string().min(1)).optional(),
  code: CodeableConceptSchema.optional(),
  reasonCode: z.array(CodeableConceptSchema).optional(),
  reasonReference: z.array(ReferenceSchema).optional(),
  goal: z.array(ReferenceSchema).optional(),
  status: CarePlanActivityStatusSchema,
  statusReason: CodeableConceptSchema.optional(),
  doNotPerform: z.boolean().optional(),
  scheduledTiming: z.unknown().optional(),
  scheduledPeriod: PeriodSchema.optional(),
  scheduledString: z.string().min(1).optional(),
  location: ReferenceSchema.optional(),
  performer: z.array(ReferenceSchema).optional(),
  productCodeableConcept: CodeableConceptSchema.optional(),
  productReference: ReferenceSchema.optional(),
  dailyAmount: CarePlanQuantitySchema.optional(),
  quantity: CarePlanQuantitySchema.optional(),
  description: z.string().optional(),
});

export const CarePlanActivitySchema = z
  .object({
    outcomeCodeableConcept: z.array(CodeableConceptSchema).optional(),
    outcomeReference: z.array(ReferenceSchema).optional(),
    progress: z.array(CarePlanAnnotationSchema).optional(),
    reference: ReferenceSchema.optional(),
    detail: CarePlanActivityDetailSchema.optional(),
  })
  .superRefine((value, ctx) => {
    if (
      value.reference ||
      value.detail ||
      value.outcomeCodeableConcept?.length ||
      value.outcomeReference?.length ||
      value.progress?.length
    ) {
      return;
    }

    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'CarePlan.activity requires "reference", "detail", an outcome, or "progress"',
      path: ["detail"],
    });
  });

const CarePlanSearchParamsObjectSchema = z.strictObject({
  ...COMMON_SEARCH_PARAMS,
  patient: z.string().min(1).optional(),
  subject: z.string().min(1).optional(),
  category: z.string().min(1).optional(),
  encounter: z.guid().optional(),
});

export const CarePlanSearchParamsSchema = CarePlanSearchParamsObjectSchema.superRefine(
  (value, ctx) => {
    if (value.patient && value.subject) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Use only one CarePlan patient alias: "patient" or "subject"',
        path: ["subject"],
      });
      return;
    }

    if (value.patient || value.subject || value.encounter) {
      return;
    }

    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Use at least one CarePlan search parameter: patient, subject, or encounter",
      path: ["patient"],
    });
  },
);

export const CarePlanNormalizedSearchParamsSchema = z
  .object({
    ...COMMON_SEARCH_PARAMS,
    subject: z.string().min(1).optional(),
    category: z.string().min(1).optional(),
    encounter: z.guid().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.subject || value.encounter) {
      return;
    }

    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Use at least one CarePlan search parameter: subject or encounter",
      path: ["subject"],
    });
  });

const CarePlanBaseObjectSchema = z.object({
  resourceType: z.literal("CarePlan"),
  ...RESOURCE_FIELDS,
  identifier: z.array(CarePlanIdentifierSchema).optional(),
  instantiatesCanonical: z.array(z.string().min(1)).optional(),
  instantiatesUri: z.array(z.string().min(1)).optional(),
  basedOn: z.array(ReferenceSchema).optional(),
  replaces: z.array(ReferenceSchema).optional(),
  partOf: z.array(ReferenceSchema).optional(),
  status: CarePlanStatusSchema,
  intent: CarePlanIntentSchema,
  category: z.array(CodeableConceptSchema).min(1),
  title: z.string().optional(),
  description: z.string().optional(),
  subject: ReferenceSchema,
  encounter: ReferenceSchema.optional(),
  period: PeriodSchema.optional(),
  created: z.string().optional(),
  author: ReferenceSchema.optional(),
  contributor: z.array(ReferenceSchema).optional(),
  careTeam: z.array(ReferenceSchema).optional(),
  addresses: z.array(ReferenceSchema).optional(),
  supportingInfo: z.array(ReferenceSchema).optional(),
  goal: z.array(ReferenceSchema).optional(),
  activity: z.array(CarePlanActivitySchema).optional(),
  note: z.array(CarePlanAnnotationSchema).optional(),
});

export const CarePlanCreateSchema = CarePlanBaseObjectSchema;

export const CarePlanSchema = CarePlanBaseObjectSchema.extend({
  id: z.string().min(1),
  meta: MetaSchema.optional(),
  category: z.array(CodeableConceptSchema).optional(),
});

export const CarePlanBundleSchema = createSearchBundleSchema(CarePlanSchema);

export type CarePlanIdentifier = z.infer<typeof CarePlanIdentifierSchema>;
export type CarePlanStatus = z.infer<typeof CarePlanStatusSchema>;
export type CarePlanIntent = z.infer<typeof CarePlanIntentSchema>;
export type CarePlanActivityStatus = z.infer<typeof CarePlanActivityStatusSchema>;
export type CarePlanQuantity = z.infer<typeof CarePlanQuantitySchema>;
export type CarePlanAnnotation = z.infer<typeof CarePlanAnnotationSchema>;
export type CarePlanActivityDetail = z.infer<typeof CarePlanActivityDetailSchema>;
export type CarePlanActivity = z.infer<typeof CarePlanActivitySchema>;
export type CarePlanPatchOperation = ReplacePatchOperation;
export type CarePlanPatchInput = ReplacePatchInput;
export type CarePlan = z.infer<typeof CarePlanSchema>;
export type CarePlanCreateInput = z.infer<typeof CarePlanCreateSchema>;
export type CarePlanSearchParams = z.infer<typeof CarePlanSearchParamsSchema>;
export type CarePlanSearchResponse = z.infer<typeof CarePlanBundleSchema>;
