---
"@digitalmedika/satusehat": minor
---

Cover the core SATUSEHAT guides as of portal 7.25 (2 Desember 2026): Rawat Jalan v7.0, Rawat Inap v6.0, and IGD v6.1.

- Fix fields that were silently dropped before sending: `contained` on `MedicationRequest`, `MedicationDispense`, and `ServiceRequest` (a `#id` reference pointed to nothing); `courseOfTherapyType` and `timing.event` on `MedicationRequest`; `statusReason` on `MedicationStatement`; `performedString`, `performedAge`, and `performedRange` on `Procedure`; `valueSampledData` on `Observation`; `identifier`, `basedOn`, and `partOf` on `QuestionnaireResponse`; `code`, `investigation`, and `protocol` on `ClinicalImpression`; `instantiatesCanonical`, `instantiatesUri`, `bornPeriod`, and `ageRange` on `FamilyMemberHistory`.
- New clients for the Alat Kesehatan chapter: `device`, `deviceRequest`, `deviceDispense`, `deviceUseStatement`, `supplyRequest`, and `supplyDelivery`, with the guide's code tables. Their search parameters follow standard FHIR and are not yet confirmed against the SATUSEHAT API.
- New `goal` client for the Tujuan Perawatan chapter.
- `EmergencyTriageBuilder` gains `buildAbcde` (Penilaian ABCDE) and `buildTriageCategory` (Kategori Triase).
- New `MEDICATION_DISPENSE_CLAIM_TYPES` for obat kronis and `INPATIENT_ADMISSION_ORDER` for the Surat Perintah Rawat Inap.
