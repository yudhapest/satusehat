import type { Transport } from "../http/transport";
import {
  type RelatedPerson,
  RelatedPersonBundleSchema,
  type RelatedPersonCreateInput,
  RelatedPersonCreateSchema,
  RelatedPersonSchema,
  type RelatedPersonSearchParams,
  RelatedPersonSearchParamsSchema,
  type RelatedPersonSearchResponse,
} from "../schemas/related-person";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type RelatedPersonClient = ResourceClient<
  RelatedPersonCreateInput,
  RelatedPerson,
  RelatedPersonSearchParams,
  RelatedPersonSearchResponse
>;

export function createRelatedPersonClient(transport: Transport): RelatedPersonClient {
  return createResourceClient(transport, {
    resourceType: "RelatedPerson",
    createSchema: RelatedPersonCreateSchema,
    resourceSchema: RelatedPersonSchema,
    bundleSchema: RelatedPersonBundleSchema,
    searchParamsSchema: RelatedPersonSearchParamsSchema,
  });
}
