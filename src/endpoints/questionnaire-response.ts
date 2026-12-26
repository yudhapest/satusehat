import type { Transport } from "../http/transport";
import {
  type QuestionnaireResponse,
  QuestionnaireResponseBundleSchema,
  type QuestionnaireResponseCreateInput,
  QuestionnaireResponseCreateSchema,
  QuestionnaireResponseSchema,
  type QuestionnaireResponseSearchParams,
  QuestionnaireResponseSearchParamsSchema,
  type QuestionnaireResponseSearchResponse,
} from "../schemas/questionnaire-response";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type QuestionnaireResponseClient = ResourceClient<
  QuestionnaireResponseCreateInput,
  QuestionnaireResponse,
  QuestionnaireResponseSearchParams,
  QuestionnaireResponseSearchResponse
>;

export function createQuestionnaireResponseClient(
  transport: Transport,
): QuestionnaireResponseClient {
  return createResourceClient(transport, {
    resourceType: "QuestionnaireResponse",
    createSchema: QuestionnaireResponseCreateSchema,
    resourceSchema: QuestionnaireResponseSchema,
    bundleSchema: QuestionnaireResponseBundleSchema,
    searchParamsSchema: QuestionnaireResponseSearchParamsSchema,
  });
}
