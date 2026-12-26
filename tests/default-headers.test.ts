import { describe, test } from "node:test";

import {
  type SatuSehatClientConfig,
  createClientCredentialsTokenProvider,
  createSatuSehatClient,
} from "../src/index";
import { expect } from "./helpers/expect";

function captureHeaders(answer: unknown) {
  const sent: Headers[] = [];
  const fetch = async (_url: unknown, init?: RequestInit) => {
    sent.push(new Headers(init?.headers));
    return Response.json(answer);
  };

  return { fetch, sent };
}

describe("default headers", () => {
  for (const [name, defaultHeaders] of [
    ["a Headers object", new Headers({ "x-request-source": "simrs" })],
    ["a list of pairs", [["x-request-source", "simrs"]]],
    ["a plain object", { "x-request-source": "simrs" }],
  ] satisfies Array<[string, SatuSehatClientConfig["defaultHeaders"]]>) {
    test(`are sent when given as ${name}`, async () => {
      const { fetch, sent } = captureHeaders({ resourceType: "Patient", id: "P1" });
      const client = createSatuSehatClient({ accessToken: "token", defaultHeaders, fetch });

      await client.patient.getById({ id: "P1" });

      expect(sent[0]?.get("x-request-source")).toBe("simrs");
      expect(sent[0]?.get("authorization")).toBe("Bearer token");
    });
  }

  test("are sent with the token request when given as a Headers object", async () => {
    const { fetch, sent } = captureHeaders({
      access_token: "token",
      expires_in: "3600",
      token_type: "Bearer",
    });
    const provider = createClientCredentialsTokenProvider({
      authBaseUrl: "https://example.test/oauth2/v1",
      clientId: "id",
      clientSecret: "secret",
      headers: new Headers({ "x-request-source": "simrs" }),
      fetch,
    });

    await provider();

    expect(sent.length).toBe(1);
    expect(sent[0]?.get("x-request-source")).toBe("simrs");
  });
});
