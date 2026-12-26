import { describe, test } from "node:test";

import { createSatuSehatClient } from "../src";
import { SatuSehatValidationError } from "../src/core/errors";
import official from "./fixtures/official-resources.json" with { type: "json" };
import { expect } from "./helpers/expect";

// `official-resources.json` holds payloads of the public "SATUSEHAT PUBLIC" Postman collections.
// The resources below have no official example; these bodies follow the portal pages and FHIR R4.
const UUID = "98eaf00e-4464-4dfc-a3cc-da9646f99108";
const patient = { reference: "Patient/P01" };
const organization = { reference: "Organization/10000004" };
const concept = { coding: [{ system: "http://snomed.info/sct", code: "7771000" }] };

const samples: Record<string, Record<string, unknown>> = {
  ...official,
  BodyStructure: {
    resourceType: "BodyStructure",
    location: concept,
    locationQualifier: [concept],
    patient,
  },
  ChargeItemDefinition: {
    resourceType: "ChargeItemDefinition",
    url: "http://sys-ids.kemkes.go.id/charge-item-definition/10000004/1",
    status: "active",
    propertyGroup: [
      { priceComponent: [{ type: "base", amount: { value: 100, currency: "IDR" } }] },
    ],
  },
  PurificationDecision: {
    resourceType: "PurificationDecision",
    identifier: [{ system: "http://sys-ids.kemkes.go.id/purification/10000004", value: "1" }],
    status: concept,
    insurer: organization,
    provider: organization,
    claimResponse: { reference: `ClaimResponse/${UUID}` },
    created: "2026-12-01T01:00:00+00:00",
  },
  Substance: {
    resourceType: "Substance",
    status: "active",
    code: concept,
    ingredient: [{ substanceCodeableConcept: concept }],
  },
  Appointment: {
    resourceType: "Appointment",
    status: "booked",
    start: "2026-12-01T01:00:00+00:00",
    participant: [{ actor: patient, status: "accepted" }],
  },
  AppointmentResponse: {
    resourceType: "AppointmentResponse",
    appointment: { reference: `Appointment/${UUID}` },
    participantStatus: "accepted",
  },
  HealthcareService: {
    resourceType: "HealthcareService",
    active: true,
    providedBy: organization,
    specialty: [concept],
    availableTime: [{ daysOfWeek: ["mon"], availableStartTime: "08:00:00" }],
  },
  Slot: {
    resourceType: "Slot",
    schedule: { reference: `Schedule/${UUID}` },
    status: "free",
    start: "2026-12-01T01:00:00+00:00",
    end: "2026-12-01T01:15:00+00:00",
  },
};

type AnyClient = Record<string, (input: unknown) => Promise<any>>;

