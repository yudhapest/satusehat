import { z } from "zod";

import { ANY_VALUE_FIELDS, requireAnyValue } from "./any-value";
import { createSearchBundleSchema } from "./bundle";
import {
  AnnotationSchema,
  CodeableConceptSchema,
  IdentifierSchema,
  LogicalReferenceSchema,
  PeriodSchema,
  ELEMENT_FIELDS,
} from "./data-types";
import { RESOURCE_FIELDS, STORED_RESOURCE_FIELDS } from "./resource";
import { createSearchParamsSchema } from "./search-params";

// Tugas dan alur kerja, misalnya rujukan.
export const TaskRestrictionSchema = z.object({
  ...ELEMENT_FIELDS,
  repetitions: z.number().int().positive().optional(),
  period: PeriodSchema.optional(),
  recipient: z.array(LogicalReferenceSchema).optional(),
});

export const TaskInputSchema = z.object({
  ...ELEMENT_FIELDS,
  type: CodeableConceptSchema.optional(),
  ...ANY_VALUE_FIELDS,
});

export const TaskOutputSchema = z.object({
  ...ELEMENT_FIELDS,
  type: CodeableConceptSchema.optional(),
  ...ANY_VALUE_FIELDS,
});

export const TaskBaseSchema = z.object({
  resourceType: z.literal("Task"),
  ...RESOURCE_FIELDS,
  identifier: z.array(IdentifierSchema).optional(),
  instantiatesCanonical: z.string().optional(),
  instantiatesUri: z.string().optional(),
  basedOn: z.array(LogicalReferenceSchema).optional(),
  groupIdentifier: IdentifierSchema.optional(),
  partOf: z.array(LogicalReferenceSchema).optional(),
  status: z
    .enum([
      "draft",
      "requested",
      "received",
      "accepted",
      "rejected",
      "ready",
      "cancelled",
      "in-progress",
      "on-hold",
      "failed",
      "completed",
      "entered-in-error",
    ])
    .optional(),
  statusReason: CodeableConceptSchema.optional(),
  businessStatus: CodeableConceptSchema.optional(),
  intent: z
    .enum([
      "unknown",
      "proposal",
      "plan",
      "order",
      "original-order",
      "reflex-order",
      "filler-order",
      "instance-order",
      "option",
    ])
    .optional(),
  priority: z.string().optional(),
  code: CodeableConceptSchema.optional(),
  description: z.string().optional(),
  focus: LogicalReferenceSchema.optional(),
  for: LogicalReferenceSchema.optional(),
  encounter: LogicalReferenceSchema.optional(),
  executionPeriod: PeriodSchema.optional(),
  authoredOn: z.string().optional(),
  lastModified: z.string().optional(),
  requester: LogicalReferenceSchema.optional(),
  performerType: z.array(CodeableConceptSchema).optional(),
  owner: LogicalReferenceSchema.optional(),
  location: LogicalReferenceSchema.optional(),
  reasonCode: CodeableConceptSchema.optional(),
  reasonReference: LogicalReferenceSchema.optional(),
  insurance: z.array(LogicalReferenceSchema).optional(),
  note: z.array(AnnotationSchema).optional(),
  relevantHistory: z.array(LogicalReferenceSchema).optional(),
  restriction: TaskRestrictionSchema.optional(),
  input: z.array(TaskInputSchema).optional(),
  output: z.array(TaskOutputSchema).optional(),
});

export const TaskInputCreateSchema = TaskInputSchema.required({ type: true }).superRefine(
  requireAnyValue("Task.Input"),
);

export const TaskOutputCreateSchema = TaskOutputSchema.required({ type: true }).superRefine(
  requireAnyValue("Task.Output"),
);

/** Submitted Task: the mandatory elements of the SATUSEHAT guide are required.
 * `encounter` is marked mandatory on the portal, but official examples leave it out, so it is optional.
 */
export const TaskCreateSchema = TaskBaseSchema.required({ status: true, intent: true }).extend({
  input: z.array(TaskInputCreateSchema).optional(),
  output: z.array(TaskOutputCreateSchema).optional(),
});

export const TaskSchema = TaskBaseSchema.extend(STORED_RESOURCE_FIELDS);
export const TaskBundleSchema = createSearchBundleSchema(TaskSchema);

export const TaskSearchParamsSchema = createSearchParamsSchema(
  "Task",
  {
    _id: z.string().min(1).optional(),
    identifier: z.string().min(1).optional(),
    code: z.string().min(1).optional(),
    encounter: z.string().min(1).optional(),
    subject: z.string().min(1).optional(),
  },
  {
    owner: z.string().min(1).optional(),
    requester: z.string().min(1).optional(),
    patient: z.string().min(1).optional(),
  },
);

export type Task = z.infer<typeof TaskSchema>;
export type TaskCreateInput = z.infer<typeof TaskCreateSchema>;
export type TaskSearchParams = z.infer<typeof TaskSearchParamsSchema>;
export type TaskSearchResponse = z.infer<typeof TaskBundleSchema>;
