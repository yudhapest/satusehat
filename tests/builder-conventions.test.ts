import { describe, test } from "node:test";
import {
  SatuSehatBuilderError,
  SatuSehatError,
  createEncounterConditionBuilder,
  createEncounterDiagnosis,
  createEncounterProcedureBuilder,
} from "../src/index";
import { expect } from "./helpers/expect";

const subject = { reference: "Patient/P1" };
const encounter = { reference: "Encounter/E1" };
const code = { coding: [{ system: "http://hl7.org/fhir/sid/icd-10", code: "K35.8" }] };

describe("builder conventions", () => {
  test("a condition builder merges and builds with the common method names", () => {
    const builder = createEncounterConditionBuilder({ subject, encounter, condition: { code } });

    const condition = builder.merge({ recordedDate: "2026-12-01T00:00:00+00:00" }).build();

    expect(condition.recordedDate).toBe("2026-12-01T00:00:00+00:00");
    expect(builder.buildCondition()).toEqual(condition);
  });

  test("a procedure builder merges and builds with the common method names", () => {
    const builder = createEncounterProcedureBuilder({
      subject,
      encounter,
      procedure: { status: "completed", code },
    });

    const procedure = builder.merge({ status: "in-progress" }).build();

    expect(procedure.status).toBe("in-progress");
    expect(builder.buildProcedure()).toEqual(procedure);
  });

  test("a builder that misses a link fails with a SATUSEHAT error", () => {
    let error: unknown;

    try {
      createEncounterDiagnosis({});
    } catch (caught) {
      error = caught;
    }

    expect(error).toBeInstanceOf(SatuSehatBuilderError);
    expect(error).toBeInstanceOf(SatuSehatError);
  });
});
