import type { Transport } from "../http/transport";
import {
  type MedicationDispense,
  MedicationDispenseBundleSchema,
  type MedicationDispenseCreateInput,
  MedicationDispenseCreateSchema,
  MedicationDispenseSchema,
  type MedicationDispenseSearchParams,
  MedicationDispenseSearchParamsSchema,
  type MedicationDispenseSearchResponse,
} from "../schemas/medication-dispense";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type MedicationDispenseClient = ResourceClient<
  MedicationDispenseCreateInput,
  MedicationDispense,
  MedicationDispenseSearchParams,
  MedicationDispenseSearchResponse
>;

export function createMedicationDispenseClient(transport: Transport): MedicationDispenseClient {
  return createResourceClient(transport, {
    resourceType: "MedicationDispense",
    createSchema: MedicationDispenseCreateSchema,
    resourceSchema: MedicationDispenseSchema,
    bundleSchema: MedicationDispenseBundleSchema,
    searchParamsSchema: MedicationDispenseSearchParamsSchema,
  });
}
