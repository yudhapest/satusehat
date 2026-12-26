import type { Transport } from "../http/transport";
import {
  type Immunization,
  ImmunizationBundleSchema,
  type ImmunizationCreateInput,
  ImmunizationCreateSchema,
  ImmunizationSchema,
  type ImmunizationSearchParams,
  ImmunizationSearchParamsSchema,
  type ImmunizationSearchResponse,
} from "../schemas/immunization";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type ImmunizationClient = ResourceClient<
  ImmunizationCreateInput,
  Immunization,
  ImmunizationSearchParams,
  ImmunizationSearchResponse
>;

export function createImmunizationClient(transport: Transport): ImmunizationClient {
  return createResourceClient(transport, {
    resourceType: "Immunization",
    createSchema: ImmunizationCreateSchema,
    resourceSchema: ImmunizationSchema,
    bundleSchema: ImmunizationBundleSchema,
    searchParamsSchema: ImmunizationSearchParamsSchema,
  });
}
