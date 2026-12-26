import { SatuSehatBuilderError } from "../core/errors";
import type { ConditionCreateInput } from "../schemas/condition";
import type { Reference } from "../schemas/data-types";
import type {
  EncounterCreateInput,
  EncounterLocation,
  EncounterParticipant,
  EncounterStatus,
} from "../schemas/encounter";
import { EncounterBuilder, createEncounterBuilder } from "./encounter-builder";
import {
  type EncounterConsultationMethod,
  type EncounterLocationInput,
  type EncounterParticipantInput,
  createEncounterClassFromConsultationMethod,
  createEncounterIdentifier,
  createEncounterLocation,
  createEncounterParticipant,
  createEncounterServiceProviderReference,
} from "./encounter-elements";
import {
  type EncounterStatusTimelineInput,
  createEncounterStatusTimeline,
} from "./encounter-timeline";
import {
  type EncounterConditionBuilder,
  type EncounterConditionBuilderInput,
  type EncounterDiagnosisBuildLinks,
  createEncounterConditionBuilder,
  createEncounterDiagnosis,
} from "./encounter-condition-builder";

type EncounterQueueOverrides = Partial<
  Omit<
    EncounterCreateInput,
    | "resourceType"
    | "identifier"
    | "status"
    | "statusHistory"
    | "class"
    | "classHistory"
    | "subject"
    | "period"
    | "location"
    | "serviceProvider"
    | "diagnosis"
  >
>;

type EncounterQueueParticipantInput = EncounterParticipant | EncounterParticipantInput;

type EncounterQueueLocationInput = EncounterLocation | EncounterLocationInput;

export interface EncounterQueueBuilderInput {
  organizationId: string;
  registrationId: string;
  subject: Reference;
  statusTimeline: EncounterStatusTimelineInput;
  location: EncounterQueueLocationInput | EncounterQueueLocationInput[];
  participants?: EncounterQueueParticipantInput | EncounterQueueParticipantInput[];
  consultationMethod?: EncounterConsultationMethod;
  serviceProviderDisplay?: string;
  encounter?: EncounterQueueOverrides;
  condition?: EncounterConditionBuilderInput["condition"];
}

export class EncounterQueueBuilder {
  private readonly subject: Reference;
  private readonly organizationId: string;
  private readonly registrationId: string;
  private readonly consultationMethod: EncounterConsultationMethod;
  private readonly serviceProviderDisplay?: string | undefined;
  private readonly statusTimeline: EncounterStatusTimelineInput;
  private readonly locations: EncounterLocation[];
  private readonly participants: EncounterParticipant[];
  private readonly encounterInput: EncounterQueueOverrides;
  private readonly conditionInput?: EncounterConditionBuilderInput["condition"] | undefined;

  public constructor(input: EncounterQueueBuilderInput) {
    this.subject = input.subject;
    this.organizationId = input.organizationId;
    this.registrationId = input.registrationId;
    this.consultationMethod = input.consultationMethod ?? "RAJAL";
    this.serviceProviderDisplay = input.serviceProviderDisplay;
    this.statusTimeline = input.statusTimeline;
    this.locations = normalizeLocations(input.location);
    this.participants = input.participants ? normalizeParticipants(input.participants) : [];
    this.encounterInput = input.encounter ?? {};
    this.conditionInput = input.condition;
  }

  public listEncounterStages(): EncounterStatus[] {
    return this.statusTimeline.stages.map((stage) => stage.status);
  }

  public buildEncounter(): EncounterCreateInput {
    return this.createEncounterBuilderAt(this.statusTimeline.stages.length - 1).build();
  }

  /** The encounter as it was when it first reached `status`. */
  public buildEncounterAtStage(status: EncounterStatus): EncounterCreateInput {
    return this.createEncounterBuilderAt(this.findStageIndex(status)).build();
  }

  public buildEncounterWithDiagnosis(links: EncounterDiagnosisBuildLinks): EncounterCreateInput {
    return this.createEncounterBuilderAt(this.statusTimeline.stages.length - 1)
      .addDiagnosis(createEncounterDiagnosis(links))
      .build();
  }

  public buildEncounterAtStageWithDiagnosis(
    status: EncounterStatus,
    links: EncounterDiagnosisBuildLinks,
  ): EncounterCreateInput {
    return this.createEncounterBuilderAt(this.findStageIndex(status))
      .addDiagnosis(createEncounterDiagnosis(links))
      .build();
  }

  public createConditionBuilder(
    encounterId: string,
    encounterDisplay?: string,
  ): EncounterConditionBuilder {
    if (!this.conditionInput) {
      throw new SatuSehatBuilderError(
        "Condition input is not configured. Provide condition in createEncounterQueueBuilder(...) before building Condition.",
      );
    }

    return createEncounterConditionBuilder({
      subject: this.subject,
      encounter: {
        reference: `Encounter/${encounterId}`,
        ...(encounterDisplay ? { display: encounterDisplay } : {}),
      },
      condition: this.conditionInput,
    });
  }

  public buildCondition(encounterId: string, encounterDisplay?: string): ConditionCreateInput {
    return this.createConditionBuilder(encounterId, encounterDisplay).build();
  }

  private findStageIndex(status: EncounterStatus): number {
    const stageIndex = this.statusTimeline.stages.findIndex((stage) => stage.status === status);

    if (stageIndex === -1) {
      throw new SatuSehatBuilderError(
        `Encounter status "${status}" was not found in the configured timeline.`,
      );
    }

    return stageIndex;
  }

  private createEncounterBuilderAt(stageIndex: number): EncounterBuilder {
    const stages = this.statusTimeline.stages.slice(0, stageIndex + 1);
    const periodEnd =
      this.statusTimeline.stages[stageIndex + 1]?.start ?? this.statusTimeline.periodEnd;
    const timeline = createEncounterStatusTimeline({
      stages: [stages[0]!, ...stages.slice(1)],
      ...(periodEnd ? { periodEnd } : {}),
    });
    const encounterClass = createEncounterClassFromConsultationMethod(this.consultationMethod);

    return createEncounterBuilder({
      encounterClass,
      identifier: createEncounterIdentifier(this.organizationId, this.registrationId),
      status: timeline.status,
      statusHistory: timeline.statusHistory,
      classHistory: [
        {
          class: encounterClass,
          period: timeline.period,
        },
      ],
      subject: this.subject,
      period: timeline.period,
      location: this.locations,
      serviceProvider: createEncounterServiceProviderReference(
        this.organizationId,
        this.serviceProviderDisplay,
      ),
      ...(this.participants.length > 0 ? { participant: this.participants } : {}),
      ...omitUndefined(this.encounterInput),
    });
  }
}

export function createEncounterQueueBuilder(
  input: EncounterQueueBuilderInput,
): EncounterQueueBuilder {
  return new EncounterQueueBuilder(input);
}

function normalizeParticipants(
  input: EncounterQueueParticipantInput | EncounterQueueParticipantInput[],
): EncounterParticipant[] {
  const items = Array.isArray(input) ? input : [input];
  return items.map((item) => ("practitionerId" in item ? createEncounterParticipant(item) : item));
}

function normalizeLocations(
  input: EncounterQueueLocationInput | EncounterQueueLocationInput[],
): EncounterLocation[] {
  const items = Array.isArray(input) ? input : [input];
  return items.map((item) => ("locationId" in item ? createEncounterLocation(item) : item));
}

function omitUndefined(input: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(input).filter(([, value]) => value !== undefined));
}
