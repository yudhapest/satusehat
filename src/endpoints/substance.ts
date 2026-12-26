import type { Transport } from "../http/transport";
import {
  type Substance,
  type SubstanceCreateInput,
  SubstanceCreateSchema,
  SubstanceSchema,
} from "../schemas/substance";
import {
  type UnsearchableResourceClient,
  createUnsearchableResourceClient,
} from "./resource-client";

export type SubstanceClient = UnsearchableResourceClient<SubstanceCreateInput, Substance>;

export function createSubstanceClient(transport: Transport): SubstanceClient {
  return createUnsearchableResourceClient(transport, {
    resourceType: "Substance",
    createSchema: SubstanceCreateSchema,
    resourceSchema: SubstanceSchema,
  });
}
