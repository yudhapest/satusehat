import type { Transport } from "../http/transport";
import {
  type Coverage,
  CoverageBundleSchema,
  type CoverageCreateInput,
  CoverageCreateSchema,
  CoverageSchema,
  type CoverageSearchParams,
  CoverageSearchParamsSchema,
  type CoverageSearchResponse,
} from "../schemas/coverage";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type CoverageClient = ResourceClient<
  CoverageCreateInput,
  Coverage,
  CoverageSearchParams,
  CoverageSearchResponse
>;

export function createCoverageClient(transport: Transport): CoverageClient {
  return createResourceClient(transport, {
    resourceType: "Coverage",
    createSchema: CoverageCreateSchema,
    resourceSchema: CoverageSchema,
    bundleSchema: CoverageBundleSchema,
    searchParamsSchema: CoverageSearchParamsSchema,
  });
}
