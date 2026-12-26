import { SatuSehatValidationError } from "../core/errors";
import type { Transport } from "../http/transport";
import {
  type NutritionOrder,
  NutritionOrderBundleSchema,
  type NutritionOrderCreateInput,
  NutritionOrderCreateSchema,
  NutritionOrderNormalizedSearchParamsSchema,
  NutritionOrderSchema,
  type NutritionOrderSearchParams,
  NutritionOrderSearchParamsSchema,
  type NutritionOrderSearchResponse,
} from "../schemas/nutrition-order";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type NutritionOrderClient = ResourceClient<
  NutritionOrderCreateInput,
  NutritionOrder,
  NutritionOrderSearchParams,
  NutritionOrderSearchResponse
>;

export function createNutritionOrderClient(transport: Transport): NutritionOrderClient {
  const client = createResourceClient(transport, {
    resourceType: "NutritionOrder",
    createSchema: NutritionOrderCreateSchema,
    resourceSchema: NutritionOrderSchema,
    bundleSchema: NutritionOrderBundleSchema,
    searchParamsSchema: NutritionOrderNormalizedSearchParamsSchema,
  });

  return {
    ...client,

    async search(input, signal) {
      const query = NutritionOrderSearchParamsSchema.safeParse(input);

      if (!query.success) {
        throw new SatuSehatValidationError(
          "SATUSEHAT request query validation failed",
          query.error.issues,
        );
      }

      // "subject" is an alias of the documented "patient" parameter.
      const { subject, ...params } = query.data;
      const value = params.patient ?? subject;

      return client.search(
        { ...params, ...(value ? { patient: value } : {}) } as Parameters<typeof client.search>[0],
        signal,
      );
    },
  };
}
