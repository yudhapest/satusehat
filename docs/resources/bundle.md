# Transaction Bundle dan `$everything`

## Transaction

Mengirim beberapa resource dalam satu request ke base URL SATUSEHAT:

```ts
const result = await client.transaction({
  resourceType: "Bundle",
  type: "transaction",
  entry: [
    {
      fullUrl: "urn:uuid:46cd6c7b-706a-45cc-be83-6447c4863a32",
      resource: encounter,
      request: { method: "POST", url: "Encounter" },
    },
  ],
});

result.entry?.[0]?.response?.resourceID; // id Encounter yang dibuat
```

Isi `resource` dikirim apa adanya. SDK hanya memeriksa struktur Bundle, bukan aturan tiap resource.

## `$everything`

Mengambil sebuah resource beserta semua data terkait. Tersedia di `patient`, `encounter`, `claim`, dan
`coverageEligibilityRequest`:

```ts
const bundle = await client.encounter.everything({ id: encounterId });
```

`patient.everything` bisa sangat besar. Di staging, server pernah menjawab 504 untuk pasien uji dengan banyak
data.
