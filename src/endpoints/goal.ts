import type { Transport } from "../http/transport";
import {
  type Goal,
  GoalBundleSchema,
  type GoalCreateInput,
  GoalCreateSchema,
  GoalSchema,
  type GoalSearchParams,
  GoalSearchParamsSchema,
  type GoalSearchResponse,
} from "../schemas/goal";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type GoalClient = ResourceClient<
  GoalCreateInput,
  Goal,
  GoalSearchParams,
  GoalSearchResponse
>;

export function createGoalClient(transport: Transport): GoalClient {
  return createResourceClient(transport, {
    resourceType: "Goal",
    createSchema: GoalCreateSchema,
    resourceSchema: GoalSchema,
    bundleSchema: GoalBundleSchema,
    searchParamsSchema: GoalSearchParamsSchema,
  });
}
