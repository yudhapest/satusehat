import { z } from "zod";

import {
  AnnotationSchema,
  AttachmentSchema,
  CodeableConceptSchema,
  CodingSchema,
  ContactPointSchema,
  FhirAddressSchema,
  FhirQuantitySchema,
  FhirRangeSchema,
  FhirRatioSchema,
  HumanNameSchema,
  IdentifierSchema,
  LogicalReferenceSchema,
  MoneySchema,
  NestedElementSchema,
  PeriodSchema,
  SignatureSchema,
} from "./data-types";
import { DosageSchema, TimingSchema } from "./dosage";

/** The FHIR `value[x]` choice when every data type is allowed. */
export const ANY_VALUE_FIELDS = {
  valueBase64Binary: z.string().optional(),
  valueBoolean: z.boolean().optional(),
  valueCanonical: z.string().optional(),
  valueCode: z.string().optional(),
  valueDate: z.string().optional(),
  valueDateTime: z.string().optional(),
  valueDecimal: z.number().optional(),
  valueId: z.string().optional(),
  valueInstant: z.string().optional(),
  valueInteger: z.number().int().optional(),
  valueMarkdown: z.string().optional(),
  valueOid: z.string().optional(),
  valuePositiveInt: z.number().int().positive().optional(),
  valueString: z.string().optional(),
  valueTime: z.string().optional(),
  valueUnsignedInt: z.number().int().nonnegative().optional(),
  valueUri: z.string().optional(),
  valueUrl: z.string().optional(),
  valueUuid: z.string().optional(),
  valueAddress: FhirAddressSchema.optional(),
  valueAge: FhirQuantitySchema.optional(),
  valueAnnotation: AnnotationSchema.optional(),
  valueAttachment: AttachmentSchema.optional(),
  valueCodeableConcept: CodeableConceptSchema.optional(),
  valueCoding: CodingSchema.optional(),
  valueContactPoint: ContactPointSchema.optional(),
  valueCount: FhirQuantitySchema.optional(),
  valueDistance: FhirQuantitySchema.optional(),
  valueDuration: FhirQuantitySchema.optional(),
  valueHumanName: HumanNameSchema.optional(),
  valueIdentifier: IdentifierSchema.optional(),
  valueMoney: MoneySchema.optional(),
  valuePeriod: PeriodSchema.optional(),
  valueQuantity: FhirQuantitySchema.optional(),
  valueRange: FhirRangeSchema.optional(),
  valueRatio: FhirRatioSchema.optional(),
  valueReference: LogicalReferenceSchema.optional(),
  valueSampledData: NestedElementSchema.optional(),
  valueSignature: SignatureSchema.optional(),
  valueTiming: TimingSchema.optional(),
  valueContactDetail: NestedElementSchema.optional(),
  valueContributor: NestedElementSchema.optional(),
  valueDataRequirement: NestedElementSchema.optional(),
  valueExpression: NestedElementSchema.optional(),
  valueParameterDefinition: NestedElementSchema.optional(),
  valueRelatedArtifact: NestedElementSchema.optional(),
  valueTriggerDefinition: NestedElementSchema.optional(),
  valueUsageContext: NestedElementSchema.optional(),
  valueDosage: DosageSchema.optional(),
  valueMeta: NestedElementSchema.optional(),
};

/** Adds an issue unless exactly one `value[x]` is filled. */
export function requireAnyValue(resourceType: string) {
  return (value: Record<string, unknown>, ctx: z.RefinementCtx): void => {
    if (Object.keys(ANY_VALUE_FIELDS).filter((name) => value[name] !== undefined).length !== 1) {
      ctx.addIssue({
        code: "custom",
        message: `${resourceType} requires exactly one value[x], for example valueString`,
        path: ["value[x]"],
      });
    }
  };
}
