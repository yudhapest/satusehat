import type { Transport } from "../http/transport";
import {
  type ClinicalImpression,
  ClinicalImpressionBundleSchema,
  type ClinicalImpressionCreateInput,
  ClinicalImpressionCreateSchema,
  ClinicalImpressionSchema,
  type ClinicalImpressionSearchParams,
  ClinicalImpressionSearchParamsSchema,
  type ClinicalImpressionSearchResponse,
} from "../schemas/clinical-impression";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type ClinicalImpressionClient = ResourceClient<
  ClinicalImpressionCreateInput,
  ClinicalImpression,
  ClinicalImpressionSearchParams,
  ClinicalImpressionSearchResponse
>;

export function createClinicalImpressionClient(transport: Transport): ClinicalImpressionClient {
  return createResourceClient(transport, {
    resourceType: "ClinicalImpression",
    createSchema: ClinicalImpressionCreateSchema,
    resourceSchema: ClinicalImpressionSchema,
    bundleSchema: ClinicalImpressionBundleSchema,
    searchParamsSchema: ClinicalImpressionSearchParamsSchema,
  });
}
