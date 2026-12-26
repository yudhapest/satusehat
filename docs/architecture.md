# Arsitektur

Halaman ini untuk pengembang SDK. Aturan lapisan dan penamaan di sini diperiksa otomatis oleh `tests/architecture.test.ts`, dan format kode oleh `npm run format:check`. Keduanya ikut dalam `npm run verify`.

## Lapisan

| Folder | Isi | Boleh memakai |
| --- | --- | --- |
| `src/core` | Error, tipe konfigurasi, dan pemeriksaan referensi | - |
| `src/terminology` | Code system, URL extension, dan tabel kode resmi | - |
| `src/schemas` | Schema Zod dan tipe tiap resource | `terminology` |
| `src/http` | Transport, header, token OAuth2, dan penyimpan token | `core` |
| `src/endpoints` | Client per resource (`create`, `getById`, `search`, `patch`, `update`) | `core`, `http`, `schemas` |
| `src/builders` | Penyusun payload lengkap | `core`, `schemas`, `terminology` |
| `src/client` | `createSatuSehatClient`, yang merangkai semua endpoint | `core`, `http`, `endpoints` |

`src/index.ts` adalah satu-satunya API publik. File lain mengimpor langsung dari modul yang mendeklarasikan nama itu, bukan dari `index.ts`. Import melingkar tidak boleh ada.

## Penamaan

| Jenis | Aturan | Contoh |
| --- | --- | --- |
| File | kebab-case | `care-plan.ts` |
| Fungsi dan variabel | camelCase, fungsi diawali kata kerja | `createEncounterBuilder` |
| Class, interface, dan tipe | PascalCase | `EncounterBuilder` |
| Konstanta | SCREAMING_SNAKE_CASE | `ENCOUNTER_CLASSES` |
| Schema Zod | PascalCase dengan akhiran `Schema` | `EncounterCreateSchema` |

Satu nama hanya dideklarasikan di satu file.

Schema dan tipe satu resource memakai pola yang sama:

| Nama | Arti |
| --- | --- |
| `XCreateSchema`, `XCreateInput` | Payload yang dikirim. Ketat, sesuai panduan SATUSEHAT |
| `XDraftSchema` | Payload yang belum lengkap di dalam builder (`Encounter`, `Observation`) |
| `XSchema`, `X` | Resource yang dibaca dari SATUSEHAT. Longgar |
| `XSearchParamsSchema`, `XSearchParams` | Parameter pencarian |
| `XBundleSchema`, `XSearchResponse` | Hasil pencarian |
| `XClient` | Tipe client resource |

## Builder

- Dibuat lewat `createXBuilder(input)` dengan tipe input `XBuilderInput`.
- Method `setX` mengganti nilai, `addX` menambah ke daftar, `merge` mengganti beberapa field sekaligus.
- Builder satu resource memakai `build()`. Builder beberapa resource memakai `buildX()` per resource.
- Bagian input yang belum diisi menghasilkan `SatuSehatBuilderError`. Nilai yang salah menghasilkan `RangeError` atau `TypeError`.

## Menambah resource

1. Buat `src/schemas/<resource>.ts` dengan schema di atas.
2. Buat `src/endpoints/<resource>.ts` memakai `createResourceClient`, atau `createUnsearchableResourceClient` jika SATUSEHAT tidak menyediakan pencarian.
3. Daftarkan di `src/client/types.ts` dan `src/client/create-client.ts`.
4. Ekspor tipe dan client di `src/index.ts`.
5. Tambahkan test, dokumentasi di `docs/resources/`, dan changeset.
