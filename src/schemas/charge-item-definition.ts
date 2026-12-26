import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  CodeableConceptSchema,
  IdentifierSchema,
  LogicalReferenceSchema,
  MoneySchema,
  NestedElementSchema,
  PeriodSchema,
  ELEMENT_FIELDS,
} from "./data-types";
import { RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { createSearchParamsSchema } from "./search-params";

// Definisi item tagihan.
export const ChargeItemDefinitionApplicabilitySchema = z.object({
  ...ELEMENT_FIELDS,
  description: z.string().optional(),
  language: z.string().optional(),
  expression: z.string().optional(),
});

export const ChargeItemDefinitionPriceComponentSchema = z.object({
  ...ELEMENT_FIELDS,
  type: z.string().optional(),
  code: CodeableConceptSchema.optional(),
  factor: z.number().optional(),
  amount: MoneySchema.optional(),
});

export const ChargeItemDefinitionPropertyGroupSchema = z.object({
  ...ELEMENT_FIELDS,
  applicability: z.array(ChargeItemDefinitionApplicabilitySchema).optional(),
  priceComponent: z.array(ChargeItemDefinitionPriceComponentSchema).optional(),
});

export const ChargeItemDefinitionBaseSchema = z.object({
  resourceType: z.literal("ChargeItemDefinition"),
  ...RESOURCE_FIELDS,
  url: z.string().optional(),
  identifier: z.array(IdentifierSchema).optional(),
  version: z.string().optional(),
  title: z.string().optional(),
  derivedFromUri: z.array(z.string()).optional(),
  partOf: z.array(z.string()).optional(),
  replaces: z.array(z.string()).optional(),
  status: z.enum(["draft", "active", "retired", "unknown"]).optional(),
  experimental: z.boolean().optional(),
  date: z.string().optional(),
  publisher: z.string().optional(),
  contact: z.array(NestedElementSchema).optional(),
  description: z.string().optional(),
  useContext: z.array(NestedElementSchema).optional(),
  jurisdiction: z.array(CodeableConceptSchema).optional(),
  copyright: z.string().optional(),
  approvalDate: z.string().optional(),
  lastReviewDate: z.string().optional(),
  effectivePeriod: PeriodSchema.optional(),
  code: CodeableConceptSchema.optional(),
  instance: z.array(LogicalReferenceSchema).optional(),
  applicability: z.array(ChargeItemDefinitionApplicabilitySchema).optional(),
  propertyGroup: z.array(ChargeItemDefinitionPropertyGroupSchema).optional(),
});

/** Submitted ChargeItemDefinition: the mandatory elements of the SATUSEHAT guide are required. */
export const ChargeItemDefinitionCreateSchema = ChargeItemDefinitionBaseSchema.required({
  url: true,
  status: true,
});

export const ChargeItemDefinitionSchema =
  ChargeItemDefinitionBaseSchema.extend(STORED_RESOURCE_FIELDS);
export const ChargeItemDefinitionBundleSchema = createSearchBundleSchema(
  ChargeItemDefinitionSchema,
);

// Not yet confirmed: the test account may not open this resource on staging.
export const ChargeItemDefinitionSearchParamsSchema = createSearchParamsSchema(
  "ChargeItemDefinition",
  { identifier: z.string().min(1).optional(), url: z.string().min(1).optional() },
);

export type ChargeItemDefinition = z.infer<typeof ChargeItemDefinitionSchema>;
export type ChargeItemDefinitionCreateInput = z.infer<typeof ChargeItemDefinitionCreateSchema>;
export type ChargeItemDefinitionSearchParams = z.infer<
  typeof ChargeItemDefinitionSearchParamsSchema
>;
export type ChargeItemDefinitionSearchResponse = z.infer<typeof ChargeItemDefinitionBundleSchema>;
