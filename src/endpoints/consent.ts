import type { Transport } from "../http/transport";
import {
  type Consent,
  ConsentBundleSchema,
  type ConsentCreateInput,
  ConsentCreateSchema,
  ConsentSchema,
  type ConsentSearchParams,
  ConsentSearchParamsSchema,
  type ConsentSearchResponse,
} from "../schemas/consent";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type ConsentClient = ResourceClient<
  ConsentCreateInput,
  Consent,
  ConsentSearchParams,
  ConsentSearchResponse
>;

export function createConsentClient(transport: Transport): ConsentClient {
  return createResourceClient(transport, {
    resourceType: "Consent",
    createSchema: ConsentCreateSchema,
    resourceSchema: ConsentSchema,
    bundleSchema: ConsentBundleSchema,
    searchParamsSchema: ConsentSearchParamsSchema,
  });
}
