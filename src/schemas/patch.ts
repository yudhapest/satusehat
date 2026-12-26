import { z } from "zod";

export const ReplacePatchOperationSchema = z.object({
  op: z.literal("replace"),
  path: z.string().min(1),
  value: z.unknown(),
});

/** JSON Patch body accepted by SATUSEHAT (replace operations only). */
export const ReplacePatchSchema = z.array(ReplacePatchOperationSchema).min(1);

export type ReplacePatchOperation = z.infer<typeof ReplacePatchOperationSchema>;
export type ReplacePatchInput = z.infer<typeof ReplacePatchSchema>;
