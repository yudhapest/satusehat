import type { Transport } from "../http/transport";
import {
  type MedicationStatement,
  MedicationStatementBundleSchema,
  type MedicationStatementCreateInput,
  MedicationStatementCreateSchema,
  MedicationStatementSchema,
  type MedicationStatementSearchParams,
  MedicationStatementSearchParamsSchema,
  type MedicationStatementSearchResponse,
} from "../schemas/medication-statement";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type MedicationStatementClient = ResourceClient<
  MedicationStatementCreateInput,
  MedicationStatement,
  MedicationStatementSearchParams,
  MedicationStatementSearchResponse
>;

export function createMedicationStatementClient(transport: Transport): MedicationStatementClient {
  return createResourceClient(transport, {
    resourceType: "MedicationStatement",
    createSchema: MedicationStatementCreateSchema,
    resourceSchema: MedicationStatementSchema,
    bundleSchema: MedicationStatementBundleSchema,
    searchParamsSchema: MedicationStatementSearchParamsSchema,
  });
}
