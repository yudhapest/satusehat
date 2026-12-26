import { type Reference, ReferenceSchema } from "../schemas/data-types";
import {
  type EncounterAdmitSource,
  EncounterAdmitSourceSchema,
  type EncounterClass,
  EncounterClassSchema,
  type EncounterCreateInput,
  type EncounterDiagnosis,
  type EncounterDischargeDisposition,
  EncounterDischargeDispositionSchema,
  type EncounterExtension,
  type EncounterHospitalization,
  EncounterHospitalizationSchema,
  type EncounterIdentifier,
  EncounterIdentifierSchema,
  type EncounterLocation,
  EncounterLocationSchema,
  type EncounterLocationServiceClassExtension,
  EncounterLocationServiceClassExtensionSchema,
  type EncounterParticipant,
  EncounterParticipantSchema,
} from "../schemas/encounter";
import {
  ENCOUNTER_ADMIT_SOURCES,
  ENCOUNTER_CLASSES,
  ENCOUNTER_DIAGNOSIS_USES,
  ENCOUNTER_DISCHARGE_DISPOSITIONS,
  ENCOUNTER_INPATIENT_SERVICE_CLASSES,
  ENCOUNTER_NOVELTY_CODES,
  ENCOUNTER_NOVELTY_EXTENSION_URLS,
  ENCOUNTER_OUTPATIENT_SERVICE_CLASSES,
  ENCOUNTER_REASON_CODES,
  ENCOUNTER_SERVICE_CLASS_EXTENSION_URL,
  ENCOUNTER_UPGRADE_CLASSES,
  type EncounterAdmitSourceCode,
  type EncounterClassCode,
  type EncounterDiagnosisUseCode,
  type EncounterDischargeDispositionCode,
  type EncounterInpatientServiceClass,
  type EncounterNoveltyCode,
  type EncounterNoveltyKind,
  type EncounterOutpatientServiceClass,
  type EncounterReasonCode,
  type EncounterUpgradeClass,
  HL7_ADMIT_SOURCE_SYSTEM,
  HL7_DISCHARGE_DISPOSITION_SYSTEM,
} from "../terminology/encounter";

/**
 * Service class (kelas perawatan) of an Encounter location. Rawat jalan and IGD use "reguler" or
 * "eksekutif"; rawat inap uses "1", "2", "3", "vip", "vvip", or KRIS ("kris-a", "kris-b",
 * "kris-c"). `upgradeClass` defaults to "kelas-tetap".
 */
export type EncounterServiceClassInput =
  | {
      careSetting: "outpatient";
      serviceClass: EncounterOutpatientServiceClass;
      upgradeClass?: EncounterUpgradeClass;
    }
  | {
      careSetting: "inpatient";
      serviceClass: EncounterInpatientServiceClass;
      upgradeClass?: EncounterUpgradeClass;
    };

/** Encounter.class coding for an official class code (section 3.4). */
export function createEncounterClass(code: EncounterClassCode): EncounterClass {
  const { system, display } = ENCOUNTER_CLASSES[code];
  return { system, code, display };
}

export const ENCOUNTER_CLASS_PRESETS = {
  outpatient: createEncounterClass("AMB"),
  inpatient: createEncounterClass("IMP"),
  emergency: createEncounterClass("EMER"),
} satisfies Record<string, EncounterClass>;

export type EncounterBuilderPreset = keyof typeof ENCOUNTER_CLASS_PRESETS;

export type EncounterHospitalizationInput = Omit<
  EncounterHospitalization,
  "admitSource" | "dischargeDisposition"
> & {
  admitSource?: EncounterAdmitSource | EncounterAdmitSourceCode;
  dischargeDisposition?: EncounterDischargeDisposition | EncounterDischargeDispositionCode;
};

export type EncounterConsultationMethod = "RAJAL" | "IGD" | "RANAP" | "HOMECARE" | "TELEKONSULTASI";

export interface EncounterParticipantInput {
  practitionerId: string;
  display?: string;
  typeCode?: string;
  typeDisplay?: string;
  typeText?: string;
}

export interface EncounterLocationInput {
  locationId: string;
  display?: string;
  status?: EncounterLocation["status"];
  period?: EncounterLocation["period"];
  physicalType?: EncounterLocation["physicalType"];
  extension?: EncounterLocation["extension"];
  serviceClass?: EncounterServiceClassInput;
}

export function cloneEncounterClass(value: EncounterClass): EncounterClass {
  return { ...value };
}

