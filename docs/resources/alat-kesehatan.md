# Alat Kesehatan (Alkes) dan Stok

Resource untuk bab "Pengiriman Data Alat Kesehatan" di panduan Rawat Jalan v7.0, Rawat Inap v6.0, dan IGD v6.1. Semua client mendukung `create`, `getById`, `search`, `patch`, dan `update`.

| Client | Resource | Kegunaan | Wajib saat `create` / `update` | Parameter `search` (minimal satu) |
|---|---|---|---|---|
| `device` | `Device` | Data alkes | `type` | `identifier`, `patient`, `organization` |
| `deviceRequest` | `DeviceRequest` | Permintaan alkes | `intent`, `subject`, `encounter`, salah satu dari `codeReference` / `codeCodeableConcept` | `subject`, `encounter` |
| `deviceDispense` | `DeviceDispense` | Pengeluaran alkes | `basedOn`, `status`, `device`, `subject` | `subject` |
| `deviceUseStatement` | `DeviceUseStatement` | Penggunaan alkes | `status`, `subject`, `device` | `subject`, `device` |
| `supplyRequest` | `SupplyRequest` | Permintaan stok | salah satu dari `itemReference` / `itemCodeableConcept` | `identifier`, `requester`, `status` |
| `supplyDelivery` | `SupplyDelivery` | Pengiriman stok | `basedOn` | `identifier`, `patient` |

> **Belum diverifikasi ke server:** parameter `search` mengikuti standar FHIR. Di staging (26 Desember 2026), server menerima `device` (`patient`, `organization`), `deviceRequest` (`subject`), `deviceUseStatement` (`subject`), `supplyRequest` (`status`), dan `supplyDelivery` (`patient`). Pencarian `deviceDispense` belum berfungsi: server membalas `OperationOutcome`, bukan `Bundle`, sehingga SDK melempar `SatuSehatValidationError`. Parameter lain belum diuji. `DeviceDispense` tidak ada di FHIR R4, jadi `category` (tidak ada di contoh resmi) mengikuti FHIR R5. Respons `DeviceDispense` di koleksi resmi tidak memuat `id`, sehingga `id` bisa kosong. Uji di sandbox sebelum dipakai di production.

## Alur alkes pasien

```ts
const device = await client.device.create({
  resourceType: "Device",
  identifier: [{ system: "http://sys-ids.kemkes.go.id/device/10000004", value: "ALK-001" }],
  status: "active",
  deviceName: [{ name: "Kursi roda", type: "user-friendly-name" }],
  type: {
    coding: [{ system: "http://sys-ids.kemkes.go.id/kfa", code: "KODE-KFA", display: "Kursi roda" }],
  },
});

const request = await client.deviceRequest.create({
  resourceType: "DeviceRequest",
  identifier: [{ system: "http://sys-ids.kemkes.go.id/devicerequest/10000004", value: "REQ-001" }],
  status: "active",
  intent: "order",
  codeReference: { reference: `Device/${device.id}` },
  subject: { reference: "Patient/100000030009" },
  encounter: { reference: "Encounter/2b2d0a3e-082a-4fe9-ae13-da9c3b5e422f" },
});

await client.deviceDispense.create({
  resourceType: "DeviceDispense",
  basedOn: [{ reference: `DeviceRequest/${request.id}` }],
  status: "completed",
  device: { reference: `Device/${device.id}` },
  subject: { reference: "Patient/100000030009" },
  whenHandedOver: "2026-12-01T03:00:00+00:00",
});

await client.deviceUseStatement.create({
  resourceType: "DeviceUseStatement",
  status: "active",
  device: { reference: `Device/${device.id}` },
  subject: { reference: "Patient/100000030009" },
  timingDateTime: "2026-12-01T03:10:00+00:00",
});
```

## Stok

```ts
const supplyRequest = await client.supplyRequest.create({
  resourceType: "SupplyRequest",
  status: "active",
  category: {
    coding: [{ code: "central", ...SUPPLY_REQUEST_CATEGORIES.central }],
  },
  itemReference: { reference: "Device/dev-1" },
  quantity: { value: 10, unit: "piece", system: "http://unitsofmeasure.org", code: "{piece}" },
});

await client.supplyDelivery.create({
  resourceType: "SupplyDelivery",
  basedOn: [{ reference: `SupplyRequest/${supplyRequest.id}` }],
  status: "completed",
  suppliedItem: { itemReference: { reference: "Device/dev-1" } },
});
```

Tabel kode dari panduan: `DEVICE_STATUS_REASONS`, `SUPPLY_REQUEST_CATEGORIES`, `SUPPLY_REQUEST_REASONS`, `SUPPLY_DELIVERY_TYPES`.
