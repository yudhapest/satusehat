import type { Transport } from "../http/transport";
import {
  type Encounter,
  EncounterBundleSchema,
  type EncounterCreateInput,
  EncounterCreateSchema,
  EncounterSchema,
  type EncounterSearchParams,
  EncounterSearchParamsSchema,
  type EncounterSearchResponse,
  type EncounterUpdateInput,
  EncounterUpdateSchema,
} from "../schemas/encounter";
import {
  type EverythingOperation,
  type ResourceClient,
  createEverythingOperation,
  createResourceClient,
} from "./resource-client";

export type EncounterClient = ResourceClient<
  EncounterCreateInput,
  Encounter,
  EncounterSearchParams,
  EncounterSearchResponse,
  EncounterUpdateInput
> &
  EverythingOperation;

export function createEncounterClient(transport: Transport): EncounterClient {
  return {
    ...createResourceClient(transport, {
      resourceType: "Encounter",
      createSchema: EncounterCreateSchema,
      updateSchema: EncounterUpdateSchema,
      resourceSchema: EncounterSchema,
      bundleSchema: EncounterBundleSchema,
      searchParamsSchema: EncounterSearchParamsSchema,
    }),
    everything: createEverythingOperation(transport, "Encounter"),
  };
}