export function normalizeAdmitSource(
  admitSource: EncounterHospitalizationInput["admitSource"],
): EncounterAdmitSource | undefined {
  if (!admitSource) {
    return undefined;
  }

  if (typeof admitSource === "string") {
    if (Object.hasOwn(ENCOUNTER_ADMIT_SOURCES, admitSource)) {
      return createEncounterAdmitSource(admitSource);
    }

    return EncounterAdmitSourceSchema.parse({
      coding: [{ system: HL7_ADMIT_SOURCE_SYSTEM, code: admitSource }],
    });
  }

  return EncounterAdmitSourceSchema.parse(admitSource);
}

export function normalizeDischargeDisposition(
  dischargeDisposition: EncounterHospitalizationInput["dischargeDisposition"],
): EncounterDischargeDisposition | undefined {
  if (!dischargeDisposition) {
    return undefined;
  }

  if (typeof dischargeDisposition === "string") {
    if (Object.hasOwn(ENCOUNTER_DISCHARGE_DISPOSITIONS, dischargeDisposition)) {
      return createEncounterDischargeDisposition(
        dischargeDisposition as EncounterDischargeDispositionCode,
      );
    }

    return EncounterDischargeDispositionSchema.parse({
      coding: [{ system: HL7_DISCHARGE_DISPOSITION_SYSTEM, code: dischargeDisposition }],
    });
  }

  return EncounterDischargeDispositionSchema.parse(dischargeDisposition);
}

/**
 * Builds Encounter.hospitalization.dischargeDisposition from a SATUSEHAT code.
 * Use `text` for free text, for example with "oth" (lain-lain).
 */
export function createEncounterDischargeDisposition(
  code: EncounterDischargeDispositionCode,
  text?: string,
): EncounterDischargeDisposition {
  const { system, display } = ENCOUNTER_DISCHARGE_DISPOSITIONS[code];

  return EncounterDischargeDispositionSchema.parse({
    coding: [{ system, code, display }],
    ...(text ? { text } : {}),
  });
}

/** Builds Encounter.hospitalization.admitSource from a SATUSEHAT code (section 3.9). */
export function createEncounterAdmitSource(
  code: EncounterAdmitSourceCode,
  text?: string,
): EncounterAdmitSource {
  const { system, display } = ENCOUNTER_ADMIT_SOURCES[code];

  return EncounterAdmitSourceSchema.parse({
    coding: [{ system, code, display }],
    ...(text ? { text } : {}),
  });
}

/** Builds Encounter.diagnosis.use from a diagnosis role code (section 3.18). */
export function createEncounterDiagnosisUse(
  code: EncounterDiagnosisUseCode,
): EncounterDiagnosis["use"] {
  const { system, display } = ENCOUNTER_DIAGNOSIS_USES[code];
  return { coding: [{ system, code, display }] };
}

/**
 * Builds an Encounter.reasonCode entry from an official code (section 3.20), for example
 * "63238001" for Dead on Arrival (DOA) in the IGD guide.
 */
export function createEncounterReasonCode(
  code: EncounterReasonCode,
  text?: string,
): NonNullable<EncounterCreateInput["reasonCode"]>[number] {
  const { system, display } = ENCOUNTER_REASON_CODES[code];
  return { coding: [{ system, code, display }], ...(text ? { text } : {}) };
}

/**
 * Builds a SIRS Online status extension (section 3.22-3.24): Status Pengunjung ("facility"),
 * Status Kunjungan Spesialisasi ("specialty"), or Status Episode Pelayanan ("episode").
 * The extension URLs are not published by Kemenkes yet; see ENCOUNTER_NOVELTY_EXTENSION_URLS.
 */
export function createEncounterNoveltyExtension(
  kind: EncounterNoveltyKind,
  code: EncounterNoveltyCode,
): EncounterExtension {
  if (!Object.hasOwn(ENCOUNTER_NOVELTY_CODES, code)) {
    throw new RangeError(`Unknown encounter novelty code "${code}"`);
  }

  return { url: ENCOUNTER_NOVELTY_EXTENSION_URLS[kind], valueCode: code };
}

export function createEncounterIdentifier(
  organizationId: string,
  registrationId: string,
  use: EncounterIdentifier["use"] = "official",
): EncounterIdentifier {
  return EncounterIdentifierSchema.parse({
    system: `http://sys-ids.kemkes.go.id/encounter/${organizationId}`,
    use,
    value: registrationId,
  });
}

export function createEncounterServiceProviderReference(
  organizationId: string,
  display?: string,
): Reference {
  return ReferenceSchema.parse({
    reference: `Organization/${organizationId}`,
    ...(display ? { display } : {}),
  });
}

