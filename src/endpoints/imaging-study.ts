import type { Transport } from "../http/transport";
import {
  type ImagingStudy,
  ImagingStudyBundleSchema,
  type ImagingStudyCreateInput,
  ImagingStudyCreateSchema,
  ImagingStudySchema,
  type ImagingStudySearchParams,
  ImagingStudySearchParamsSchema,
  type ImagingStudySearchResponse,
} from "../schemas/imaging-study";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type ImagingStudyClient = ResourceClient<
  ImagingStudyCreateInput,
  ImagingStudy,
  ImagingStudySearchParams,
  ImagingStudySearchResponse
>;

export function createImagingStudyClient(transport: Transport): ImagingStudyClient {
  return createResourceClient(transport, {
    resourceType: "ImagingStudy",
    createSchema: ImagingStudyCreateSchema,
    resourceSchema: ImagingStudySchema,
    bundleSchema: ImagingStudyBundleSchema,
    searchParamsSchema: ImagingStudySearchParamsSchema,
  });
}
