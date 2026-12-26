import type { Transport } from "../http/transport";
import {
  type ChargeItemDefinition,
  ChargeItemDefinitionBundleSchema,
  type ChargeItemDefinitionCreateInput,
  ChargeItemDefinitionCreateSchema,
  ChargeItemDefinitionSchema,
  type ChargeItemDefinitionSearchParams,
  ChargeItemDefinitionSearchParamsSchema,
  type ChargeItemDefinitionSearchResponse,
} from "../schemas/charge-item-definition";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type ChargeItemDefinitionClient = ResourceClient<
  ChargeItemDefinitionCreateInput,
  ChargeItemDefinition,
  ChargeItemDefinitionSearchParams,
  ChargeItemDefinitionSearchResponse
>;

export function createChargeItemDefinitionClient(transport: Transport): ChargeItemDefinitionClient {
  return createResourceClient(transport, {
    resourceType: "ChargeItemDefinition",
    createSchema: ChargeItemDefinitionCreateSchema,
    resourceSchema: ChargeItemDefinitionSchema,
    bundleSchema: ChargeItemDefinitionBundleSchema,
    searchParamsSchema: ChargeItemDefinitionSearchParamsSchema,
  });
}
