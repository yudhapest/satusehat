import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  AnnotationSchema,
  CodeableConceptSchema,
  IdentifierSchema,
  QuantitySchema,
  ReferenceSchema,
} from "./data-types";
import type { ReplacePatchInput } from "./patch";
import { RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { createSearchParamsSchema } from "./search-params";

// Pengeluaran alat kesehatan. FHIR R4 has no DeviceDispense, so this follows the SATUSEHAT guide;
// cardinalities the guide does not state are taken from FHIR R5.
export const DeviceDispenseBaseSchema = z.object({
  resourceType: z.literal("DeviceDispense"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  basedOn: z.array(ReferenceSchema).optional(),
  partOf: z.array(ReferenceSchema).optional(),
  status: z.enum([
    "preparation",
    "in-progress",
    "cancelled",
    "on-hold",
    "completed",
    "entered-in-error",
    "stopped",
    "declined",
    "unknown",
  ]),
  statusReason: CodeableConceptSchema.optional(),
  category: z.array(CodeableConceptSchema).optional(),
  device: ReferenceSchema,
  subject: ReferenceSchema,
  receiver: ReferenceSchema.optional(),
  context: ReferenceSchema.optional(),
  supportingInformation: z.array(ReferenceSchema).optional(),
  performer: z
    .array(z.object({ function: CodeableConceptSchema.optional(), actor: ReferenceSchema }))
    .optional(),
  location: ReferenceSchema.optional(),
  type: CodeableConceptSchema.optional(),
  quantity: QuantitySchema.optional(),
  whenPrepared: z.string().optional(),
  whenHandedOver: z.string().optional(),
  destination: ReferenceSchema.optional(),
  note: z.array(AnnotationSchema).optional(),
  eventHistory: z.array(ReferenceSchema).optional(),
});

// Elements the guide marks mandatory (*) but FHIR leaves optional are required on submission only.
export const DeviceDispenseCreateSchema = DeviceDispenseBaseSchema.extend({
  basedOn: z.array(ReferenceSchema).min(1),
});

// Every DeviceDispense response saved in the official Postman collections lacks `id`.
export const DeviceDispenseSchema = DeviceDispenseBaseSchema.extend({
  ...STORED_RESOURCE_FIELDS,
  id: z.string().min(1).optional(),
});
export const DeviceDispenseBundleSchema = createSearchBundleSchema(DeviceDispenseSchema);

// Standard FHIR search parameters, not yet confirmed against the SATUSEHAT API.
export const DeviceDispenseSearchParamsSchema = createSearchParamsSchema("DeviceDispense", {
  subject: z.string().min(1).optional(),
});

export type DeviceDispense = z.infer<typeof DeviceDispenseSchema>;
export type DeviceDispenseCreateInput = z.infer<typeof DeviceDispenseCreateSchema>;
export type DeviceDispensePatchInput = ReplacePatchInput;
export type DeviceDispenseSearchParams = z.infer<typeof DeviceDispenseSearchParamsSchema>;
export type DeviceDispenseSearchResponse = z.infer<typeof DeviceDispenseBundleSchema>;
