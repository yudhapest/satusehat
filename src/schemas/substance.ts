import { z } from "zod";

import {
  CodeableConceptSchema,
  FhirQuantitySchema,
  FhirRatioSchema,
  IdentifierSchema,
  LogicalReferenceSchema,
  ELEMENT_FIELDS,
} from "./data-types";
import { requireOneOf, RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";

// Zat.
export const SubstanceInstanceSchema = z.object({
  ...ELEMENT_FIELDS,
  identifier: IdentifierSchema.optional(),
  expiry: z.string().optional(),
  quantity: FhirQuantitySchema.optional(),
});

export const SubstanceIngredientSchema = z.object({
  ...ELEMENT_FIELDS,
  quantity: FhirRatioSchema.optional(),
  substanceCodeableConcept: CodeableConceptSchema.optional(),
  substanceReference: LogicalReferenceSchema.optional(),
});

export const SubstanceBaseSchema = z.object({
  resourceType: z.literal("Substance"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  status: z.enum(["active", "inactive", "entered-in-error"]).optional(),
  category: z.array(CodeableConceptSchema).optional(),
  code: CodeableConceptSchema.optional(),
  description: z.string().optional(),
  instance: z.array(SubstanceInstanceSchema).optional(),
  ingredient: z.array(SubstanceIngredientSchema).optional(),
});

export const SubstanceIngredientCreateSchema = SubstanceIngredientSchema.superRefine(
  requireOneOf("Substance.Ingredient", ["substanceCodeableConcept", "substanceReference"]),
);

/** Submitted Substance: the mandatory elements of the SATUSEHAT guide are required. */
export const SubstanceCreateSchema = SubstanceBaseSchema.required({
  status: true,
  code: true,
}).extend({
  ingredient: z.array(SubstanceIngredientCreateSchema).optional(),
});

export const SubstanceSchema = SubstanceBaseSchema.extend(STORED_RESOURCE_FIELDS);

export type Substance = z.infer<typeof SubstanceSchema>;
export type SubstanceCreateInput = z.infer<typeof SubstanceCreateSchema>;
