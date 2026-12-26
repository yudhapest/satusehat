import { KEMKES_TERMINOLOGY_SYSTEM, SNOMED_CT_SYSTEM } from "./common";

/** ServiceRequest.category of a laboratory or radiology order. */
export const SERVICE_REQUEST_CATEGORIES = {
  laboratory: {
    coding: [{ system: SNOMED_CT_SYSTEM, code: "108252007", display: "Laboratory procedure" }],
  },
  imaging: { coding: [{ system: SNOMED_CT_SYSTEM, code: "363679005", display: "Imaging" }] },
};

/**
 * category and code for the Surat Perintah Rawat Inap: the second ServiceRequest that the Rencana
 * Tindak Lanjut chapter requires when the patient is admitted.
 */
export const INPATIENT_ADMISSION_ORDER = {
  category: [
    {
      coding: [
        {
          system: KEMKES_TERMINOLOGY_SYSTEM,
          code: "inpatient-admission",
          display: "Admisi Rawat Inap",
        },
      ],
    },
  ],
  code: {
    coding: [
      { system: KEMKES_TERMINOLOGY_SYSTEM, code: "spri", display: "Surat Perintah Rawat Inap" },
    ],
  },
};
