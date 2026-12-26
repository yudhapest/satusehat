# AllergyIntolerance

## Ringkasan

Resource `allergyIntolerance` saat ini mendukung:

- `create`
- `getById`
- `search`
- `patch`
- `update`

## Search

Sesuai dokumentasi SATUSEHAT, mode pencarian yang saat ini dimodelkan di SDK adalah:

1. `patient`
2. `patient + code`

### Search by patient

```ts
const result = await client.allergyIntolerance.search({
  patient: "100000030009",
});
```

### Search by patient and allergy code

```ts
const result = await client.allergyIntolerance.search({
  patient: "100000030009",
  code: "294513009",
});
```

## Create

```ts
const allergyIntolerance = await client.allergyIntolerance.create({
  resourceType: "AllergyIntolerance",
  clinicalStatus: {
    coding: [
      {
        system: "http://terminology.hl7.org/CodeSystem/allergyintolerance-clinical",
        code: "active",
      },
    ],
  },
  verificationStatus: {
    coding: [
      {
        system: "http://terminology.hl7.org/CodeSystem/allergyintolerance-verification",
        code: "confirmed",
      },
    ],
  },
  category: ["food"],
  code: {
    coding: [
      {
        system: "http://snomed.info/sct",
        code: "227493005",
        display: "Cashew nuts",
      },
    ],
  },
  patient: {
    reference: "Patient/100000030009",
  },
  encounter: {
    reference: "Encounter/2b2d0a3e-082a-4fe9-ae13-da9c3b5e422f",
  },
  recorder: {
    reference: "Practitioner/N10000001",
  },
});
```

## Patch

```ts
const updated = await client.allergyIntolerance.patch({
  id: "6c1202d7-660a-473b-b1c9-f536c0c40283",
  body: [
    {
      op: "replace",
      path: "/criticality",
      value: "low",
    },
  ],
});
```

## Catatan Validasi

- `search` mewajibkan `patient`
- `code` opsional, tetapi bila dipakai akan divalidasi sebagai string non-kosong
- `create` dan `update` mewajibkan `category`, `code` (dengan `coding`), `patient`, `encounter`, dan `recorder`, sesuai panduan Rawat Jalan, IGD, dan Rawat Inap
- `clinicalStatus` dan `verificationStatus` opsional, tetapi bila diisi harus memakai kode dan CodeSystem resmi (`ALLERGY_INTOLERANCE_CLINICAL_STATUSES`, `ALLERGY_INTOLERANCE_VERIFICATION_STATUSES`)
- Data yang dibaca (`getById`, `search`) divalidasi lebih longgar: `code`, `clinicalStatus`, dan `verificationStatus` boleh hanya berisi `text`, jadi cek `code.coding` sebelum dipakai
