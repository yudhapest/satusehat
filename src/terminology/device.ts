import type { TerminologyEntry } from "./common";

export const HL7_DEVICE_STATUS_REASON_SYSTEM =
  "http://terminology.hl7.org/CodeSystem/device-status-reason";
export const HL7_SUPPLY_KIND_SYSTEM = "http://terminology.hl7.org/CodeSystem/supply-kind";
export const HL7_SUPPLY_REQUEST_REASON_SYSTEM =
  "http://terminology.hl7.org/CodeSystem/supplyrequest-reason";
export const HL7_SUPPLY_ITEM_TYPE_SYSTEM = "http://terminology.hl7.org/CodeSystem/supply-item-type";

// Device.statusReason
export const DEVICE_STATUS_REASONS = {
  online: { system: HL7_DEVICE_STATUS_REASON_SYSTEM, display: "Online" },
  paused: { system: HL7_DEVICE_STATUS_REASON_SYSTEM, display: "Paused" },
  standby: { system: HL7_DEVICE_STATUS_REASON_SYSTEM, display: "Standby" },
  offline: { system: HL7_DEVICE_STATUS_REASON_SYSTEM, display: "Offline" },
  "not-ready": { system: HL7_DEVICE_STATUS_REASON_SYSTEM, display: "Not-ready" },
  "transduc-discon": {
    system: HL7_DEVICE_STATUS_REASON_SYSTEM,
    display: "Transducer Disconnected",
  },
  "hw-discon": { system: HL7_DEVICE_STATUS_REASON_SYSTEM, display: "Hardware Disconnected" },
  off: { system: HL7_DEVICE_STATUS_REASON_SYSTEM, display: "Off" },
} as const satisfies Record<string, TerminologyEntry>;

// SupplyRequest.category
export const SUPPLY_REQUEST_CATEGORIES = {
  central: { system: HL7_SUPPLY_KIND_SYSTEM, display: "Central Supply" },
  nonstock: { system: HL7_SUPPLY_KIND_SYSTEM, display: "Non-Stock" },
} as const satisfies Record<string, TerminologyEntry>;

// SupplyRequest.reasonCode
export const SUPPLY_REQUEST_REASONS = {
  "patient-care": { system: HL7_SUPPLY_REQUEST_REASON_SYSTEM, display: "Patient Care" },
  "ward-stock": { system: HL7_SUPPLY_REQUEST_REASON_SYSTEM, display: "Ward Stock" },
} as const satisfies Record<string, TerminologyEntry>;

// SupplyDelivery.type
export const SUPPLY_DELIVERY_TYPES = {
  medication: { system: HL7_SUPPLY_ITEM_TYPE_SYSTEM, display: "Medication" },
  device: { system: HL7_SUPPLY_ITEM_TYPE_SYSTEM, display: "Device" },
} as const satisfies Record<string, TerminologyEntry>;
