import { SatuSehatBuilderError } from "../core/errors";
import type { Reference } from "../schemas/data-types";
import {
  type DiagnosticReportCreateInput,
  DiagnosticReportCreateSchema,
  type DiagnosticReportMedia,
} from "../schemas/diagnostic-report";
import {
  type ImagingStudyCreateInput,
  ImagingStudyCreateSchema,
  type ImagingStudyNote,
  type ImagingStudySeries,
} from "../schemas/imaging-study";
import {
  type ServiceRequestCreateInput,
  ServiceRequestCreateSchema,
  type ServiceRequestNote,
} from "../schemas/service-request";
import {
  appendUniqueReference,
  appendUniqueReferences,
  resolveReferenceList,
  resolveServiceRequestReference,
} from "./reference-links";
import type { ResourceOverrides } from "./resource-overrides";

export interface ServiceRequestImagingStudyDiagnosticReportBuilderInput {
  subject: Reference;
  encounter: Reference;
  serviceRequest: Pick<ServiceRequestCreateInput, "status" | "intent" | "code"> &
    ResourceOverrides<ServiceRequestCreateInput>;
  imagingStudy: Pick<ImagingStudyCreateInput, "identifier" | "status" | "modality"> &
    Partial<Omit<ImagingStudyCreateInput, "resourceType" | "subject" | "encounter" | "basedOn">>;
  diagnosticReport: Pick<DiagnosticReportCreateInput, "status" | "code"> &
    ResourceOverrides<DiagnosticReportCreateInput>;
}

export interface RadiologyServiceRequestBuildLinks {
  serviceRequestId?: string;
  serviceRequestReference?: Reference;
}

export interface RadiologyImagingStudyBuildLinks extends RadiologyServiceRequestBuildLinks {}

export interface RadiologyDiagnosticReportBuildLinks extends RadiologyServiceRequestBuildLinks {
  imagingStudyId?: string;
  imagingStudyIds?: string[];
  imagingStudyReference?: Reference;
  imagingStudyReferences?: Reference[];
}

type ImagingStudyDraftInput = Pick<ImagingStudyCreateInput, "identifier" | "status" | "modality"> &
  Partial<Omit<ImagingStudyCreateInput, "resourceType" | "subject" | "encounter" | "basedOn">>;
type ImagingStudyOverrides = Partial<
  Omit<ImagingStudyDraftInput, "identifier" | "status" | "modality">
> &
  Partial<Pick<ImagingStudyDraftInput, "identifier" | "status" | "modality">>;

export class ServiceRequestImagingStudyDiagnosticReportBuilder {
  private serviceRequestDraft: ServiceRequestCreateInput;
  private imagingStudyDraft: ImagingStudyDraftInput;
  private diagnosticReportDraft: DiagnosticReportCreateInput;
  private subject: Reference;
  private encounter: Reference;

  public constructor(input: ServiceRequestImagingStudyDiagnosticReportBuilderInput) {
    this.subject = input.subject;
    this.encounter = input.encounter;

    this.serviceRequestDraft = ServiceRequestCreateSchema.parse({
      resourceType: "ServiceRequest",
      subject: input.subject,
      encounter: input.encounter,
      ...input.serviceRequest,
    });

    this.imagingStudyDraft = parseImagingStudyDraft(input.imagingStudy);

    this.diagnosticReportDraft = DiagnosticReportCreateSchema.parse({
      resourceType: "DiagnosticReport",
      subject: input.subject,
      encounter: input.encounter,
      ...input.diagnosticReport,
    });
  }

  public setSubject(subject: Reference): this {
    this.subject = subject;
    this.serviceRequestDraft.subject = subject;
    this.diagnosticReportDraft.subject = subject;
    return this;
  }

  public setEncounter(encounter: Reference): this {
    this.encounter = encounter;
    this.serviceRequestDraft.encounter = encounter;
    this.diagnosticReportDraft.encounter = encounter;
    return this;
  }

