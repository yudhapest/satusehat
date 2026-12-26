import type { Transport } from "../http/transport";
import {
  type FamilyMemberHistory,
  FamilyMemberHistoryBundleSchema,
  type FamilyMemberHistoryCreateInput,
  FamilyMemberHistoryCreateSchema,
  FamilyMemberHistorySchema,
  type FamilyMemberHistorySearchParams,
  FamilyMemberHistorySearchParamsSchema,
  type FamilyMemberHistorySearchResponse,
} from "../schemas/family-member-history";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type FamilyMemberHistoryClient = ResourceClient<
  FamilyMemberHistoryCreateInput,
  FamilyMemberHistory,
  FamilyMemberHistorySearchParams,
  FamilyMemberHistorySearchResponse
>;

export function createFamilyMemberHistoryClient(transport: Transport): FamilyMemberHistoryClient {
  return createResourceClient(transport, {
    resourceType: "FamilyMemberHistory",
    createSchema: FamilyMemberHistoryCreateSchema,
    resourceSchema: FamilyMemberHistorySchema,
    bundleSchema: FamilyMemberHistoryBundleSchema,
    searchParamsSchema: FamilyMemberHistorySearchParamsSchema,
  });
}
