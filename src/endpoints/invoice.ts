import type { Transport } from "../http/transport";
import {
  type Invoice,
  InvoiceBundleSchema,
  type InvoiceCreateInput,
  InvoiceCreateSchema,
  InvoiceSchema,
  type InvoiceSearchParams,
  InvoiceSearchParamsSchema,
  type InvoiceSearchResponse,
} from "../schemas/invoice";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type InvoiceClient = ResourceClient<
  InvoiceCreateInput,
  Invoice,
  InvoiceSearchParams,
  InvoiceSearchResponse
>;

export function createInvoiceClient(transport: Transport): InvoiceClient {
  return createResourceClient(transport, {
    resourceType: "Invoice",
    createSchema: InvoiceCreateSchema,
    resourceSchema: InvoiceSchema,
    bundleSchema: InvoiceBundleSchema,
    searchParamsSchema: InvoiceSearchParamsSchema,
  });
}
