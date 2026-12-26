import { SatuSehatValidationError } from "../core/errors";
import type { PrimitiveQueryValue, QueryParams } from "../core/config";

// Ids end up in the path, so an id such as "../Organization/1" or "1?x=1" must not redirect a request.
export function createRequestUrl(
  baseUrl: string,
  path: string,
  query: QueryParams | undefined,
): URL {
  const isFhirPath = /^\/[A-Z]/.test(path);
  const isSafe = isFhirPath
    ? /^\/[A-Za-z]+(\/(?!\.+(\/|$))[A-Za-z0-9._:-]+(\/\$everything)?)?$/.test(path)
    : !/[?#\\]|\.\./.test(path);

  if (!isSafe) {
    throw new SatuSehatValidationError("SATUSEHAT request path validation failed", [
      {
        code: "custom",
        message: `Invalid resource id in path: ${path}`,
        path: ["id"],
        input: path,
      },
    ]);
  }

  const url = new URL(`${baseUrl}${path}`);
  appendQuery(url, query);

  return url;
}

function appendQuery(url: URL, query: QueryParams | undefined): void {
  if (!query) {
    return;
  }

  for (const [key, rawValue] of Object.entries(query)) {
    if (rawValue == null) {
      continue;
    }

    if (Array.isArray(rawValue)) {
      for (const item of rawValue) {
        url.searchParams.append(key, stringifyQueryValue(item));
      }

      continue;
    }

    url.searchParams.set(key, stringifyQueryValue(rawValue));
  }
}

function stringifyQueryValue(value: PrimitiveQueryValue): string {
  if (value instanceof Date) {
    return value.toISOString();
  }

  return String(value);
}
