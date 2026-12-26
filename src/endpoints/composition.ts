import type { Transport } from "../http/transport";
import {
  type Composition,
  CompositionBundleSchema,
  type CompositionCreateInput,
  CompositionCreateSchema,
  CompositionSchema,
  type CompositionSearchParams,
  CompositionSearchParamsSchema,
  type CompositionSearchResponse,
} from "../schemas/composition";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type CompositionClient = ResourceClient<
  CompositionCreateInput,
  Composition,
  CompositionSearchParams,
  CompositionSearchResponse
>;

export function createCompositionClient(transport: Transport): CompositionClient {
  return createResourceClient(transport, {
    resourceType: "Composition",
    createSchema: CompositionCreateSchema,
    resourceSchema: CompositionSchema,
    bundleSchema: CompositionBundleSchema,
    searchParamsSchema: CompositionSearchParamsSchema,
  });
}
