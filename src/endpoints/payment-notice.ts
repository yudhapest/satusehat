import type { Transport } from "../http/transport";
import {
  type PaymentNotice,
  PaymentNoticeBundleSchema,
  type PaymentNoticeCreateInput,
  PaymentNoticeCreateSchema,
  PaymentNoticeSchema,
  type PaymentNoticeSearchParams,
  PaymentNoticeSearchParamsSchema,
  type PaymentNoticeSearchResponse,
} from "../schemas/payment-notice";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type PaymentNoticeClient = ResourceClient<
  PaymentNoticeCreateInput,
  PaymentNotice,
  PaymentNoticeSearchParams,
  PaymentNoticeSearchResponse
>;

export function createPaymentNoticeClient(transport: Transport): PaymentNoticeClient {
  return createResourceClient(transport, {
    resourceType: "PaymentNotice",
    createSchema: PaymentNoticeCreateSchema,
    resourceSchema: PaymentNoticeSchema,
    bundleSchema: PaymentNoticeBundleSchema,
    searchParamsSchema: PaymentNoticeSearchParamsSchema,
  });
}
