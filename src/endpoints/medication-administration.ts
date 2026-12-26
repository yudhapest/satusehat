import type { Transport } from "../http/transport";
import {
  type MedicationAdministration,
  MedicationAdministrationBundleSchema,
  type MedicationAdministrationCreateInput,
  MedicationAdministrationCreateSchema,
  MedicationAdministrationSchema,
  type MedicationAdministrationSearchParams,
  MedicationAdministrationSearchParamsSchema,
  type MedicationAdministrationSearchResponse,
} from "../schemas/medication-administration";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type MedicationAdministrationClient = ResourceClient<
  MedicationAdministrationCreateInput,
  MedicationAdministration,
  MedicationAdministrationSearchParams,
  MedicationAdministrationSearchResponse
>;

export function createMedicationAdministrationClient(
  transport: Transport,
): MedicationAdministrationClient {
  return createResourceClient(transport, {
    resourceType: "MedicationAdministration",
    createSchema: MedicationAdministrationCreateSchema,
    resourceSchema: MedicationAdministrationSchema,
    bundleSchema: MedicationAdministrationBundleSchema,
    searchParamsSchema: MedicationAdministrationSearchParamsSchema,
  });
}
