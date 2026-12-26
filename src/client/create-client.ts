import { SatuSehatConfigError } from "../core/errors";
import type {
  AccessTokenProvider,
  SatuSehatClientConfig,
  SatuSehatEnvSource,
  SatuSehatEnvironment,
} from "../core/config";
import { createAccountClient } from "../endpoints/account";
import { createAllergyIntoleranceClient } from "../endpoints/allergy-intolerance";
import { createAppointmentClient } from "../endpoints/appointment";
import { createAppointmentResponseClient } from "../endpoints/appointment-response";
import { createBillingStatusClient } from "../endpoints/billing-status";
import { createBiologicallyDerivedProductClient } from "../endpoints/biologically-derived-product";
import { createBodyStructureClient } from "../endpoints/body-structure";
import { createCarePlanClient } from "../endpoints/care-plan";
import { createChargeItemClient } from "../endpoints/charge-item";
import { createChargeItemDefinitionClient } from "../endpoints/charge-item-definition";
import { createChargeItemResponseClient } from "../endpoints/charge-item-response";
import { createClaimClient } from "../endpoints/claim";
import { createClaimResponseClient } from "../endpoints/claim-response";
import { createClinicalImpressionClient } from "../endpoints/clinical-impression";
import { createCommunicationClient } from "../endpoints/communication";
import { createCommunicationRequestClient } from "../endpoints/communication-request";
import { createCompositionClient } from "../endpoints/composition";
import { createConditionClient } from "../endpoints/condition";
import { createConsentClient } from "../endpoints/consent";
import { createCoverageClient } from "../endpoints/coverage";
import { createCoverageEligibilityRequestClient } from "../endpoints/coverage-eligibility-request";
import { createCoverageEligibilityResponseClient } from "../endpoints/coverage-eligibility-response";
import { createDeviceClient } from "../endpoints/device";
import { createDeviceDispenseClient } from "../endpoints/device-dispense";
import { createDeviceRequestClient } from "../endpoints/device-request";
import { createDeviceUseStatementClient } from "../endpoints/device-use-statement";
import { createDiagnosticReportClient } from "../endpoints/diagnostic-report";
import { createDicomRouterClient } from "../endpoints/dicom-router";
import { createDocumentReferenceClient } from "../endpoints/document-reference";
import { createEncounterClient } from "../endpoints/encounter";
import { createEpisodeOfCareClient } from "../endpoints/episode-of-care";
import { createFamilyMemberHistoryClient } from "../endpoints/family-member-history";
import { createGoalClient } from "../endpoints/goal";
import { createHealthcareServiceClient } from "../endpoints/healthcare-service";
import { createImagingStudyClient } from "../endpoints/imaging-study";
import { createImmunizationClient } from "../endpoints/immunization";
import { createInvoiceClient } from "../endpoints/invoice";
import { createLocationClient } from "../endpoints/location";
import { createMedicationClient } from "../endpoints/medication";
import { createMedicationAdministrationClient } from "../endpoints/medication-administration";
import { createMedicationDispenseClient } from "../endpoints/medication-dispense";
import { createMedicationRequestClient } from "../endpoints/medication-request";
import { createMedicationStatementClient } from "../endpoints/medication-statement";
import { createNutritionOrderClient } from "../endpoints/nutrition-order";
import { createObservationClient } from "../endpoints/observation";
import { createOrganizationClient } from "../endpoints/organization";
import { createPatientClient } from "../endpoints/patient";
import { createPaymentNoticeClient } from "../endpoints/payment-notice";
import { createPaymentReconciliationClient } from "../endpoints/payment-reconciliation";
import { createPractitionerClient } from "../endpoints/practitioner";
import { createPractitionerRoleClient } from "../endpoints/practitioner-role";
import { createProcedureClient } from "../endpoints/procedure";
import { createProvenanceClient } from "../endpoints/provenance";
import { createPurificationDecisionClient } from "../endpoints/purification-decision";
import { createQuestionnaireResponseClient } from "../endpoints/questionnaire-response";
import { createRelatedPersonClient } from "../endpoints/related-person";
import { createRiskAssessmentClient } from "../endpoints/risk-assessment";
import { createServiceRequestClient } from "../endpoints/service-request";
import { createSlotClient } from "../endpoints/slot";
import { createSpecimenClient } from "../endpoints/specimen";
import { createSubstanceClient } from "../endpoints/substance";
import { createSupplyDeliveryClient } from "../endpoints/supply-delivery";
import { createSupplyRequestClient } from "../endpoints/supply-request";
import { createTaskClient } from "../endpoints/task";
import { createTransactionOperation } from "../endpoints/transaction";
import { createVisionPrescriptionClient } from "../endpoints/vision-prescription";
import { createClientCredentialsTokenProvider } from "../http/auth";
import { createFileTokenStore, createMemoryTokenStore } from "../http/token-store";
import { createTransport } from "../http/transport";
import type { SatuSehatClient } from "./types";

