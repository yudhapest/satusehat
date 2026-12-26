import { describe, test } from "node:test";

import { createSatuSehatClient, type SatuSehatClient } from "../src";
import { expect } from "./helpers/expect";

// Payload shapes taken from the public "SATUSEHAT PUBLIC" Postman collections of Kemenkes
// (00. FHIR Resource, 01. Rawat Jalan, 02. Rawat Inap, 03. IGD, 04. Farmasi, and use cases).

const ORG = "10000004";
const patient = { reference: "Patient/100000030009" };
const encounter = { reference: "Encounter/2b2d0a3e-082a-4fe9-ae13-da9c3b5e422f" };
const practitioner = { reference: "Practitioner/N10000001" };
const sysId = (type: string) => `http://sys-ids.kemkes.go.id/${type}/${ORG}`;
const concept = (system: string, code: string) => ({ coding: [{ system, code }] });

type Method = "create" | "getById" | "search";

function setup(reply?: unknown) {
  let sent: Record<string, any> = {};
  const client = createSatuSehatClient({
    accessToken: "token",
    fetch: async (_url, init) => {
      sent = init?.body ? JSON.parse(String(init.body)) : {};
      return new Response(JSON.stringify(reply ?? { ...sent, id: "stored-1" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    },
  });

  return { client, sent: () => sent };
}

async function call(
  client: SatuSehatClient,
  key: keyof SatuSehatClient,
  method: Method,
  arg: unknown,
) {
  const resource = client[key] as unknown as Record<Method, (input: unknown) => Promise<any>>;
  return resource[method](arg);
}

async function submit(key: keyof SatuSehatClient, body: Record<string, unknown>) {
  const { client, sent } = setup();
  await call(client, key, "create", body);
  return sent();
}

const read = async (key: keyof SatuSehatClient, stored: Record<string, unknown>) =>
  call(setup({ id: "stored-1", ...stored }).client, key, "getById", { id: "stored-1" });

async function rejects(run: () => Promise<unknown>): Promise<boolean> {
  try {
    await run();
    return false;
  } catch {
    return true;
  }
}

const observation = {
  resourceType: "Observation",
  status: "final",
  code: concept("http://loinc.org", "2857-1"),
  subject: patient,
  encounter,
  performer: [practitioner],
};
const encounterBody = {
  resourceType: "Encounter",
  identifier: [{ system: sysId("encounter"), value: "P1" }],
  status: "arrived",
  statusHistory: [{ status: "arrived", period: { start: "2026-12-01T01:00:00+00:00" } }],
  class: { system: "http://terminology.hl7.org/CodeSystem/v3-ActCode", code: "AMB" },
  subject: patient,
  participant: [
    {
      type: [concept("http://terminology.hl7.org/CodeSystem/v3-ParticipationType", "ATND")],
      individual: practitioner,
    },
  ],
  period: { start: "2026-12-01T01:00:00+00:00" },
  location: [
    {
      location: { reference: "Location/loc-1" },
      period: { start: "2026-12-01T01:00:00+00:00" },
      extension: [
        {
          url: "https://fhir.kemkes.go.id/r4/StructureDefinition/ServiceClass",
          extension: [
            {
              url: "value",
              valueCodeableConcept: concept(
                "http://terminology.kemkes.go.id/CodeSystem/locationServiceClass-Outpatient",
                "reguler",
              ),
            },
            {
              url: "upgradeClassIndicator",
              valueCodeableConcept: concept(
                "http://terminology.kemkes.go.id/CodeSystem/locationUpgradeClass",
                "kelas-tetap",
              ),
            },
          ],
        },
      ],
    },
  ],
  serviceProvider: { reference: `Organization/${ORG}` },
};
const medicationRequest = {
  resourceType: "MedicationRequest",
  identifier: [
    { system: sysId("prescription"), use: "official", value: "123456788" },
    { system: sysId("prescription-item"), use: "official", value: "123456788-1" },
  ],
  status: "completed",
  intent: "order",
  medicationReference: { reference: "Medication/med-1" },
  subject: patient,
};
const riskAssessment = {
  resourceType: "RiskAssessment",
  status: "final",
  subject: patient,
  reasonCode: [{ text: "Risiko jatuh" }],
  reasonReference: [{ reference: "Condition/c-1" }],
};
const imagingStudy = {
  resourceType: "ImagingStudy",
  identifier: [
    { use: "usual", system: sysId("acsn"), value: "210610114146" },
    { system: "urn:dicom:uid", value: "urn:oid:2.16.380.31256.1" },
  ],
  status: "available",
  modality: [{ system: "http://dicom.nema.org/resources/ontology/DCM", code: "CT" }],
  subject: patient,
  basedOn: [{ reference: "ServiceRequest/sr-1" }],
};
const immunization = {
  resourceType: "Immunization",
  status: "completed",
  vaccineCode: concept("http://sys-ids.kemkes.go.id/kfa", "93001282"),
  patient,
  occurrenceDateTime: "2026-12-01",
  location: { display: "PUSKESMAS XYZ" },
  performer: [{ actor: { display: "Kader Sri M" } }],
  reasonCode: [
    concept("http://terminology.kemkes.go.id/CodeSystem/immunization-reason", "IM-Dasar"),
  ],
};
const serviceRequest = {
  resourceType: "ServiceRequest",
  status: "active",
  intent: "order",
  code: concept("http://loinc.org", "11477-7"),
  subject: patient,
};
const specimen = {
  resourceType: "Specimen",
  status: "available",
  type: concept("http://snomed.info/sct", "119297000"),
  subject: patient,
};
const location = {
  resourceType: "Location",
  identifier: [{ system: sysId("location"), value: "Poli" }],
  status: "active",
  name: "Poli",
};
const composition = {
  resourceType: "Composition",
  status: "final",
  type: concept("http://loinc.org", "18842-5"),
  subject: patient,
  date: "2026-12-01",
  author: [practitioner],
  title: "Resume Medis",
};
const facilityStock = {
  resourceType: "Observation",
  status: "final",
  category: [concept("http://terminology.hl7.org/CodeSystem/observation-category", "survey")],
  code: concept("http://terminology.kemkes.go.id", "gen-fornas-stok"),
  performer: [practitioner],
  effectiveDateTime: "2026-12-01T03:05:00+00:00",
  valueInteger: 45000,
};

describe("official payloads are accepted and sent unchanged", () => {
  const sitb = { system: sysId("sitb"), value: "TB-1" };
  const contained = [{ resourceType: "Medication", id: "med-1", status: "active" }];
  const cases: [string, keyof SatuSehatClient, Record<string, unknown>][] = [
    ["Encounter without classHistory", "encounter", encounterBody],
    [
      "Encounter diagnosis without rank, plus a SITB identifier",
      "encounter",
      {
        ...encounterBody,
        identifier: [...encounterBody.identifier, sitb],
        diagnosis: [
          {
            condition: { reference: "Condition/c-1" },
            use: concept("http://terminology.hl7.org/CodeSystem/diagnosis-role", "DD"),
          },
        ],
      },
    ],
    ["MedicationRequest prescription/{org}", "medicationRequest", medicationRequest],
    ["RiskAssessment reason arrays", "riskAssessment", riskAssessment],
    ["ImagingStudy with a DICOM UID identifier", "imagingStudy", imagingStudy],
    ["Immunization at a facility known by name only", "immunization", immunization],
    ["Observation stok obat (facility level)", "observation", facilityStock],
    [
      "Observation with a SITB identifier",
      "observation",
      { ...observation, identifier: [{ system: sysId("observation"), value: "1" }, sitb] },
    ],
    [
      "Observation below the detection limit",
      "observation",
      { ...observation, valueQuantity: { value: 0.01, comparator: "<", unit: "ng/mL" } },
    ],
    [
      "Observation component values",
      "observation",
      {
        ...observation,
        component: [
          {
            code: concept("http://loinc.org", "1"),
            valueRatio: { numerator: { value: 6 }, denominator: { value: 60 } },
          },
          { code: concept("http://loinc.org", "2"), valueDateTime: "2026-12-01" },
          { code: concept("http://loinc.org", "3"), valueRange: { low: { value: 1 } } },
          { code: concept("http://loinc.org", "4"), dataAbsentReason: { text: "unknown" } },
        ],
      },
    ],
    [
      "ServiceRequest with order, accession, and SITB identifiers",
      "serviceRequest",
      {
        ...serviceRequest,
        identifier: [
          { system: sysId("servicerequest"), value: "1" },
          { use: "usual", system: sysId("acsn"), value: "2" },
          sitb,
        ],
        requester: { display: "Kepolisian Resor" },
      },
    ],
    [
      "Specimen assigner and collection extension",
      "specimen",
      {
        ...specimen,
        identifier: [
          {
            system: sysId("specimen"),
            value: "1",
            assigner: { reference: `Organization/${ORG}` },
          },
        ],
        collection: {
          extension: [
            {
              url: "https://fhir.kemkes.go.id/r4/StructureDefinition/CollectorOrganization",
              valueReference: { reference: `Organization/${ORG}` },
            },
          ],
        },
      },
    ],
    [
      "Location service class extension",
      "location",
      {
        ...location,
        extension: [
          {
            url: "https://fhir.kemkes.go.id/r4/StructureDefinition/LocationServiceClass",
            valueCodeableConcept: concept(
              "http://terminology.kemkes.go.id/CodeSystem/locationServiceClass-Inpatient",
              "1",
            ),
          },
        ],
      },
    ],
    [
      "MedicationAdministration contained Medication",
      "medicationAdministration",
      {
        resourceType: "MedicationAdministration",
        contained,
        status: "completed",
        medicationReference: { reference: "#med-1" },
        subject: patient,
        effectiveDateTime: "2026-12-01",
      },
    ],
    [
      "Medication meta.profile",
      "medication",
      {
        resourceType: "Medication",
        meta: { profile: ["https://fhir.kemkes.go.id/r4/StructureDefinition/Medication"] },
        extension: [
          {
            url: "https://fhir.kemkes.go.id/r4/StructureDefinition/MedicationType",
            valueCodeableConcept: concept(
              "http://terminology.kemkes.go.id/CodeSystem/medication-type",
              "NC",
            ),
          },
        ],
      },
    ],
    [
      "Composition contained resource and name-only attester",
      "composition",
      {
        ...composition,
        contained,
        attester: [{ mode: "legal", party: { display: "Petugas Asuransi" } }],
      },
    ],
    [
      "CarePlan activity with only an outcome",
      "carePlan",
      {
        resourceType: "CarePlan",
        status: "active",
        intent: "plan",
        category: [{ text: "THT" }],
        subject: patient,
        activity: [{ outcomeCodeableConcept: [{ text: "Berlanjut" }] }],
      },
    ],
    [
      "MedicationRequest timing and medicationCodeableConcept",
      "medicationRequest",
      {
        ...medicationRequest,
        medicationReference: undefined,
        medicationCodeableConcept: concept("http://sys-ids.kemkes.go.id/kfa", "93001019"),
        dosageInstruction: [
          {
            asNeededCodeableConcept: { text: "nyeri" },
            timing: { repeat: { when: ["PC"], offset: 30 } },
          },
        ],
        dispenseRequest: { initialFill: { quantity: { value: 1 } } },
      },
    ],
  ];

  for (const [name, key, body] of cases) {
    test(name, async () => {
      expect(await submit(key, body)).toEqual(JSON.parse(JSON.stringify(body)));
    });
  }
});

describe("submissions stay guarded", () => {
  test("a clinical Observation still needs subject and encounter", async () => {
    const { subject: _subject, encounter: _encounter, ...rest } = observation;
    expect(await rejects(() => submit("observation", rest))).toBe(true);
    expect(await rejects(() => submit("observation", { ...rest, subject: patient }))).toBe(true);
  });

  test("at least one identifier must use the official system", async () => {
    const identifier = [{ system: sysId("sitb"), value: "1" }];
    expect(await rejects(() => submit("observation", { ...observation, identifier }))).toBe(true);
    expect(await rejects(() => submit("encounter", { ...encounterBody, identifier }))).toBe(true);
  });

  test("an empty reference is rejected", async () => {
    expect(await rejects(() => submit("immunization", { ...immunization, location: {} }))).toBe(
      true,
    );
  });

  test("MedicationRequest needs exactly one medication", async () => {
    const both = { ...medicationRequest, medicationCodeableConcept: { text: "x" } };
    expect(await rejects(() => submit("medicationRequest", both))).toBe(true);
  });
});

describe("stored resources of other systems can be read", () => {
  const foreign = [{ system: "http://sys-ids.kemkes.go.id/creator", value: "" }];
  const { identifier: _i, status: _s, ...bareLocation } = location;
  const { status: _status, ...bareSpecimen } = specimen;
  const { statusHistory: _history, ...bareEncounter } = encounterBody;
  const { reasonCode: _reason, ...bareImmunization } = immunization;
  const cases: [string, keyof SatuSehatClient, Record<string, unknown>][] = [
    [
      "null identifier",
      "questionnaireResponse",
      { resourceType: "QuestionnaireResponse", status: "completed", identifier: null },
    ],
    ["null identifier", "composition", { ...composition, identifier: null }],
    ["foreign identifier", "observation", { ...observation, identifier: foreign }],
    ["no subject or encounter", "observation", facilityStock],
    [
      "foreign identifier",
      "condition",
      {
        resourceType: "Condition",
        identifier: foreign,
        code: observation.code,
        subject: patient,
        encounter,
      },
    ],
    [
      "foreign identifier",
      "procedure",
      {
        resourceType: "Procedure",
        identifier: foreign,
        status: "completed",
        code: observation.code,
        subject: patient,
        encounter,
      },
    ],
    [
      "foreign identifier and no encounter",
      "diagnosticReport",
      {
        resourceType: "DiagnosticReport",
        identifier: foreign,
        status: "final",
        code: observation.code,
        subject: patient,
      },
    ],
    [
      "foreign identifier",
      "serviceRequest",
      { ...serviceRequest, identifier: foreign, reasonCode: { text: "Deteksi dini" } },
    ],
    ["foreign identifier and no status", "specimen", { ...bareSpecimen, identifier: foreign }],
    ["foreign identifier", "medicationRequest", { ...medicationRequest, identifier: foreign }],
    ["no identifier or status", "location", { ...bareLocation, physicalType: { text: "Ruang" } }],
    ["no histories", "encounter", { ...bareEncounter, identifier: foreign }],
    [
      "foreign identifier and no patient",
      "episodeOfCare",
      { resourceType: "EpisodeOfCare", identifier: foreign, status: "active" },
    ],
    ["no reasonCode", "immunization", bareImmunization],
    [
      "no category",
      "carePlan",
      { resourceType: "CarePlan", status: "active", intent: "plan", subject: patient },
    ],
    [
      "display-only problem",
      "clinicalImpression",
      {
        resourceType: "ClinicalImpression",
        status: "completed",
        subject: patient,
        problem: [{ display: "TB" }],
        investigation: [{ code: { text: "Awal" }, item: [{ display: "Batuk" }] }],
      },
    ],
    ["reason arrays", "riskAssessment", riskAssessment],
    [
      "code without code",
      "medication",
      { resourceType: "Medication", code: { coding: [{ display: "Kapsul TB" }] } },
    ],
  ];

  for (const [name, key, stored] of cases) {
    test(`${key}: ${name}`, async () => {
      expect((await read(key, stored)).id).toBe("stored-1");
    });
  }

  test("a single reasonCode object is normalized to an array", async () => {
    const stored = await read("serviceRequest", {
      ...serviceRequest,
      reasonCode: { text: "Dini" },
    });
    expect(stored.reasonCode).toEqual([{ text: "Dini" }]);
  });
});

describe("official search queries reach the server unchanged", () => {
  const id = "2b2d0a3e-082a-4fe9-ae13-da9c3b5e422f";
  const cases: [keyof SatuSehatClient, Record<string, string | string[]>][] = [
    ["observation", { subject: "Patient/1", code: "11259-9", _sort: "-date", _count: "1" }],
    ["observation", { encounter: `Encounter/${id}`, code: "http://snomed.info/sct|260910000" }],
    ["observation", { subject: "1", "based-on": id, performer: "10000004" }],
    ["diagnosticReport", { subject: "1", "based-on": id, performer: "10000004" }],
    ["condition", { subject: "1", "clinical-status": "active" }],
    ["condition", { subject: "1", code: "160357008" }],
    ["procedure", { subject: "1", category: "http://snomed.info/sct|25179006" }],
    ["carePlan", { subject: "1", category: "TB-SO", _sort: "lastUpdated", _count: "1" }],
    ["goal", { subject: "1", category: "program-intensif", _sort: "lastUpdated", _count: "1" }],
    ["encounter", { "service-provider": "10000004", date: ["ge2026-07-01", "le2026-07-24"] }],
    ["encounter", { identifier: `${sysId("encounter")}|O12345` }],
    ["episodeOfCare", { patient: "1", type: "TB-SO", status: "waitlist,active" }],
    ["immunization", { patient: "1", vaccineCode: "VG90" }],
    ["medicationRequest", { identifier: "http://sys-ids.kemkes.go.id/prescription/national|1" }],
    ["location", { organization: "1", _revinclude: "Location:part-of" }],
    [
      "organization",
      { partof: "1", _revinclude: ["Organization:partof", "Location:organization"] },
    ],
    ["organization", { type: "102" }],
    ["practitionerRole", { identifier: "https://fhir.kemkes.go.id/id/nik|7209061211900001" }],
    ["questionnaireResponse", { encounter: id }],
    ["serviceRequest", { _id: id, subject: "1", _include: "ServiceRequest:supportingInfo" }],
    ["serviceRequest", { identifier: "http://sys-ids.kemkes.go.id/referral-number|2000000115" }],
    ["serviceRequest", { identifier: `${sysId("acsn")}|21120054` }],
    [
      "serviceRequest",
      {
        performer: "1",
        category: "3457005",
        status: "active",
        requester: "2",
        occurrence: ["ge2026-11-10", "lt2026-11-11"],
        _lastUpdated: "gt2026-04-01",
      },
    ],
    ["specimen", { request: id, identifier: "http://sys-ids.kemkes.go.id/specimen-acsn|1" }],
  ];

  async function searchUrl(key: keyof SatuSehatClient, query: unknown): Promise<URL> {
    let requested = "";
    const client = createSatuSehatClient({
      accessToken: "token",
      fetch: async (url) => {
        requested = String(url);
        return new Response('{"resourceType":"Bundle"}', {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      },
    });
    await call(client, key, "search", query);
    return new URL(requested);
  }

  for (const [key, query] of cases) {
    test(`${key}: ${Object.keys(query).join(" & ")}`, async () => {
      const { searchParams } = await searchUrl(key, query);
      const sent = Object.fromEntries(
        Object.keys(query).map((name) => {
          const values = searchParams.getAll(name);
          return [name, values.length > 1 ? values : values[0]];
        }),
      );
      expect(sent).toEqual(query);
    });
  }

  test("an unknown search parameter is an error, not an unfiltered search", async () => {
    expect(await rejects(() => searchUrl("observation", { subject: "1", kode: "1" }))).toBe(true);
    expect(await rejects(() => searchUrl("carePlan", { subject: "1", kode: "1" }))).toBe(true);
  });
});
