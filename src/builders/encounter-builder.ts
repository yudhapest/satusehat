import { type Reference } from "../schemas/data-types";
import {
  type EncounterClass,
  type EncounterClassHistory,
  type EncounterCreateInput,
  type EncounterDiagnosis,
  EncounterDraftSchema,
  type EncounterExtension,
  type EncounterHospitalization,
  type EncounterIdentifier,
  type EncounterLocation,
  type EncounterParticipant,
  type EncounterStatus,
  type EncounterStatusHistory,
} from "../schemas/encounter";
import {
  ENCOUNTER_NOVELTY_EXTENSION_URLS,
  type EncounterNoveltyCode,
  type EncounterNoveltyKind,
} from "../terminology/encounter";
import { createEncounterDiagnosis } from "./encounter-condition-builder";
import {
  ENCOUNTER_CLASS_PRESETS,
  type EncounterBuilderPreset,
  type EncounterConsultationMethod,
  type EncounterHospitalizationInput,
  type EncounterLocationInput,
  type EncounterServiceClassInput,
  cloneEncounterClass,
  createEncounterClassFromConsultationMethod,
  createEncounterHospitalization,
  createEncounterNoveltyExtension,
  withEncounterLocationServiceClass,
} from "./encounter-elements";
import { closePeriod, moveEncounterLocation, parseIsoDateTime } from "./encounter-timeline";

type EncounterBuilderCommonInput = {
  identifier: EncounterIdentifier | EncounterIdentifier[];
  status: EncounterStatus;
  statusHistory?: EncounterStatusHistory[];
  classHistory?: EncounterClassHistory[] | undefined;
  type?: NonNullable<EncounterCreateInput["type"]>;
  serviceType?: EncounterCreateInput["serviceType"];
  priority?: EncounterCreateInput["priority"];
  subject: Reference;
  episodeOfCare?: Reference[];
  basedOn?: Reference[];
  participant?: EncounterParticipant[];
  period: EncounterCreateInput["period"];
  length?: EncounterCreateInput["length"];
  reasonCode?:
    | NonNullable<EncounterCreateInput["reasonCode"]>[number]
    | NonNullable<EncounterCreateInput["reasonCode"]>
    | undefined;
  reasonReference?: Reference[];
  diagnosis?: EncounterDiagnosis | EncounterDiagnosis[] | undefined;
  account?: Reference[];
  hospitalization?: EncounterHospitalization;
  location: EncounterLocation | EncounterLocation[];
  serviceProvider: Reference;
  partOf?: Reference;
  extension?: EncounterExtension[];
};

type EncounterBuilderPresetInput = EncounterBuilderCommonInput & {
  preset: keyof typeof ENCOUNTER_CLASS_PRESETS;
  encounterClass?: never;
};

type EncounterBuilderCustomClassInput = EncounterBuilderCommonInput & {
  preset?: never;
  encounterClass: EncounterClass;
};

export type EncounterBuilderInput = EncounterBuilderPresetInput | EncounterBuilderCustomClassInput;

function toArray<T>(value: T | T[]): T[] {
  return Array.isArray(value) ? value : [value];
}

function resolveEncounterClass(input: EncounterBuilderInput): EncounterClass {
  if ("encounterClass" in input && input.encounterClass) {
    return cloneEncounterClass(input.encounterClass);
  }

  return cloneEncounterClass(ENCOUNTER_CLASS_PRESETS[input.preset]);
}

/** The builder always fills classHistory, although the payload may leave it out. */
export type BuiltEncounter = EncounterCreateInput & { classHistory: EncounterClassHistory[] };

function parseBuiltEncounter(input: unknown): BuiltEncounter {
  const encounter = EncounterDraftSchema.parse(input);

  return {
    ...encounter,
    classHistory: encounter.classHistory ?? [{ class: encounter.class, period: encounter.period }],
  };
}

export class EncounterBuilder {
  private draft: BuiltEncounter;

