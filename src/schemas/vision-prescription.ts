import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  AnnotationSchema,
  CodeableConceptSchema,
  FhirQuantitySchema,
  IdentifierSchema,
  LogicalReferenceSchema,
  ELEMENT_FIELDS,
} from "./data-types";
import { RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { createSearchParamsSchema } from "./search-params";

// Resep kacamata.
export const VisionPrescriptionPrismSchema = z.object({
  ...ELEMENT_FIELDS,
  amount: z.number().optional(),
  base: z.enum(["up", "down", "in", "out"]).optional(),
});

export const VisionPrescriptionLensSpecificationSchema = z.object({
  ...ELEMENT_FIELDS,
  product: CodeableConceptSchema.optional(),
  eye: z.enum(["right", "left"]).optional(),
  sphere: z.number().optional(),
  cylinder: z.number().optional(),
  axis: z.number().int().optional(),
  prism: z.array(VisionPrescriptionPrismSchema).optional(),
  add: z.number().optional(),
  power: z.number().optional(),
  backCurve: z.number().optional(),
  diameter: z.number().optional(),
  duration: FhirQuantitySchema.optional(),
  color: z.string().optional(),
  brand: z.string().optional(),
  note: z.array(AnnotationSchema).optional(),
});

export const VisionPrescriptionBaseSchema = z.object({
  resourceType: z.literal("VisionPrescription"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  status: z.string().optional(),
  created: z.string().optional(),
  patient: LogicalReferenceSchema.optional(),
  encounter: LogicalReferenceSchema.optional(),
  dateWritten: z.string().optional(),
  prescriber: LogicalReferenceSchema.optional(),
  lensSpecification: z.array(VisionPrescriptionLensSpecificationSchema).optional(),
});

export const VisionPrescriptionPrismCreateSchema = VisionPrescriptionPrismSchema.required({
  amount: true,
  base: true,
});

export const VisionPrescriptionLensSpecificationCreateSchema =
  VisionPrescriptionLensSpecificationSchema.required({ product: true, eye: true }).extend({
    prism: z.array(VisionPrescriptionPrismCreateSchema).optional(),
  });

/** Submitted VisionPrescription: the mandatory elements of the SATUSEHAT guide are required. */
export const VisionPrescriptionCreateSchema = VisionPrescriptionBaseSchema.required({
  status: true,
  created: true,
  patient: true,
  dateWritten: true,
  prescriber: true,
}).extend({
  lensSpecification: z.array(VisionPrescriptionLensSpecificationCreateSchema).min(1),
});

export const VisionPrescriptionSchema = VisionPrescriptionBaseSchema.extend(STORED_RESOURCE_FIELDS);
export const VisionPrescriptionBundleSchema = createSearchBundleSchema(VisionPrescriptionSchema);

export const VisionPrescriptionSearchParamsSchema = createSearchParamsSchema("VisionPrescription", {
  patient: z.string().min(1).optional(),
  encounter: z.string().min(1).optional(),
});

export type VisionPrescription = z.infer<typeof VisionPrescriptionSchema>;
export type VisionPrescriptionCreateInput = z.infer<typeof VisionPrescriptionCreateSchema>;
export type VisionPrescriptionSearchParams = z.infer<typeof VisionPrescriptionSearchParamsSchema>;
export type VisionPrescriptionSearchResponse = z.infer<typeof VisionPrescriptionBundleSchema>;
