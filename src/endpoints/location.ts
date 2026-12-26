import type { Transport } from "../http/transport";
import {
  type Location,
  LocationBundleSchema,
  type LocationCreateInput,
  LocationCreateSchema,
  LocationSchema,
  type LocationSearchParams,
  LocationSearchParamsSchema,
  type LocationSearchResponse,
} from "../schemas/location";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type LocationClient = ResourceClient<
  LocationCreateInput,
  Location,
  LocationSearchParams,
  LocationSearchResponse
>;

export function createLocationClient(transport: Transport): LocationClient {
  return createResourceClient(transport, {
    resourceType: "Location",
    createSchema: LocationCreateSchema,
    resourceSchema: LocationSchema,
    bundleSchema: LocationBundleSchema,
    searchParamsSchema: LocationSearchParamsSchema,
  });
}
