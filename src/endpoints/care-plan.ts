import { SatuSehatValidationError } from "../core/errors";
import type { Transport } from "../http/transport";
import {
  type CarePlan,
  CarePlanBundleSchema,
  type CarePlanCreateInput,
  CarePlanCreateSchema,
  CarePlanNormalizedSearchParamsSchema,
  CarePlanSchema,
  type CarePlanSearchParams,
  CarePlanSearchParamsSchema,
  type CarePlanSearchResponse,
} from "../schemas/care-plan";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type CarePlanClient = ResourceClient<
  CarePlanCreateInput,
  CarePlan,
  CarePlanSearchParams,
  CarePlanSearchResponse
>;

export function createCarePlanClient(transport: Transport): CarePlanClient {
  const client = createResourceClient(transport, {
    resourceType: "CarePlan",
    createSchema: CarePlanCreateSchema,
    resourceSchema: CarePlanSchema,
    bundleSchema: CarePlanBundleSchema,
    searchParamsSchema: CarePlanNormalizedSearchParamsSchema,
  });

  return {
    ...client,

    async search(input, signal) {
      const query = CarePlanSearchParamsSchema.safeParse(input);

      if (!query.success) {
        throw new SatuSehatValidationError(
          "SATUSEHAT request query validation failed",
          query.error.issues,
        );
      }

      // The server rejects "patient" ("Missing query parameters: subject"), so it is only an alias.
      const { patient, ...params } = query.data;
      const value = params.subject ?? patient;

      return client.search(
        { ...params, ...(value ? { subject: value } : {}) } as Parameters<typeof client.search>[0],
        signal,
      );
    },
  };
}
