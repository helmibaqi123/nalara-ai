# Diagram Use Case dan Activity

> Untuk proposal subbab 3.2. Render PlantUML di plantuml.com/plantuml, Mermaid di mermaid.live atau ekstensi VS Code. Cocokkan lagi dengan aplikasi jadi sebelum dimasukkan ke proposal.

## Use Case
```plantuml
@startuml
left to right direction
skinparam packageStyle rectangle
actor Mahasiswa
actor "Google (login)" as Google <<system>>
actor "Groq (STT)" as STT <<system>>
actor "Gemini (LLM)" as LLM <<system>>

rectangle "AI Penguji" {
  usecase "Masuk dengan Google" as UC1
  usecase "Setuju 18+ dan pemrosesan data" as UC2
  usecase "Isi form sesi\n(acara, role, tema, durasi, deck)" as UC3
  usecase "Periksa deck" as UC4
  usecase "Tes mikrofon" as UC5
  usecase "Presentasi dengan rekaman" as UC6
  usecase "Tanya jawab lisan" as UC7
  usecase "Jawab pertanyaan lanjutan" as UC8
  usecase "Lihat laporan dan bukti" as UC9
  usecase "Lihat riwayat latihan" as UC10
  usecase "Hapus latihan atau akun" as UC11
  usecase "Ulangi latihan" as UC12
  usecase "Ubah nama latihan" as UC13
  usecase "Pakai deck contoh" as UC14
}

Mahasiswa --> UC1
Mahasiswa --> UC2
Mahasiswa --> UC3
Mahasiswa --> UC6
Mahasiswa --> UC7
Mahasiswa --> UC9
Mahasiswa --> UC10
Mahasiswa --> UC11
UC3 ..> UC4 : <<include>>
UC6 ..> UC5 : <<include>>
UC14 ..> UC3 : <<extend>>
UC12 ..> UC10 : <<extend>>
UC13 ..> UC10 : <<extend>>
UC12 ..> UC3 : <<include>>
UC8 ..> UC7 : <<extend>>
UC1 --> Google
UC4 --> LLM
UC6 --> STT
UC6 --> LLM
UC7 --> STT
UC7 --> LLM
UC9 --> LLM
@enduml
```

## Activity: satu sesi latihan
```mermaid
flowchart TD
  A([Mulai]) --> B{Sudah login?}
  B -- Tidak --> C[Login Google] --> D{Sudah setuju?}
  B -- Ya --> D
  D -- Tidak --> E[Isi persetujuan] --> F
  D -- Ya --> F[Isi form: acara, role, tema, durasi, deck PDF atau deck contoh]
  F --> G{Kuota tersisa?}
  G -- Tidak --> G1[Tampilkan waktu kuota pulih] --> Z([Selesai])
  G -- Ya --> H[Browser membaca deck]
  H --> I{Deck berisi teks?}
  I -- Tidak --> F
  I -- Ya --> J[Metrik slide + LLM: relevansi dan susunan]
  J --> K{Relevan?}
  K -- Tidak --> K1{Pilihan}
  K1 -- Ganti deck --> F
  K1 -- Tetap lanjut --> M
  K -- Sesuai atau sebagian --> M[Tes mikrofon]
  M --> N{Suara terdeteksi?}
  N -- Tidak --> M
  N -- Ya --> O[Presentasi direkam, pindah slide dicatat]
  O --> P[Transkripsi, audio dihapus]
  P --> Q[Metrik, tinjauan LLM, susun pertanyaan]
  Q --> R[Penguji membacakan pertanyaan]
  R --> S[Jawab lisan, maks. 2 menit]
  S --> T[Transkripsi dan penilaian ceklis]
  T --> U{Perlu lanjutan?}
  U -- Ya --> R2[Pertanyaan lanjutan] --> S
  U -- Tidak --> V{Pertanyaan habis?}
  V -- Tidak --> R
  V -- Ya --> W[Kode menghitung skor, LLM menulis saran]
  W --> X[Tampilkan laporan, hapus teks deck, simpan ke riwayat]
  X --> Y{Pilihan}
  Y -- Selesai --> Y1[Beri nama latihan] --> Z
  Y -- Ulangi --> Y2[Pengaturan terkunci, tampilkan 3 saran sebelumnya] --> F
```

## Activity: riwayat dan ulangi latihan
```mermaid
flowchart TD
  A([Buka Riwayat]) --> B[Daftar latihan, terbaru di atas]
  B --> C[Cari nama atau saring jenis acara]
  C --> D[Buka satu latihan]
  D --> E{Jumlah percobaan >= 2?}
  E -- Ya --> E1[Pilih percobaan] --> F
  E -- Tidak --> F{Tanya jawab selesai?}
  F -- Ya --> G[Laporan lengkap percobaan itu]
  F -- Tidak --> H[Lanjutkan tanya jawab]
  D --> I[Ubah nama]
  D --> J[Ulangi: unggah deck lagi, pengaturan sama, kuota terpakai]
  D --> K[Hapus latihan beserta semua percobaan]
  G --> Z([Selesai])
  H --> Z
  I --> Z
  J --> Z
  K --> Z
```

## Activity: pemeriksaan deck
```mermaid
flowchart LR
  subgraph Mahasiswa
    a1[Pilih PDF]
  end
  subgraph Browser
    b1[Cek ukuran dan jumlah halaman] --> b2[pdf.js: teks dan ukuran huruf] --> b3[Hitung SHA-256]
  end
  subgraph Server
    c1[Validasi] --> c2[Metrik slide] --> c3[LLM: relevansi dan susunan] --> c4[Validasi dan simpan]
  end
  a1 --> b1
  b3 --> c1
  c4 --> d1[Tampilkan hasil]
```
