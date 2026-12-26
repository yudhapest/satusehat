import type { Transport } from "../http/transport";
import {
  type BiologicallyDerivedProduct,
  BiologicallyDerivedProductBundleSchema,
  type BiologicallyDerivedProductCreateInput,
  BiologicallyDerivedProductCreateSchema,
  BiologicallyDerivedProductSchema,
  type BiologicallyDerivedProductSearchParams,
  BiologicallyDerivedProductSearchParamsSchema,
  type BiologicallyDerivedProductSearchResponse,
} from "../schemas/biologically-derived-product";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type BiologicallyDerivedProductClient = ResourceClient<
  BiologicallyDerivedProductCreateInput,
  BiologicallyDerivedProduct,
  BiologicallyDerivedProductSearchParams,
  BiologicallyDerivedProductSearchResponse
>;

export function createBiologicallyDerivedProductClient(
  transport: Transport,
): BiologicallyDerivedProductClient {
  return createResourceClient(transport, {
    resourceType: "BiologicallyDerivedProduct",
    createSchema: BiologicallyDerivedProductCreateSchema,
    resourceSchema: BiologicallyDerivedProductSchema,
    bundleSchema: BiologicallyDerivedProductBundleSchema,
    searchParamsSchema: BiologicallyDerivedProductSearchParamsSchema,
  });
}
