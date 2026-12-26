import type { Transport } from "../http/transport";
import {
  type ServiceRequest,
  ServiceRequestBundleSchema,
  type ServiceRequestCreateInput,
  ServiceRequestCreateSchema,
  ServiceRequestSchema,
  type ServiceRequestSearchParams,
  ServiceRequestSearchParamsSchema,
  type ServiceRequestSearchResponse,
} from "../schemas/service-request";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type ServiceRequestClient = ResourceClient<
  ServiceRequestCreateInput,
  ServiceRequest,
  ServiceRequestSearchParams,
  ServiceRequestSearchResponse
>;

export function createServiceRequestClient(transport: Transport): ServiceRequestClient {
  return createResourceClient(transport, {
    resourceType: "ServiceRequest",
    createSchema: ServiceRequestCreateSchema,
    resourceSchema: ServiceRequestSchema,
    bundleSchema: ServiceRequestBundleSchema,
    searchParamsSchema: ServiceRequestSearchParamsSchema,
  });
}
