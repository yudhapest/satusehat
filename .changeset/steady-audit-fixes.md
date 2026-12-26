---
"@digitalmedika/satusehat": minor
---

Fix bugs found in the pre-release audit.

- `Goal`, `Device`, `DeviceRequest`, and other quantities lost their `comparator`: a target of "<7" was sent as "7".
- A token store shared by two credentials returned the token of the other one. Stored tokens now carry `clientId`, and a token of other credentials is not used.
- `createEncounterQueueBuilder(...).buildEncounter()` cut the timeline short when the last status had occurred before, for example `in-progress`, `onleave`, `in-progress`.
- `EncounterBuilder.finish`, `advanceStatus`, and `moveToLocation` throw a `RangeError` for a time before the open period started. They used to build a period that ends before it starts.
- `specimen.search` with several comma-separated `request` values only returned the matches of the last one.
- Calling a search or create without input is rejected. It used to send an unfiltered search or an empty payload.
- Answers with content type `application/fhir+json` are read as JSON.
- An identifier whose `assigner` only has a `display` no longer fails the read. **Types:** `assigner.reference` can now be `undefined`.
- `Patient._birthDate`, which holds the time of birth, is kept.
- The complete blood count and chest X-ray presets send the ServiceRequest category of the SATUSEHAT guides (`108252007` and `363679005`), available as `SERVICE_REQUEST_CATEGORIES`.
- The package no longer contains type files of modules that were removed.
