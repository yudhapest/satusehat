import type { Transport } from "../http/transport";
import {
  type PractitionerRole,
  PractitionerRoleBundleSchema,
  type PractitionerRoleCreateInput,
  PractitionerRoleCreateSchema,
  PractitionerRoleSchema,
  type PractitionerRoleSearchParams,
  PractitionerRoleSearchParamsSchema,
  type PractitionerRoleSearchResponse,
} from "../schemas/practitioner-role";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type PractitionerRoleClient = ResourceClient<
  PractitionerRoleCreateInput,
  PractitionerRole,
  PractitionerRoleSearchParams,
  PractitionerRoleSearchResponse
>;

export function createPractitionerRoleClient(transport: Transport): PractitionerRoleClient {
  return createResourceClient(transport, {
    resourceType: "PractitionerRole",
    createSchema: PractitionerRoleCreateSchema,
    resourceSchema: PractitionerRoleSchema,
    bundleSchema: PractitionerRoleBundleSchema,
    searchParamsSchema: PractitionerRoleSearchParamsSchema,
  });
}