  public constructor(input: EncounterBuilderInput) {
    const encounterClass = resolveEncounterClass(input);

    this.draft = parseBuiltEncounter({
      resourceType: "Encounter",
      identifier: toArray(input.identifier),
      status: input.status,
      statusHistory: input.statusHistory ?? [
        {
          status: input.status,
          period: input.period,
        },
      ],
      class: encounterClass,
      classHistory: input.classHistory ?? [
        {
          class: encounterClass,
          period: input.period,
        },
      ],
      ...(input.type ? { type: input.type } : {}),
      ...(input.serviceType ? { serviceType: input.serviceType } : {}),
      ...(input.priority ? { priority: input.priority } : {}),
      subject: input.subject,
      ...(input.episodeOfCare ? { episodeOfCare: input.episodeOfCare } : {}),
      ...(input.basedOn ? { basedOn: input.basedOn } : {}),
      ...(input.participant ? { participant: input.participant } : {}),
      period: input.period,
      ...(input.length ? { length: input.length } : {}),
      ...(input.reasonCode ? { reasonCode: toArray(input.reasonCode) } : {}),
      ...(input.reasonReference ? { reasonReference: input.reasonReference } : {}),
      ...(input.diagnosis ? { diagnosis: toArray(input.diagnosis) } : {}),
      ...(input.account ? { account: input.account } : {}),
      ...(input.hospitalization ? { hospitalization: input.hospitalization } : {}),
      location: toArray(input.location),
      serviceProvider: input.serviceProvider,
      ...(input.partOf ? { partOf: input.partOf } : {}),
      ...(input.extension ? { extension: input.extension } : {}),
    });
  }

  public addAccount(reference: Reference): this {
    this.draft.account = [...(this.draft.account ?? []), reference];
    return this;
  }

  public addBasedOn(reference: Reference): this {
    this.draft.basedOn = [...(this.draft.basedOn ?? []), reference];
    return this;
  }

  public addDiagnosis(diagnosis: EncounterDiagnosis): this {
    this.draft.diagnosis = [...(this.draft.diagnosis ?? []), diagnosis];
    return this;
  }

  public addDiagnosisByCondition(
    conditionId: string,
    options?: {
      display?: string;
      use?: EncounterDiagnosis["use"];
      rank?: number;
    },
  ): this {
    return this.addDiagnosis(
      createEncounterDiagnosis({
        conditionReference: {
          reference: `Condition/${conditionId}`,
          ...(options?.display ? { display: options.display } : {}),
        },
        ...(options?.use ? { use: options.use } : {}),
        ...(options?.rank !== undefined ? { rank: options.rank } : {}),
      }),
    );
  }

  public addEpisodeOfCare(reference: Reference): this {
    this.draft.episodeOfCare = [...(this.draft.episodeOfCare ?? []), reference];
    return this;
  }

  public addIdentifier(identifier: EncounterIdentifier): this {
    this.draft.identifier = [...this.draft.identifier, identifier];
    return this;
  }

  public addLocation(location: EncounterLocation): this {
    this.draft.location = [...this.draft.location, location];
    return this;
  }

  public addParticipant(participant: EncounterParticipant): this {
    this.draft.participant = [...(this.draft.participant ?? []), participant];
    return this;
  }

  public addReasonCode(reasonCode: NonNullable<EncounterCreateInput["reasonCode"]>[number]): this {
    this.draft.reasonCode = [...(this.draft.reasonCode ?? []), reasonCode];
    return this;
  }

  public addReasonReference(reference: Reference): this {
    this.draft.reasonReference = [...(this.draft.reasonReference ?? []), reference];
    return this;
  }

  public addStatusHistory(statusHistory: EncounterStatusHistory): this {
    this.draft.statusHistory = [...this.draft.statusHistory, statusHistory];
    return this;
  }

  public addClassHistory(classHistory: EncounterClassHistory): this {
    this.draft.classHistory = [...this.draft.classHistory, classHistory];
    return this;
  }

  public addType(type: NonNullable<EncounterCreateInput["type"]>[number]): this {
    this.draft.type = [...(this.draft.type ?? []), type];
    return this;
  }

  public merge(input: Partial<Omit<EncounterCreateInput, "resourceType">>): this {
    this.draft = parseBuiltEncounter({
      ...this.draft,
      ...input,
    });
    return this;
  }

  public setClass(value: EncounterClass): this {
    this.draft.class = value;
    return this;
  }

  public setHospitalization(value: EncounterHospitalization): this {
    this.draft.hospitalization = value;
    return this;
  }

  public setInpatientHospitalization(input: EncounterHospitalizationInput): this {
    this.draft.hospitalization = createEncounterHospitalization(input);
    return this;
  }

  public setLength(value: NonNullable<EncounterCreateInput["length"]>): this {
    this.draft.length = value;
    return this;
  }

  public setPartOf(reference: Reference): this {
    this.draft.partOf = reference;
    return this;
  }

