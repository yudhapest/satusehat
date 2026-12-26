import type { Transport } from "../http/transport";
import {
  type Appointment,
  AppointmentBundleSchema,
  type AppointmentCreateInput,
  AppointmentCreateSchema,
  AppointmentSchema,
  type AppointmentSearchParams,
  AppointmentSearchParamsSchema,
  type AppointmentSearchResponse,
} from "../schemas/appointment";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type AppointmentClient = ResourceClient<
  AppointmentCreateInput,
  Appointment,
  AppointmentSearchParams,
  AppointmentSearchResponse
>;

export function createAppointmentClient(transport: Transport): AppointmentClient {
  return createResourceClient(transport, {
    resourceType: "Appointment",
    createSchema: AppointmentCreateSchema,
    resourceSchema: AppointmentSchema,
    bundleSchema: AppointmentBundleSchema,
    searchParamsSchema: AppointmentSearchParamsSchema,
  });
}
