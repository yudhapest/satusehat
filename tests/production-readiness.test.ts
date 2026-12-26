import { mkdtemp, readdir, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, test } from "node:test";

import {
  SatuSehatApiError,
  SatuSehatConfigError,
  SatuSehatValidationError,
  createFileTokenStore,
  createReference,
  createSatuSehatClient,
} from "../src";
import { expect } from "./helpers/expect";

const UUID = "46cd6c7b-706a-45cc-be83-6447c4863a32";
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

function setup(reply: unknown = { resourceType: "Coverage", id: "1" }) {
  const calls: string[] = [];
  const client = createSatuSehatClient({
    accessToken: "token",
    fetch: async (url) => {
      calls.push(String(url));
      return json(reply);
    },
  });
  return { client, calls };
}

const coverage = (beneficiary: string, extra: object = {}) => ({
  resourceType: "Coverage" as const,
  status: "active" as const,
  beneficiary: { reference: beneficiary },
  payor: [{ reference: "Organization/1" }],
  ...extra,
});

describe("references between resources", () => {
  test("createReference links to a stored resource", () => {
    expect(createReference({ resourceType: "Encounter", id: UUID })).toEqual({
      reference: `Encounter/${UUID}`,
    });
    expect(createReference({ resourceType: "Patient", id: "P01" }, "Budi")).toEqual({
      reference: "Patient/P01",
      display: "Budi",
    });
  });

  test("createReference refuses a resource without an id", () => {
    expect(() => createReference({ resourceType: "Encounter" })).toThrow(SatuSehatConfigError);
  });

  for (const reference of [
    "P01",
    "Patient/",
    "Patient/{{id}}",
    "patient/P01",
    "Patient/undefined",
  ]) {
    test(`a reference that points nowhere is not sent: ${reference}`, async () => {
      const { client, calls } = setup();
      await expect(client.coverage.create(coverage(reference))).rejects.toBeInstanceOf(
        SatuSehatValidationError,
      );
      expect(calls).toHaveLength(0);
    });
  }

  test("a contained reference needs a contained resource with that id", async () => {
    const { client, calls } = setup();
    await expect(client.coverage.create(coverage("#p1"))).rejects.toBeInstanceOf(
      SatuSehatValidationError,
    );
    await client.coverage.create(
      coverage("#p1", { contained: [{ resourceType: "Patient", id: "p1" }] }),
    );
    expect(calls).toHaveLength(1);
  });

  test("encounter and patient must point to that type", async () => {
    const { client, calls } = setup();
    await expect(
      client.communication.create({
        resourceType: "Communication",
        status: "completed",
        encounter: { reference: "Patient/P01" },
      }),
    ).rejects.toBeInstanceOf(SatuSehatValidationError);
    expect(calls).toHaveLength(0);
  });

  test("a transaction reference must match an entry of the Bundle", async () => {
    const { client, calls } = setup({ resourceType: "Bundle", type: "transaction-response" });
    const bundle = (reference: string) => ({
      resourceType: "Bundle" as const,
      type: "transaction" as const,
      entry: [
        {
          fullUrl: `urn:uuid:${UUID}`,
          resource: { resourceType: "Encounter" },
          request: { method: "POST" as const, url: "Encounter" },
        },
        {
          resource: { resourceType: "Condition", encounter: { reference } },
          request: { method: "POST" as const, url: "Condition" },
        },
      ],
    });

    await expect(
      client.transaction(bundle("urn:uuid:00000000-0000-4000-8000-000000000000")),
    ).rejects.toBeInstanceOf(SatuSehatValidationError);
    await client.transaction(bundle(`urn:uuid:${UUID}`));
    expect(calls).toHaveLength(1);
  });
});

