import type { Transport } from "../http/transport";
import {
  type DeviceRequest,
  DeviceRequestBundleSchema,
  type DeviceRequestCreateInput,
  DeviceRequestCreateSchema,
  DeviceRequestSchema,
  type DeviceRequestSearchParams,
  DeviceRequestSearchParamsSchema,
  type DeviceRequestSearchResponse,
} from "../schemas/device-request";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type DeviceRequestClient = ResourceClient<
  DeviceRequestCreateInput,
  DeviceRequest,
  DeviceRequestSearchParams,
  DeviceRequestSearchResponse
>;

export function createDeviceRequestClient(transport: Transport): DeviceRequestClient {
  return createResourceClient(transport, {
    resourceType: "DeviceRequest",
    createSchema: DeviceRequestCreateSchema,
    resourceSchema: DeviceRequestSchema,
    bundleSchema: DeviceRequestBundleSchema,
    searchParamsSchema: DeviceRequestSearchParamsSchema,
  });
}
