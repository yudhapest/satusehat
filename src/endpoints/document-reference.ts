import type { Transport } from "../http/transport";
import {
  type DocumentReference,
  DocumentReferenceBundleSchema,
  type DocumentReferenceCreateInput,
  DocumentReferenceCreateSchema,
  DocumentReferenceSchema,
  type DocumentReferenceSearchParams,
  DocumentReferenceSearchParamsSchema,
  type DocumentReferenceSearchResponse,
} from "../schemas/document-reference";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type DocumentReferenceClient = ResourceClient<
  DocumentReferenceCreateInput,
  DocumentReference,
  DocumentReferenceSearchParams,
  DocumentReferenceSearchResponse
>;

export function createDocumentReferenceClient(transport: Transport): DocumentReferenceClient {
  return createResourceClient(transport, {
    resourceType: "DocumentReference",
    createSchema: DocumentReferenceCreateSchema,
    resourceSchema: DocumentReferenceSchema,
    bundleSchema: DocumentReferenceBundleSchema,
    searchParamsSchema: DocumentReferenceSearchParamsSchema,
  });
}
