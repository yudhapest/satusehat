import type { HeadersInit } from "../core/config";

/** Combines headers given in any form `fetch` accepts. Later headers replace earlier ones. */
export function mergeHeaders(...sources: Array<HeadersInit | undefined>): Record<string, string> {
  return Object.assign(
    {},
    ...sources.map((source) => Object.fromEntries(new Headers(source).entries())),
  );
}
