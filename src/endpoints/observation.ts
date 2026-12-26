import type { Transport } from "../http/transport";
import {
  type Observation,
  ObservationBundleSchema,
  type ObservationCreateInput,
  ObservationCreateSchema,
  ObservationSchema,
  type ObservationSearchParams,
  ObservationSearchParamsSchema,
  type ObservationSearchResponse,
} from "../schemas/observation";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type ObservationClient = ResourceClient<
  ObservationCreateInput,
  Observation,
  ObservationSearchParams,
  ObservationSearchResponse
>;

export function createObservationClient(transport: Transport): ObservationClient {
  return createResourceClient(transport, {
    resourceType: "Observation",
    createSchema: ObservationCreateSchema,
    resourceSchema: ObservationSchema,
    bundleSchema: ObservationBundleSchema,
    searchParamsSchema: ObservationSearchParamsSchema,
  });
}
