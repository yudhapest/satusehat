import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  AnnotationSchema,
  CodeableConceptSchema,
  IdentifierSchema,
  PeriodSchema,
  QuantitySchema,
  RangeSchema,
  ReferenceSchema,
} from "./data-types";
import type { ReplacePatchInput } from "./patch";
import { requireOneOf, RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { createSearchParamsSchema } from "./search-params";

// Permintaan alat kesehatan.
export const DeviceRequestBaseSchema = z.object({
  resourceType: z.literal("DeviceRequest"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  instantiatesCanonical: z.array(z.string().min(1)).optional(),
  instantiatesUri: z.array(z.string().min(1)).optional(),
  basedOn: z.array(ReferenceSchema).optional(),
  priorRequest: z.array(ReferenceSchema).optional(),
  groupIdentifier: IdentifierSchema.optional(),
  status: z
    .enum(["draft", "active", "on-hold", "revoked", "completed", "entered-in-error", "unknown"])
    .optional(),
  intent: z.enum([
    "proposal",
    "plan",
    "directive",
    "order",
    "original-order",
    "reflex-order",
    "filler-order",
    "instance-order",
    "option",
  ]),
  priority: z.enum(["routine", "urgent", "asap", "stat"]).optional(),
  codeReference: ReferenceSchema.optional(),
  codeCodeableConcept: CodeableConceptSchema.optional(),
  parameter: z
    .array(
      z.object({
        code: CodeableConceptSchema.optional(),
        valueCodeableConcept: CodeableConceptSchema.optional(),
        valueQuantity: QuantitySchema.optional(),
        valueRange: RangeSchema.optional(),
        valueBoolean: z.boolean().optional(),
      }),
    )
    .optional(),
  subject: ReferenceSchema,
  encounter: ReferenceSchema.optional(),
  occurrenceDateTime: z.string().optional(),
  occurrencePeriod: PeriodSchema.optional(),
  occurrenceTiming: z.unknown().optional(),
  authoredOn: z.string().optional(),
  requester: ReferenceSchema.optional(),
  performerType: CodeableConceptSchema.optional(),
  performer: ReferenceSchema.optional(),
  reasonCode: z.array(CodeableConceptSchema).optional(),
  reasonReference: z.array(ReferenceSchema).optional(),
  insurance: z.array(ReferenceSchema).optional(),
  supportingInfo: z.array(ReferenceSchema).optional(),
  note: z.array(AnnotationSchema).optional(),
  relevantHistory: z.array(ReferenceSchema).optional(),
});

// Elements the guide marks mandatory (*) but FHIR leaves optional are required on submission only.
export const DeviceRequestCreateSchema = DeviceRequestBaseSchema.extend({
  encounter: ReferenceSchema,
}).superRefine(requireOneOf("DeviceRequest", ["codeReference", "codeCodeableConcept"]));

export const DeviceRequestSchema = DeviceRequestBaseSchema.extend(STORED_RESOURCE_FIELDS);
export const DeviceRequestBundleSchema = createSearchBundleSchema(DeviceRequestSchema);

// Standard FHIR search parameters, not yet confirmed against the SATUSEHAT API.
export const DeviceRequestSearchParamsSchema = createSearchParamsSchema("DeviceRequest", {
  subject: z.string().min(1).optional(),
  encounter: z.string().min(1).optional(),
});

export type DeviceRequest = z.infer<typeof DeviceRequestSchema>;
export type DeviceRequestCreateInput = z.infer<typeof DeviceRequestCreateSchema>;
export type DeviceRequestPatchInput = ReplacePatchInput;
export type DeviceRequestSearchParams = z.infer<typeof DeviceRequestSearchParamsSchema>;
export type DeviceRequestSearchResponse = z.infer<typeof DeviceRequestBundleSchema>;
