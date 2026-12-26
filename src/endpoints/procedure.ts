import type { Transport } from "../http/transport";
import {
  type Procedure,
  ProcedureBundleSchema,
  type ProcedureCreateInput,
  ProcedureCreateSchema,
  ProcedureSchema,
  type ProcedureSearchParams,
  ProcedureSearchParamsSchema,
  type ProcedureSearchResponse,
} from "../schemas/procedure";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type ProcedureClient = ResourceClient<
  ProcedureCreateInput,
  Procedure,
  ProcedureSearchParams,
  ProcedureSearchResponse
>;

export function createProcedureClient(transport: Transport): ProcedureClient {
  return createResourceClient(transport, {
    resourceType: "Procedure",
    createSchema: ProcedureCreateSchema,
    resourceSchema: ProcedureSchema,
    bundleSchema: ProcedureBundleSchema,
    searchParamsSchema: ProcedureSearchParamsSchema,
  });
}
