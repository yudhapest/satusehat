import type { Transport } from "../http/transport";
import {
  type ChargeItemResponse,
  type ChargeItemResponseCreateInput,
  ChargeItemResponseCreateSchema,
  ChargeItemResponseSchema,
} from "../schemas/charge-item-response";
import {
  type UnsearchableResourceClient,
  createUnsearchableResourceClient,
} from "./resource-client";

export type ChargeItemResponseClient = UnsearchableResourceClient<
  ChargeItemResponseCreateInput,
  ChargeItemResponse
>;

export function createChargeItemResponseClient(transport: Transport): ChargeItemResponseClient {
  return createUnsearchableResourceClient(transport, {
    resourceType: "ChargeItemResponse",
    createSchema: ChargeItemResponseCreateSchema,
    resourceSchema: ChargeItemResponseSchema,
  });
}
