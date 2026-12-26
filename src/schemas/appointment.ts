import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  CodeableConceptSchema,
  IdentifierSchema,
  LogicalReferenceSchema,
  PeriodSchema,
  ELEMENT_FIELDS,
} from "./data-types";
import { RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { createSearchParamsSchema } from "./search-params";

// Janji temu.
export const AppointmentParticipantSchema = z.object({
  ...ELEMENT_FIELDS,
  type: z.array(CodeableConceptSchema).optional(),
  actor: LogicalReferenceSchema.optional(),
  required: z.enum(["required", "optional", "information-only"]).optional(),
  status: z.enum(["accepted", "declined", "tentative", "needs-action"]).optional(),
  period: PeriodSchema.optional(),
});

export const AppointmentBaseSchema = z.object({
  resourceType: z.literal("Appointment"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  status: z
    .enum([
      "proposed",
      "pending",
      "booked",
      "arrived",
      "fulfilled",
      "cancelled",
      "noshow",
      "entered-in-error",
      "checked-in",
      "waitlist",
    ])
    .optional(),
  cancelationReason: CodeableConceptSchema.optional(),
  serviceCategory: z.array(CodeableConceptSchema).optional(),
  serviceType: z.array(CodeableConceptSchema).optional(),
  specialty: z.array(CodeableConceptSchema).optional(),
  appointmentType: CodeableConceptSchema.optional(),
  reasonCode: z.array(CodeableConceptSchema).optional(),
  reasonReference: z.array(LogicalReferenceSchema).optional(),
  priority: z.number().int().nonnegative().optional(),
  description: z.string().optional(),
  supportingInformation: z.array(LogicalReferenceSchema).optional(),
  start: z.string().optional(),
  end: z.string().optional(),
  minutesDuration: z.number().int().positive().optional(),
  slot: z.array(LogicalReferenceSchema).optional(),
  created: z.string().optional(),
  comment: z.string().optional(),
  patientInstruction: z.string().optional(),
  basedOn: z.array(LogicalReferenceSchema).optional(),
  participant: z.array(AppointmentParticipantSchema).optional(),
  requestedPeriod: z.array(PeriodSchema).optional(),
});

export const AppointmentParticipantCreateSchema = AppointmentParticipantSchema.required({
  status: true,
});

/** Submitted Appointment: the mandatory elements of the SATUSEHAT guide are required. */
export const AppointmentCreateSchema = AppointmentBaseSchema.required({ status: true }).extend({
  participant: z.array(AppointmentParticipantCreateSchema).min(1),
});

export const AppointmentSchema = AppointmentBaseSchema.extend(STORED_RESOURCE_FIELDS);
export const AppointmentBundleSchema = createSearchBundleSchema(AppointmentSchema);

export const AppointmentSearchParamsSchema = createSearchParamsSchema("Appointment", {
  actor: z.string().min(1).optional(),
  patient: z.string().min(1).optional(),
});

export type Appointment = z.infer<typeof AppointmentSchema>;
export type AppointmentCreateInput = z.infer<typeof AppointmentCreateSchema>;
export type AppointmentSearchParams = z.infer<typeof AppointmentSearchParamsSchema>;
export type AppointmentSearchResponse = z.infer<typeof AppointmentBundleSchema>;
