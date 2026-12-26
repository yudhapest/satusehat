import type { Transport } from "../http/transport";
import {
  type RiskAssessment,
  RiskAssessmentBundleSchema,
  type RiskAssessmentCreateInput,
  RiskAssessmentCreateSchema,
  RiskAssessmentSchema,
  type RiskAssessmentSearchParams,
  RiskAssessmentSearchParamsSchema,
  type RiskAssessmentSearchResponse,
} from "../schemas/risk-assessment";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type RiskAssessmentClient = ResourceClient<
  RiskAssessmentCreateInput,
  RiskAssessment,
  RiskAssessmentSearchParams,
  RiskAssessmentSearchResponse
>;

export function createRiskAssessmentClient(transport: Transport): RiskAssessmentClient {
  return createResourceClient(transport, {
    resourceType: "RiskAssessment",
    createSchema: RiskAssessmentCreateSchema,
    resourceSchema: RiskAssessmentSchema,
    bundleSchema: RiskAssessmentBundleSchema,
    searchParamsSchema: RiskAssessmentSearchParamsSchema,
  });
}
