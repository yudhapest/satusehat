import { describe, test } from "node:test";

import {
  createChestXRayStudyBuilder,
  createClientCredentialsTokenProvider,
  createCompleteBloodCountPanelBuilder,
  createEncounterBuilder,
  createEncounterIdentifier,
  createEncounterLocation,
  createEncounterQueueBuilder,
  createMemoryTokenStore,
  createSatuSehatClient,
} from "../src";
import { expect } from "./helpers/expect";

const subject = { reference: "Patient/P1" };
const encounter = { reference: "Encounter/E1" };

function createTestClient(answer: unknown, contentType = "application/json") {
  const requests: Array<{ url: string; body: unknown }> = [];
  const client = createSatuSehatClient({
    accessToken: "token",
    fetch: async (url, init) => {
      requests.push({
        url: String(url),
        body: init?.body ? JSON.parse(String(init.body)) : undefined,
      });
      return new Response(JSON.stringify(answer), { headers: { "content-type": contentType } });
    },
  });

  return { client, requests };
}

describe("requests", () => {
  test("a search without parameters is rejected before it is sent", async () => {
    const { client, requests } = createTestClient({ resourceType: "Bundle", entry: [] });

    await expect(client.patient.search(undefined as never)).rejects.toMatchObject({
      name: "SatuSehatValidationError",
    });
    expect(requests).toEqual([]);
  });

  test("a create without a payload is rejected before it is sent", async () => {
    const { client, requests } = createTestClient({ resourceType: "Condition", id: "C1" });

    await expect(client.condition.create(undefined as never)).rejects.toMatchObject({
      name: "SatuSehatValidationError",
    });
    expect(requests).toEqual([]);
  });

  test("a goal keeps the comparator of its target", async () => {
    const goal = {
      resourceType: "Goal" as const,
      lifecycleStatus: "active" as const,
      description: { text: "HbA1c di bawah 7%" },
      subject,
      target: [
        {
          measure: { coding: [{ system: "http://loinc.org", code: "4548-4" }] },
          detailQuantity: { value: 7, comparator: "<" as const, unit: "%" },
        },
      ],
    };
    const { client, requests } = createTestClient({ ...goal, id: "G1" });

    const stored = await client.goal.create(goal);

    expect(requests[0]?.body).toMatchObject({ target: [{ detailQuantity: { comparator: "<" } }] });
    expect(stored.target?.[0]?.detailQuantity?.comparator).toBe("<");
  });
});

describe("responses", () => {
  test("application/fhir+json is read as JSON", async () => {
    const { client } = createTestClient(
      { resourceType: "Patient", id: "P1" },
      "application/fhir+json;charset=utf-8",
    );

    expect((await client.patient.getById({ id: "P1" })).id).toBe("P1");
  });

  test("an identifier whose assigner only has a display does not fail the read", async () => {
    const { client } = createTestClient({
      resourceType: "Patient",
      id: "P1",
      identifier: [{ system: "urn:x", value: "1", assigner: { display: "RS Contoh" } }],
    });

    const patient = await client.patient.getById({ id: "P1" });

    expect(patient.identifier?.[0]?.assigner?.display).toBe("RS Contoh");
  });

  test("a patient keeps the time of birth", async () => {
    const _birthDate = {
      extension: [
        {
          url: "http://hl7.org/fhir/StructureDefinition/patient-birthTime",
          valueDateTime: "2026-12-01T15:39:00+07:00",
        },
      ],
    };
    const { client } = createTestClient({
      resourceType: "Patient",
      id: "P1",
      birthDate: "2026-12-01",
      _birthDate,
    });

    expect((await client.patient.getById({ id: "P1" }))._birthDate).toEqual(_birthDate);
  });

  test("a specimen search keeps the results of every requested ServiceRequest", async () => {
    const specimen = (id: string, request: string) => ({
      resource: {
        resourceType: "Specimen",
        id,
        status: "available",
        type: { coding: [{ system: "http://snomed.info/sct", code: "119297000" }] },
        subject,
        request: [{ reference: `ServiceRequest/${request}` }],
      },
    });
    const { client } = createTestClient({
      resourceType: "Bundle",
      entry: [specimen("S1", "a"), specimen("S2", "b"), specimen("S3", "c")],
    });

    const bundle = await client.specimen.search({
      subject: "P1",
      request: "ServiceRequest/a,ServiceRequest/b",
    });

    expect(bundle.entry?.map(({ resource }) => resource.id)).toEqual(["S1", "S2"]);
  });
});

describe("token cache", () => {
  test("a store shared by two credentials never returns the token of the other", async () => {
    const tokenStore = createMemoryTokenStore();
    const createProvider = (clientId: string) =>
      createClientCredentialsTokenProvider({
        authBaseUrl: "https://example.test",
        clientId,
        clientSecret: "secret",
        tokenStore,
        fetch: async () =>
          Response.json({ access_token: `token-${clientId}`, expires_in: 3600, token_type: "B" }),
      });

    expect(await createProvider("clinic-a")()).toBe("token-clinic-a");
    expect(await createProvider("clinic-b")()).toBe("token-clinic-b");
  });
});

describe("encounter timeline", () => {
  const createVisit = () =>
    createEncounterBuilder({
      preset: "outpatient",
      identifier: createEncounterIdentifier("1000", "REG-1"),
      status: "arrived",
      subject,
      period: { start: "2026-12-01T05:00:00Z" },
      location: createEncounterLocation({
        locationId: "L1",
        period: { start: "2026-12-01T05:00:00Z" },
      }),
      serviceProvider: { reference: "Organization/1000" },
    });
  const tooEarly = "2026-12-01T01:00:00Z";

  test("a visit cannot advance, move, or finish before its open period started", () => {
    expect(() => createVisit().advanceStatus("in-progress", tooEarly)).toThrow(RangeError);
    expect(() => createVisit().moveToLocation({ locationId: "L2" }, tooEarly)).toThrow(RangeError);
    expect(() => createVisit().finish(tooEarly)).toThrow(RangeError);
  });

  test("a queue whose last status occurred before keeps the whole timeline", () => {
    const queue = createEncounterQueueBuilder({
      organizationId: "1000",
      registrationId: "REG-1",
      subject,
      location: { locationId: "L1" },
      statusTimeline: {
        stages: [
          { status: "arrived", start: "2026-12-01T01:00:00Z" },
          { status: "in-progress", start: "2026-12-01T02:00:00Z" },
          { status: "onleave", start: "2026-12-01T03:00:00Z" },
          { status: "in-progress", start: "2026-12-01T04:00:00Z" },
        ],
      },
    });

    expect(queue.buildEncounter().statusHistory.map(({ status }) => status)).toEqual([
      "arrived",
      "in-progress",
      "onleave",
      "in-progress",
    ]);
    expect(queue.buildEncounterWithDiagnosis({ conditionId: "C1" }).statusHistory).toHaveLength(4);
  });
});

describe("order presets", () => {
  test("use the ServiceRequest categories of the SATUSEHAT guides", () => {
    const laboratory = createCompleteBloodCountPanelBuilder({ subject, encounter });
    const radiology = createChestXRayStudyBuilder({
      subject,
      encounter,
      organizationId: "1000",
      accessionNumber: "ACSN-1",
    });

    expect(laboratory.buildServiceRequest().category?.[0]?.coding?.[0]).toMatchObject({
      system: "http://snomed.info/sct",
      code: "108252007",
    });
    expect(radiology.buildServiceRequest().category?.[0]?.coding?.[0]).toMatchObject({
      system: "http://snomed.info/sct",
      code: "363679005",
    });
  });
});
