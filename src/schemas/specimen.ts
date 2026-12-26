import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  CodeableConceptSchema,
  ContactPointSchema,
  IdentifierSchema,
  MetaSchema,
  PeriodSchema,
  QuantityComparatorSchema,
  ReferenceSchema,
  ResourceExtensionSchema,
} from "./data-types";
import type { ReplacePatchInput, ReplacePatchOperation } from "./patch";
import { createOfficialIdentifiersSchema, RESOURCE_FIELDS } from "./resource";
import { COMMON_SEARCH_PARAMS } from "./search-params";

export const SpecimenIdentifierSchema = IdentifierSchema.extend({
  system: z
    .string()
    .regex(
      /^http:\/\/sys-ids\.kemkes\.go\.id\/specimen\/.+$/,
      "Specimen identifier.system must use http://sys-ids.kemkes.go.id/specimen/{organization-ihs-number}",
    ),
  value: z.string().min(1),
});

export const SpecimenStatusSchema = z.enum([
  "available",
  "unavailable",
  "unsatisfactory",
  "entered-in-error",
]);

export const SpecimenCodingSchema = z.object({
  system: z.string().min(1),
  version: z.string().optional(),
  code: z.string().min(1),
  display: z.string().optional(),
  userSelected: z.boolean().optional(),
});

export const SpecimenRequiredCodeableConceptSchema = CodeableConceptSchema.extend({
  coding: z.array(SpecimenCodingSchema).min(1),
});

export const SpecimenQuantitySchema = z.object({
  value: z.number(),
  comparator: QuantityComparatorSchema.optional(),
  unit: z.string().optional(),
  system: z.string().optional(),
  code: z.string().optional(),
});

export const SpecimenNoteSchema = z.object({
  authorReference: ReferenceSchema.optional(),
  authorString: z.string().min(1).optional(),
  time: z.string().optional(),
  text: z.string().min(1),
});

export const SpecimenContactDetailSchema = z.object({
  name: z.string().min(1).optional(),
  telecom: z.array(ContactPointSchema).optional(),
});

export const SpecimenCollectionSchema = z.object({
  extension: z.array(ResourceExtensionSchema).optional(),
  collector: ReferenceSchema.optional(),
  collectedDateTime: z.string().optional(),
  collectedPeriod: PeriodSchema.optional(),
  duration: SpecimenQuantitySchema.optional(),
  quantity: SpecimenQuantitySchema.optional(),
  method: CodeableConceptSchema.optional(),
  bodySite: CodeableConceptSchema.optional(),
  fastingStatusCodeableConcept: CodeableConceptSchema.optional(),
  fastingStatusDuration: SpecimenQuantitySchema.optional(),
});

export const SpecimenProcessingSchema = z.object({
  description: z.string().min(1).optional(),
  procedure: CodeableConceptSchema.optional(),
  additive: z.array(ReferenceSchema).optional(),
  timeDateTime: z.string().optional(),
  timePeriod: PeriodSchema.optional(),
});

export const SpecimenContainerSchema = z.object({
  identifier: z.array(IdentifierSchema).optional(),
  description: z.string().min(1).optional(),
  type: CodeableConceptSchema.optional(),
  capacity: SpecimenQuantitySchema.optional(),
  specimenQuantity: SpecimenQuantitySchema.optional(),
  additiveCodeableConcept: CodeableConceptSchema.optional(),
  additiveReference: ReferenceSchema.optional(),
});

export const SpecimenExtensionSchema = z.object({
  url: z.string().min(1),
  valueDateTime: z.string().optional(),
  valueContactDetail: SpecimenContactDetailSchema.optional(),
  valueReference: ReferenceSchema.optional(),
});

export const SpecimenSearchParamsSchema = z
  .object({
    ...COMMON_SEARCH_PARAMS,
    subject: z.string().min(1).optional(),
    request: z.string().min(1).optional(),
    identifier: z.string().min(1).optional(),
    collector: z.string().min(1).optional(),
    collected: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Specimen collected must use YYYY-MM-DD")
      .optional(),
  })
  .superRefine((value, ctx) => {
    if (!value.subject) {
      if (value.collector || value.collected) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Specimen search with "collector" or "collected" also requires "subject"',
          path: ["subject"],
        });
        return;
      }

      if (value.request || value.identifier) {
        return;
      }

      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          'Use one Specimen search mode: request, identifier, subject, subject with "collector", or subject with "collected"',
        path: ["subject"],
      });
      return;
    }

    if (value.collector && value.collected) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Use only one Specimen refinement parameter: "collector" or "collected"',
        path: ["collector"],
      });
    }
  });

export const SpecimenBaseSchema = z.object({
  resourceType: z.literal("Specimen"),
  ...RESOURCE_FIELDS,
  identifier: createOfficialIdentifiersSchema(SpecimenIdentifierSchema).optional(),
  accessionIdentifier: IdentifierSchema.optional(),
  status: SpecimenStatusSchema,
  type: SpecimenRequiredCodeableConceptSchema,
  subject: ReferenceSchema,
  receivedTime: z.string().optional(),
  parent: z.array(ReferenceSchema).optional(),
  request: z.array(ReferenceSchema).optional(),
  collection: SpecimenCollectionSchema.optional(),
  processing: z.array(SpecimenProcessingSchema).optional(),
  container: z.array(SpecimenContainerSchema).optional(),
  condition: z.array(CodeableConceptSchema).optional(),
  note: z.array(SpecimenNoteSchema).optional(),
  extension: z.array(SpecimenExtensionSchema).optional(),
});

export const SpecimenCreateSchema = SpecimenBaseSchema;

export const SpecimenSchema = SpecimenBaseSchema.extend({
  id: z.string().min(1),
  meta: MetaSchema.optional(),
  identifier: z.array(IdentifierSchema).optional(),
  status: SpecimenStatusSchema.optional(),
});

export const SpecimenBundleSchema = createSearchBundleSchema(SpecimenSchema);

export type SpecimenIdentifier = z.infer<typeof SpecimenIdentifierSchema>;
export type SpecimenStatus = z.infer<typeof SpecimenStatusSchema>;
export type SpecimenCoding = z.infer<typeof SpecimenCodingSchema>;
export type SpecimenQuantity = z.infer<typeof SpecimenQuantitySchema>;
export type SpecimenNote = z.infer<typeof SpecimenNoteSchema>;
export type SpecimenContactDetail = z.infer<typeof SpecimenContactDetailSchema>;
export type SpecimenCollection = z.infer<typeof SpecimenCollectionSchema>;
export type SpecimenProcessing = z.infer<typeof SpecimenProcessingSchema>;
export type SpecimenContainer = z.infer<typeof SpecimenContainerSchema>;
export type SpecimenExtension = z.infer<typeof SpecimenExtensionSchema>;
export type SpecimenPatchOperation = ReplacePatchOperation;
export type SpecimenPatchInput = ReplacePatchInput;
export type Specimen = z.infer<typeof SpecimenSchema>;
export type SpecimenCreateInput = z.infer<typeof SpecimenCreateSchema>;
export type SpecimenSearchParams = z.infer<typeof SpecimenSearchParamsSchema>;
export type SpecimenSearchResponse = z.infer<typeof SpecimenBundleSchema>;
