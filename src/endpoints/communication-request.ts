import type { Transport } from "../http/transport";
import {
  type CommunicationRequest,
  CommunicationRequestBundleSchema,
  type CommunicationRequestCreateInput,
  CommunicationRequestCreateSchema,
  CommunicationRequestSchema,
  type CommunicationRequestSearchParams,
  CommunicationRequestSearchParamsSchema,
  type CommunicationRequestSearchResponse,
} from "../schemas/communication-request";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type CommunicationRequestClient = ResourceClient<
  CommunicationRequestCreateInput,
  CommunicationRequest,
  CommunicationRequestSearchParams,
  CommunicationRequestSearchResponse
>;

export function createCommunicationRequestClient(transport: Transport): CommunicationRequestClient {
  return createResourceClient(transport, {
    resourceType: "CommunicationRequest",
    createSchema: CommunicationRequestCreateSchema,
    resourceSchema: CommunicationRequestSchema,
    bundleSchema: CommunicationRequestBundleSchema,
    searchParamsSchema: CommunicationRequestSearchParamsSchema,
  });
}
