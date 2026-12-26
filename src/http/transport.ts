import { type ZodTypeAny } from "zod";

import { SatuSehatApiError, SatuSehatValidationError } from "../core/errors";
import type { AccessTokenProvider, FetchLike, HeadersInit, QueryParams } from "../core/config";
import { resolveAccessToken } from "./auth";
import { mergeHeaders } from "./headers";
import { createRequestUrl } from "./request-url";
import { validateBody, validateQuery } from "./request-validation";
import { readResponsePayload, withoutNullFields } from "./response-payload";

export interface TransportOptions {
  baseUrl: string;
  accessToken?: AccessTokenProvider;
  /** Forgets the token that SATUSEHAT rejected, unless it was already renewed. */
  invalidateAccessToken?: (rejectedToken?: string) => Promise<void>;
  timeoutMs?: number;
  retryOnUnauthorized?: boolean;
  defaultHeaders?: HeadersInit;
  fetch?: FetchLike;
  validateResponse?: boolean;
}

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

interface HttpRequest {
  method: HttpMethod;
  headers?: HeadersInit | undefined;
  body?: string | undefined;
  signal?: AbortSignal | undefined;
}

export interface RequestOptions<
  TQuerySchema extends ZodTypeAny | undefined,
  TBodySchema extends ZodTypeAny | undefined,
  TResponseSchema extends ZodTypeAny,
> {
  method: HttpMethod;
  path: string;
  query?: unknown;
  querySchema?: TQuerySchema;
  body?: unknown;
  bodySchema?: TBodySchema;
  /**
   * Resource id for PUT requests. SATUSEHAT requires the id inside the body; it is set after
   * validation so body schemas that do not declare `id` do not strip it.
   */
  resourceId?: string;
  headers?: HeadersInit;
  signal?: AbortSignal;
  responseSchema: TResponseSchema;
}

export interface TextRequestOptions<TQuerySchema extends ZodTypeAny | undefined> {
  method: HttpMethod;
  path: string;
  query?: unknown;
  querySchema?: TQuerySchema;
  headers?: HeadersInit;
  signal?: AbortSignal;
}

export interface Transport {
  request<
    TQuerySchema extends ZodTypeAny | undefined,
    TBodySchema extends ZodTypeAny | undefined,
    TResponseSchema extends ZodTypeAny,
  >(
    options: RequestOptions<TQuerySchema, TBodySchema, TResponseSchema>,
  ): Promise<InferSchema<TResponseSchema>>;
  requestText<TQuerySchema extends ZodTypeAny | undefined>(
    options: TextRequestOptions<TQuerySchema>,
  ): Promise<string>;
}

type InferSchema<TSchema extends ZodTypeAny> = TSchema["_output"];

export function createTransport(options: TransportOptions): Transport {
  const httpClient = options.fetch ?? fetch;
  const baseUrl = options.baseUrl.replace(/\/$/, "");
  const validateResponse = options.validateResponse ?? true;
  const retryOnUnauthorized = options.retryOnUnauthorized ?? true;

  /** Sends the request, once more with a new token after a 401, and rejects failed answers. */
  async function send(url: URL, request: HttpRequest): Promise<Response> {
    let token = await resolveAccessToken(options.accessToken);
    let response = await sendWithToken(url, request, token);

    if (response.status === 401 && retryOnUnauthorized && options.invalidateAccessToken) {
      await response.body?.cancel();
      await options.invalidateAccessToken(token);
      token = await resolveAccessToken(options.accessToken);
      response = await sendWithToken(url, request, token);
    }

    if (!response.ok) {
      throw new SatuSehatApiError(
        `SATUSEHAT request failed with status ${response.status}`,
        response.status,
        await readResponsePayload(response),
      );
    }

    return response;
  }

  function sendWithToken(
    url: URL,
    { method, headers, body, signal }: HttpRequest,
    token: string | undefined,
  ): Promise<Response> {
    return httpClient(url, {
      method,
      headers: mergeHeaders(token ? { authorization: `Bearer ${token}` } : undefined, headers),
      ...(body !== undefined ? { body } : {}),
      ...withTimeout(signal, options.timeoutMs),
    });
  }

  return {
    async request({ method, path, headers, signal, responseSchema, ...input }) {
      const query = validateQuery(input.querySchema, input.query);
      const body = withResourceId(validateBody(input.bodySchema, input.body), input.resourceId);
      const response = await send(createRequestUrl(baseUrl, path, query), {
        method,
        headers: mergeHeaders(
          { accept: "application/json" },
          body !== undefined ? { "content-type": "application/json" } : undefined,
          options.defaultHeaders,
          headers,
        ),
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal,
      });
      const payload = await readResponsePayload(response);

      if (!validateResponse) {
        return payload;
      }

      const parsed = responseSchema.safeParse(withoutNullFields(payload));

      if (!parsed.success) {
        throw new SatuSehatValidationError(
          "SATUSEHAT response validation failed",
          parsed.error.issues,
          { response: payload },
        );
      }

      return parsed.data;
    },

    async requestText({ method, path, query, querySchema, headers, signal }) {
      const url = createRequestUrl(baseUrl, path, validateQuery(querySchema, query));
      const response = await send(url, {
        method,
        headers: mergeHeaders(options.defaultHeaders, headers),
        signal,
      });

      return response.text();
    },
  };
}

function withResourceId(body: unknown, resourceId: string | undefined): unknown {
  return resourceId !== undefined && typeof body === "object" && body !== null
    ? { ...body, id: resourceId }
    : body;
}

function withTimeout(
  signal: AbortSignal | undefined,
  timeoutMs: number | undefined,
): { signal?: AbortSignal } {
  if (timeoutMs === undefined) {
    return signal ? { signal } : {};
  }

  const timeout = AbortSignal.timeout(timeoutMs);

  return { signal: signal ? AbortSignal.any([signal, timeout]) : timeout };
}
