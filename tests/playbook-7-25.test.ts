import { describe, test } from "node:test";

import {
  DEVICE_STATUS_REASONS,
  INPATIENT_ADMISSION_ORDER,
  MEDICATION_DISPENSE_CLAIM_TYPES,
  SatuSehatValidationError,
  createEmergencyTriageBuilder,
  createSatuSehatClient,
} from "../src";
import { expect } from "./helpers/expect";

// Portal SATUSEHAT 7.25 (2 Desember 2026): Bab Alat Kesehatan, Tujuan Perawatan, and guide fields
// that the SDK used to drop during validation.

interface SentRequest {
  method: string | undefined;
  url: URL;
  body: Record<string, unknown>;
}

function recordingClient() {
  const sent: SentRequest[] = [];
  const client = createSatuSehatClient({
    accessToken: "test-token",
    fetch: async (input, init) => {
      const url = new URL(String(input));
      const body = init?.body ? JSON.parse(String(init.body)) : undefined;
      sent.push({ method: init?.method, url, body });
      const response =
        init?.method === "GET" && url.search
          ? { resourceType: "Bundle", total: 0, entry: [] }
          : { id: "res-1", ...body };

      return new Response(JSON.stringify(response), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    },
  });

  return { client, sent };
}

const ref = (reference: string) => ({ reference });
const concept = (system: string, code: string) => ({ coding: [{ system, code }] });
const quantity = { value: 2, unit: "piece", system: "http://unitsofmeasure.org", code: "{piece}" };
const period = { start: "2026-12-01T01:00:00+00:00", end: "2026-12-02T01:00:00+00:00" };
const annotation = [{ text: "Catatan" }];
const patient = ref("Patient/100000030009");
const encounter = ref("Encounter/enc-1");
const device = ref("Device/dev-1");
const identifier = (kind: string) => [
  { system: `http://sys-ids.kemkes.go.id/${kind}/10000004`, value: "001" },
];

// Every payload fills the guide's variables. `required` lists the elements marked with (*).
const cases = [
  {
    key: "device",
    required: ["type"],
    search: { patient: "100000030009" },
    payload: {
      resourceType: "Device",
      identifier: identifier("device"),
      status: "active",
      statusReason: [
        concept("http://terminology.hl7.org/CodeSystem/device-status-reason", "online"),
      ],
      udiCarrier: [{ deviceIdentifier: "00844588003288", entryType: "barcode" }],
      manufacturer: "PT Alkes",
      manufactureDate: "2026-01-01",
      expirationDate: "2030-01-01",
      lotNumber: "LOT-1",
      serialNumber: "SN-1",
      deviceName: [{ name: "Kursi roda", type: "user-friendly-name" }],
      modelNumber: "M-1",
      type: concept("http://sys-ids.kemkes.go.id/kfa", "32999999"),
      version: [{ value: "1.0" }],
      property: [{ type: { text: "Berat" }, valueQuantity: [quantity] }],
      owner: ref("Organization/10000004"),
      contact: [{ system: "phone", value: "021" }],
      location: ref("Location/loc-1"),
      note: annotation,
      safety: [{ text: "Aman MRI" }],
      parent: device,
    },
  },
  {
    key: "deviceRequest",
    required: ["intent", "codeReference", "subject", "encounter"],
    search: { subject: "100000030009" },
    payload: {
      resourceType: "DeviceRequest",
      identifier: identifier("devicerequest"),
      basedOn: [ref("ServiceRequest/sr-1")],
      priorRequest: [ref("DeviceRequest/dr-0")],
      groupIdentifier: identifier("groupidentifier")[0],
      status: "active",
      intent: "order",
      priority: "routine",
      codeReference: device,
      parameter: [{ code: { text: "Ukuran" }, valueQuantity: quantity }],
      subject: patient,
      encounter,
      occurrencePeriod: period,
      authoredOn: "2026-12-01T01:00:00+00:00",
      requester: ref("Practitioner/N10000001"),
      performer: ref("Organization/10000004"),
      reasonReference: [ref("Condition/c-1")],
      note: annotation,
    },
  },
  {
    key: "deviceDispense",
    required: ["basedOn", "status", "device", "subject"],
    search: { subject: "100000030009" },
    payload: {
      resourceType: "DeviceDispense",
      identifier: identifier("devicedispense"),
      basedOn: [ref("DeviceRequest/dr-1")],
      status: "completed",
      device,
      subject: patient,
      context: encounter,
      receiver: patient,
      performer: [{ actor: ref("Practitioner/N10000001") }],
      quantity,
      whenPrepared: period.start,
      whenHandedOver: period.end,
      destination: ref("Location/loc-1"),
      note: annotation,
    },
  },
  {
    key: "deviceUseStatement",
    required: ["status", "subject", "device"],
    search: { subject: "100000030009" },
    payload: {
      resourceType: "DeviceUseStatement",
      identifier: identifier("deviceusestatement"),
      status: "active",
      subject: patient,
      device,
      timingPeriod: period,
      recordedOn: period.start,
      source: patient,
      reasonCode: [{ text: "Mobilisasi" }],
      note: annotation,
    },
  },
  {
    key: "supplyRequest",
    required: ["itemReference"],
    search: { identifier: "http://sys-ids.kemkes.go.id/supplyrequest/10000004|001" },
    payload: {
      resourceType: "SupplyRequest",
      identifier: identifier("supplyrequest"),
      status: "active",
      category: concept("http://terminology.hl7.org/CodeSystem/supply-kind", "central"),
      priority: "routine",
      itemReference: device,
      quantity,
      parameter: [{ code: { text: "Steril" }, valueBoolean: true }],
      occurrencePeriod: period,
      authoredOn: period.start,
      requester: ref("Organization/10000004"),
      supplier: [ref("Organization/10000005")],
      reasonCode: [
        concept("http://terminology.hl7.org/CodeSystem/supplyrequest-reason", "ward-stock"),
      ],
      deliverFrom: ref("Location/loc-1"),
      deliverTo: ref("Location/loc-2"),
    },
  },
  {
    key: "supplyDelivery",
    required: ["basedOn"],
    search: { patient: "100000030009" },
    payload: {
      resourceType: "SupplyDelivery",
      identifier: identifier("supplydelivery"),
      basedOn: [ref("SupplyRequest/sr-1")],
      status: "completed",
      patient,
      type: concept("http://terminology.hl7.org/CodeSystem/supply-item-type", "device"),
      suppliedItem: { quantity, itemReference: device },
      occurrencePeriod: period,
      supplier: ref("Organization/10000004"),
      destination: ref("Location/loc-2"),
      receiver: [ref("Practitioner/N10000001")],
    },
  },
  {
    key: "goal",
    required: ["lifecycleStatus", "description", "subject"],
    search: { subject: "100000030009" },
    payload: {
      resourceType: "Goal",
      identifier: identifier("goal"),
      lifecycleStatus: "planned",
      achievementStatus: concept(
        "http://terminology.hl7.org/CodeSystem/goal-achievement",
        "in-progress",
      ),
      category: [concept("http://terminology.hl7.org/CodeSystem/goal-category", "nursing")],
      description: concept("http://snomed.info/sct", "298705000"),
      subject: patient,
      startDate: "2026-12-01",
      target: [
        {
          measure: concept("http://loinc.org", "8480-6"),
          detailQuantity: quantity,
          dueDate: "2026-12-10",
        },
      ],
      expressedBy: ref("Practitioner/N10000001"),
      addresses: [ref("Condition/c-1")],
      note: annotation,
      outcomeCode: [concept("http://snomed.info/sct", "390801001")],
      outcomeReference: [ref("Observation/o-1")],
    },
  },
] as const;

describe("resources added for the Alat Kesehatan and Tujuan Perawatan chapters", () => {
  for (const { key, payload, required, search } of cases) {
    const path = `/${payload.resourceType}`;
    const clientOf = () => {
      const recorder = recordingClient();
      // The table mixes seven resource types, so the call is untyped here.
      return { sent: recorder.sent, resource: recorder.client[key] as any };
    };

    test(`${key}.create sends every guide variable`, async () => {
      const { resource, sent } = clientOf();
      await resource.create(payload);

      expect(sent[0]?.method).toBe("POST");
      expect(sent[0]?.url.pathname.endsWith(path)).toBe(true);
      expect(sent[0]?.body).toEqual(payload);
    });

    for (const field of required) {
      test(`${key}.create requires ${field}`, async () => {
        const { resource, sent } = clientOf();
        const { [field]: _omitted, ...incomplete } = payload as Record<string, unknown>;

        await expect(resource.create(incomplete)).rejects.toBeInstanceOf(SatuSehatValidationError);
        expect(sent).toHaveLength(0);
      });
    }

    test(`${key} supports getById, search, update, and patch`, async () => {
      const { resource, sent } = clientOf();
      await resource.search(search);
      await resource.update({ id: "res-1", body: payload });

      expect(sent[0]?.url.searchParams.toString().length).toBeGreaterThan(0);
      expect(sent[1]?.method).toBe("PUT");
      expect(sent[1]?.url.pathname.endsWith(`${path}/res-1`)).toBe(true);
      expect(sent[1]?.body.id).toBe("res-1");
      expect(typeof resource.getById).toBe("function");
      expect(typeof resource.patch).toBe("function");
    });

    test(`${key}.search requires a parameter`, async () => {
      const { resource } = clientOf();
      await expect(resource.search({})).rejects.toBeInstanceOf(SatuSehatValidationError);
    });
  }
});

describe("guide fields that used to be dropped", () => {
  const medication = { resourceType: "Medication", id: "med-1", status: "active" };
  const dropped = [
    [
      "medicationRequest",
      {
        resourceType: "MedicationRequest",
        contained: [medication],
        status: "active",
        intent: "order",
        medicationReference: ref("#med-1"),
        subject: patient,
        courseOfTherapyType: concept(
          "http://terminology.hl7.org/CodeSystem/medicationrequest-course-of-therapy",
          "continuous",
        ),
        dosageInstruction: [{ sequence: 1, timing: { event: ["2026-12-01T01:00:00+00:00"] } }],
      },
    ],
    [
      "medicationDispense",
      {
        resourceType: "MedicationDispense",
        contained: [medication],
        status: "completed",
        medicationReference: ref("#med-1"),
        subject: patient,
      },
    ],
    [
      "serviceRequest",
      {
        resourceType: "ServiceRequest",
        contained: [{ resourceType: "Patient", id: "p-1", gender: "male" }],
        status: "active",
        intent: "order",
        code: concept("http://loinc.org", "24648-8"),
        subject: patient,
      },
    ],
    [
      "medicationStatement",
      {
        resourceType: "MedicationStatement",
        status: "active",
        statusReason: [{ text: "Alasan" }],
        medicationReference: ref("Medication/med-1"),
        subject: patient,
      },
    ],
    [
      "questionnaireResponse",
      {
        resourceType: "QuestionnaireResponse",
        identifier: { system: "http://example.org", value: "1" },
        basedOn: [ref("ServiceRequest/sr-1")],
        partOf: [ref("Procedure/p-1")],
        questionnaire: "https://fhir.kemkes.go.id/Questionnaire/Q0007",
        status: "completed",
        subject: patient,
      },
    ],
    [
      "clinicalImpression",
      {
        resourceType: "ClinicalImpression",
        status: "completed",
        code: { text: "Rasional klinis" },
        investigation: [{ code: { text: "Pemeriksaan" }, item: [ref("Observation/o-1")] }],
        protocol: ["http://example.org/protocol"],
        subject: patient,
      },
    ],
    [
      "familyMemberHistory",
      {
        resourceType: "FamilyMemberHistory",
        instantiatesCanonical: ["http://example.org/a"],
        instantiatesUri: ["http://example.org/b"],
        status: "completed",
        patient,
        relationship: concept("http://terminology.hl7.org/CodeSystem/v3-RoleCode", "FTH"),
        bornPeriod: { start: "1950-01-01" },
        ageRange: { low: { value: 60 }, high: { value: 70 } },
        condition: [{ code: concept("http://snomed.info/sct", "38341003") }],
      },
    ],
  ] as const;

  for (const [key, payload] of dropped) {
    test(`${key} keeps every submitted field`, async () => {
      const { client, sent } = recordingClient();
      await (client[key] as any).create(payload);
      expect(sent[0]?.body).toEqual(payload);
    });
  }

  for (const performed of [
    { performedString: "Kemarin" },
    { performedAge: { value: 40, unit: "a" } },
    { performedRange: { low: { value: 1 } } },
  ]) {
    test(`procedure keeps ${Object.keys(performed)[0]}`, async () => {
      const { client, sent } = recordingClient();
      const payload = {
        resourceType: "Procedure",
        status: "completed",
        code: concept("http://snomed.info/sct", "225390008"),
        subject: patient,
        encounter,
        ...performed,
      };
      await client.procedure.create(payload as never);
      expect(sent[0]?.body).toEqual(payload);
    });
  }

  test("observation keeps valueSampledData", async () => {
    const { client, sent } = recordingClient();
    const valueSampledData = { origin: { value: 0 }, period: 10, dimensions: 1, data: "1 2 3" };
    await client.observation.create({
      resourceType: "Observation",
      status: "final",
      code: concept("http://loinc.org", "11524-6"),
      subject: patient,
      encounter,
      performer: [ref("Practitioner/N10000001")],
      valueSampledData,
    } as never);
    expect(sent[0]?.body.valueSampledData).toEqual(valueSampledData);
  });
});

describe("guide terminology", () => {
  test("obat kronis dispense identifiers", () => {
    expect(MEDICATION_DISPENSE_CLAIM_TYPES).toEqual({
      "hari-1-7": {
        system: "http://sys-ids.kemkes.go.id/claim-dispense-type",
        value: "7-hari-inacbg",
      },
      "hari-8-30": {
        system: "http://sys-ids.kemkes.go.id/claim-dispense-type",
        value: "23-hari-apotek-online",
      },
    });
  });

  test("Surat Perintah Rawat Inap builds a valid ServiceRequest", async () => {
    const { client, sent } = recordingClient();
    await client.serviceRequest.create({
      resourceType: "ServiceRequest",
      status: "active",
      intent: "order",
      ...INPATIENT_ADMISSION_ORDER,
      subject: patient,
    });
    expect(sent[0]?.body.category).toEqual([
      {
        coding: [
          {
            system: "http://terminology.kemkes.go.id",
            code: "inpatient-admission",
            display: "Admisi Rawat Inap",
          },
        ],
      },
    ]);
    expect(sent[0]?.body.code).toEqual({
      coding: [
        {
          system: "http://terminology.kemkes.go.id",
          code: "spri",
          display: "Surat Perintah Rawat Inap",
        },
      ],
    });
  });

  test("device status reasons", () => {
    expect(Object.keys(DEVICE_STATUS_REASONS)).toHaveLength(8);
    expect(DEVICE_STATUS_REASONS["hw-discon"].display).toBe("Hardware Disconnected");
  });
});

describe("IGD triage additions", () => {
  const triage = () =>
    createEmergencyTriageBuilder({
      subject: patient,
      encounter,
      performer: [ref("Practitioner/N10000001")],
      effectiveDateTime: period.start,
    });

  test("builds Penilaian ABCDE with one component per finding", async () => {
    const observation = triage().buildAbcde({ airway: "Bebas", disability: "GCS 15" });

    expect(observation.category?.[0]?.coding?.[0]?.code).toBe("exam");
    expect(observation.code.coding[0]).toEqual({
      system: "http://terminology.kemkes.go.id",
      code: "TK000316",
      display: "Penilaian ABCDE",
    });
    expect(observation.component).toEqual([
      {
        code: {
          coding: [{ system: "http://loinc.org", code: "69046-1", display: "Airway status" }],
        },
        valueString: "Bebas",
      },
      {
        code: {
          coding: [{ system: "http://loinc.org", code: "101720-1", display: "Disability status" }],
        },
        valueString: "GCS 15",
      },
    ]);
    await recordingClient().client.observation.create(observation);
  });

  test("rejects an ABCDE assessment without findings", () => {
    expect(() => triage().buildAbcde({ airway: " " })).toThrow("at least one finding");
  });

  test("builds Kategori Triase", () => {
    const observation = triage().buildTriageCategory("merah");

    expect(observation.code.coding[0]?.code).toBe("273887006");
    expect(observation.valueCodeableConcept?.coding?.[0]).toEqual({
      system: "http://snomed.info/sct",
      code: "371240000",
      display: "Red",
    });
  });
});
