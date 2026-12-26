import {
  type EncounterClass,
  type EncounterClassHistory,
  type EncounterCreateInput,
  type EncounterLocation,
  EncounterLocationSchema,
  type EncounterPeriod,
  type EncounterStatus,
  type EncounterStatusHistory,
} from "../schemas/encounter";
import {
  ENCOUNTER_CLASS_PRESETS,
  type EncounterBuilderPreset,
  type EncounterLocationInput,
  cloneEncounterClass,
  createEncounterLocation,
} from "./encounter-elements";

export interface EmergencyEncounterStatusStageInput {
  status: EncounterStatus;
  start: string;
}

export type EmergencyEncounterClassStageInput =
  | {
      start: string;
      preset: EncounterBuilderPreset;
      encounterClass?: never;
    }
  | {
      start: string;
      preset?: never;
      encounterClass: EncounterClass;
    };

export interface EmergencyEncounterHistoryInput {
  statusStages: [EmergencyEncounterStatusStageInput, ...EmergencyEncounterStatusStageInput[]];
  /** Omit while the encounter is still ongoing; the last stage then stays open. */
  periodEnd?: string;
  classStages?: [EmergencyEncounterClassStageInput, ...EmergencyEncounterClassStageInput[]];
}

export interface EmergencyEncounterHistoryResult {
  status: EncounterStatus;
  period: EncounterCreateInput["period"];
  encounterClass: EncounterClass;
  statusHistory: EncounterStatusHistory[];
  classHistory: EncounterClassHistory[];
}

export interface EncounterStatusTimelineStageInput {
  status: EncounterStatus;
  start: string;
}

export interface EncounterStatusTimelineInput {
  stages: [EncounterStatusTimelineStageInput, ...EncounterStatusTimelineStageInput[]];
  /** Omit while the encounter is still ongoing; the last stage then stays open. */
  periodEnd?: string;
}

export interface EncounterStatusTimelineResult {
  status: EncounterStatus;
  period: EncounterCreateInput["period"];
  statusHistory: EncounterStatusHistory[];
}

export function parseIsoDateTime(value: string, label: string): number {
  const timestamp = Date.parse(value);

  if (Number.isNaN(timestamp)) {
    throw new TypeError(`${label} must be a valid ISO date-time string`);
  }

  return timestamp;
}

export function createPeriod(start: string, end: string | undefined): EncounterPeriod {
  return end ? { start, end } : { start };
}

/** Closes a period that is still open. An entry without a period stays as it is. */
export function closePeriod<
  TEntry extends { period?: { start?: string | undefined; end?: string | undefined } | undefined },
>(entry: TEntry, end: string): TEntry {
  if (!entry.period || entry.period.end) {
    return entry;
  }

  const { start } = entry.period;

  if (start && Date.parse(end) < Date.parse(start)) {
    throw new RangeError(`Encounter period cannot end at ${end}, before it started at ${start}`);
  }

  return { ...entry, period: { ...entry.period, end } };
}

export function assertAscendingTimeline(
  label: string,
  starts: { start: string }[],
  periodEnd: string | undefined,
): void {
  const endTimestamp =
    periodEnd === undefined ? undefined : parseIsoDateTime(periodEnd, `${label} periodEnd`);

  let previousTimestamp: number | undefined;

  starts.forEach((entry, index) => {
    const currentTimestamp = parseIsoDateTime(entry.start, `${label} stage ${index + 1} start`);

    if (previousTimestamp !== undefined && currentTimestamp <= previousTimestamp) {
      throw new RangeError(`${label} stages must be sorted in strictly ascending order`);
    }

    if (endTimestamp !== undefined && currentTimestamp >= endTimestamp) {
      throw new RangeError(`${label} stage ${index + 1} must start before periodEnd`);
    }

    previousTimestamp = currentTimestamp;
  });
}

export function resolveEncounterClassStage(
  input: EmergencyEncounterClassStageInput,
): EncounterClass {
  if ("encounterClass" in input && input.encounterClass) {
    return cloneEncounterClass(input.encounterClass);
  }

  return cloneEncounterClass(ENCOUNTER_CLASS_PRESETS[input.preset]);
}

