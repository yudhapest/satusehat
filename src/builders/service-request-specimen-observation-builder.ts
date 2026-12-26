import { SatuSehatBuilderError } from "../core/errors";
import type { Reference } from "../schemas/data-types";
import {
  type DiagnosticReportCreateInput,
  DiagnosticReportCreateSchema,
} from "../schemas/diagnostic-report";
import {
  type ObservationCreateInput,
  ObservationDraftSchema,
  type ObservationNote,
  type ObservationQuantity,
} from "../schemas/observation";
import {
  type ServiceRequestCreateInput,
  ServiceRequestCreateSchema,
  type ServiceRequestNote,
} from "../schemas/service-request";
import {
  type SpecimenCollection,
  type SpecimenContainer,
  type SpecimenCreateInput,
  SpecimenCreateSchema,
  type SpecimenNote,
} from "../schemas/specimen";
import {
  appendUniqueReference,
  appendUniqueReferences,
  resolveReferenceList,
  resolveServiceRequestReference,
  resolveSpecimenReference,
} from "./reference-links";
import type { ResourceOverrides } from "./resource-overrides";

export interface ServiceRequestSpecimenObservationBuilderInput {
  subject: Reference;
  encounter: Reference;
  serviceRequest: Pick<ServiceRequestCreateInput, "status" | "intent" | "code"> &
    ResourceOverrides<ServiceRequestCreateInput>;
  specimen: Pick<SpecimenCreateInput, "status" | "type"> & ResourceOverrides<SpecimenCreateInput>;
  observation: Pick<ObservationCreateInput, "status" | "code"> &
    ResourceOverrides<ObservationCreateInput>;
  diagnosticReport?: Pick<DiagnosticReportCreateInput, "status" | "code"> &
    ResourceOverrides<DiagnosticReportCreateInput>;
}

export interface ServiceRequestBuildLinks {
  serviceRequestId?: string;
  serviceRequestReference?: Reference;
}

export interface ObservationBuildLinks extends ServiceRequestBuildLinks {
  specimenId?: string;
  specimenReference?: Reference;
}

export interface DiagnosticReportBuildLinks extends ServiceRequestBuildLinks {
  specimenId?: string;
  specimenIds?: string[];
  specimenReference?: Reference;
  specimenReferences?: Reference[];
  resultId?: string;
  resultIds?: string[];
  resultReference?: Reference;
  resultReferences?: Reference[];
}

export class ServiceRequestSpecimenObservationBuilder {
  private serviceRequestDraft: ServiceRequestCreateInput;
  private specimenDraft: SpecimenCreateInput;
  private observationDraft: ObservationCreateInput;
  private diagnosticReportDraft?: DiagnosticReportCreateInput;

  public constructor(input: ServiceRequestSpecimenObservationBuilderInput) {
    this.serviceRequestDraft = ServiceRequestCreateSchema.parse({
      resourceType: "ServiceRequest",
      subject: input.subject,
      encounter: input.encounter,
      ...input.serviceRequest,
    });

    this.specimenDraft = SpecimenCreateSchema.parse({
      resourceType: "Specimen",
      subject: input.subject,
      ...input.specimen,
    });

    this.observationDraft = ObservationDraftSchema.parse({
      resourceType: "Observation",
      subject: input.subject,
      encounter: input.encounter,
      ...input.observation,
    });

    if (input.diagnosticReport) {
      this.diagnosticReportDraft = DiagnosticReportCreateSchema.parse({
        resourceType: "DiagnosticReport",
        subject: input.subject,
        encounter: input.encounter,
        ...input.diagnosticReport,
      });
    }
  }

  public setSubject(subject: Reference): this {
    this.serviceRequestDraft.subject = subject;
    this.specimenDraft.subject = subject;
    this.observationDraft.subject = subject;
    if (this.diagnosticReportDraft) {
      this.diagnosticReportDraft.subject = subject;
    }
    return this;
  }

  public setEncounter(encounter: Reference): this {
    this.serviceRequestDraft.encounter = encounter;
    this.observationDraft.encounter = encounter;
    if (this.diagnosticReportDraft) {
      this.diagnosticReportDraft.encounter = encounter;
    }
    return this;
  }

  public mergeServiceRequest(input: ResourceOverrides<ServiceRequestCreateInput>): this {
    this.serviceRequestDraft = ServiceRequestCreateSchema.parse({
      ...this.serviceRequestDraft,
      ...input,
    });
    return this;
  }

  public mergeSpecimen(input: ResourceOverrides<SpecimenCreateInput>): this {
    this.specimenDraft = SpecimenCreateSchema.parse({
      ...this.specimenDraft,
      ...input,
    });
    return this;
  }

  public mergeObservation(input: ResourceOverrides<ObservationCreateInput>): this {
    this.observationDraft = ObservationDraftSchema.parse({
      ...this.observationDraft,
      ...input,
    });
    return this;
  }

