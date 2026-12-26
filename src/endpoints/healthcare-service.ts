import type { Transport } from "../http/transport";
import {
  type HealthcareService,
  HealthcareServiceBundleSchema,
  type HealthcareServiceCreateInput,
  HealthcareServiceCreateSchema,
  HealthcareServiceSchema,
  type HealthcareServiceSearchParams,
  HealthcareServiceSearchParamsSchema,
  type HealthcareServiceSearchResponse,
} from "../schemas/healthcare-service";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type HealthcareServiceClient = ResourceClient<
  HealthcareServiceCreateInput,
  HealthcareService,
  HealthcareServiceSearchParams,
  HealthcareServiceSearchResponse
>;

export function createHealthcareServiceClient(transport: Transport): HealthcareServiceClient {
  return createResourceClient(transport, {
    resourceType: "HealthcareService",
    createSchema: HealthcareServiceCreateSchema,
    resourceSchema: HealthcareServiceSchema,
    bundleSchema: HealthcareServiceBundleSchema,
    searchParamsSchema: HealthcareServiceSearchParamsSchema,
  });
}