describe("production readiness", () => {
  const credentials = { clientId: "id", clientSecret: "secret" };

  test("concurrent requests share one token request", async () => {
    let tokens = 0;
    const client = createSatuSehatClient({
      credentials,
      fetch: async (url) => {
        if (!String(url).includes("accesstoken")) return json({ resourceType: "Patient", id: "1" });
        tokens += 1;
        await new Promise((resolve) => setTimeout(resolve, 10));
        return json({ access_token: `t${tokens}`, expires_in: 3599, token_type: "Bearer" });
      },
    });
    await Promise.all(["1", "2", "3"].map((id) => client.patient.getById({ id })));
    expect(tokens).toBe(1);
  });

  test("concurrent 401 answers renew the token once", async () => {
    let tokens = 0;
    const client = createSatuSehatClient({
      credentials,
      fetch: async (url, init) => {
        if (String(url).includes("accesstoken")) {
          tokens += 1;
          return json({ access_token: `t${tokens}`, expires_in: 3599, token_type: "Bearer" });
        }
        const old = new Headers(init?.headers).get("authorization") === "Bearer t1";
        if (old)
          await new Promise((resolve) => setTimeout(resolve, String(url).endsWith("/1") ? 1 : 20));
        return old ? json({}, 401) : json({ resourceType: "Patient", id: "1" });
      },
    });
    await Promise.all(["1", "2"].map((id) => client.patient.getById({ id })));
    expect(tokens).toBe(2);
  });

  test("a failed token request is not remembered", async () => {
    let tokens = 0;
    const client = createSatuSehatClient({
      credentials,
      fetch: async (url) => {
        if (!String(url).includes("accesstoken")) return json({ resourceType: "Patient", id: "1" });
        tokens += 1;
        return tokens === 1
          ? json({}, 500)
          : json({ access_token: "t", expires_in: 3599, token_type: "Bearer" });
      },
    });
    await expect(client.patient.getById({ id: "1" })).rejects.toBeInstanceOf(SatuSehatApiError);
    expect((await client.patient.getById({ id: "1" })).id).toBe("1");
  });

  for (const id of ["../Organization/1", "1?x=1", "1/2", "1#a"]) {
    test(`an id cannot change the request path: ${id}`, async () => {
      const { client, calls } = setup();
      await expect((async () => client.coverage.getById({ id }))()).rejects.toBeInstanceOf(
        SatuSehatValidationError,
      );
      await expect((async () => client.patient.getById({ id }))()).rejects.toBeInstanceOf(
        SatuSehatValidationError,
      );
      await expect((async () => client.encounter.everything({ id }))()).rejects.toBeInstanceOf(
        SatuSehatValidationError,
      );
      expect(calls).toHaveLength(0);
    });
  }

  test("an unreadable response keeps the raw payload, so a stored resource is not sent twice", async () => {
    const stored = { resourceType: "Coverage", id: "saved-1", status: 123 };
    let caught: unknown;
    await setup(stored)
      .client.coverage.create(coverage("Patient/P01"))
      .catch((error: unknown) => (caught = error));

    expect(caught).toBeInstanceOf(SatuSehatValidationError);
    expect((caught as SatuSehatValidationError).response).toEqual(stored);
  });

  test("the token cache file is only readable by its owner and leaves no temporary file", async () => {
    const directory = await mkdtemp(join(tmpdir(), "satusehat-"));
    try {
      const filePath = join(directory, "token.json");
      await createFileTokenStore({ filePath }).setToken({
        accessToken: "t",
        tokenType: "Bearer",
        expiresAt: 2,
        expiresIn: 1,
        issuedAt: 1,
      });
      expect((await stat(filePath)).mode & 0o777).toBe(0o600);
      expect(await readdir(directory)).toEqual(["token.json"]);
    } finally {
      await rm(directory, { recursive: true });
    }
  });

  test("environment and base URL must not point to different SATUSEHAT servers", () => {
    const staging = "https://api-satusehat-stg.dto.kemkes.go.id/fhir-r4/v1";
    const production = "https://api-satusehat.kemkes.go.id/fhir-r4/v1";

    expect(() => createSatuSehatClient({ environment: "production", baseUrl: staging })).toThrow(
      SatuSehatConfigError,
    );
    expect(() => createSatuSehatClient({ environment: "sandbox", baseUrl: production })).toThrow(
      SatuSehatConfigError,
    );
    createSatuSehatClient({ environment: "production", baseUrl: production });
    createSatuSehatClient({ environment: "production", baseUrl: "https://proxy.rs.id/fhir" });
  });

  test("timeoutMs aborts a request that hangs", async () => {
    const client = createSatuSehatClient({
      accessToken: "token",
      timeoutMs: 10,
      fetch: (_url, init) =>
        new Promise((_resolve, reject) => {
          const keepAlive = setTimeout(() => reject(new Error("not aborted")), 500);
          init?.signal?.addEventListener("abort", () => {
            clearTimeout(keepAlive);
            reject(init.signal?.reason);
          });
        }),
    });
    await expect(client.patient.getById({ id: "1" })).rejects.toMatchObject({
      name: "TimeoutError",
    });
  });
});
