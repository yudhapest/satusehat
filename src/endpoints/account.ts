import type { Transport } from "../http/transport";
import {
  type Account,
  AccountBundleSchema,
  type AccountCreateInput,
  AccountCreateSchema,
  AccountSchema,
  type AccountSearchParams,
  AccountSearchParamsSchema,
  type AccountSearchResponse,
} from "../schemas/account";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type AccountClient = ResourceClient<
  AccountCreateInput,
  Account,
  AccountSearchParams,
  AccountSearchResponse
>;

export function createAccountClient(transport: Transport): AccountClient {
  return createResourceClient(transport, {
    resourceType: "Account",
    createSchema: AccountCreateSchema,
    resourceSchema: AccountSchema,
    bundleSchema: AccountBundleSchema,
    searchParamsSchema: AccountSearchParamsSchema,
  });
}
