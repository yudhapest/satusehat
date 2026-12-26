---
"@digitalmedika/satusehat": minor
---

Add a client for every resource in the SATUSEHAT portal, API catalogue, and Postman collections.

**New resources**

- Claims and billing: `account`, `billingStatus`, `chargeItem`, `chargeItemDefinition`, `chargeItemResponse`, `claim`, `claimResponse`, `communication`, `communicationRequest`, `coverage`, `coverageEligibilityRequest`, `coverageEligibilityResponse`, `invoice`, `paymentNotice`, `paymentReconciliation`, `purificationDecision`.
- Referral and scheduling: `task`, `healthcareService`, `slot`, `appointment`, `appointmentResponse`.
- Documents and consent: `consent`, `documentReference`, `provenance`.
- Others: `relatedPerson`, `visionPrescription`, `biologicallyDerivedProduct`, `bodyStructure`, `substance`.

**New operations**

- `patient.create` and `patient.patch`, and `organization.patch`.
- `client.transaction` for transaction and batch Bundles.
- `everything` on `patient`, `encounter`, `claim`, and `coverageEligibilityRequest`.
- `modifierExtension`, `language`, and `implicitRules` on resources that share the common fields.

**Fixes**

- Searches with `_include` or `_revinclude` failed when SATUSEHAT returned another resource type. Those resources are now in `included`.
- `patient` reads dropped `address`, `telecom`, `communication`, and other elements.
- `organization` reads failed on identifiers without `system` and on other address extensions.
- `specimen.search` by `request` returned specimens of other patients, because staging ignores the filter. Results that do not match are now removed.

**Breaking:** `immunization.search` no longer accepts `encounter`. SATUSEHAT ignores it and returns records of other patients.

**References**

- `createReference(resource)` links to a stored resource.
- References that cannot be resolved are rejected before they are sent: malformed ids, `#id` without a contained resource, `urn:uuid` without a matching Bundle entry, and `encounter` or `patient` pointing to another type. SATUSEHAT was seen to accept these and store unlinked data.

**Production readiness**

- Types now resolve in projects with `moduleResolution: "nodenext"`; they were `any` before.
- Concurrent requests share one token request, and concurrent `401` answers renew the token once.
- `SatuSehatValidationError.response` holds the answer when it does not match the schema, so a stored resource is not sent twice.
- New `timeoutMs` option.
- Resource ids can no longer change the request path.
- The token cache file is written atomically and is only readable by its owner.
- **Breaking:** creating a client throws when `environment` and `baseUrl` point to different SATUSEHAT servers.
