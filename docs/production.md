# Pemakaian di Production

```ts
const client = createSatuSehatClient({
  environment: "production",
  credentials: { clientId, clientSecret },
  timeoutMs: 60_000,
});
```

- **`environment` harus diisi.** Nilai bawaannya `sandbox`. SDK menolak dibuat bila `baseUrl` mengarah ke
  server SATUSEHAT yang berbeda dari `environment`.
- **Buat satu client dan pakai ulang.** Request yang bersamaan berbagi satu permintaan token.
- **Simpan rahasia di server.** Jangan memakai `credentials` di browser. File cache token hanya bisa dibaca
  pemiliknya.

## Referensi antar-resource

```ts
const encounter = await client.encounter.create(encounterBody);

await client.condition.create({
  ...conditionBody,
  encounter: createReference(encounter), // { reference: "Encounter/{id}" }
});
```

SATUSEHAT bisa menjawab 200 untuk referensi yang tidak menunjuk ke mana pun, sehingga data tersimpan tetapi
tidak tersambung. SDK memeriksa hal ini sebelum mengirim:

- bentuknya `Jenis/id`, `#id`, `urn:uuid:...`, atau URL
- `#id` ada di `contained`
- `urn:uuid:...` di dalam `client.transaction` cocok dengan salah satu `entry.fullUrl`
- elemen `encounter` menunjuk ke `Encounter`, dan `patient` ke `Patient`

SDK tidak memeriksa apakah id tersebut benar-benar ada di server.

## Menghindari data ganda

SATUSEHAT tidak menyediakan DELETE, dan SDK tidak mengulang POST secara otomatis kecuali setelah `401`.

- **Timeout atau koneksi putus saat `create`:** data mungkin sudah tersimpan. Cari dulu dengan `identifier`
  sebelum mengirim ulang.
- **`SatuSehatValidationError` dengan `error.response`:** request sudah berhasil, hanya jawabannya yang tidak
  sesuai schema. Ambil id dari `error.response`, jangan kirim ulang.
- **`429` atau `5xx`:** SDK tidak mengulang sendiri. Atur antrean dan jeda di aplikasi Anda.

## Data pasien di log

`error.response` dan isi request memuat data pasien. Saring sebelum ditulis ke log.
