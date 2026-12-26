---
"@digitalmedika/satusehat": minor
---

Align Encounter and AllergyIntolerance with the IGD guide v6.1 (12 November 2026) and make reads lenient.

- Fix `encounter.search`, `encounter.getById`, `allergyIntolerance.search`, and `allergyIntolerance.getById` failing on incomplete stored resources. One encounter with a diagnosis without `use` or `rank`, or one allergy with a text-only `code`, used to fail the whole search.
- **Types:** on resources returned by the client, `Encounter.diagnosis[].use` and `rank` and the `coding` of `Encounter.reasonCode`, `participant.type`, `admitSource`, `dischargeDisposition`, and `AllergyIntolerance.code`, `clinicalStatus`, `verificationStatus` are now optional. Create payload types are unchanged.
- New `ENCOUNTER_REASON_CODES` and `createEncounterReasonCode`, including Dead on Arrival (`63238001`), which the IGD guide sends as `Encounter.reasonCode`.
- `client.encounter.create` and `update` require the ServiceClass `upgradeClassIndicator` with `kelas-tetap` for IGD (`EMER`). The builders already set it.
- `client.allergyIntolerance.create` and `update` reject `clinicalStatus` and `verificationStatus` codes outside the official SATUSEHAT tables.
- `AnamnesisBuilder.buildAllergy` no longer defaults `clinicalStatus` to `active` when `verificationStatus` is `entered-in-error`, which FHIR forbids.
- Fix the AllergyIntolerance create example and the Encounter required fields in the docs.
