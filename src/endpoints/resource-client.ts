import type { ZodTypeAny } from "zod";

import { SatuSehatValidationError } from "../core/errors";
import type { Transport } from "../http/transport";
import { type ResourceBundle, ResourceBundleSchema } from "../schemas/bundle";
import { type ReplacePatchInput, ReplacePatchSchema } from "../schemas/patch";

export interface ResourceByIdInput {
  id: string;
  signal?: AbortSignal;
}

export interface ResourceWriteInput<TBody> extends ResourceByIdInput {
  body: TBody;
}

/** Methods of a resource for which SATUSEHAT offers no usable search. */
export interface UnsearchableResourceClient<TCreateInput, TResource, TUpdateInput = TCreateInput> {
  create(input: TCreateInput, signal?: AbortSignal): Promise<TResource>;
  getById(input: ResourceByIdInput): Promise<TResource>;
  patch(input: ResourceWriteInput<ReplacePatchInput>): Promise<TResource>;
  update(input: ResourceWriteInput<TUpdateInput>): Promise<TResource>;
}

export interface SearchOperation<TSearchParams, TSearchResponse> {
  search(input: TSearchParams, signal?: AbortSignal): Promise<TSearchResponse>;
}

export interface ResourceClient<
  TCreateInput,
  TResource,
  TSearchParams,
  TSearchResponse,
  TUpdateInput = TCreateInput,
>
  extends
    UnsearchableResourceClient<TCreateInput, TResource, TUpdateInput>,
    SearchOperation<TSearchParams, TSearchResponse> {}

export interface EverythingOperation {
  /** Returns the resource together with every related resource (`$everything`). */
  everything(input: ResourceByIdInput): Promise<ResourceBundle>;
}

function toSignalOption(signal: AbortSignal | undefined) {
  return signal ? { signal } : {};
}

function resourcePath(resourceType: string, id: string): string {
  if (!id) {
    throw new SatuSehatValidationError("SATUSEHAT request path validation failed", [
      { code: "custom", message: `${resourceType} id is required`, path: ["id"], input: id },
    ]);
  }

  return `/${resourceType}/${id}`;
}

/** `POST /{resourceType}` */
export function createCreateOperation<TBody extends ZodTypeAny, TResource extends ZodTypeAny>(
  transport: Transport,
  config: { resourceType: string; createSchema: TBody; resourceSchema: TResource },
) {
  return async (input: TBody["_output"], signal?: AbortSignal): Promise<TResource["_output"]> =>
    transport.request({
      method: "POST",
      path: `/${config.resourceType}`,
      body: input,
      bodySchema: config.createSchema,
      responseSchema: config.resourceSchema,
      ...toSignalOption(signal),
    });
}

/** `GET /{resourceType}/{id}` */
export function createGetByIdOperation<TResource extends ZodTypeAny>(
  transport: Transport,
  config: { resourceType: string; resourceSchema: TResource },
) {
  return async ({ id, signal }: ResourceByIdInput): Promise<TResource["_output"]> =>
    transport.request({
      method: "GET",
      path: resourcePath(config.resourceType, id),
      responseSchema: config.resourceSchema,
      ...toSignalOption(signal),
    });
}

/** `GET /{resourceType}?{params}` */
export function createSearchOperation<TParams extends ZodTypeAny, TBundle extends ZodTypeAny>(
  transport: Transport,
  config: { resourceType: string; searchParamsSchema: TParams; bundleSchema: TBundle },
) {
  return async (input: TParams["_output"], signal?: AbortSignal): Promise<TBundle["_output"]> =>
    transport.request({
      method: "GET",
      path: `/${config.resourceType}`,
      query: input,
      querySchema: config.searchParamsSchema,
      responseSchema: config.bundleSchema,
      ...toSignalOption(signal),
    });
}

/** `PATCH /{resourceType}/{id}` */
export function createPatchOperation<TPatch extends ZodTypeAny, TResource extends ZodTypeAny>(
  transport: Transport,
  config: { resourceType: string; patchSchema: TPatch; resourceSchema: TResource },
) {
  return async ({
    id,
    body,
    signal,
  }: ResourceWriteInput<TPatch["_output"]>): Promise<TResource["_output"]> =>
    transport.request({
      method: "PATCH",
      path: resourcePath(config.resourceType, id),
      body,
      bodySchema: config.patchSchema,
      responseSchema: config.resourceSchema,
      ...toSignalOption(signal),
    });
}

/** `PUT /{resourceType}/{id}` */
export function createUpdateOperation<TBody extends ZodTypeAny, TResource extends ZodTypeAny>(
  transport: Transport,
  config: { resourceType: string; updateSchema: TBody; resourceSchema: TResource },
) {
  return async ({
    id,
    body,
    signal,
  }: ResourceWriteInput<TBody["_output"]>): Promise<TResource["_output"]> =>
    transport.request({
      method: "PUT",
      path: resourcePath(config.resourceType, id),
      body,
      bodySchema: config.updateSchema,
      resourceId: id,
      responseSchema: config.resourceSchema,
      ...toSignalOption(signal),
    });
}

/** `GET /{resourceType}/{id}/$everything` */
export function createEverythingOperation(
  transport: Transport,
  resourceType: string,
): EverythingOperation["everything"] {
  return async ({ id, signal }) =>
    transport.request({
      method: "GET",
      path: `${resourcePath(resourceType, id)}/$everything`,
      responseSchema: ResourceBundleSchema,
      ...toSignalOption(signal),
    });
}

/** The create, getById, patch, and update methods, for resources SATUSEHAT cannot search. */
export function createUnsearchableResourceClient<
  TCreate extends ZodTypeAny,
  TResource extends ZodTypeAny,
  TUpdate extends ZodTypeAny = TCreate,
>(
  transport: Transport,
  config: {
    resourceType: string;
    createSchema: TCreate;
    /** Defaults to `createSchema`. */
    updateSchema?: TUpdate;
    resourceSchema: TResource;
  },
): UnsearchableResourceClient<TCreate["_output"], TResource["_output"], TUpdate["_output"]> {
  return {
    create: createCreateOperation(transport, config),
    getById: createGetByIdOperation(transport, config),
    patch: createPatchOperation(transport, { ...config, patchSchema: ReplacePatchSchema }),
    update: createUpdateOperation(transport, {
      ...config,
      updateSchema: config.updateSchema ?? config.createSchema,
    }),
  };
}

/** The create, getById, search, patch, and update methods shared by standard FHIR resources. */
export function createResourceClient<
  TCreate extends ZodTypeAny,
  TResource extends ZodTypeAny,
  TBundle extends ZodTypeAny,
  TParams extends ZodTypeAny,
  TUpdate extends ZodTypeAny = TCreate,
>(
  transport: Transport,
  config: {
    resourceType: string;
    createSchema: TCreate;
    /** Defaults to `createSchema`. */
    updateSchema?: TUpdate;
    resourceSchema: TResource;
    bundleSchema: TBundle;
    searchParamsSchema: TParams;
  },
): ResourceClient<
  TCreate["_output"],
  TResource["_output"],
  TParams["_output"],
  TBundle["_output"],
  TUpdate["_output"]
> {
  return {
    ...createUnsearchableResourceClient(transport, config),
    search: createSearchOperation(transport, config),
  };
}
