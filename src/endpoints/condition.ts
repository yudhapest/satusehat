import type { Transport } from "../http/transport";
import {
  type Condition,
  ConditionBundleSchema,
  type ConditionCreateInput,
  ConditionCreateSchema,
  ConditionSchema,
  type ConditionSearchParams,
  ConditionSearchParamsSchema,
  type ConditionSearchResponse,
} from "../schemas/condition";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type ConditionClient = ResourceClient<
  ConditionCreateInput,
  Condition,
  ConditionSearchParams,
  ConditionSearchResponse
>;

export function createConditionClient(transport: Transport): ConditionClient {
  return createResourceClient(transport, {
    resourceType: "Condition",
    createSchema: ConditionCreateSchema,
    resourceSchema: ConditionSchema,
    bundleSchema: ConditionBundleSchema,
    searchParamsSchema: ConditionSearchParamsSchema,
  });
}
