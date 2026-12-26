import type { Transport } from "../http/transport";
import {
  type CoverageEligibilityResponse,
  CoverageEligibilityResponseBundleSchema,
  type CoverageEligibilityResponseCreateInput,
  CoverageEligibilityResponseCreateSchema,
  CoverageEligibilityResponseSchema,
  type CoverageEligibilityResponseSearchParams,
  CoverageEligibilityResponseSearchParamsSchema,
  type CoverageEligibilityResponseSearchResponse,
} from "../schemas/coverage-eligibility-response";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type CoverageEligibilityResponseClient = ResourceClient<
  CoverageEligibilityResponseCreateInput,
  CoverageEligibilityResponse,
  CoverageEligibilityResponseSearchParams,
  CoverageEligibilityResponseSearchResponse
>;

export function createCoverageEligibilityResponseClient(
  transport: Transport,
): CoverageEligibilityResponseClient {
  return createResourceClient(transport, {
    resourceType: "CoverageEligibilityResponse",
    createSchema: CoverageEligibilityResponseCreateSchema,
    resourceSchema: CoverageEligibilityResponseSchema,
    bundleSchema: CoverageEligibilityResponseBundleSchema,
    searchParamsSchema: CoverageEligibilityResponseSearchParamsSchema,
  });
}
