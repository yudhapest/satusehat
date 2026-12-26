import type { Transport } from "../http/transport";
import {
  type Device,
  DeviceBundleSchema,
  type DeviceCreateInput,
  DeviceCreateSchema,
  DeviceSchema,
  type DeviceSearchParams,
  DeviceSearchParamsSchema,
  type DeviceSearchResponse,
} from "../schemas/device";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type DeviceClient = ResourceClient<
  DeviceCreateInput,
  Device,
  DeviceSearchParams,
  DeviceSearchResponse
>;

export function createDeviceClient(transport: Transport): DeviceClient {
  return createResourceClient(transport, {
    resourceType: "Device",
    createSchema: DeviceCreateSchema,
    resourceSchema: DeviceSchema,
    bundleSchema: DeviceBundleSchema,
    searchParamsSchema: DeviceSearchParamsSchema,
  });
}
