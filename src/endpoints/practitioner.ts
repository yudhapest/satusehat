import type { Transport } from "../http/transport";
import {
  type Practitioner,
  PractitionerBundleSchema,
  PractitionerSchema,
  type PractitionerSearchParams,
  PractitionerSearchParamsSchema,
  type PractitionerSearchResponse,
} from "../schemas/practitioner";
import {
  type ResourceByIdInput,
  type SearchOperation,
  createGetByIdOperation,
  createSearchOperation,
} from "./resource-client";

/** Practitioners are managed by Kemenkes, so this client only reads. */
export interface PractitionerClient extends SearchOperation<
  PractitionerSearchParams,
  PractitionerSearchResponse
> {
  getById(input: ResourceByIdInput): Promise<Practitioner>;
}

export function createPractitionerClient(transport: Transport): PractitionerClient {
  const config = {
    resourceType: "Practitioner",
    resourceSchema: PractitionerSchema,
    bundleSchema: PractitionerBundleSchema,
    searchParamsSchema: PractitionerSearchParamsSchema,
  };

  return {
    getById: createGetByIdOperation(transport, config),
    search: createSearchOperation(transport, config),
  };
}
