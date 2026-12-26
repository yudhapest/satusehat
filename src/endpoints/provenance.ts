import type { Transport } from "../http/transport";
import {
  type Provenance,
  ProvenanceBundleSchema,
  type ProvenanceCreateInput,
  ProvenanceCreateSchema,
  ProvenanceSchema,
  type ProvenanceSearchParams,
  ProvenanceSearchParamsSchema,
  type ProvenanceSearchResponse,
} from "../schemas/provenance";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type ProvenanceClient = ResourceClient<
  ProvenanceCreateInput,
  Provenance,
  ProvenanceSearchParams,
  ProvenanceSearchResponse
>;

export function createProvenanceClient(transport: Transport): ProvenanceClient {
  return createResourceClient(transport, {
    resourceType: "Provenance",
    createSchema: ProvenanceCreateSchema,
    resourceSchema: ProvenanceSchema,
    bundleSchema: ProvenanceBundleSchema,
    searchParamsSchema: ProvenanceSearchParamsSchema,
  });
}
