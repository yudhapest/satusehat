import type { Transport } from "../http/transport";
import {
  type Communication,
  CommunicationBundleSchema,
  type CommunicationCreateInput,
  CommunicationCreateSchema,
  CommunicationSchema,
  type CommunicationSearchParams,
  CommunicationSearchParamsSchema,
  type CommunicationSearchResponse,
} from "../schemas/communication";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type CommunicationClient = ResourceClient<
  CommunicationCreateInput,
  Communication,
  CommunicationSearchParams,
  CommunicationSearchResponse
>;

export function createCommunicationClient(transport: Transport): CommunicationClient {
  return createResourceClient(transport, {
    resourceType: "Communication",
    createSchema: CommunicationCreateSchema,
    resourceSchema: CommunicationSchema,
    bundleSchema: CommunicationBundleSchema,
    searchParamsSchema: CommunicationSearchParamsSchema,
  });
}
