import type { Transport } from "../http/transport";
import {
  type DiagnosticReport,
  DiagnosticReportBundleSchema,
  type DiagnosticReportCreateInput,
  DiagnosticReportCreateSchema,
  DiagnosticReportSchema,
  type DiagnosticReportSearchParams,
  DiagnosticReportSearchParamsSchema,
  type DiagnosticReportSearchResponse,
} from "../schemas/diagnostic-report";
import { type ResourceClient, createResourceClient } from "./resource-client";

export type DiagnosticReportClient = ResourceClient<
  DiagnosticReportCreateInput,
  DiagnosticReport,
  DiagnosticReportSearchParams,
  DiagnosticReportSearchResponse
>;

export function createDiagnosticReportClient(transport: Transport): DiagnosticReportClient {
  return createResourceClient(transport, {
    resourceType: "DiagnosticReport",
    createSchema: DiagnosticReportCreateSchema,
    resourceSchema: DiagnosticReportSchema,
    bundleSchema: DiagnosticReportBundleSchema,
    searchParamsSchema: DiagnosticReportSearchParamsSchema,
  });
}
