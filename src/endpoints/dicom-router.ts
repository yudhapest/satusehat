import type { Transport } from "../http/transport";

export interface DicomRouterClient {
  downloadConfig(input?: { signal?: AbortSignal }): Promise<string>;
}

export function createDicomRouterClient(transport: Transport): DicomRouterClient {
  return {
    downloadConfig(input?: { signal?: AbortSignal }) {
      return transport.requestText({
        method: "GET",
        path: "/dicom-router",
        headers: {
          accept: "application/yaml, text/yaml, text/plain, */*",
        },
        ...(input?.signal ? { signal: input.signal } : {}),
      });
    },
  };
}
