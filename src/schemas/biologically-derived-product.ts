import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  CodeableConceptSchema,
  IdentifierSchema,
  LogicalReferenceSchema,
  PeriodSchema,
  ResourceExtensionSchema,
  ELEMENT_FIELDS,
} from "./data-types";
import { RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { COMMON_SEARCH_PARAMS } from "./search-params";

// Produk biologis, misalnya kantong darah (UPD).
export const BiologicallyDerivedProductCollectionSchema = z.object({
  ...ELEMENT_FIELDS,
  collector: LogicalReferenceSchema.optional(),
  source: LogicalReferenceSchema.optional(),
  collectedDateTime: z.string().optional(),
  collectedPeriod: PeriodSchema.optional(),
});

export const BiologicallyDerivedProductProcessingSchema = z.object({
  ...ELEMENT_FIELDS,
  description: z.string().optional(),
  procedure: CodeableConceptSchema.optional(),
  additive: LogicalReferenceSchema.optional(),
  timeDateTime: z.string().optional(),
  timePeriod: PeriodSchema.optional(),
});

export const BiologicallyDerivedProductManipulationSchema = z.object({
  ...ELEMENT_FIELDS,
  description: z.string().optional(),
  timeDateTime: z.string().optional(),
  timePeriod: PeriodSchema.optional(),
});

export const BiologicallyDerivedProductStorageSchema = z.object({
  ...ELEMENT_FIELDS,
  description: z.string().optional(),
  temperature: z.number().optional(),
  scale: z.enum(["farenheit", "celsius", "kelvin"]).optional(),
  duration: PeriodSchema.optional(),
});

export const BiologicallyDerivedProductBaseSchema = z.object({
  resourceType: z.literal("BiologicallyDerivedProduct"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  productCategory: z.enum(["organ", "tissue", "fluid", "cells", "biologicalAgent"]).optional(),
  productCode: CodeableConceptSchema.optional(),
  status: z.enum(["available", "unavailable"]).optional(),
  request: z.array(LogicalReferenceSchema).optional(),
  quantity: z.number().int().optional(),
  parent: z.array(LogicalReferenceSchema).optional(),
  collection: BiologicallyDerivedProductCollectionSchema.optional(),
  processing: z.array(BiologicallyDerivedProductProcessingSchema).optional(),
  manipulation: BiologicallyDerivedProductManipulationSchema.optional(),
  storage: z.array(BiologicallyDerivedProductStorageSchema).optional(),
  // Volume darah dikirim sebagai extension dari `quantity`.
  _quantity: z.object({ extension: z.array(ResourceExtensionSchema) }).optional(),
});

export const BiologicallyDerivedProductCollectionCreateSchema =
  BiologicallyDerivedProductCollectionSchema.required({ source: true, collectedDateTime: true });

export const BiologicallyDerivedProductProcessingCreateSchema =
  BiologicallyDerivedProductProcessingSchema.required({ timeDateTime: true });

/** Submitted BiologicallyDerivedProduct: the mandatory elements of the SATUSEHAT guide are required. */
export const BiologicallyDerivedProductCreateSchema = BiologicallyDerivedProductBaseSchema.required(
  { productCategory: true, productCode: true, status: true },
).extend({
  identifier: z.array(IdentifierSchema).min(1),
  collection: BiologicallyDerivedProductCollectionCreateSchema.optional(),
  processing: z.array(BiologicallyDerivedProductProcessingCreateSchema).optional(),
});

export const BiologicallyDerivedProductSchema =
  BiologicallyDerivedProductBaseSchema.extend(STORED_RESOURCE_FIELDS);
export const BiologicallyDerivedProductBundleSchema = createSearchBundleSchema(
  BiologicallyDerivedProductSchema,
);

// SATUSEHAT ignores some filters it does not know and then returns records of other patients, so
// only the filters that were seen to work on staging are accepted.
export const BiologicallyDerivedProductSearchParamsSchema = z.object({
  ...COMMON_SEARCH_PARAMS,
  identifier: z.string().min(1),
});

export type BiologicallyDerivedProduct = z.infer<typeof BiologicallyDerivedProductSchema>;
export type BiologicallyDerivedProductCreateInput = z.infer<
  typeof BiologicallyDerivedProductCreateSchema
>;
export type BiologicallyDerivedProductSearchParams = z.infer<
  typeof BiologicallyDerivedProductSearchParamsSchema
>;
export type BiologicallyDerivedProductSearchResponse = z.infer<
  typeof BiologicallyDerivedProductBundleSchema
>;
