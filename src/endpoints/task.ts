import type { Transport } from "../http/transport";
import {
  type Task,
  TaskBundleSchema,
  type TaskCreateInput,
  TaskCreateSchema,
  TaskSchema,
  type TaskSearchParams,
  TaskSearchParamsSchema,
  type TaskSearchResponse,
} from "../schemas/task";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type TaskClient = ResourceClient<
  TaskCreateInput,
  Task,
  TaskSearchParams,
  TaskSearchResponse
>;

export function createTaskClient(transport: Transport): TaskClient {
  return createResourceClient(transport, {
    resourceType: "Task",
    createSchema: TaskCreateSchema,
    resourceSchema: TaskSchema,
    bundleSchema: TaskBundleSchema,
    searchParamsSchema: TaskSearchParamsSchema,
  });
}