function setup(reply?: unknown) {
  const calls: { method: string; url: URL; body: any }[] = [];
  const client = createSatuSehatClient({
    accessToken: "token",
    baseUrl: "https://example.test/fhir-r4/v1",
    fetch: async (url, init) => {
      const body = init?.body ? JSON.parse(String(init.body)) : undefined;
      calls.push({ method: init?.method ?? "GET", url: new URL(String(url)), body });
      return new Response(JSON.stringify(reply ?? { ...body, id: UUID }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    },
  });
  const resource = (type: string) =>
    (client as unknown as Record<string, AnyClient>)[
      type.charAt(0).toLowerCase() + type.slice(1)
    ] as AnyClient;

  return { client, calls, resource };
}

const searchset = (...resources: Record<string, unknown>[]) => ({
  resourceType: "Bundle",
  type: "searchset",
  total: 1,
  entry: resources.map((resource) => ({ fullUrl: "https://example.test", resource })),
});

describe("every SATUSEHAT resource has a client", () => {
  for (const [type, body] of Object.entries(samples)) {
    test(`${type}: create sends every field`, async () => {
      const { calls, resource } = setup();
      await resource(type).create!(body);

      const { id: _id, ...expected } = body;
      const { id: _sentId, ...sent } = calls[0]!.body;
      expect(calls[0]!.url.pathname).toBe(`/fhir-r4/v1/${type}`);
      expect(sent).toEqual(expected);
    });

    test(`${type}: getById returns every field`, async () => {
      const stored = { ...body, id: UUID };
      expect(await setup(stored).resource(type).getById!({ id: UUID })).toEqual(stored);
    });
  }
});

describe("mandatory elements of the new resources", () => {
  const missing: [string, string][] = [
    ["Account", "status"],
    ["BiologicallyDerivedProduct", "productCode"],
    ["ChargeItem", "subject"],
    ["Claim", "provider"],
    ["ClaimResponse", "outcome"],
    ["Consent", "scope"],
    ["Coverage", "beneficiary"],
    ["CoverageEligibilityRequest", "insurer"],
    ["CoverageEligibilityResponse", "request"],
    ["DocumentReference", "status"],
    ["Invoice", "status"],
    ["PaymentNotice", "amount"],
    ["PaymentReconciliation", "paymentDate"],
    ["Provenance", "target"],
    ["RelatedPerson", "patient"],
    ["Task", "intent"],
    ["Substance", "code"],
    ["Slot", "schedule"],
    ["Appointment", "participant"],
    ["AppointmentResponse", "participantStatus"],
    ["VisionPrescription", "prescriber"],
    ["Patient", "name"],
  ];

  for (const [type, field] of missing) {
    test(`${type} without ${field} is rejected before it is sent`, async () => {
      const { calls, resource } = setup();
      const { [field]: _omitted, ...body } = samples[type]!;

      await expect(resource(type).create!(body)).rejects.toBeInstanceOf(SatuSehatValidationError);
      expect(calls).toHaveLength(0);
    });
  }

  test("a nested mandatory element is only required when its parent is present", async () => {
    const { calls, resource } = setup();
    const { guarantor: _guarantor, ...account } = samples.Account!;
    await resource("Account").create!(account);
    expect(calls).toHaveLength(1);

    await expect(
      resource("Account").create!({ ...account, guarantor: [{ onHold: false }] }),
    ).rejects.toBeInstanceOf(SatuSehatValidationError);
  });

  test("a Claim diagnosis needs exactly one diagnosis[x]", async () => {
    await expect(
      setup().resource("Claim").create!({ ...samples.Claim, diagnosis: [{ sequence: 1 }] }),
    ).rejects.toBeInstanceOf(SatuSehatValidationError);
  });
});

describe("search of the new resources", () => {
  const searches: [string, Record<string, string>][] = [
    ["Account", { subject: "P01" }],
    ["BiologicallyDerivedProduct", { identifier: "a|1" }],
    ["ChargeItem", { account: UUID, subject: "P01" }],
    ["Claim", { identifier: "a|1" }],
    ["ClaimResponse", { request: UUID }],
    ["Consent", { patient: "P01" }],
    ["Coverage", { identifier: "a|1", patient: "P01" }],
    ["CoverageEligibilityRequest", { identifier: "a|1" }],
    ["CoverageEligibilityResponse", { request: UUID }],
    ["DocumentReference", { identifier: "a|1", _include: "DocumentReference:related" }],
    ["Invoice", { identifier: "a|1" }],
    ["PaymentNotice", { request: UUID }],
    ["PaymentReconciliation", { "detail-request": UUID }],
    ["Provenance", { target: `Encounter/${UUID}` }],
    ["RelatedPerson", { patient: "P01" }],
    ["Task", { owner: "1", code: "referral-approval-request", _include: "Task:based-on" }],
    ["Appointment", { actor: UUID }],
    ["AppointmentResponse", { appointment: UUID }],
    ["HealthcareService", { specialty: "S001.09" }],
    ["Slot", { schedule: UUID }],
    ["Communication", { "based-on": UUID }],
    ["CommunicationRequest", { sender: "1" }],
    ["VisionPrescription", { patient: "P01" }],
  ];

  for (const [type, params] of searches) {
    test(`${type} by ${Object.keys(params).join(" & ")}`, async () => {
      const { calls, resource } = setup(searchset({ ...samples[type], id: UUID }));
      const result = await resource(type).search!(params);

      expect(Object.fromEntries(calls[0]!.url.searchParams)).toEqual(params);
      expect(result.entry).toHaveLength(1);
    });
  }

  // SATUSEHAT ignores these filters and answers with records of other patients.
  for (const [type, params] of [
    ["Consent", { subject: "P01" }],
    ["RelatedPerson", { encounter: UUID }],
    ["Coverage", { encounter: UUID }],
    ["Invoice", { subject: "P01" }],
    ["BiologicallyDerivedProduct", { status: "available" }],
  ] as [string, Record<string, string>][]) {
    test(`${type} refuses the filter ${Object.keys(params)} that SATUSEHAT ignores`, async () => {
      const { calls, resource } = setup(searchset());
      await expect(resource(type).search!(params)).rejects.toBeInstanceOf(SatuSehatValidationError);
      expect(calls).toHaveLength(0);
    });
  }
});

describe("filters that SATUSEHAT ignores on resources that already had a client", () => {
  const specimen = (id: string, request: string) => ({
    resourceType: "Specimen",
    id,
    status: "available",
    type: concept,
    subject: patient,
    request: [{ reference: `ServiceRequest/${request}` }],
  });

  test("immunization.search refuses encounter", async () => {
    const { client, calls } = setup(searchset());
    await expect(
      client.immunization.search({ patient: "P01", encounter: UUID } as never),
    ).rejects.toBeInstanceOf(SatuSehatValidationError);
    expect(calls).toHaveLength(0);
  });

  test("specimen.search by request only returns specimens of that request", async () => {
    const { client, calls } = setup(searchset(specimen("mine", UUID), specimen("other", "zzz")));
    const result = await client.specimen.search({ request: UUID });

    expect(calls[0]!.url.searchParams.get("request")).toBe(UUID);
    expect(result.entry?.map((entry) => entry.resource.id)).toEqual(["mine"]);
    expect(result.total).toBe(1);
  });
});

describe("resources returned through _include", () => {
  test("are moved to `included`, so `entry` only holds the searched type", async () => {
    const { client } = setup(
      searchset(
        { ...samples.Task, id: UUID },
        { resourceType: "CarePlan", id: "care-plan-1", status: "active" },
      ),
    );
    const result = await client.task.search({ code: "x", owner: "1", _include: "Task:based-on" });

    expect(result.entry?.map((entry) => entry.resource.resourceType)).toEqual(["Task"]);
    expect(result.included).toEqual([
      { resourceType: "CarePlan", id: "care-plan-1", status: "active" },
    ]);
  });

  test("also work on resources that already had a client", async () => {
    const { client } = setup(searchset({ resourceType: "Organization", id: "1", name: "RS" }));
    const result = await client.location.search({
      organization: "1",
      _include: "Location:organization",
    } as never);

    expect(result.entry).toHaveLength(0);
    expect(result.included).toHaveLength(1);
  });
});

describe("organizations registered by other systems", () => {
  test("can be read with an identifier without system and other address extensions", async () => {
    const stored = {
      resourceType: "Organization",
      id: "1",
      active: true,
      name: "RS",
      identifier: [{ value: "1" }],
      address: [
        {
          extension: [{ url: "administrativeCode", extension: [{ url: "rt", valueString: "1" }] }],
        },
      ],
    };

    expect(await setup(stored).client.organization.getById({ id: "1" })).toEqual(stored);
  });
});

describe("operations that were missing", () => {
  test("patient.patch accepts the test, add, and replace operations of the official examples", async () => {
    const { client, calls } = setup({ ...samples.Patient, id: "P01" });
    const body = [
      { op: "test" as const, path: "/name", value: [{ text: "John Smith" }] },
      { op: "add" as const, path: "/address/1", value: { use: "temp" } },
      { op: "replace" as const, path: "/active", value: false },
    ];
    await client.patient.patch({ id: "P01", body });

    expect(calls[0]!.method).toBe("PATCH");
    expect(calls[0]!.body).toEqual(body);
  });

  test("organization.patch sends replace operations", async () => {
    const { client, calls } = setup({
      resourceType: "Organization",
      id: "1",
      active: true,
      identifier: [],
      name: "RS",
      type: [],
    });
    await client.organization.patch({
      id: "1",
      body: [{ op: "replace", path: "/active", value: false }],
    });

    expect(calls[0]!.method).toBe("PATCH");
    expect(calls[0]!.url.pathname).toBe("/fhir-r4/v1/Organization/1");
  });

  test("$everything is available where SATUSEHAT offers it", async () => {
    for (const type of ["Patient", "Encounter", "Claim", "CoverageEligibilityRequest"]) {
      const { calls, resource } = setup({
        resourceType: "Bundle",
        type: "batch-response",
        entry: [{ resource: { resourceType: "Observation", id: "1", status: "final" } }],
      });
      const result = await resource(type).everything!({ id: UUID });

      expect(calls[0]!.url.pathname).toBe(`/fhir-r4/v1/${type}/${UUID}/$everything`);
      expect(result.entry[0].resource.status).toBe("final");
    }
  });

  test("transaction posts a Bundle to the base URL and returns the created ids", async () => {
    const { client, calls } = setup({
      resourceType: "Bundle",
      type: "transaction-response",
      entry: [{ response: { status: "201 Created", resourceType: "Encounter", resourceID: UUID } }],
    });
    const bundle = {
      resourceType: "Bundle" as const,
      type: "transaction" as const,
      entry: [
        {
          fullUrl: `urn:uuid:${UUID}`,
          resource: { resourceType: "Encounter", status: "finished", custom: [1] },
          request: { method: "POST" as const, url: "Encounter" },
        },
      ],
    };
    const result = await client.transaction(bundle);

    expect(calls[0]!.method).toBe("POST");
    expect(calls[0]!.url.pathname).toBe("/fhir-r4/v1");
    expect(calls[0]!.body).toEqual(bundle);
    expect(result.entry?.[0]?.response?.resourceID).toBe(UUID);
  });

  test("transaction rejects an entry without a request", async () => {
    const { client, calls } = setup();
    await expect(
      client.transaction({
        resourceType: "Bundle",
        type: "transaction",
        entry: [{ resource: { resourceType: "Encounter" } }],
      } as never),
    ).rejects.toBeInstanceOf(SatuSehatValidationError);
    expect(calls).toHaveLength(0);
  });
});
