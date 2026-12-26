# Resource Klaim, Rujukan, Dokumen, dan Lainnya

Semua resource di halaman ini memiliki `create`, `getById`, `patch`, dan `update`. `search` tersedia bila
SATUSEHAT menyediakan filter yang bekerja. Struktur field mengikuti FHIR R4, portal SATUSEHAT, dan koleksi
Postman resmi Kemenkes.

```ts
const coverage = await client.coverage.search({ patient: "P01234567890" });

const consent = await client.consent.create({
  resourceType: "Consent",
  status: "active",
  scope: {
    coding: [
      { system: "http://terminology.hl7.org/CodeSystem/consentscope", code: "patient-privacy" },
    ],
  },
  category: [
    { coding: [{ system: "http://terminology.kemkes.go.id", code: "general-consent" }] },
  ],
  patient: { reference: "Patient/P01234567890" },
  policy: [{ uri: "http://satusehat.kemkes.go.id/fhir/consent-policy" }],
});
```

## Klaim, tagihan, dan pembayaran

| Client | Kegunaan | Wajib saat kirim | Pencarian |
| --- | --- | --- | --- |
| `coverage` | Kepesertaan asuransi | `status`, `beneficiary`, `payor` | `patient` (wajib); tambahan: `identifier` |
| `coverageEligibilityRequest` | Permintaan eligibilitas peserta | `status`, `purpose`, `patient`, `created`, `insurer` | salah satu dari `identifier`, `patient` |
| `coverageEligibilityResponse` | Respons eligibilitas peserta | `status`, `purpose`, `patient`, `created`, `request`, `outcome`, `insurer` | salah satu dari `_id`, `identifier`, `request`, `patient` |
| `account` | Akun tagihan pasien | `status` | `subject` (wajib) |
| `chargeItem` | Item tagihan tindakan dan layanan | `status`, `code`, `subject` | salah satu dari `_id`, `identifier`, `subject`, `encounter`; tambahan: `account` |
| `chargeItemDefinition` | Definisi item tagihan | `url`, `status` | salah satu dari `identifier`, `url` |
| `chargeItemResponse` | Persetujuan tindakan dan layanan oleh penjamin | - | tidak tersedia |
| `billingStatus` | Status tagihan | - | tidak tersedia |
| `invoice` | Rincian tagihan | `status` | salah satu dari `identifier`, `account` |
| `claim` | Pengajuan klaim | `status`, `type`, `use`, `patient`, `created`, `provider`, `priority`, `insurance` | `identifier` (wajib) |
| `claimResponse` | Respons klaim | `status`, `type`, `use`, `patient`, `created`, `insurer`, `outcome` | salah satu dari `_id`, `identifier`, `request`, `patient` |
| `purificationDecision` | Tindak lanjut hasil purifikasi klaim | - | tidak tersedia |
| `paymentNotice` | Notifikasi pembayaran | `status`, `created`, `payment`, `recipient`, `amount` | salah satu dari `identifier`, `request` |
| `paymentReconciliation` | Rekonsiliasi pembayaran | `status`, `created`, `paymentDate`, `paymentAmount` | salah satu dari `identifier`, `detail-request` |
| `communication` | Komunikasi | `status` | salah satu dari `_id`, `identifier`, `subject`, `patient`, `encounter`, `based-on`, `sender` |
| `communicationRequest` | Permintaan komunikasi | `status` | salah satu dari `_id`, `identifier`, `subject`, `patient`, `encounter`, `sender` |

## Rujukan, janji temu, dan layanan

| Client | Kegunaan | Wajib saat kirim | Pencarian |
| --- | --- | --- | --- |
| `task` | Tugas dan alur kerja, misalnya rujukan | `status`, `intent` | salah satu dari `_id`, `identifier`, `code`, `encounter`, `subject`; tambahan: `owner`, `requester`, `patient` |
| `healthcareService` | Layanan kesehatan | - | `specialty` (wajib) |
| `slot` | Slot jadwal | `schedule`, `status`, `start`, `end` | `schedule` (wajib) |
| `appointment` | Janji temu | `status`, `participant` | salah satu dari `actor`, `patient` |
| `appointmentResponse` | Respons janji temu | `appointment`, `participantStatus` | `appointment` (wajib) |

## Dokumen, persetujuan, dan tanda tangan

| Client | Kegunaan | Wajib saat kirim | Pencarian |
| --- | --- | --- | --- |
| `consent` | Persetujuan pasien | `status`, `scope`, `category`, `policy` | salah satu dari `_id`, `identifier`, `patient` |
| `documentReference` | Referensi dokumen, misalnya resep nasional | `status` | salah satu dari `_id`, `identifier`, `subject`, `patient`, `encounter` |
| `provenance` | Asal data dan tanda tangan elektronik | `target`, `recorded`, `agent` | salah satu dari `target`, `agent` |

## Pasien dan data klinis lain

| Client | Kegunaan | Wajib saat kirim | Pencarian |
| --- | --- | --- | --- |
| `relatedPerson` | Keluarga atau penanggung jawab pasien | `patient` | salah satu dari `_id`, `identifier`, `patient` |
| `visionPrescription` | Resep kacamata | `status`, `created`, `patient`, `dateWritten`, `prescriber`, `lensSpecification` | salah satu dari `patient`, `encounter` |
| `biologicallyDerivedProduct` | Produk biologis, misalnya kantong darah (UPD) | `identifier`, `status`, `productCategory`, `productCode` | `identifier` (wajib) |
| `bodyStructure` | Struktur tubuh | `patient` | salah satu dari `identifier`, `patient` |
| `substance` | Zat | `status`, `code` | tidak tersedia |

Elemen wajib di dalam elemen lain, misalnya `Claim.item.sequence`, baru diperiksa bila induknya diisi.

## Yang perlu diketahui

- **Filter yang diabaikan server.** Untuk beberapa resource, staging mengabaikan parameter yang tidak
  dikenalnya lalu mengembalikan data pasien lain, misalnya `Consent?subject=`. SDK menolak parameter di luar
  tabel sebelum request dikirim.
- **Tanpa `search`.** `BillingStatus` dan `ChargeItemResponse` menolak semua parameter yang dicoba di staging.
  `Substance` hanya menerima `subject`, tetapi mengabaikannya. `PurificationDecision` tidak punya parameter
  resmi.
- **Bukan FHIR R4.** `BillingStatus`, `ChargeItemResponse`, dan `PurificationDecision` adalah bentuk khusus
  SATUSEHAT.
- **Belum teruji di staging.** Akun uji tidak punya akses (403) ke `BodyStructure`, `ChargeItemDefinition`, dan
  `PurificationDecision`. Parameter pencarian `BodyStructure` dan `ChargeItemDefinition` mengikuti standar FHIR.
- **Wajib di portal, opsional di SDK.** `Consent.identifier`, `DocumentReference.identifier`, dan
  `Task.encounter` ditandai wajib di portal, tetapi contoh resmi Kemenkes tidak mengisinya.
- `BodyStructure`, `ChargeItemDefinition`, `Slot`, `Appointment`, `AppointmentResponse`, `VisionPrescription`,
  `Communication`, dan `CommunicationRequest` tidak punya daftar elemen wajib di portal, jadi memakai aturan
  wajib FHIR R4.

## `_include`

Resource jenis lain yang ikut dikembalikan dipisah ke `included`:

```ts
const result = await client.task.search({
  owner: "10000004",
  code: "referral-approval-request",
  _include: "Task:based-on",
});

result.entry; // hanya Task
result.included; // misalnya CarePlan atau ServiceRequest
```
