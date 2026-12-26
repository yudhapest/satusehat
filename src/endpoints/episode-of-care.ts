import type { Transport } from "../http/transport";
import {
  type EpisodeOfCare,
  EpisodeOfCareBundleSchema,
  type EpisodeOfCareCreateInput,
  EpisodeOfCareCreateSchema,
  EpisodeOfCareSchema,
  type EpisodeOfCareSearchParams,
  EpisodeOfCareSearchParamsSchema,
  type EpisodeOfCareSearchResponse,
} from "../schemas/episode-of-care";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type EpisodeOfCareClient = ResourceClient<
  EpisodeOfCareCreateInput,
  EpisodeOfCare,
  EpisodeOfCareSearchParams,
  EpisodeOfCareSearchResponse
>;

export function createEpisodeOfCareClient(transport: Transport): EpisodeOfCareClient {
  return createResourceClient(transport, {
    resourceType: "EpisodeOfCare",
    createSchema: EpisodeOfCareCreateSchema,
    resourceSchema: EpisodeOfCareSchema,
    bundleSchema: EpisodeOfCareBundleSchema,
    searchParamsSchema: EpisodeOfCareSearchParamsSchema,
  });
}
