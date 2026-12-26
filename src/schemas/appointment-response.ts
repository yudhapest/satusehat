import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import { CodeableConceptSchema, IdentifierSchema, LogicalReferenceSchema } from "./data-types";
import { RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { COMMON_SEARCH_PARAMS } from "./search-params";

// Respons janji temu.
export const AppointmentResponseBaseSchema = z.object({
  resourceType: z.literal("AppointmentResponse"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  appointment: LogicalReferenceSchema.optional(),
  start: z.string().optional(),
  end: z.string().optional(),
  participantType: z.array(CodeableConceptSchema).optional(),
  actor: LogicalReferenceSchema.optional(),
  participantStatus: z.string().optional(),
  comment: z.string().optional(),
});

/** Submitted AppointmentResponse: the mandatory elements of the SATUSEHAT guide are required. */
export const AppointmentResponseCreateSchema = AppointmentResponseBaseSchema.required({
  appointment: true,
  participantStatus: true,
});

export const AppointmentResponseSchema =
  AppointmentResponseBaseSchema.extend(STORED_RESOURCE_FIELDS);
export const AppointmentResponseBundleSchema = createSearchBundleSchema(AppointmentResponseSchema);

export const AppointmentResponseSearchParamsSchema = z.object({
  ...COMMON_SEARCH_PARAMS,
  appointment: z.string().min(1),
});

export type AppointmentResponse = z.infer<typeof AppointmentResponseSchema>;
export type AppointmentResponseCreateInput = z.infer<typeof AppointmentResponseCreateSchema>;
export type AppointmentResponseSearchParams = z.infer<typeof AppointmentResponseSearchParamsSchema>;
export type AppointmentResponseSearchResponse = z.infer<typeof AppointmentResponseBundleSchema>;
