import type { Transport } from "../http/transport";
import {
  type DeviceDispense,
  DeviceDispenseBundleSchema,
  type DeviceDispenseCreateInput,
  DeviceDispenseCreateSchema,
  DeviceDispenseSchema,
  type DeviceDispenseSearchParams,
  DeviceDispenseSearchParamsSchema,
  type DeviceDispenseSearchResponse,
} from "../schemas/device-dispense";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type DeviceDispenseClient = ResourceClient<
  DeviceDispenseCreateInput,
  DeviceDispense,
  DeviceDispenseSearchParams,
  DeviceDispenseSearchResponse
>;

export function createDeviceDispenseClient(transport: Transport): DeviceDispenseClient {
  return createResourceClient(transport, {
    resourceType: "DeviceDispense",
    createSchema: DeviceDispenseCreateSchema,
    resourceSchema: DeviceDispenseSchema,
    bundleSchema: DeviceDispenseBundleSchema,
    searchParamsSchema: DeviceDispenseSearchParamsSchema,
  });
}
