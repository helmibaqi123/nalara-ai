# Diagram Use Case dan Activity

> Untuk proposal subbab 3.2 (wajib: Use Case Diagram dan Activity Diagram). Render PlantUML di plantuml.com/plantuml atau ekstensi VS Code.


```plantuml
@startuml
left to right direction
skinparam packageStyle rectangle
actor Mahasiswa
actor "Juri (akun demo)" as Juri
actor "Layanan STT" as STT <<system>>
actor "Layanan LLM" as LLM <<system>>
Juri --|> Mahasiswa

rectangle "AI Penguji" {
  usecase "Masuk & konfirmasi 18+" as UC1
  usecase "Kelola profil" as UC2
  usecase "Isi form latihan\n(tema, role, deck, catatan)" as UC3
  usecase "Periksa deck" as UC4
  usecase "Presentasi dengan rekaman suara" as UC5
  usecase "Tanya jawab lisan" as UC6
  usecase "Jawab pertanyaan lanjutan" as UC6b
  usecase "Lihat laporan & bukti" as UC7
  usecase "Lihat statistik perkembangan" as UC8
  usecase "Hapus sesi / akun" as UC9
  usecase "Tes mikrofon" as UC10
}

Mahasiswa --> UC1
Mahasiswa --> UC2
Mahasiswa --> UC3
Mahasiswa --> UC5
Mahasiswa --> UC6
Mahasiswa --> UC7
Mahasiswa --> UC8
Mahasiswa --> UC9
UC3 ..> UC4 : <<include>>
UC5 ..> UC10 : <<include>>
UC6b ..> UC6 : <<extend>>
UC4 --> LLM
UC5 --> STT
UC6 --> STT
UC6 --> LLM
UC7 --> LLM
@enduml
```

## Activity Diagram — satu sesi latihan

```mermaid
flowchart TD
  A([Mulai]) --> B{Sudah login?}
  B -- Tidak --> C[Login magic link] --> D{Sudah setuju 18+ & data?}
  B -- Ya --> D
  D -- Tidak --> E[Isi persetujuan] --> F
  D -- Ya --> F[Isi form: tema, role, deck PDF, catatan]
  F --> G{Kuota harian tersisa?}
  G -- Tidak --> G1[Tampilkan waktu kuota pulih] --> Z([Selesai])
  G -- Ya --> H[Browser ekstrak deck dengan pdf.js]
  H --> I{Deck berisi teks?}
  I -- Tidak --> F
  I -- Ya --> J[Server: metrik deck + LLM relevansi, alur, istilah]
  J --> K{Relevansi}
  K -- tidak --> K1{User pilih}
  K1 -- Ganti deck --> F
  K1 -- Tetap lanjut --> L
  K -- sesuai/sebagian --> L[Tampilkan umpan balik deck]
  L --> M[Tes mikrofon]
  M --> N{Suara cukup?}
  N -- Tidak --> M
  N -- Ya --> O[Presentasi: rekam audio + catat pindah slide]
  O --> P[Unggah audio]
  P --> Q[STT → hapus audio → metrik lisan → review bahasa → siapkan pertanyaan]
  Q --> R[AI membacakan pertanyaan]
  R --> S[Mahasiswa menjawab lisan]
  S --> T[STT → jeda & penambal → LLM menilai checklist + bukti]
  T --> U{Jawaban dangkal/menebak\n& lanjutan belum dipakai?}
  U -- Ya --> R2[Pertanyaan lanjutan] --> S
  U -- Tidak --> V{Target pertanyaan tercapai?}
  V -- Tidak --> R
  V -- Ya --> W[Kode menghitung skor berbobot role → LLM menulis saran]
  W --> X[Tampilkan laporan, simpan skor, hapus teks deck]
  X --> Z
```

## Activity Diagram — pemeriksaan deck (swimlane)

```mermaid
flowchart LR
  subgraph Mahasiswa
    a1[Pilih PDF] --> a2[Klik Periksa deck]
  end
  subgraph Browser
    b1[Cek ukuran ≤ 20MB & ≤ 40 halaman] --> b2[pdf.js: teks, judul, ukuran huruf] --> b3[Hitung SHA-256]
  end
  subgraph Server
    c1[Validasi zod] --> c2[Metrik kode: kata/slide, kalimat panjang, font kecil] --> c3[Susun brief: tema+role+rubrik] --> c4[LLM JSON: relevansi, alur, istilah] --> c5[Validasi skema & simpan]
  end
  a2 --> b1
  b3 --> c1
  c5 --> d1[Tampilkan hasil per slide]
```

