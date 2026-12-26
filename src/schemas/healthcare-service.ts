import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  AttachmentSchema,
  CodeableConceptSchema,
  ContactPointSchema,
  IdentifierSchema,
  LogicalReferenceSchema,
  PeriodSchema,
  ELEMENT_FIELDS,
} from "./data-types";
import { RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { COMMON_SEARCH_PARAMS } from "./search-params";

// Layanan kesehatan.
export const HealthcareServiceEligibilitySchema = z.object({
  ...ELEMENT_FIELDS,
  code: CodeableConceptSchema.optional(),
  comment: z.string().optional(),
});

export const HealthcareServiceAvailableTimeSchema = z.object({
  ...ELEMENT_FIELDS,
  daysOfWeek: z.array(z.enum(["mon", "tue", "wed", "thu", "fri", "sat", "sun"])).optional(),
  allDay: z.boolean().optional(),
  availableStartTime: z.string().optional(),
  availableEndTime: z.string().optional(),
});

export const HealthcareServiceNotAvailableSchema = z.object({
  ...ELEMENT_FIELDS,
  description: z.string().optional(),
  during: PeriodSchema.optional(),
});

export const HealthcareServiceBaseSchema = z.object({
  resourceType: z.literal("HealthcareService"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  active: z.boolean().optional(),
  providedBy: LogicalReferenceSchema.optional(),
  category: z.array(CodeableConceptSchema).optional(),
  type: z.array(CodeableConceptSchema).optional(),
  specialty: z.array(CodeableConceptSchema).optional(),
  location: z.array(LogicalReferenceSchema).optional(),
  name: z.string().optional(),
  comment: z.string().optional(),
  extraDetails: z.string().optional(),
  photo: AttachmentSchema.optional(),
  telecom: z.array(ContactPointSchema).optional(),
  coverageArea: z.array(LogicalReferenceSchema).optional(),
  serviceProvisionCode: z.array(CodeableConceptSchema).optional(),
  eligibility: z.array(HealthcareServiceEligibilitySchema).optional(),
  program: z.array(CodeableConceptSchema).optional(),
  characteristic: z.array(CodeableConceptSchema).optional(),
  communication: z.array(CodeableConceptSchema).optional(),
  referralMethod: z.array(CodeableConceptSchema).optional(),
  appointmentRequired: z.boolean().optional(),
  availableTime: z.array(HealthcareServiceAvailableTimeSchema).optional(),
  notAvailable: z.array(HealthcareServiceNotAvailableSchema).optional(),
  availabilityExceptions: z.string().optional(),
  endpoint: z.array(LogicalReferenceSchema).optional(),
});

/** Submitted HealthcareService: the mandatory elements of the SATUSEHAT guide are required. */
export const HealthcareServiceCreateSchema = HealthcareServiceBaseSchema;

export const HealthcareServiceSchema = HealthcareServiceBaseSchema.extend(STORED_RESOURCE_FIELDS);
export const HealthcareServiceBundleSchema = createSearchBundleSchema(HealthcareServiceSchema);

export const HealthcareServiceSearchParamsSchema = z.object({
  ...COMMON_SEARCH_PARAMS,
  specialty: z.string().min(1),
});

export type HealthcareService = z.infer<typeof HealthcareServiceSchema>;
export type HealthcareServiceCreateInput = z.infer<typeof HealthcareServiceCreateSchema>;
export type HealthcareServiceSearchParams = z.infer<typeof HealthcareServiceSearchParamsSchema>;
export type HealthcareServiceSearchResponse = z.infer<typeof HealthcareServiceBundleSchema>;
