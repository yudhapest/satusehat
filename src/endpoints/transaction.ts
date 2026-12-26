import type { Transport } from "../http/transport";
import {
  type BundleTransactionInput,
  BundleTransactionSchema,
  type ResourceBundle,
  ResourceBundleSchema,
} from "../schemas/bundle";

/** Submits a transaction or batch Bundle: several resources in one request. */
export type TransactionOperation = (
  input: BundleTransactionInput,
  signal?: AbortSignal,
) => Promise<ResourceBundle>;

export function createTransactionOperation(transport: Transport): TransactionOperation {
  return async (input, signal) =>
    transport.request({
      method: "POST",
      path: "",
      body: input,
      bodySchema: BundleTransactionSchema,
      responseSchema: ResourceBundleSchema,
      ...(signal ? { signal } : {}),
    });
}