const DEFAULT_BASE_URLS: Record<SatuSehatEnvironment, string> = {
  sandbox: "https://api-satusehat-stg.dto.kemkes.go.id/fhir-r4/v1",
  production: "https://api-satusehat.kemkes.go.id/fhir-r4/v1",
};

const DEFAULT_AUTH_BASE_URLS: Record<SatuSehatEnvironment, string> = {
  sandbox: "https://api-satusehat-stg.dto.kemkes.go.id/oauth2/v1",
  production: "https://api-satusehat.kemkes.go.id/oauth2/v1",
};

const DEFAULT_DICOM_BASE_URLS: Record<SatuSehatEnvironment, string> = {
  sandbox: "https://api-satusehat-stg.dto.kemkes.go.id",
  production: "https://api-satusehat.kemkes.go.id",
};

export function createSatuSehatClient(config: SatuSehatClientConfig = {}): SatuSehatClient {
  const environment = config.environment ?? "sandbox";
  const baseUrl = config.baseUrl ?? resolveSatuSehatBaseUrl(environment);
  const authBaseUrl = config.authBaseUrl ?? resolveSatuSehatAuthBaseUrl(environment);
  const dicomBaseUrl = config.dicomBaseUrl ?? resolveSatuSehatDicomBaseUrl(environment);
  assertSameEnvironment(environment, [baseUrl, authBaseUrl, dicomBaseUrl]);

  const authStrategy = resolveClientAccessToken(config, authBaseUrl);
  const transportOptions = {
    ...(authStrategy?.accessToken ? { accessToken: authStrategy.accessToken } : {}),
    ...(authStrategy?.invalidateAccessToken
      ? { invalidateAccessToken: authStrategy.invalidateAccessToken }
      : {}),
    ...(config.retryOnUnauthorized !== undefined
      ? { retryOnUnauthorized: config.retryOnUnauthorized }
      : {}),
    ...(config.defaultHeaders ? { defaultHeaders: config.defaultHeaders } : {}),
    ...(config.fetch ? { fetch: config.fetch } : {}),
    ...(config.timeoutMs !== undefined ? { timeoutMs: config.timeoutMs } : {}),
    ...(config.validateResponse !== undefined ? { validateResponse: config.validateResponse } : {}),
  };
  const transport = createTransport({ baseUrl, ...transportOptions });
  const dicomTransport = createTransport({ baseUrl: dicomBaseUrl, ...transportOptions });

  return {
    transaction: createTransactionOperation(transport),
    account: createAccountClient(transport),
    allergyIntolerance: createAllergyIntoleranceClient(transport),
    appointment: createAppointmentClient(transport),
    appointmentResponse: createAppointmentResponseClient(transport),
    billingStatus: createBillingStatusClient(transport),
    biologicallyDerivedProduct: createBiologicallyDerivedProductClient(transport),
    bodyStructure: createBodyStructureClient(transport),
    carePlan: createCarePlanClient(transport),
    chargeItem: createChargeItemClient(transport),
    chargeItemDefinition: createChargeItemDefinitionClient(transport),
    chargeItemResponse: createChargeItemResponseClient(transport),
    claim: createClaimClient(transport),
    claimResponse: createClaimResponseClient(transport),
    clinicalImpression: createClinicalImpressionClient(transport),
    communication: createCommunicationClient(transport),
    communicationRequest: createCommunicationRequestClient(transport),
    composition: createCompositionClient(transport),
    condition: createConditionClient(transport),
    consent: createConsentClient(transport),
    coverage: createCoverageClient(transport),
    coverageEligibilityRequest: createCoverageEligibilityRequestClient(transport),
    coverageEligibilityResponse: createCoverageEligibilityResponseClient(transport),
    device: createDeviceClient(transport),
    deviceDispense: createDeviceDispenseClient(transport),
    deviceRequest: createDeviceRequestClient(transport),
    deviceUseStatement: createDeviceUseStatementClient(transport),
    diagnosticReport: createDiagnosticReportClient(transport),
    dicomRouter: createDicomRouterClient(dicomTransport),
    documentReference: createDocumentReferenceClient(transport),
    encounter: createEncounterClient(transport),
    episodeOfCare: createEpisodeOfCareClient(transport),
    familyMemberHistory: createFamilyMemberHistoryClient(transport),
    goal: createGoalClient(transport),
    healthcareService: createHealthcareServiceClient(transport),
    imagingStudy: createImagingStudyClient(transport),
    immunization: createImmunizationClient(transport),
    invoice: createInvoiceClient(transport),
    location: createLocationClient(transport),
    medication: createMedicationClient(transport),
    medicationAdministration: createMedicationAdministrationClient(transport),
    medicationDispense: createMedicationDispenseClient(transport),
    medicationRequest: createMedicationRequestClient(transport),
    medicationStatement: createMedicationStatementClient(transport),
    nutritionOrder: createNutritionOrderClient(transport),
    observation: createObservationClient(transport),
    organization: createOrganizationClient(transport),
    patient: createPatientClient(transport),
    paymentNotice: createPaymentNoticeClient(transport),
    paymentReconciliation: createPaymentReconciliationClient(transport),
    practitioner: createPractitionerClient(transport),
    practitionerRole: createPractitionerRoleClient(transport),
    procedure: createProcedureClient(transport),
    provenance: createProvenanceClient(transport),
    purificationDecision: createPurificationDecisionClient(transport),
    questionnaireResponse: createQuestionnaireResponseClient(transport),
    relatedPerson: createRelatedPersonClient(transport),
    riskAssessment: createRiskAssessmentClient(transport),
    serviceRequest: createServiceRequestClient(transport),
    slot: createSlotClient(transport),
    specimen: createSpecimenClient(transport),
    substance: createSubstanceClient(transport),
    supplyDelivery: createSupplyDeliveryClient(transport),
    supplyRequest: createSupplyRequestClient(transport),
    task: createTaskClient(transport),
    visionPrescription: createVisionPrescriptionClient(transport),
  };
}

