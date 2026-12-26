import type { Transport } from "../http/transport";
import {
  type SupplyRequest,
  SupplyRequestBundleSchema,
  type SupplyRequestCreateInput,
  SupplyRequestCreateSchema,
  SupplyRequestSchema,
  type SupplyRequestSearchParams,
  SupplyRequestSearchParamsSchema,
  type SupplyRequestSearchResponse,
} from "../schemas/supply-request";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type SupplyRequestClient = ResourceClient<
  SupplyRequestCreateInput,
  SupplyRequest,
  SupplyRequestSearchParams,
  SupplyRequestSearchResponse
>;

export function createSupplyRequestClient(transport: Transport): SupplyRequestClient {
  return createResourceClient(transport, {
    resourceType: "SupplyRequest",
    createSchema: SupplyRequestCreateSchema,
    resourceSchema: SupplyRequestSchema,
    bundleSchema: SupplyRequestBundleSchema,
    searchParamsSchema: SupplyRequestSearchParamsSchema,
  });
}
