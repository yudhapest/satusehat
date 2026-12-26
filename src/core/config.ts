export type MaybePromise<T> = T | Promise<T>;

export type SatuSehatEnvironment = "sandbox" | "production";

/** Same shape as the DOM `HeadersInit`, derived from the global `Headers` provided by Node.js. */
export type HeadersInit = NonNullable<ConstructorParameters<typeof Headers>[0]>;

export type FetchLike = (input: string | URL | Request, init?: RequestInit) => Promise<Response>;

export type PrimitiveQueryValue = string | number | boolean | Date;

export type QueryParams = Record<
  string,
  PrimitiveQueryValue | PrimitiveQueryValue[] | null | undefined
>;

export type AccessTokenProvider = string | (() => MaybePromise<string>);

export interface StoredAccessToken {
  /** The credentials the token belongs to, so a shared store never mixes two facilities. */
  clientId?: string | undefined;
  accessToken: string;
  tokenType: string;
  expiresAt: number;
  expiresIn: number;
  issuedAt: number;
}

export interface TokenStore {
  getToken(): MaybePromise<StoredAccessToken | undefined>;
  setToken(token: StoredAccessToken): MaybePromise<void>;
  clearToken?(): MaybePromise<void>;
}

export interface TokenExpiryCheckOptions {
  now?: number;
  safetyWindowMs?: number;
}

export interface OAuthClientCredentials {
  clientId: string;
  clientSecret: string;
}

export interface SatuSehatClientConfig {
  baseUrl?: string;
  authBaseUrl?: string;
  dicomBaseUrl?: string;
  environment?: SatuSehatEnvironment;
  accessToken?: AccessTokenProvider;
  credentials?: OAuthClientCredentials;
  tokenStore?: TokenStore;
  tokenExpiryWindowMs?: number;
  retryOnUnauthorized?: boolean;
  defaultHeaders?: HeadersInit;
  fetch?: FetchLike;
  validateResponse?: boolean;
  /** Aborts a request after this many milliseconds. A timed-out create may still have been stored. */
  timeoutMs?: number;
}

export interface SatuSehatEnvSource {
  SATUSEHAT_ENV?: string;
  SATUSEHAT_BASE_URL?: string;
  SATUSEHAT_AUTH_BASE_URL?: string;
  SATUSEHAT_DICOM_BASE_URL?: string;
  SATUSEHAT_CLIENT_ID?: string;
  SATUSEHAT_CLIENT_SECRET?: string;
  SATUSEHAT_TOKEN_CACHE_FILE?: string;
  [key: string]: string | undefined;
}
