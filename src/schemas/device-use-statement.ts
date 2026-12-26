import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  AnnotationSchema,
  CodeableConceptSchema,
  IdentifierSchema,
  PeriodSchema,
  ReferenceSchema,
} from "./data-types";
import type { ReplacePatchInput } from "./patch";
import { RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { createSearchParamsSchema } from "./search-params";

// Penggunaan alat kesehatan.
export const DeviceUseStatementBaseSchema = z.object({
  resourceType: z.literal("DeviceUseStatement"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  basedOn: z.array(ReferenceSchema).optional(),
  status: z.enum(["active", "completed", "entered-in-error", "intended", "stopped", "on-hold"]),
  subject: ReferenceSchema,
  derivedFrom: z.array(ReferenceSchema).optional(),
  timingTiming: z.unknown().optional(),
  timingPeriod: PeriodSchema.optional(),
  timingDateTime: z.string().optional(),
  recordedOn: z.string().optional(),
  source: ReferenceSchema.optional(),
  device: ReferenceSchema,
  reasonCode: z.array(CodeableConceptSchema).optional(),
  reasonReference: z.array(ReferenceSchema).optional(),
  bodySite: CodeableConceptSchema.optional(),
  note: z.array(AnnotationSchema).optional(),
});

export const DeviceUseStatementCreateSchema = DeviceUseStatementBaseSchema;

export const DeviceUseStatementSchema = DeviceUseStatementBaseSchema.extend(STORED_RESOURCE_FIELDS);
export const DeviceUseStatementBundleSchema = createSearchBundleSchema(DeviceUseStatementSchema);

// Standard FHIR search parameters, not yet confirmed against the SATUSEHAT API.
export const DeviceUseStatementSearchParamsSchema = createSearchParamsSchema("DeviceUseStatement", {
  subject: z.string().min(1).optional(),
  device: z.string().min(1).optional(),
});

export type DeviceUseStatement = z.infer<typeof DeviceUseStatementSchema>;
export type DeviceUseStatementCreateInput = z.infer<typeof DeviceUseStatementCreateSchema>;
export type DeviceUseStatementPatchInput = ReplacePatchInput;
export type DeviceUseStatementSearchParams = z.infer<typeof DeviceUseStatementSearchParamsSchema>;
export type DeviceUseStatementSearchResponse = z.infer<typeof DeviceUseStatementBundleSchema>;
