import { z } from "zod";

import { createSearchBundleSchema } from "./bundle";
import {
  AnnotationSchema,
  CodeableConceptSchema,
  CodedConceptSchema,
  FhirQuantitySchema,
  IdentifierSchema,
  LogicalReferenceSchema,
  MoneySchema,
  PeriodSchema,
  ELEMENT_FIELDS,
} from "./data-types";
import { TimingSchema } from "./dosage";
import { RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { createSearchParamsSchema } from "./search-params";

// Item tagihan tindakan dan layanan.
export const ChargeItemPerformerSchema = z.object({
  ...ELEMENT_FIELDS,
  function: CodeableConceptSchema.optional(),
  actor: LogicalReferenceSchema.optional(),
});

export const ChargeItemBaseSchema = z.object({
  resourceType: z.literal("ChargeItem"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  definitionUri: z.array(z.string()).optional(),
  definitionCanonical: z.array(z.string()).optional(),
  status: z
    .enum([
      "planned",
      "billable",
      "not-billable",
      "aborted",
      "billed",
      "entered-in-error",
      "unknown",
    ])
    .optional(),
  partOf: z.array(LogicalReferenceSchema).optional(),
  code: CodeableConceptSchema.optional(),
  subject: LogicalReferenceSchema.optional(),
  context: LogicalReferenceSchema.optional(),
  occurrenceDateTime: z.string().optional(),
  occurrencePeriod: PeriodSchema.optional(),
  occurrenceTiming: TimingSchema.optional(),
  performer: z.array(ChargeItemPerformerSchema).optional(),
  performingOrganization: LogicalReferenceSchema.optional(),
  requestingOrganization: LogicalReferenceSchema.optional(),
  costCenter: LogicalReferenceSchema.optional(),
  quantity: FhirQuantitySchema.optional(),
  bodysite: z.array(CodeableConceptSchema).optional(),
  factorOverride: z.number().optional(),
  priceOverride: MoneySchema.optional(),
  overrideReason: z.string().optional(),
  enterer: LogicalReferenceSchema.optional(),
  enteredDate: z.string().optional(),
  reason: z.array(CodeableConceptSchema).optional(),
  service: z.array(LogicalReferenceSchema).optional(),
  productReference: LogicalReferenceSchema.optional(),
  productCodeableConcept: CodeableConceptSchema.optional(),
  account: z.array(LogicalReferenceSchema).optional(),
  note: z.array(AnnotationSchema).optional(),
  supportingInformation: z.array(LogicalReferenceSchema).optional(),
});

export const ChargeItemPerformerCreateSchema = ChargeItemPerformerSchema.required({ actor: true });

/** Submitted ChargeItem: the mandatory elements of the SATUSEHAT guide are required. */
export const ChargeItemCreateSchema = ChargeItemBaseSchema.required({
  status: true,
  subject: true,
}).extend({
  code: CodedConceptSchema,
  performer: z.array(ChargeItemPerformerCreateSchema).optional(),
});

export const ChargeItemSchema = ChargeItemBaseSchema.extend(STORED_RESOURCE_FIELDS);
export const ChargeItemBundleSchema = createSearchBundleSchema(ChargeItemSchema);

export const ChargeItemSearchParamsSchema = createSearchParamsSchema(
  "ChargeItem",
  {
    _id: z.string().min(1).optional(),
    identifier: z.string().min(1).optional(),
    subject: z.string().min(1).optional(),
    encounter: z.string().min(1).optional(),
  },
  { account: z.string().min(1).optional() },
);

export type ChargeItem = z.infer<typeof ChargeItemSchema>;
export type ChargeItemCreateInput = z.infer<typeof ChargeItemCreateSchema>;
export type ChargeItemSearchParams = z.infer<typeof ChargeItemSearchParamsSchema>;
export type ChargeItemSearchResponse = z.infer<typeof ChargeItemBundleSchema>;
