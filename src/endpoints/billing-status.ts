import type { Transport } from "../http/transport";
import {
  type BillingStatus,
  type BillingStatusCreateInput,
  BillingStatusCreateSchema,
  BillingStatusSchema,
} from "../schemas/billing-status";
import {
  type UnsearchableResourceClient,
  createUnsearchableResourceClient,
} from "./resource-client";

export type BillingStatusClient = UnsearchableResourceClient<
  BillingStatusCreateInput,
  BillingStatus
>;

export function createBillingStatusClient(transport: Transport): BillingStatusClient {
  return createUnsearchableResourceClient(transport, {
    resourceType: "BillingStatus",
    createSchema: BillingStatusCreateSchema,
    resourceSchema: BillingStatusSchema,
  });
}
