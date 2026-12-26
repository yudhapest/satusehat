import type { Transport } from "../http/transport";
import {
  type ChargeItem,
  ChargeItemBundleSchema,
  type ChargeItemCreateInput,
  ChargeItemCreateSchema,
  ChargeItemSchema,
  type ChargeItemSearchParams,
  ChargeItemSearchParamsSchema,
  type ChargeItemSearchResponse,
} from "../schemas/charge-item";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type ChargeItemClient = ResourceClient<
  ChargeItemCreateInput,
  ChargeItem,
  ChargeItemSearchParams,
  ChargeItemSearchResponse
>;

export function createChargeItemClient(transport: Transport): ChargeItemClient {
  return createResourceClient(transport, {
    resourceType: "ChargeItem",
    createSchema: ChargeItemCreateSchema,
    resourceSchema: ChargeItemSchema,
    bundleSchema: ChargeItemBundleSchema,
    searchParamsSchema: ChargeItemSearchParamsSchema,
  });
}
