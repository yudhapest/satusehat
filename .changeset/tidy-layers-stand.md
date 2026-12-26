---
"@digitalmedika/satusehat": minor
---

Reorganize the SDK into one-way layers with consistent names. No public name was removed.

- `EncounterConditionBuilder`, `EncounterProcedureBuilder`, `EncounterMedicationBuilder`, `EncounterMedicationRequestBuilder`, and `EncounterMedicationAdministrationBuilder` have `build()` and `merge()`, like the other builders. `buildCondition()`, `mergeCondition()`, and the matching methods still work but are deprecated.
- `EncounterHospitalizationInput`, `EncounterLocationInput`, and `EncounterParticipantInput` replace the `...HelperInput` type names, which are deprecated.
- New `SatuSehatBuilderError`, a `SatuSehatError`, for a builder that misses a link or part of its input. It was a plain `Error`.
- Types used by the public API, such as `Reference`, `ResourceByIdInput`, and the client of every resource, are now exported.
- An empty id now rejects the promise with `SatuSehatValidationError`, and so do invalid search parameters of `carePlan` and `nutritionOrder`, which used to throw synchronously.
- Fix `defaultHeaders` being dropped when given as a `Headers` object or a list of pairs.
