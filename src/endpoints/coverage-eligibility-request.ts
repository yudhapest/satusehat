import type { Transport } from "../http/transport";
import {
  type CoverageEligibilityRequest,
  CoverageEligibilityRequestBundleSchema,
  type CoverageEligibilityRequestCreateInput,
  CoverageEligibilityRequestCreateSchema,
  CoverageEligibilityRequestSchema,
  type CoverageEligibilityRequestSearchParams,
  CoverageEligibilityRequestSearchParamsSchema,
  type CoverageEligibilityRequestSearchResponse,
} from "../schemas/coverage-eligibility-request";
import {
  type EverythingOperation,
  type ResourceClient,
  createEverythingOperation,
  createResourceClient,
} from "./resource-client";

export type CoverageEligibilityRequestClient = ResourceClient<
  CoverageEligibilityRequestCreateInput,
  CoverageEligibilityRequest,
  CoverageEligibilityRequestSearchParams,
  CoverageEligibilityRequestSearchResponse
> &
  EverythingOperation;

export function createCoverageEligibilityRequestClient(
  transport: Transport,
): CoverageEligibilityRequestClient {
  return {
    ...createResourceClient(transport, {
      resourceType: "CoverageEligibilityRequest",
      createSchema: CoverageEligibilityRequestCreateSchema,
      resourceSchema: CoverageEligibilityRequestSchema,
      bundleSchema: CoverageEligibilityRequestBundleSchema,
      searchParamsSchema: CoverageEligibilityRequestSearchParamsSchema,
    }),
    everything: createEverythingOperation(transport, "CoverageEligibilityRequest"),
  };
}
