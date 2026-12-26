import type { Transport } from "../http/transport";
import {
  type BodyStructure,
  BodyStructureBundleSchema,
  type BodyStructureCreateInput,
  BodyStructureCreateSchema,
  BodyStructureSchema,
  type BodyStructureSearchParams,
  BodyStructureSearchParamsSchema,
  type BodyStructureSearchResponse,
} from "../schemas/body-structure";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type BodyStructureClient = ResourceClient<
  BodyStructureCreateInput,
  BodyStructure,
  BodyStructureSearchParams,
  BodyStructureSearchResponse
>;

export function createBodyStructureClient(transport: Transport): BodyStructureClient {
  return createResourceClient(transport, {
    resourceType: "BodyStructure",
    createSchema: BodyStructureCreateSchema,
    resourceSchema: BodyStructureSchema,
    bundleSchema: BodyStructureBundleSchema,
    searchParamsSchema: BodyStructureSearchParamsSchema,
  });
}
