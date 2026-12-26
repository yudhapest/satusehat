import type { Transport } from "../http/transport";
import {
  type AppointmentResponse,
  AppointmentResponseBundleSchema,
  type AppointmentResponseCreateInput,
  AppointmentResponseCreateSchema,
  AppointmentResponseSchema,
  type AppointmentResponseSearchParams,
  AppointmentResponseSearchParamsSchema,
  type AppointmentResponseSearchResponse,
} from "../schemas/appointment-response";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type AppointmentResponseClient = ResourceClient<
  AppointmentResponseCreateInput,
  AppointmentResponse,
  AppointmentResponseSearchParams,
  AppointmentResponseSearchResponse
>;

export function createAppointmentResponseClient(transport: Transport): AppointmentResponseClient {
  return createResourceClient(transport, {
    resourceType: "AppointmentResponse",
    createSchema: AppointmentResponseCreateSchema,
    resourceSchema: AppointmentResponseSchema,
    bundleSchema: AppointmentResponseBundleSchema,
    searchParamsSchema: AppointmentResponseSearchParamsSchema,
  });
}
