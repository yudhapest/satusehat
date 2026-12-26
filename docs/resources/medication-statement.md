# MedicationStatement

Riwayat pemakaian obat pasien. Client `medicationStatement` mendukung `create`, `getById`, `search`, `patch`,
dan `update`.

```ts
const result = await client.medicationStatement.search({ subject: "P01234567890" });
```

`MEDICATION_STATEMENT_*` di paket ini berisi kode resmi yang dipakai resource ini.
