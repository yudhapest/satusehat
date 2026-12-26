import type { Transport } from "../http/transport";
import {
  type Medication,
  type MedicationCreateInput,
  MedicationCreateSchema,
  MedicationSchema,
} from "../schemas/medication";
import {
  type UnsearchableResourceClient,
  createUnsearchableResourceClient,
} from "./resource-client";

export type MedicationClient = UnsearchableResourceClient<MedicationCreateInput, Medication>;

export function createMedicationClient(transport: Transport): MedicationClient {
  return createUnsearchableResourceClient(transport, {
    resourceType: "Medication",
    createSchema: MedicationCreateSchema,
    resourceSchema: MedicationSchema,
  });
}
