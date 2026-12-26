import { describe, test } from "node:test";

import * as sdk from "../src";
import {
  ENCOUNTER_REASON_CODES,
  SatuSehatValidationError,
  createAnamnesisBuilder,
  createEncounterReasonCode,
  createSatuSehatClient,
  type AllergyIntoleranceCreateInput,
} from "../src";
import { createEncounterFixture } from "./fixtures/encounter";
import { expect } from "./helpers/expect";

// Alignment with the IGD guide v6.1 (12 November 2026) and Standar Terminologi v12.0, and lenient
// reads of resources stored by other systems.

const HL7 = "http://terminology.hl7.org/CodeSystem";
const SERVICE_CLASS_URL = "https://fhir.kemkes.go.id/r4/StructureDefinition/ServiceClass";
const KEMKES = "http://terminology.kemkes.go.id/CodeSystem";

const concept = (system: string, code: string) => ({ coding: [{ system, code }] });

function clientReturning(body: unknown) {
  return createSatuSehatClient({
    accessToken: "test-token",
    fetch: async () =>
      new Response(JSON.stringify(body), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
  });
}

const bundle = (...resources: unknown[]) => ({
  resourceType: "Bundle",
  total: resources.length,
  entry: resources.map((resource) => ({ resource })),
});

async function issuesOf(request: Promise<unknown>): Promise<string> {
  const error = await request.then(
    () => undefined,
    (caught: unknown) => caught,
  );
  expect(error).toBeInstanceOf(SatuSehatValidationError);
  return (error as SatuSehatValidationError).issues.map((issue) => issue.message).join("\n");
}

const allergy: AllergyIntoleranceCreateInput = {
  resourceType: "AllergyIntolerance",
  clinicalStatus: concept(`${HL7}/allergyintolerance-clinical`, "active"),
  verificationStatus: concept(`${HL7}/allergyintolerance-verification`, "confirmed"),
  category: ["food"],
  code: concept("http://snomed.info/sct", "227493005"),
  patient: { reference: "Patient/100000030009" },
  encounter: { reference: "Encounter/enc-1" },
  recorder: { reference: "Practitioner/N10000001" },
};

describe("lenient Encounter reads", () => {
  const stored = { ...createEncounterFixture("outpatient"), id: "enc-1" };
  const incomplete = {
    ...stored,
    id: "enc-2",
    diagnosis: [{ condition: { reference: "Condition/c-1" } }],
  };

  test("a diagnosis without use and rank does not fail the whole search", async () => {
    const result = await clientReturning(bundle(stored, incomplete)).encounter.search({
      subject: "100000030009",
    });

    expect(result.entry).toHaveLength(2);
    expect(result.entry?.[1]?.resource.diagnosis).toEqual(incomplete.diagnosis);
  });

  test("reads text-only reasonCode, participant.type, and dischargeDisposition", async () => {
    const textOnly = {
      ...stored,
      reasonCode: [{ text: "Demam" }],
      participant: [{ type: [{ text: "DPJP" }] }],
      hospitalization: { dischargeDisposition: { text: "Pulang" }, admitSource: { text: "Poli" } },
    };
    const encounter = await clientReturning(textOnly).encounter.getById({ id: "enc-1" });

    expect(encounter.reasonCode).toEqual(textOnly.reasonCode);
    expect(encounter.participant).toEqual(textOnly.participant);
    expect(encounter.hospitalization).toEqual(textOnly.hospitalization);
  });

  test("PUT still rejects a diagnosis without use and rank", async () => {
    const encounter = await clientReturning(incomplete).encounter.getById({ id: "enc-2" });

    await issuesOf(clientReturning({}).encounter.update({ id: "enc-2", body: encounter }));
  });
});

describe("lenient AllergyIntolerance reads", () => {
  test("a text-only code does not fail the whole search", async () => {
    const textOnly = { ...allergy, id: "a-2", code: { text: "Udang" } };
    const result = await clientReturning(
      bundle({ ...allergy, id: "a-1" }, textOnly),
    ).allergyIntolerance.search({ patient: "100000030009" });

    expect(result.entry).toHaveLength(2);
    expect(result.entry?.[1]?.resource.code).toEqual({ text: "Udang" });
  });

  test("create still rejects a text-only code", async () => {
    await issuesOf(
      clientReturning({}).allergyIntolerance.create({
        ...allergy,
        code: { text: "Udang" },
      } as never),
    );
  });

  test("a complete stored allergy can be sent back with update", async () => {
    const client = clientReturning({ ...allergy, id: "a-1" });
    const stored = await client.allergyIntolerance.getById({ id: "a-1" });
    const updated = await client.allergyIntolerance.update({ id: "a-1", body: stored });

    expect(updated.id).toBe("a-1");
  });
});

describe("AllergyIntolerance status codes on submission", () => {
  test("rejects a clinicalStatus outside the official table", async () => {
    const wrongCode = concept(`${HL7}/allergyintolerance-clinical`, "aktif");
    const wrongSystem = concept("http://example.org", "active");

    for (const clinicalStatus of [wrongCode, wrongSystem]) {
      expect(
        await issuesOf(
          clientReturning({}).allergyIntolerance.create({ ...allergy, clinicalStatus }),
        ),
      ).toContain("AllergyIntolerance.clinicalStatus must use");
    }
  });

  test("rejects a verificationStatus outside the official table", async () => {
    expect(
      await issuesOf(
        clientReturning({}).allergyIntolerance.create({
          ...allergy,
          verificationStatus: concept(`${HL7}/allergyintolerance-verification`, "toString"),
        }),
      ),
    ).toContain("AllergyIntolerance.verificationStatus must use");
  });

  test("the anamnesis builder omits the default clinicalStatus for entered-in-error", () => {
    const built = createAnamnesisBuilder({
      subject: allergy.patient,
      encounter: { reference: "Encounter/enc-1" },
      recorder: { reference: "Practitioner/N10000001" },
    }).buildAllergy({
      category: ["food"],
      code: { code: "227493005" },
      verificationStatus: "entered-in-error",
    });

    expect(built.clinicalStatus).toBeUndefined();
  });
});

describe("IGD guide v6.1", () => {
  const { diagnosis: _diagnosis, ...outpatient } = createEncounterFixture("outpatient");
  const emergencyClass = { system: `${HL7}/v3-ActCode`, code: "EMER", display: "emergency" };
  const value = {
    url: "value",
    valueCodeableConcept: concept(`${KEMKES}/locationServiceClass-Outpatient`, "reguler"),
  };
  const upgrade = (code: string) => ({
    url: "upgradeClassIndicator",
    valueCodeableConcept: concept(`${KEMKES}/locationUpgradeClass`, code),
  });
  const igd = (...extension: unknown[]) => ({
    ...outpatient,
    status: "in-progress" as const,
    class: emergencyClass,
    participant: [{ type: [concept(`${HL7}/v3-ParticipationType`, "ATND")] }],
    location: [
      {
        location: { reference: "Location/igd" },
        extension: [{ url: SERVICE_CLASS_URL, extension }],
      },
    ],
  });
  const create = (body: ReturnType<typeof igd>) =>
    clientReturning({ ...body, id: "enc-1" }).encounter.create(body);

  test("requires upgradeClassIndicator", async () => {
    expect(await issuesOf(create(igd(value)))).toContain(
      "needs the ServiceClass upgradeClassIndicator (SATUSEHAT IGD)",
    );
  });

  test("only allows kelas-tetap", async () => {
    expect(await issuesOf(create(igd(value, upgrade("naik-kelas"))))).toContain(
      "upgradeClassIndicator must be kelas-tetap (SATUSEHAT IGD)",
    );
  });

  test("accepts reguler with kelas-tetap", async () => {
    const encounter = await create(igd(value, upgrade("kelas-tetap")));

    expect(encounter.id).toBe("enc-1");
  });

  test("builds the Dead on Arrival reasonCode", () => {
    expect(createEncounterReasonCode("63238001", "DOA")).toEqual({
      coding: [
        {
          system: "http://snomed.info/sct",
          code: "63238001",
          display: "Dead on arrival at hospital",
        },
      ],
      text: "DOA",
    });
  });

  test("exports the official reasonCode table (section 3.20)", () => {
    expect("ENCOUNTER_REASON_CODES" in sdk).toBe(true);
    expect(Object.keys(ENCOUNTER_REASON_CODES).sort()).toEqual(
      ["24081000087105", "63238001", "TK000033"].sort(),
    );
  });
});
