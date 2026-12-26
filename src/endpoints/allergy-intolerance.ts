import type { Transport } from "../http/transport";
import {
  type AllergyIntolerance,
  AllergyIntoleranceBundleSchema,
  type AllergyIntoleranceCreateInput,
  AllergyIntoleranceCreateSchema,
  AllergyIntoleranceSchema,
  type AllergyIntoleranceSearchParams,
  AllergyIntoleranceSearchParamsSchema,
  type AllergyIntoleranceSearchResponse,
  type AllergyIntoleranceUpdateInput,
} from "../schemas/allergy-intolerance";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type AllergyIntoleranceClient = ResourceClient<
  AllergyIntoleranceCreateInput,
  AllergyIntolerance,
  AllergyIntoleranceSearchParams,
  AllergyIntoleranceSearchResponse,
  AllergyIntoleranceUpdateInput
>;

export function createAllergyIntoleranceClient(transport: Transport): AllergyIntoleranceClient {
  return createResourceClient(transport, {
    resourceType: "AllergyIntolerance",
    createSchema: AllergyIntoleranceCreateSchema,
    resourceSchema: AllergyIntoleranceSchema,
    bundleSchema: AllergyIntoleranceBundleSchema,
    searchParamsSchema: AllergyIntoleranceSearchParamsSchema,
  });
}