  public setDiagnosticReport(
    input: Pick<DiagnosticReportCreateInput, "status" | "code"> &
      ResourceOverrides<DiagnosticReportCreateInput>,
  ): this {
    this.diagnosticReportDraft = DiagnosticReportCreateSchema.parse({
      resourceType: "DiagnosticReport",
      subject: this.serviceRequestDraft.subject,
      encounter: this.serviceRequestDraft.encounter,
      ...input,
    });
    return this;
  }

  public mergeDiagnosticReport(input: ResourceOverrides<DiagnosticReportCreateInput>): this {
    const draft = this.requireDiagnosticReportDraft();

    this.diagnosticReportDraft = DiagnosticReportCreateSchema.parse({
      ...draft,
      ...input,
    });
    return this;
  }

  public addServiceRequestNote(note: ServiceRequestNote): this {
    this.serviceRequestDraft.note = [...(this.serviceRequestDraft.note ?? []), note];
    return this;
  }

  public addSpecimenNote(note: SpecimenNote): this {
    this.specimenDraft.note = [...(this.specimenDraft.note ?? []), note];
    return this;
  }

  public addObservationNote(note: ObservationNote): this {
    this.observationDraft.note = [...(this.observationDraft.note ?? []), note];
    return this;
  }

  public setSpecimenCollection(collection: SpecimenCollection): this {
    this.specimenDraft.collection = collection;
    return this;
  }

  public addSpecimenContainer(container: SpecimenContainer): this {
    this.specimenDraft.container = [...(this.specimenDraft.container ?? []), container];
    return this;
  }

  public setObservationValueQuantity(valueQuantity: ObservationQuantity): this {
    this.observationDraft.valueQuantity = valueQuantity;
    delete this.observationDraft.valueCodeableConcept;
    delete this.observationDraft.valueString;
    delete this.observationDraft.valueBoolean;
    delete this.observationDraft.valueInteger;
    delete this.observationDraft.valueRange;
    return this;
  }

  public buildServiceRequest(): ServiceRequestCreateInput {
    return ServiceRequestCreateSchema.parse(this.serviceRequestDraft);
  }

  public buildSpecimen(links: ServiceRequestBuildLinks = {}): SpecimenCreateInput {
    const draft = SpecimenCreateSchema.parse(this.specimenDraft);
    const serviceRequestReference = resolveServiceRequestReference(links);

    if (serviceRequestReference) {
      draft.request = appendUniqueReference(draft.request, serviceRequestReference);
    }

    return SpecimenCreateSchema.parse(draft);
  }

  public buildObservation(links: ObservationBuildLinks = {}): ObservationCreateInput {
    const draft = ObservationDraftSchema.parse(this.observationDraft);
    const serviceRequestReference = resolveServiceRequestReference(links);
    const specimenReference = resolveSpecimenReference(links);

    if (serviceRequestReference) {
      draft.basedOn = appendUniqueReference(draft.basedOn, serviceRequestReference);
    }

    if (specimenReference) {
      draft.specimen = specimenReference;
    }

    return ObservationDraftSchema.parse(draft);
  }

  public buildDiagnosticReport(
    links: DiagnosticReportBuildLinks = {},
  ): DiagnosticReportCreateInput {
    const draft = DiagnosticReportCreateSchema.parse(this.requireDiagnosticReportDraft());
    const serviceRequestReference = resolveServiceRequestReference(links);
    const specimenReferences = resolveReferenceList({
      id: links.specimenId,
      ids: links.specimenIds,
      reference: links.specimenReference,
      references: links.specimenReferences,
      resourceType: "Specimen",
    });
    const resultReferences = resolveReferenceList({
      id: links.resultId,
      ids: links.resultIds,
      reference: links.resultReference,
      references: links.resultReferences,
      resourceType: "Observation",
    });

    if (serviceRequestReference) {
      draft.basedOn = appendUniqueReference(draft.basedOn, serviceRequestReference);
    }

    if (specimenReferences.length > 0) {
      draft.specimen = appendUniqueReferences(draft.specimen, specimenReferences);
    }

    if (resultReferences.length > 0) {
      draft.result = appendUniqueReferences(draft.result, resultReferences);
    }

    return DiagnosticReportCreateSchema.parse(draft);
  }

  private requireDiagnosticReportDraft(): DiagnosticReportCreateInput {
    if (!this.diagnosticReportDraft) {
      throw new SatuSehatBuilderError(
        "DiagnosticReport draft is not configured. Call setDiagnosticReport(...) first or provide diagnosticReport in the builder input.",
      );
    }

    return this.diagnosticReportDraft;
  }
}

export function createServiceRequestSpecimenObservationBuilder(
  input: ServiceRequestSpecimenObservationBuilderInput,
): ServiceRequestSpecimenObservationBuilder {
  return new ServiceRequestSpecimenObservationBuilder(input);
}
