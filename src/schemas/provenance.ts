import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  CodeableConceptSchema,
  LogicalReferenceSchema,
  PeriodSchema,
  SignatureCreateSchema,
  SignatureSchema,
  ELEMENT_FIELDS,
} from "./data-types";
import { RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { createSearchParamsSchema } from "./search-params";

// Asal data dan tanda tangan elektronik.
export const ProvenanceAgentSchema = z.object({
  ...ELEMENT_FIELDS,
  type: CodeableConceptSchema.optional(),
  role: z.array(CodeableConceptSchema).optional(),
  who: LogicalReferenceSchema.optional(),
  onBehalfOf: LogicalReferenceSchema.optional(),
});

export const ProvenanceEntitySchema = z.object({
  ...ELEMENT_FIELDS,
  role: z.enum(["derivation", "revision", "quotation", "source", "removal"]).optional(),
  what: LogicalReferenceSchema.optional(),
  agent: z.array(ProvenanceAgentSchema).optional(),
});

export const ProvenanceBaseSchema = z.object({
  resourceType: z.literal("Provenance"),
  ...RESOURCE_FIELDS,
  target: z.array(LogicalReferenceSchema).optional(),
  occurredPeriod: PeriodSchema.optional(),
  occurredDateTime: z.string().optional(),
  recorded: z.string().optional(),
  policy: z.array(z.string()).optional(),
  location: LogicalReferenceSchema.optional(),
  reason: z.array(CodeableConceptSchema).optional(),
  activity: CodeableConceptSchema.optional(),
  agent: z.array(ProvenanceAgentSchema).optional(),
  entity: z.array(ProvenanceEntitySchema).optional(),
  signature: z.array(SignatureSchema).optional(),
});

export const ProvenanceAgentCreateSchema = ProvenanceAgentSchema.required({ who: true });

export const ProvenanceEntityCreateSchema = ProvenanceEntitySchema.required({
  role: true,
  what: true,
}).extend({
  agent: z.array(ProvenanceAgentCreateSchema).optional(),
});

/** Submitted Provenance: the mandatory elements of the SATUSEHAT guide are required. */
export const ProvenanceCreateSchema = ProvenanceBaseSchema.required({ recorded: true }).extend({
  target: z.array(LogicalReferenceSchema).min(1),
  agent: z.array(ProvenanceAgentCreateSchema).min(1),
  entity: z.array(ProvenanceEntityCreateSchema).optional(),
  signature: z.array(SignatureCreateSchema).optional(),
});

export const ProvenanceSchema = ProvenanceBaseSchema.extend(STORED_RESOURCE_FIELDS);
export const ProvenanceBundleSchema = createSearchBundleSchema(ProvenanceSchema);

export const ProvenanceSearchParamsSchema = createSearchParamsSchema("Provenance", {
  target: z.string().min(1).optional(),
  agent: z.string().min(1).optional(),
});

export type Provenance = z.infer<typeof ProvenanceSchema>;
export type ProvenanceCreateInput = z.infer<typeof ProvenanceCreateSchema>;
export type ProvenanceSearchParams = z.infer<typeof ProvenanceSearchParamsSchema>;
export type ProvenanceSearchResponse = z.infer<typeof ProvenanceBundleSchema>;
