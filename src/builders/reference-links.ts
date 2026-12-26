import type { Reference } from "../schemas/data-types";

export interface ServiceRequestLinks {
  serviceRequestId?: string;
  serviceRequestReference?: Reference;
}

export interface SpecimenLinks {
  specimenId?: string;
  specimenReference?: Reference;
}

export interface ReferenceListInput {
  resourceType: string;
  id?: string | undefined;
  ids?: string[] | undefined;
  reference?: Reference | undefined;
  references?: Reference[] | undefined;
}

export function resolveServiceRequestReference(links: ServiceRequestLinks): Reference | undefined {
  return resolveReference("ServiceRequest", links.serviceRequestId, links.serviceRequestReference);
}

export function resolveSpecimenReference(links: SpecimenLinks): Reference | undefined {
  return resolveReference("Specimen", links.specimenId, links.specimenReference);
}

/** The given reference wins over the id. */
export function resolveReference(
  resourceType: string,
  id: string | undefined,
  reference: Reference | undefined,
): Reference | undefined {
  return reference ?? (id ? { reference: `${resourceType}/${id}` } : undefined);
}

export function resolveReferenceList(input: ReferenceListInput): Reference[] {
  const ids = [...(input.id ? [input.id] : []), ...(input.ids ?? [])];

  return appendUniqueReferences(undefined, [
    ...(input.reference ? [input.reference] : []),
    ...(input.references ?? []),
    ...ids.map((id) => ({ reference: `${input.resourceType}/${id}` })),
  ]);
}

export function appendUniqueReference(
  existing: Reference[] | undefined,
  reference: Reference,
): Reference[] {
  const references = existing ?? [];

  return references.some((item) => item.reference === reference.reference)
    ? references
    : [...references, reference];
}

export function appendUniqueReferences(
  existing: Reference[] | undefined,
  references: Reference[],
): Reference[] {
  return references.reduce<Reference[]>(appendUniqueReference, existing ?? []);
}
