import type { Transport } from "../http/transport";
import {
  type Claim,
  ClaimBundleSchema,
  type ClaimCreateInput,
  ClaimCreateSchema,
  ClaimSchema,
  type ClaimSearchParams,
  ClaimSearchParamsSchema,
  type ClaimSearchResponse,
} from "../schemas/claim";
import {
  type EverythingOperation,
  type ResourceClient,
  createEverythingOperation,
  createResourceClient,
} from "./resource-client";

export type ClaimClient = ResourceClient<
  ClaimCreateInput,
  Claim,
  ClaimSearchParams,
  ClaimSearchResponse
> &
  EverythingOperation;

export function createClaimClient(transport: Transport): ClaimClient {
  return {
    ...createResourceClient(transport, {
      resourceType: "Claim",
      createSchema: ClaimCreateSchema,
      resourceSchema: ClaimSchema,
      bundleSchema: ClaimBundleSchema,
      searchParamsSchema: ClaimSearchParamsSchema,
    }),
    everything: createEverythingOperation(transport, "Claim"),
  };
}