export function createEncounterParticipant(input: EncounterParticipantInput): EncounterParticipant {
  return EncounterParticipantSchema.parse({
    type: [
      {
        coding: [
          {
            system: "http://terminology.hl7.org/CodeSystem/v3-ParticipationType",
            code: input.typeCode ?? "ATND",
            display: input.typeDisplay ?? "attender",
          },
        ],
        ...(input.typeText ? { text: input.typeText } : {}),
      },
    ],
    individual: {
      reference: `Practitioner/${input.practitionerId}`,
      ...(input.display ? { display: input.display } : {}),
    },
  });
}

export function createEncounterLocation(input: EncounterLocationInput): EncounterLocation {
  return EncounterLocationSchema.parse({
    location: {
      reference: `Location/${input.locationId}`,
      ...(input.display ? { display: input.display } : {}),
    },
    ...(input.status ? { status: input.status } : {}),
    ...(input.period ? { period: input.period } : {}),
    ...(input.physicalType ? { physicalType: input.physicalType } : {}),
    ...(input.extension || input.serviceClass
      ? {
          extension: [
            ...(input.extension ?? []),
            ...(input.serviceClass
              ? [createEncounterLocationServiceClassExtension(input.serviceClass)]
              : []),
          ],
        }
      : {}),
  });
}

export function createEncounterClassFromConsultationMethod(
  method: EncounterConsultationMethod,
): EncounterClass {
  const encounterClassByMethod = {
    RAJAL: ENCOUNTER_CLASS_PRESETS.outpatient,
    IGD: ENCOUNTER_CLASS_PRESETS.emergency,
    RANAP: ENCOUNTER_CLASS_PRESETS.inpatient,
    HOMECARE: createEncounterClass("HH"),
    TELEKONSULTASI: createEncounterClass("VR"),
  } satisfies Record<EncounterConsultationMethod, EncounterClass>;

  return EncounterClassSchema.parse(encounterClassByMethod[method]);
}

export function createEncounterHospitalization(
  input: EncounterHospitalizationInput,
): EncounterHospitalization {
  const hospitalization = {
    ...input,
    ...(input.admitSource ? { admitSource: normalizeAdmitSource(input.admitSource) } : {}),
    ...(input.dischargeDisposition
      ? {
          dischargeDisposition: normalizeDischargeDisposition(input.dischargeDisposition),
        }
      : {}),
  };

  return EncounterHospitalizationSchema.parse(hospitalization);
}

/**
 * Builds the SATUSEHAT ServiceClass extension for Encounter.location: the service class
 * (kelas perawatan) and the class change indicator (kelas tetap, naik, turun, titip rawat).
 */
export function createEncounterLocationServiceClassExtension(
  input: EncounterServiceClassInput,
): EncounterLocationServiceClassExtension {
  const serviceClass =
    input.careSetting === "outpatient"
      ? { code: input.serviceClass, ...ENCOUNTER_OUTPATIENT_SERVICE_CLASSES[input.serviceClass] }
      : { code: input.serviceClass, ...ENCOUNTER_INPATIENT_SERVICE_CLASSES[input.serviceClass] };
  const upgradeClass = input.upgradeClass ?? "kelas-tetap";

  return EncounterLocationServiceClassExtensionSchema.parse({
    url: ENCOUNTER_SERVICE_CLASS_EXTENSION_URL,
    extension: [
      { url: "value", valueCodeableConcept: { coding: [serviceClass] } },
      {
        url: "upgradeClassIndicator",
        valueCodeableConcept: {
          coding: [{ code: upgradeClass, ...ENCOUNTER_UPGRADE_CLASSES[upgradeClass] }],
        },
      },
    ],
  });
}

export function isServiceClassExtension(extension: { url: string }): boolean {
  return extension.url.toLowerCase() === ENCOUNTER_SERVICE_CLASS_EXTENSION_URL.toLowerCase();
}

/** Returns the location with its ServiceClass extension replaced (or added). */
export function withEncounterLocationServiceClass(
  location: EncounterLocation,
  input: EncounterServiceClassInput,
): EncounterLocation {
  return EncounterLocationSchema.parse({
    ...location,
    extension: [
      ...(location.extension ?? []).filter((entry) => !isServiceClassExtension(entry)),
      createEncounterLocationServiceClassExtension(input),
    ],
  });
}

/** @deprecated Use `EncounterHospitalizationInput`. */
export type EncounterHospitalizationHelperInput = EncounterHospitalizationInput;

/** @deprecated Use `EncounterLocationInput`. */
export type EncounterLocationHelperInput = EncounterLocationInput;

/** @deprecated Use `EncounterParticipantInput`. */
export type EncounterParticipantHelperInput = EncounterParticipantInput;
