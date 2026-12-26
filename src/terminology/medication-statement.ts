import type { TerminologyEntry } from "./common";

export const MEDICATION_STATEMENT_CATEGORY_SYSTEM =
  "http://terminology.hl7.org/CodeSystem/medication-statement-category";

// 20.3 MedicationStatement.category
export const MEDICATION_STATEMENT_CATEGORIES = {
  inpatient: { system: MEDICATION_STATEMENT_CATEGORY_SYSTEM, display: "Inpatient" },
  outpatient: { system: MEDICATION_STATEMENT_CATEGORY_SYSTEM, display: "Outpatient" },
  community: { system: MEDICATION_STATEMENT_CATEGORY_SYSTEM, display: "Community" },
} as const satisfies Record<string, TerminologyEntry>;

export type MedicationStatementCategoryCode = keyof typeof MEDICATION_STATEMENT_CATEGORIES;
