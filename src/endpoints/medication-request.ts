import type { Transport } from "../http/transport";
import {
  type MedicationRequest,
  MedicationRequestBundleSchema,
  type MedicationRequestCreateInput,
  MedicationRequestCreateSchema,
  MedicationRequestSchema,
  type MedicationRequestSearchParams,
  MedicationRequestSearchParamsSchema,
  type MedicationRequestSearchResponse,
} from "../schemas/medication-request";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type MedicationRequestClient = ResourceClient<
  MedicationRequestCreateInput,
  MedicationRequest,
  MedicationRequestSearchParams,
  MedicationRequestSearchResponse
>;

export function createMedicationRequestClient(transport: Transport): MedicationRequestClient {
  return createResourceClient(transport, {
    resourceType: "MedicationRequest",
    createSchema: MedicationRequestCreateSchema,
    resourceSchema: MedicationRequestSchema,
    bundleSchema: MedicationRequestBundleSchema,
    searchParamsSchema: MedicationRequestSearchParamsSchema,
  });
}
