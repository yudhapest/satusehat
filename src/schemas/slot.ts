import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import { CodeableConceptSchema, IdentifierSchema, LogicalReferenceSchema } from "./data-types";
import { RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { COMMON_SEARCH_PARAMS } from "./search-params";

// Slot jadwal.
export const SlotBaseSchema = z.object({
  resourceType: z.literal("Slot"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  serviceCategory: z.array(CodeableConceptSchema).optional(),
  serviceType: z.array(CodeableConceptSchema).optional(),
  specialty: z.array(CodeableConceptSchema).optional(),
  appointmentType: CodeableConceptSchema.optional(),
  schedule: LogicalReferenceSchema.optional(),
  status: z
    .enum(["busy", "free", "busy-unavailable", "busy-tentative", "entered-in-error"])
    .optional(),
  start: z.string().optional(),
  end: z.string().optional(),
  overbooked: z.boolean().optional(),
  comment: z.string().optional(),
});

/** Submitted Slot: the mandatory elements of the SATUSEHAT guide are required. */
export const SlotCreateSchema = SlotBaseSchema.required({
  schedule: true,
  status: true,
  start: true,
  end: true,
});

export const SlotSchema = SlotBaseSchema.extend(STORED_RESOURCE_FIELDS);
export const SlotBundleSchema = createSearchBundleSchema(SlotSchema);

export const SlotSearchParamsSchema = z.object({
  ...COMMON_SEARCH_PARAMS,
  schedule: z.string().min(1),
});

export type Slot = z.infer<typeof SlotSchema>;
export type SlotCreateInput = z.infer<typeof SlotCreateSchema>;
export type SlotSearchParams = z.infer<typeof SlotSearchParamsSchema>;
export type SlotSearchResponse = z.infer<typeof SlotBundleSchema>;
