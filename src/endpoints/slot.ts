import type { Transport } from "../http/transport";
import {
  type Slot,
  SlotBundleSchema,
  type SlotCreateInput,
  SlotCreateSchema,
  SlotSchema,
  type SlotSearchParams,
  SlotSearchParamsSchema,
  type SlotSearchResponse,
} from "../schemas/slot";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type SlotClient = ResourceClient<
  SlotCreateInput,
  Slot,
  SlotSearchParams,
  SlotSearchResponse
>;

export function createSlotClient(transport: Transport): SlotClient {
  return createResourceClient(transport, {
    resourceType: "Slot",
    createSchema: SlotCreateSchema,
    resourceSchema: SlotSchema,
    bundleSchema: SlotBundleSchema,
    searchParamsSchema: SlotSearchParamsSchema,
  });
}