export function createStatusHistoryFromStages(
  stages: EmergencyEncounterHistoryInput["statusStages"] | EncounterStatusTimelineInput["stages"],
  periodEnd: string | undefined,
): EncounterStatusHistory[] {
  return stages.map((stage, index) => ({
    status: stage.status,
    period: createPeriod(stage.start, stages[index + 1]?.start ?? periodEnd),
  }));
}

export function createClassHistoryFromStages(
  stages: [EmergencyEncounterClassStageInput, ...EmergencyEncounterClassStageInput[]],
  periodEnd: string | undefined,
): EncounterClassHistory[] {
  return stages.map((stage, index) => ({
    class: resolveEncounterClassStage(stage),
    period: createPeriod(stage.start, stages[index + 1]?.start ?? periodEnd),
  }));
}

export function createEmergencyEncounterHistory(
  input: EmergencyEncounterHistoryInput,
): EmergencyEncounterHistoryResult {
  const [firstStatusStage] = input.statusStages;

  if (firstStatusStage.status !== "arrived") {
    throw new RangeError("Emergency encounter flow must start with status 'arrived'");
  }

  assertAscendingTimeline("Emergency encounter status", input.statusStages, input.periodEnd);

  const classStages = input.classStages ?? [
    {
      start: firstStatusStage.start,
      preset: "emergency",
    },
  ];

  assertAscendingTimeline("Emergency encounter class", classStages, input.periodEnd);

  if (classStages[0]?.start !== firstStatusStage.start) {
    throw new RangeError(
      "Emergency encounter class timeline must start at the same time as the first status stage",
    );
  }

  const statusHistory = createStatusHistoryFromStages(input.statusStages, input.periodEnd);
  const classHistory = createClassHistoryFromStages(classStages, input.periodEnd);
  const lastStatusStage = input.statusStages[input.statusStages.length - 1]!;
  const lastClassStage = classStages[classStages.length - 1]!;

  return {
    status: lastStatusStage.status,
    period: createPeriod(firstStatusStage.start, input.periodEnd),
    encounterClass: resolveEncounterClassStage(lastClassStage),
    statusHistory,
    classHistory,
  };
}

export function createEncounterStatusTimeline(
  input: EncounterStatusTimelineInput,
): EncounterStatusTimelineResult {
  const endTimestamp =
    input.periodEnd === undefined
      ? undefined
      : parseIsoDateTime(input.periodEnd, "Encounter status periodEnd");
  let previousTimestamp: number | undefined;

  input.stages.forEach((stage, index) => {
    const currentTimestamp = parseIsoDateTime(
      stage.start,
      `Encounter status stage ${index + 1} start`,
    );

    if (previousTimestamp !== undefined && currentTimestamp <= previousTimestamp) {
      throw new RangeError("Encounter status stages must be sorted in strictly ascending order");
    }

    if (endTimestamp !== undefined && currentTimestamp > endTimestamp) {
      throw new RangeError(`Encounter status stage ${index + 1} must start on or before periodEnd`);
    }

    previousTimestamp = currentTimestamp;
  });

  const statusHistory = createStatusHistoryFromStages(input.stages, input.periodEnd);
  const firstStage = input.stages[0];
  const lastStage = input.stages[input.stages.length - 1]!;

  return {
    status: lastStage.status,
    period: createPeriod(firstStage.start, input.periodEnd),
    statusHistory,
  };
}

/**
 * Moves the patient to another location (pindah ruang, naik/turun kelas): every location that is
 * still open gets `period.end = at` and status "completed", then `next` is appended as the
 * active location starting at `at`.
 */
export function moveEncounterLocation(
  locations: EncounterLocation[],
  next: EncounterLocation | EncounterLocationInput,
  at: string,
): EncounterLocation[] {
  parseIsoDateTime(at, "Encounter location move time");

  const closed = locations.map((location) =>
    location.period?.end
      ? location
      : EncounterLocationSchema.parse({
          ...closePeriod({ ...location, period: location.period ?? {} }, at),
          status: "completed",
        }),
  );
  const nextLocation = "locationId" in next ? createEncounterLocation(next) : next;

  return [
    ...closed,
    EncounterLocationSchema.parse({
      ...nextLocation,
      status: "active",
      period: { start: at },
    }),
  ];
}
