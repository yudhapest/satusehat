import type { Transport } from "../http/transport";
import {
  type PurificationDecision,
  type PurificationDecisionCreateInput,
  PurificationDecisionCreateSchema,
  PurificationDecisionSchema,
} from "../schemas/purification-decision";
import {
  type UnsearchableResourceClient,
  createUnsearchableResourceClient,
} from "./resource-client";

export type PurificationDecisionClient = UnsearchableResourceClient<
  PurificationDecisionCreateInput,
  PurificationDecision
>;

export function createPurificationDecisionClient(transport: Transport): PurificationDecisionClient {
  return createUnsearchableResourceClient(transport, {
    resourceType: "PurificationDecision",
    createSchema: PurificationDecisionCreateSchema,
    resourceSchema: PurificationDecisionSchema,
  });
}
