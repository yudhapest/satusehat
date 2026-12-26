# Patient

## Ringkasan

Resource `patient` saat ini mendukung:

- `create`
- `getById`
- `search`
- `patch`
- `everything`: lihat [Transaction Bundle dan `$everything`](./bundle.md)

Semua elemen pasien, misalnya `address`, `telecom`, dan `communication`, ikut terbaca.

## Create

Wajib: `identifier`, `name`, dan salah satu dari `multipleBirthInteger` atau `multipleBirthBoolean`. Bayi baru
lahir tanpa NIK memakai NIK ibu:

```ts
const patient = await client.patient.create({
  resourceType: "Patient",
  identifier: [
    { use: "official", system: "https://fhir.kemkes.go.id/id/nik-ibu", value: "################" },
  ],
  name: [{ use: "official", text: "By Ny Contoh" }],
  gender: "male",
  birthDate: "2026-12-01",
  multipleBirthInteger: 0,
});
```

## Patch

Operasi `test`, `add`, dan `replace` diterima, seperti di contoh resmi:

```ts
await client.patient.patch({
  id: "P01234567890",
  body: [
    { op: "test", path: "/name", value: [{ use: "official", text: "John Smith" }] },
    { op: "add", path: "/address/1", value: { use: "temp", city: "Jakarta" } },
  ],
});
```

## Get By ID

```ts
const patient = await client.patient.getById({
  id: "100000030009",
});
```

## Search

SDK memvalidasi query `Patient` sesuai aturan SATUSEHAT yang sudah kita modelkan.

Mode yang saat ini didukung:

1. `identifier`
2. `name + birthdate + nik`
3. `name + birthdate + gender`

### Search by identifier

```ts
const result = await client.patient.search({
  identifier: "https://fhir.kemkes.go.id/id/nik|9271060312000001",
});
```

### Search by name, birthdate, and NIK

```ts
const result = await client.patient.search({
  name: "Ardianto Putra",
  birthdate: "1992-01-09",
  nik: "9271060312000001",
});
```

### Search by name, birthdate, and gender

```ts
const result = await client.patient.search({
  name: "Ardianto Putra",
  birthdate: "1992-01-09",
  gender: "male",
});
```

## Catatan Validasi

- `identifier` harus berbentuk `https://fhir.kemkes.go.id/id/nik|...` atau `.../nik-ibu|...`
- `gender` saat ini dibatasi ke `male` atau `female` untuk mode search
- `birthdate` mengikuti format `YYYY`, `YYYY-MM`, atau `YYYY-MM-DD`
