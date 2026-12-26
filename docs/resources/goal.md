# Goal

Resource `goal` untuk bab "Pengiriman Data Tujuan Perawatan" (Rawat Jalan, Rawat Inap, IGD). Mendukung `create`, `getById`, `search`, `patch`, dan `update`.

Wajib: `lifecycleStatus`, `description`, `subject`. `search` membutuhkan `subject`, dan bisa disaring dengan `category`.

```ts
const goal = await client.goal.create({
  resourceType: "Goal",
  lifecycleStatus: "planned",
  category: [
    {
      coding: [
        {
          system: "http://terminology.hl7.org/CodeSystem/goal-category",
          code: "nursing",
          display: "Nursing",
        },
      ],
    },
  ],
  description: { text: "Tekanan darah terkontrol" },
  subject: { reference: "Patient/100000030009" },
  addresses: [{ reference: "Condition/4bbbe654-14f5-4ab3-a36e-a1e307f67bb8" }],
  target: [{ detailString: "Di bawah 140/90 mmHg", dueDate: "2026-12-31" }],
});
```

Panduan meminta `description` memakai kode SNOMED CT. Contoh di atas memakai `text` agar ringkas.