  public setPeriod(value: EncounterCreateInput["period"]): this {
    this.draft.period = value;
    return this;
  }

  public setPreset(preset: EncounterBuilderPreset): this {
    this.draft.class = cloneEncounterClass(ENCOUNTER_CLASS_PRESETS[preset]);
    return this;
  }

  public setConsultationMethod(method: EncounterConsultationMethod): this {
    this.draft.class = createEncounterClassFromConsultationMethod(method);
    return this;
  }

  public setPriority(value: NonNullable<EncounterCreateInput["priority"]>): this {
    this.draft.priority = value;
    return this;
  }

  public setServiceProvider(reference: Reference): this {
    this.draft.serviceProvider = reference;
    return this;
  }

  public setServiceType(value: NonNullable<EncounterCreateInput["serviceType"]>): this {
    this.draft.serviceType = value;
    return this;
  }

  public setLocationServiceClass(locationIndex: number, input: EncounterServiceClassInput): this {
    const location = this.draft.location[locationIndex];

    if (!location) {
      throw new RangeError(`Encounter location at index ${locationIndex} does not exist`);
    }

    this.draft.location[locationIndex] = withEncounterLocationServiceClass(location, input);
    return this;
  }

  /**
   * Moves to the next status at `at` (for example arrived -> in-progress): the open status
   * history entry gets `period.end = at` and a new open entry starts.
   */
  public advanceStatus(status: EncounterStatus, at: string): this {
    parseIsoDateTime(at, "Encounter status time");

    this.draft.statusHistory = [
      ...this.draft.statusHistory.map((entry) => closePeriod(entry, at)),
      { status, period: { start: at } },
    ];
    this.draft.status = status;
    return this;
  }

  /**
   * Finishes the encounter at `at`: closes every open status, class, location, and participant
   * period, adds the "finished" status, and sets `period.end`.
   */
  public finish(at: string): this {
    parseIsoDateTime(at, "Encounter finish time");

    const statusHistory = this.draft.statusHistory.map((entry) => closePeriod(entry, at));
    const alreadyFinished = statusHistory[statusHistory.length - 1]?.status === "finished";

    this.draft.statusHistory = alreadyFinished
      ? statusHistory
      : [...statusHistory, { status: "finished", period: { start: at, end: at } }];
    this.draft.classHistory = this.draft.classHistory.map((entry) => closePeriod(entry, at));
    this.draft.location = this.draft.location.map((location) =>
      location.period && !location.period.end
        ? { ...closePeriod(location, at), status: "completed" }
        : location,
    );
    this.draft.participant = this.draft.participant?.map((entry) => closePeriod(entry, at));
    this.draft.period = closePeriod({ period: this.draft.period }, at).period;
    this.draft.status = "finished";
    return this;
  }

  /**
   * Sets the SIRS Online status extensions: Status Pengunjung (`facility`), Status Kunjungan
   * Spesialisasi (`specialty`), and Status Episode Pelayanan (`episode`). Existing values of the
   * given kinds are replaced.
   */
  public setNovelty(statuses: {
    [Kind in EncounterNoveltyKind]?: EncounterNoveltyCode | undefined;
  }): this {
    const entries = (
      Object.entries(statuses) as Array<[EncounterNoveltyKind, EncounterNoveltyCode | undefined]>
    ).filter((entry): entry is [EncounterNoveltyKind, EncounterNoveltyCode] => !!entry[1]);
    const replacedUrls = new Set<string>(
      entries.map(([kind]) => ENCOUNTER_NOVELTY_EXTENSION_URLS[kind]),
    );

    this.draft.extension = [
      ...(this.draft.extension ?? []).filter((entry) => !replacedUrls.has(entry.url)),
      ...entries.map(([kind, code]) => createEncounterNoveltyExtension(kind, code)),
    ];
    return this;
  }

  /** Closes the current location and continues in `next` from `at`. See moveEncounterLocation. */
  public moveToLocation(next: EncounterLocation | EncounterLocationInput, at: string): this {
    this.draft.location = moveEncounterLocation(this.draft.location, next, at);
    return this;
  }

  public setStatus(value: EncounterStatus): this {
    this.draft.status = value;
    return this;
  }

  public setSubject(reference: Reference): this {
    this.draft.subject = reference;
    return this;
  }

  public build(): BuiltEncounter {
    return parseBuiltEncounter(this.draft);
  }
}

export function createEncounterBuilder(input: EncounterBuilderInput): EncounterBuilder {
  return new EncounterBuilder(input);
}
