// Obat kronis is sent as two MedicationDispense payloads (Rawat Jalan v7.0, Rawat Inap v6.0). Add
// the matching entry to MedicationDispense.identifier of each payload.
const CLAIM_DISPENSE_TYPE_SYSTEM = "http://sys-ids.kemkes.go.id/claim-dispense-type";

export const MEDICATION_DISPENSE_CLAIM_TYPES = {
  "hari-1-7": { system: CLAIM_DISPENSE_TYPE_SYSTEM, value: "7-hari-inacbg" },
  "hari-8-30": { system: CLAIM_DISPENSE_TYPE_SYSTEM, value: "23-hari-apotek-online" },
} as const;
