/**
 * The fields of a resource that a caller may fill in or replace. A builder sets the resource
 * type, patient, and encounter itself, because all its resources must share them.
 */
export type ResourceOverrides<TResource> = Partial<
  Omit<TResource, "resourceType" | "subject" | "encounter">
>;
