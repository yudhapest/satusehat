import type { Transport } from "../http/transport";
import {
  type ClaimResponse,
  ClaimResponseBundleSchema,
  type ClaimResponseCreateInput,
  ClaimResponseCreateSchema,
  ClaimResponseSchema,
  type ClaimResponseSearchParams,
  ClaimResponseSearchParamsSchema,
  type ClaimResponseSearchResponse,
} from "../schemas/claim-response";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type ClaimResponseClient = ResourceClient<
  ClaimResponseCreateInput,
  ClaimResponse,
  ClaimResponseSearchParams,
  ClaimResponseSearchResponse
>;

export function createClaimResponseClient(transport: Transport): ClaimResponseClient {
  return createResourceClient(transport, {
    resourceType: "ClaimResponse",
    createSchema: ClaimResponseCreateSchema,
    resourceSchema: ClaimResponseSchema,
    bundleSchema: ClaimResponseBundleSchema,
    searchParamsSchema: ClaimResponseSearchParamsSchema,
  });
}
