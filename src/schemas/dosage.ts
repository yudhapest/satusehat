import { z } from "zod";

import { CodeableConceptSchema, PeriodSchema, QuantityComparatorSchema } from "./data-types";

export const DoseQuantitySchema = z.object({
  value: z.number(),
  comparator: QuantityComparatorSchema.optional(),
  unit: z.string().optional(),
  system: z.string().optional(),
  code: z.string().optional(),
});

export const DoseRangeSchema = z.object({
  low: DoseQuantitySchema.optional(),
  high: DoseQuantitySchema.optional(),
});

export const DoseRatioSchema = z.object({
  numerator: DoseQuantitySchema.optional(),
  denominator: DoseQuantitySchema.optional(),
});

export const TimingRepeatSchema = z.object({
  boundsDuration: DoseQuantitySchema.optional(),
  boundsRange: DoseRangeSchema.optional(),
  boundsPeriod: PeriodSchema.optional(),
  count: z.number().int().positive().optional(),
  countMax: z.number().int().positive().optional(),
  duration: z.number().positive().optional(),
  durationMax: z.number().positive().optional(),
  durationUnit: z.string().optional(),
  frequency: z.number().int().positive().optional(),
  frequencyMax: z.number().int().positive().optional(),
  period: z.number().positive().optional(),
  periodMax: z.number().positive().optional(),
  periodUnit: z.string().optional(),
  dayOfWeek: z.array(z.enum(["mon", "tue", "wed", "thu", "fri", "sat", "sun"])).optional(),
  timeOfDay: z.array(z.string()).optional(),
  when: z.array(z.string().min(1)).optional(),
  offset: z.number().int().nonnegative().optional(),
});

export const TimingSchema = z.object({
  event: z.array(z.string()).optional(),
  code: CodeableConceptSchema.optional(),
  repeat: TimingRepeatSchema.optional(),
});

export const DoseAndRateSchema = z.object({
  type: CodeableConceptSchema.optional(),
  doseRange: DoseRangeSchema.optional(),
  doseQuantity: DoseQuantitySchema.optional(),
  rateRatio: DoseRatioSchema.optional(),
  rateRange: DoseRangeSchema.optional(),
  rateQuantity: DoseQuantitySchema.optional(),
});

export const DosageSchema = z.object({
  sequence: z.number().int().positive().optional(),
  text: z.string().optional(),
  additionalInstruction: z.array(CodeableConceptSchema).optional(),
  patientInstruction: z.string().optional(),
  timing: TimingSchema.optional(),
  asNeededBoolean: z.boolean().optional(),
  asNeededCodeableConcept: CodeableConceptSchema.optional(),
  site: CodeableConceptSchema.optional(),
  route: CodeableConceptSchema.optional(),
  method: CodeableConceptSchema.optional(),
  doseAndRate: z.array(DoseAndRateSchema).optional(),
  maxDosePerPeriod: DoseRatioSchema.optional(),
  maxDosePerAdministration: DoseQuantitySchema.optional(),
  maxDosePerLifetime: DoseQuantitySchema.optional(),
});
