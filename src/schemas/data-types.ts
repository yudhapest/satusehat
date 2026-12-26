import { z } from "zod";

export const MetaSchema = z.object({
  lastUpdated: z.string().optional(),
  profile: z.array(z.string()).optional(),
  versionId: z.string().optional(),
  source: z.string().optional(),
  security: z.array(z.lazy(() => CodingSchema)).optional(),
  tag: z.array(z.lazy(() => CodingSchema)).optional(),
});

export const PeriodSchema = z.object({
  start: z.string().optional(),
  end: z.string().optional(),
});

export const CodingSchema = z.object({
  system: z.string().optional(),
  version: z.string().optional(),
  code: z.string().optional(),
  display: z.string().optional(),
  userSelected: z.boolean().optional(),
});

export const CodeableConceptSchema = z.object({
  coding: z.array(CodingSchema).optional(),
  text: z.string().optional(),
});

const ReferenceIdentifierSchema = z.object({
  system: z.string().optional(),
  use: z.string().optional(),
  type: CodeableConceptSchema.optional(),
  value: z.string().optional(),
});

export const ReferenceSchema = z.object({
  reference: z.string().min(1),
  identifier: ReferenceIdentifierSchema.optional(),
  display: z.string().optional(),
  type: z.string().optional(),
});

export type Reference = z.infer<typeof ReferenceSchema>;

/** A reference to something SATUSEHAT may not know, such as a clinic given only by `display`. */
export const LogicalReferenceSchema = ReferenceSchema.extend({
  reference: z.string().min(1).optional(),
}).refine(
  (value) => Boolean(value.reference || value.identifier || value.display),
  "Reference requires at least one of: reference, identifier, display",
);

export const IdentifierSchema = z.object({
  system: z.string().optional(),
  use: z.string().optional(),
  type: CodeableConceptSchema.optional(),
  value: z.string().optional(),
  period: PeriodSchema.optional(),
  assigner: LogicalReferenceSchema.optional(),
});

/** Marks a value as a bound, for example a lab result reported as "<0.01". */
export const QuantityComparatorSchema = z.enum(["<", "<=", ">=", ">"]);

export const QuantitySchema = z.object({
  value: z.number(),
  comparator: QuantityComparatorSchema.optional(),
  unit: z.string().optional(),
  system: z.string().optional(),
  code: z.string().optional(),
});

export const RangeSchema = z.object({
  low: QuantitySchema.optional(),
  high: QuantitySchema.optional(),
});

export const RatioSchema = z.object({
  numerator: QuantitySchema.optional(),
  denominator: QuantitySchema.optional(),
});

export const HumanNameSchema = z.object({
  use: z.string().optional(),
  text: z.string().optional(),
  family: z.string().optional(),
  given: z.array(z.string()).optional(),
  prefix: z.array(z.string()).optional(),
  suffix: z.array(z.string()).optional(),
});

export const ContactPointSchema = z.object({
  system: z.enum(["phone", "fax", "email", "pager", "url", "sms", "other"]).optional(),
  value: z.string().optional(),
  use: z.enum(["home", "work", "temp", "old", "mobile"]).optional(),
  rank: z.number().int().positive().optional(),
  period: PeriodSchema.optional(),
});

export const ExtensionValueCodeSchema = z.object({
  url: z.string().min(1),
  valueCode: z.string().min(1),
});

export const ExtensionSchema = z.object({
  url: z.string().min(1),
  extension: z.array(ExtensionValueCodeSchema).optional(),
});

export const AddressSchema = z.object({
  use: z.enum(["home", "work", "temp", "old", "billing"]).optional(),
  type: z.enum(["postal", "physical", "both"]).optional(),
  text: z.string().optional(),
  line: z.array(z.string().min(1)).optional(),
  city: z.string().optional(),
  district: z.string().optional(),
  state: z.string().optional(),
  postalCode: z.string().optional(),
  country: z.string().optional(),
  period: PeriodSchema.optional(),
  extension: z.array(ExtensionSchema).optional(),
});

export const AttachmentSchema = z.object({
  contentType: z.string().optional(),
  language: z.string().optional(),
  data: z.string().optional(),
  url: z.string().optional(),
  size: z.number().optional(),
  hash: z.string().optional(),
  title: z.string().optional(),
  creation: z.string().optional(),
});

export const AnnotationSchema = z.object({
  authorReference: ReferenceSchema.optional(),
  authorString: z.string().min(1).optional(),
  time: z.string().optional(),
  text: z.string().min(1),
});

export const ResourceExtensionSchema = z.object({ url: z.string().min(1) }).passthrough();

/** Fields every nested FHIR element may carry. */
export const ELEMENT_FIELDS = {
  id: z.string().optional(),
  extension: z.array(ResourceExtensionSchema).optional(),
  modifierExtension: z.array(ResourceExtensionSchema).optional(),
};

/** A rarely used or recursive element, kept exactly as given. */
export const NestedElementSchema = z.record(z.string(), z.unknown());

export const CodedConceptSchema = CodeableConceptSchema.extend({
  coding: z.array(CodingSchema).min(1),
});

export const FhirQuantitySchema = z.object({
  value: z.number().optional(),
  comparator: QuantityComparatorSchema.optional(),
  unit: z.string().optional(),
  system: z.string().optional(),
  code: z.string().optional(),
});

export const FhirRangeSchema = z.object({
  low: FhirQuantitySchema.optional(),
  high: FhirQuantitySchema.optional(),
});

export const FhirRatioSchema = z.object({
  numerator: FhirQuantitySchema.optional(),
  denominator: FhirQuantitySchema.optional(),
});

export const MoneySchema = z.object({
  value: z.number().optional(),
  currency: z.string().optional(),
});

/** SATUSEHAT wraps the approved amounts of ChargeItemResponse in `amount`. */
export const ApprovedAmountSchema = z.object({ amount: MoneySchema });

export const FhirAddressSchema = AddressSchema.extend({
  extension: z.array(ResourceExtensionSchema).optional(),
});

export const SignatureSchema = z.object({
  ...ELEMENT_FIELDS,
  type: z.array(CodingSchema).optional(),
  when: z.string().optional(),
  who: LogicalReferenceSchema.optional(),
  onBehalfOf: LogicalReferenceSchema.optional(),
  targetFormat: z.string().optional(),
  sigFormat: z.string().optional(),
  data: z.string().optional(),
});

export const SignatureCreateSchema = SignatureSchema.required({ when: true, who: true }).extend({
  type: z.array(CodingSchema).min(1),
});
