import type { Transport } from "../http/transport";
import {
  type DeviceUseStatement,
  DeviceUseStatementBundleSchema,
  type DeviceUseStatementCreateInput,
  DeviceUseStatementCreateSchema,
  DeviceUseStatementSchema,
  type DeviceUseStatementSearchParams,
  DeviceUseStatementSearchParamsSchema,
  type DeviceUseStatementSearchResponse,
} from "../schemas/device-use-statement";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type DeviceUseStatementClient = ResourceClient<
  DeviceUseStatementCreateInput,
  DeviceUseStatement,
  DeviceUseStatementSearchParams,
  DeviceUseStatementSearchResponse
>;

export function createDeviceUseStatementClient(transport: Transport): DeviceUseStatementClient {
  return createResourceClient(transport, {
    resourceType: "DeviceUseStatement",
    createSchema: DeviceUseStatementCreateSchema,
    resourceSchema: DeviceUseStatementSchema,
    bundleSchema: DeviceUseStatementBundleSchema,
    searchParamsSchema: DeviceUseStatementSearchParamsSchema,
  });
}
