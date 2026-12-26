import type { Transport } from "../http/transport";
import {
  type SupplyDelivery,
  SupplyDeliveryBundleSchema,
  type SupplyDeliveryCreateInput,
  SupplyDeliveryCreateSchema,
  SupplyDeliverySchema,
  type SupplyDeliverySearchParams,
  SupplyDeliverySearchParamsSchema,
  type SupplyDeliverySearchResponse,
} from "../schemas/supply-delivery";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type SupplyDeliveryClient = ResourceClient<
  SupplyDeliveryCreateInput,
  SupplyDelivery,
  SupplyDeliverySearchParams,
  SupplyDeliverySearchResponse
>;

export function createSupplyDeliveryClient(transport: Transport): SupplyDeliveryClient {
  return createResourceClient(transport, {
    resourceType: "SupplyDelivery",
    createSchema: SupplyDeliveryCreateSchema,
    resourceSchema: SupplyDeliverySchema,
    bundleSchema: SupplyDeliveryBundleSchema,
    searchParamsSchema: SupplyDeliverySearchParamsSchema,
  });
}