export function createSatuSehatClientFromEnv(
  env: SatuSehatEnvSource = process.env as SatuSehatEnvSource,
  overrides: Omit<
    SatuSehatClientConfig,
    "environment" | "baseUrl" | "authBaseUrl" | "credentials"
  > = {},
): SatuSehatClient {
  const environment = parseEnvironment(env.SATUSEHAT_ENV);

  return createSatuSehatClient({
    ...(environment ? { environment } : {}),
    ...(env.SATUSEHAT_BASE_URL ? { baseUrl: env.SATUSEHAT_BASE_URL } : {}),
    ...(env.SATUSEHAT_AUTH_BASE_URL ? { authBaseUrl: env.SATUSEHAT_AUTH_BASE_URL } : {}),
    ...(env.SATUSEHAT_DICOM_BASE_URL ? { dicomBaseUrl: env.SATUSEHAT_DICOM_BASE_URL } : {}),
    ...(env.SATUSEHAT_CLIENT_ID && env.SATUSEHAT_CLIENT_SECRET
      ? {
          credentials: {
            clientId: env.SATUSEHAT_CLIENT_ID,
            clientSecret: env.SATUSEHAT_CLIENT_SECRET,
          },
        }
      : {}),
    ...(env.SATUSEHAT_TOKEN_CACHE_FILE
      ? {
          tokenStore: createFileTokenStore({
            filePath: env.SATUSEHAT_TOKEN_CACHE_FILE,
          }),
        }
      : {}),
    ...overrides,
  });
}

