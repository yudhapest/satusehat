import type { Transport } from "../http/transport";
import {
  type Specimen,
  SpecimenBundleSchema,
  type SpecimenCreateInput,
  SpecimenCreateSchema,
  SpecimenSchema,
  type SpecimenSearchParams,
  SpecimenSearchParamsSchema,
  type SpecimenSearchResponse,
} from "../schemas/specimen";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type SpecimenClient = ResourceClient<
  SpecimenCreateInput,
  Specimen,
  SpecimenSearchParams,
  SpecimenSearchResponse
>;

function getReferenceId(reference: string): string | undefined {
  return reference.split("/").pop();
}

// `request` is an official search parameter, but staging was seen to ignore it and to return
// specimens of other patients.
function keepSpecimensOfRequest(
  bundle: SpecimenSearchResponse,
  request: string,
): SpecimenSearchResponse {
  // FHIR joins alternatives with a comma.
  const requestIds = new Set(request.split(",").map(getReferenceId));
  const entry = bundle.entry?.filter((item) =>
    item.resource.request?.some(({ reference }) => requestIds.has(getReferenceId(reference))),
  );

  if (!entry || entry.length === bundle.entry?.length) {
    return bundle;
  }

  return { ...bundle, entry, total: entry.length };
}

export function createSpecimenClient(transport: Transport): SpecimenClient {
  const client = createResourceClient(transport, {
    resourceType: "Specimen",
    createSchema: SpecimenCreateSchema,
    resourceSchema: SpecimenSchema,
    bundleSchema: SpecimenBundleSchema,
    searchParamsSchema: SpecimenSearchParamsSchema,
  });

  return {
    ...client,

    async search(input, signal) {
      const bundle = await client.search(input, signal);

      return input.request ? keepSpecimensOfRequest(bundle, input.request) : bundle;
    },
  };
}
