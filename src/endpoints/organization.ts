import type { Transport } from "../http/transport";
import {
  type Organization,
  OrganizationBundleSchema,
  type OrganizationCreateInput,
  OrganizationCreateSchema,
  OrganizationSchema,
  type OrganizationSearchParams,
  OrganizationSearchParamsSchema,
  type OrganizationSearchResponse,
} from "../schemas/organization";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type OrganizationClient = ResourceClient<
  OrganizationCreateInput,
  Organization,
  OrganizationSearchParams,
  OrganizationSearchResponse
>;

export function createOrganizationClient(transport: Transport): OrganizationClient {
  return createResourceClient(transport, {
    resourceType: "Organization",
    createSchema: OrganizationCreateSchema,
    resourceSchema: OrganizationSchema,
    bundleSchema: OrganizationBundleSchema,
    searchParamsSchema: OrganizationSearchParamsSchema,
  });
}