export function resolveSatuSehatBaseUrl(environment: SatuSehatEnvironment): string {
  return DEFAULT_BASE_URLS[environment];
}

export function resolveSatuSehatAuthBaseUrl(environment: SatuSehatEnvironment): string {
  return DEFAULT_AUTH_BASE_URLS[environment];
}

export function resolveSatuSehatDicomBaseUrl(environment: SatuSehatEnvironment): string {
  return DEFAULT_DICOM_BASE_URLS[environment];
}

function resolveClientAccessToken(
  config: SatuSehatClientConfig,
  authBaseUrl: string,
):
  | {
      accessToken?: AccessTokenProvider;
      invalidateAccessToken?: (rejectedToken?: string) => Promise<void>;
    }
  | undefined {
  if (config.accessToken) {
    return {
      accessToken: config.accessToken,
    };
  }

  if (!config.credentials) {
    return undefined;
  }

  if (!config.credentials.clientId || !config.credentials.clientSecret) {
    throw new SatuSehatConfigError("SATUSEHAT credentials must include clientId and clientSecret");
  }

  const tokenStore = config.tokenStore ?? createMemoryTokenStore();
  const accessToken = createClientCredentialsTokenProvider({
    authBaseUrl,
    clientId: config.credentials.clientId,
    clientSecret: config.credentials.clientSecret,
    tokenStore,
    ...(config.tokenExpiryWindowMs !== undefined
      ? { tokenExpiryWindowMs: config.tokenExpiryWindowMs }
      : {}),
    ...(config.timeoutMs !== undefined ? { timeoutMs: config.timeoutMs } : {}),
    ...(config.fetch ? { fetch: config.fetch } : {}),
  });

  return {
    accessToken,
    ...(tokenStore.clearToken
      ? {
          invalidateAccessToken: async (rejectedToken) => {
            const stored = await tokenStore.getToken();

            // Another request may have renewed the token already.
            if (rejectedToken && stored && stored.accessToken !== rejectedToken) {
              return;
            }

            await tokenStore.clearToken?.();
          },
        }
      : {}),
  };
}

/** Prevents test data in production, and production credentials on staging. */
function assertSameEnvironment(environment: SatuSehatEnvironment, urls: string[]): void {
  const other = environment === "production" ? "sandbox" : "production";
  const otherHost = new URL(DEFAULT_BASE_URLS[other]).host;
  const wrongUrl = urls.find((url) => URL.canParse(url) && new URL(url).host === otherHost);

  if (wrongUrl) {
    throw new SatuSehatConfigError(
      `SATUSEHAT environment is "${environment}", but ${wrongUrl} belongs to ${other}`,
    );
  }
}

function parseEnvironment(input?: string): SatuSehatEnvironment | undefined {
  if (!input) {
    return undefined;
  }

  if (input === "sandbox" || input === "production") {
    return input;
  }

  throw new SatuSehatConfigError(
    `Invalid SATUSEHAT_ENV value "${input}". Expected "sandbox" or "production".`,
  );
}
