import { z } from "zod";

import { CodeableConceptSchema, IdentifierSchema, LogicalReferenceSchema } from "./data-types";
import { RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";

// Tindak lanjut hasil purifikasi klaim. Bukan resource FHIR R4: strukturnya mengikuti halaman portal dan contoh resmi SATUSEHAT.
export const PurificationDecisionBaseSchema = z.object({
  resourceType: z.literal("PurificationDecision"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  status: CodeableConceptSchema.optional(),
  insurer: LogicalReferenceSchema.optional(),
  provider: LogicalReferenceSchema.optional(),
  claimResponse: LogicalReferenceSchema.optional(),
  created: z.string().optional(),
});

/** Submitted PurificationDecision: the mandatory elements of the SATUSEHAT guide are required. */
export const PurificationDecisionCreateSchema = PurificationDecisionBaseSchema;

export const PurificationDecisionSchema =
  PurificationDecisionBaseSchema.extend(STORED_RESOURCE_FIELDS);

export type PurificationDecision = z.infer<typeof PurificationDecisionSchema>;
export type PurificationDecisionCreateInput = z.infer<typeof PurificationDecisionCreateSchema>;
