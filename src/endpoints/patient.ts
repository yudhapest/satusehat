import type { Transport } from "../http/transport";
import {
  type Patient,
  PatientBundleSchema,
  type PatientCreateInput,
  PatientCreateSchema,
  type PatientPatchInput,
  PatientPatchSchema,
  PatientSchema,
  type PatientSearchParams,
  PatientSearchParamsSchema,
  type PatientSearchResponse,
} from "../schemas/patient";
import {
  type EverythingOperation,
  type ResourceByIdInput,
  type ResourceWriteInput,
  type SearchOperation,
  createCreateOperation,
  createEverythingOperation,
  createGetByIdOperation,
  createPatchOperation,
  createSearchOperation,
} from "./resource-client";

/** SATUSEHAT offers no full update (PUT) for Patient. */
export interface PatientClient
  extends EverythingOperation, SearchOperation<PatientSearchParams, PatientSearchResponse> {
  create(input: PatientCreateInput, signal?: AbortSignal): Promise<Patient>;
  getById(input: ResourceByIdInput): Promise<Patient>;
  patch(input: ResourceWriteInput<PatientPatchInput>): Promise<Patient>;
}

export function createPatientClient(transport: Transport): PatientClient {
  const config = {
    resourceType: "Patient",
    createSchema: PatientCreateSchema,
    patchSchema: PatientPatchSchema,
    resourceSchema: PatientSchema,
    bundleSchema: PatientBundleSchema,
    searchParamsSchema: PatientSearchParamsSchema,
  };

  return {
    create: createCreateOperation(transport, config),
    getById: createGetByIdOperation(transport, config),
    search: createSearchOperation(transport, config),
    patch: createPatchOperation(transport, config),
    everything: createEverythingOperation(transport, config.resourceType),
  };
}
