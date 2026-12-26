import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  AttachmentSchema,
  CodeableConceptSchema,
  IdentifierSchema,
  LogicalReferenceSchema,
} from "./data-types";
import { RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { createSearchParamsSchema } from "./search-params";

// Struktur tubuh.
export const BodyStructureBaseSchema = z.object({
  resourceType: z.literal("BodyStructure"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  active: z.boolean().optional(),
  morphology: CodeableConceptSchema.optional(),
  location: CodeableConceptSchema.optional(),
  locationQualifier: z.array(CodeableConceptSchema).optional(),
  description: z.string().optional(),
  image: z.array(AttachmentSchema).optional(),
  patient: LogicalReferenceSchema.optional(),
});

/** Submitted BodyStructure: the mandatory elements of the SATUSEHAT guide are required. */
export const BodyStructureCreateSchema = BodyStructureBaseSchema.required({ patient: true });

export const BodyStructureSchema = BodyStructureBaseSchema.extend(STORED_RESOURCE_FIELDS);
export const BodyStructureBundleSchema = createSearchBundleSchema(BodyStructureSchema);

// Not yet confirmed: the test account may not open this resource on staging.
export const BodyStructureSearchParamsSchema = createSearchParamsSchema("BodyStructure", {
  identifier: z.string().min(1).optional(),
  patient: z.string().min(1).optional(),
});

export type BodyStructure = z.infer<typeof BodyStructureSchema>;
export type BodyStructureCreateInput = z.infer<typeof BodyStructureCreateSchema>;
export type BodyStructureSearchParams = z.infer<typeof BodyStructureSearchParamsSchema>;
export type BodyStructureSearchResponse = z.infer<typeof BodyStructureBundleSchema>;
