import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  AnnotationSchema,
  CodeableConceptSchema,
  ContactPointSchema,
  IdentifierSchema,
  QuantitySchema,
  ReferenceSchema,
} from "./data-types";
import type { ReplacePatchInput } from "./patch";
import { RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { createSearchParamsSchema } from "./search-params";

// Alat kesehatan (Bab Pengiriman Data Alat Kesehatan).
export const DeviceBaseSchema = z.object({
  resourceType: z.literal("Device"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  definition: ReferenceSchema.optional(),
  udiCarrier: z
    .array(
      z.object({
        deviceIdentifier: z.string().optional(),
        issuer: z.string().optional(),
        jurisdiction: z.string().optional(),
        carrierAIDC: z.string().optional(),
        carrierHRF: z.string().optional(),
        entryType: z
          .enum(["barcode", "rfid", "manual", "card", "self-reported", "unknown"])
          .optional(),
      }),
    )
    .optional(),
  status: z.enum(["active", "inactive", "entered-in-error", "unknown"]).optional(),
  statusReason: z.array(CodeableConceptSchema).optional(),
  distinctIdentifier: z.string().optional(),
  manufacturer: z.string().optional(),
  manufactureDate: z.string().optional(),
  expirationDate: z.string().optional(),
  lotNumber: z.string().optional(),
  serialNumber: z.string().optional(),
  deviceName: z
    .array(
      z.object({
        name: z.string().min(1),
        type: z.enum([
          "udi-label-name",
          "user-friendly-name",
          "patient-reported-name",
          "manufacturer-name",
          "model-name",
          "other",
        ]),
      }),
    )
    .optional(),
  modelNumber: z.string().optional(),
  partNumber: z.string().optional(),
  type: CodeableConceptSchema.optional(),
  specialization: z
    .array(z.object({ systemType: CodeableConceptSchema, version: z.string().optional() }))
    .optional(),
  version: z
    .array(
      z.object({
        type: CodeableConceptSchema.optional(),
        component: IdentifierSchema.optional(),
        value: z.string(),
      }),
    )
    .optional(),
  property: z
    .array(
      z.object({
        type: CodeableConceptSchema,
        valueQuantity: z.array(QuantitySchema).optional(),
        valueCode: z.array(CodeableConceptSchema).optional(),
      }),
    )
    .optional(),
  patient: ReferenceSchema.optional(),
  owner: ReferenceSchema.optional(),
  contact: z.array(ContactPointSchema).optional(),
  location: ReferenceSchema.optional(),
  url: z.string().optional(),
  note: z.array(AnnotationSchema).optional(),
  safety: z.array(CodeableConceptSchema).optional(),
  parent: ReferenceSchema.optional(),
});

// Elements the guide marks mandatory (*) but FHIR leaves optional are required on submission only.
export const DeviceCreateSchema = DeviceBaseSchema.extend({
  type: CodeableConceptSchema,
});

export const DeviceSchema = DeviceBaseSchema.extend(STORED_RESOURCE_FIELDS);
export const DeviceBundleSchema = createSearchBundleSchema(DeviceSchema);

// Standard FHIR search parameters, not yet confirmed against the SATUSEHAT API.
export const DeviceSearchParamsSchema = createSearchParamsSchema("Device", {
  identifier: z.string().min(1).optional(),
  patient: z.string().min(1).optional(),
  organization: z.string().min(1).optional(),
});

export type Device = z.infer<typeof DeviceSchema>;
export type DeviceCreateInput = z.infer<typeof DeviceCreateSchema>;
export type DevicePatchInput = ReplacePatchInput;
export type DeviceSearchParams = z.infer<typeof DeviceSearchParamsSchema>;
export type DeviceSearchResponse = z.infer<typeof DeviceBundleSchema>;
