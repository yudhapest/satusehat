import type { Transport } from "../http/transport";
import {
  type PaymentReconciliation,
  PaymentReconciliationBundleSchema,
  type PaymentReconciliationCreateInput,
  PaymentReconciliationCreateSchema,
  PaymentReconciliationSchema,
  type PaymentReconciliationSearchParams,
  PaymentReconciliationSearchParamsSchema,
  type PaymentReconciliationSearchResponse,
} from "../schemas/payment-reconciliation";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type PaymentReconciliationClient = ResourceClient<
  PaymentReconciliationCreateInput,
  PaymentReconciliation,
  PaymentReconciliationSearchParams,
  PaymentReconciliationSearchResponse
>;

export function createPaymentReconciliationClient(
  transport: Transport,
): PaymentReconciliationClient {
  return createResourceClient(transport, {
    resourceType: "PaymentReconciliation",
    createSchema: PaymentReconciliationCreateSchema,
    resourceSchema: PaymentReconciliationSchema,
    bundleSchema: PaymentReconciliationBundleSchema,
    searchParamsSchema: PaymentReconciliationSearchParamsSchema,
  });
}
