import type { Transport } from "../http/transport";
import {
  type VisionPrescription,
  VisionPrescriptionBundleSchema,
  type VisionPrescriptionCreateInput,
  VisionPrescriptionCreateSchema,
  VisionPrescriptionSchema,
  type VisionPrescriptionSearchParams,
  VisionPrescriptionSearchParamsSchema,
  type VisionPrescriptionSearchResponse,
} from "../schemas/vision-prescription";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type VisionPrescriptionClient = ResourceClient<
  VisionPrescriptionCreateInput,
  VisionPrescription,
  VisionPrescriptionSearchParams,
  VisionPrescriptionSearchResponse
>;

export function createVisionPrescriptionClient(transport: Transport): VisionPrescriptionClient {
  return createResourceClient(transport, {
    resourceType: "VisionPrescription",
    createSchema: VisionPrescriptionCreateSchema,
    resourceSchema: VisionPrescriptionSchema,
    bundleSchema: VisionPrescriptionBundleSchema,
    searchParamsSchema: VisionPrescriptionSearchParamsSchema,
  });
}