  public mergeServiceRequest(input: ResourceOverrides<ServiceRequestCreateInput>): this {
    this.serviceRequestDraft = ServiceRequestCreateSchema.parse({
      ...this.serviceRequestDraft,
      ...input,
    });
    return this;
  }

  public mergeImagingStudy(input: ImagingStudyOverrides): this {
    this.imagingStudyDraft = parseImagingStudyDraft({
      ...this.imagingStudyDraft,
      ...input,
    });
    return this;
  }

  public mergeDiagnosticReport(input: ResourceOverrides<DiagnosticReportCreateInput>): this {
    this.diagnosticReportDraft = DiagnosticReportCreateSchema.parse({
      ...this.diagnosticReportDraft,
      ...input,
    });
    return this;
  }

  public addServiceRequestNote(note: ServiceRequestNote): this {
    this.serviceRequestDraft.note = [...(this.serviceRequestDraft.note ?? []), note];
    return this;
  }

  public addImagingStudyNote(note: ImagingStudyNote): this {
    this.imagingStudyDraft = parseImagingStudyDraft({
      ...this.imagingStudyDraft,
      note: [...(this.imagingStudyDraft.note ?? []), note],
    });
    return this;
  }

  public addImagingStudySeries(series: ImagingStudySeries): this {
    this.imagingStudyDraft = parseImagingStudyDraft({
      ...this.imagingStudyDraft,
      series: [...(this.imagingStudyDraft.series ?? []), series],
    });
    return this;
  }

  public addDiagnosticReportMedia(media: DiagnosticReportMedia): this {
    this.diagnosticReportDraft = DiagnosticReportCreateSchema.parse({
      ...this.diagnosticReportDraft,
      media: [...(this.diagnosticReportDraft.media ?? []), media],
    });
    return this;
  }

  public buildServiceRequest(): ServiceRequestCreateInput {
    return ServiceRequestCreateSchema.parse(this.serviceRequestDraft);
  }

  public buildImagingStudy(links: RadiologyImagingStudyBuildLinks = {}): ImagingStudyCreateInput {
    const serviceRequestReference = resolveServiceRequestReference(links);

    if (!serviceRequestReference) {
      throw new SatuSehatBuilderError(
        "ImagingStudy requires a ServiceRequest link. Provide serviceRequestId or serviceRequestReference when calling buildImagingStudy(...).",
      );
    }

    return ImagingStudyCreateSchema.parse({
      resourceType: "ImagingStudy",
      subject: this.subject,
      encounter: this.encounter,
      ...this.imagingStudyDraft,
      basedOn: appendUniqueReference(undefined, serviceRequestReference),
    });
  }

  public buildDiagnosticReport(
    links: RadiologyDiagnosticReportBuildLinks = {},
  ): DiagnosticReportCreateInput {
    const draft = DiagnosticReportCreateSchema.parse(this.diagnosticReportDraft);
    const serviceRequestReference = resolveServiceRequestReference(links);
    const imagingStudyReferences = resolveReferenceList({
      id: links.imagingStudyId,
      ids: links.imagingStudyIds,
      reference: links.imagingStudyReference,
      references: links.imagingStudyReferences,
      resourceType: "ImagingStudy",
    });

    if (serviceRequestReference) {
      draft.basedOn = appendUniqueReference(draft.basedOn, serviceRequestReference);
    }

    if (imagingStudyReferences.length > 0) {
      draft.imagingStudy = appendUniqueReferences(draft.imagingStudy, imagingStudyReferences);
    }

    return DiagnosticReportCreateSchema.parse(draft);
  }
}

export function createServiceRequestImagingStudyDiagnosticReportBuilder(
  input: ServiceRequestImagingStudyDiagnosticReportBuilderInput,
): ServiceRequestImagingStudyDiagnosticReportBuilder {
  return new ServiceRequestImagingStudyDiagnosticReportBuilder(input);
}

function parseImagingStudyDraft(input: ImagingStudyDraftInput): ImagingStudyDraftInput {
  return ImagingStudyCreateSchema.omit({
    resourceType: true,
    subject: true,
    encounter: true,
    basedOn: true,
  }).parse(input);
}
