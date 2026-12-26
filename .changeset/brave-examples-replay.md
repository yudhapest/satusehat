---
"@digitalmedika/satusehat": minor
---

Accept, send, and read what the official SATUSEHAT Postman collections contain.

**Payloads that were wrongly rejected**

- `MedicationRequest` identifiers with `prescription/{organization-ihs-number}` (a `/{subsystem}` suffix was required).
- `Encounter` without `classHistory`, or with a `diagnosis` without `rank`.
- `RiskAssessment.reasonCode` and `reasonReference` are arrays, as in FHIR. **Breaking for raw payloads;** `RiskAssessmentBuilder` input is unchanged.
- Extra identifiers next to the official one, such as a SITB number or a DICOM study UID. At least one identifier must still use the official system.
- `Observation` for facility drug needs and stock, which has no `subject` or `encounter`.
- References with only a `display` in `Immunization.location` and `performer.actor`, `Composition.attester.party`, `ServiceRequest.requester`, and `ClinicalImpression.problem` and `investigation.item`.
- `MedicationRequest.medicationCodeableConcept`, and `CarePlan.activity` with only an outcome or progress.

**Fields that were silently dropped**

- `meta`, `text`, `contained`, and `extension` on every resource, for example the `LocationServiceClass` extension.
- `comparator` on quantities: a result of "<0.01" was sent as "0.01".
- `component` values of `Observation`, `Specimen.collection.extension`, `identifier.assigner` and `period`, `coding.version`, and the missing `MedicationRequest`, `MedicationDispense`, `Procedure`, and `Encounter` elements.

**Search**

- `carePlan.search` by subject always failed: it sent `patient`, which SATUSEHAT rejects. It now sends `subject`.
- Search parameters the SDK did not know were silently dropped, which returned unfiltered results. They now throw `SatuSehatValidationError`.
- All searches accept `_id`, `_count`, `_sort`, `_lastUpdated`, `_include`, and `_revinclude`. New resource filters include `Observation` `code` and `performer`, `Condition` `code` and `clinical-status`, `EpisodeOfCare` `patient`, `Encounter` `identifier`, `service-provider`, and `date`, and `ServiceRequest` by any `identifier` or `performer`.

**Reads**

- Stored resources with identifiers of other systems, `null` elements, or missing optional elements no longer fail `getById` or a whole `search`.
- **Types:** on returned resources, `identifier[].system` and `value`, `Encounter.statusHistory` and `classHistory`, `Observation.subject` and `encounter`, `DiagnosticReport.encounter`, `EpisodeOfCare.patient`, `CarePlan.category`, `Location.status`, `Specimen.status`, `Medication.code.coding`, and `MedicationRequest.medicationReference` can now be `undefined`. In create payloads the same applies to `Encounter.classHistory`, `Observation.subject` and `encounter`, and `MedicationRequest.medicationReference`.
