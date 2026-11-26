---
id: advice
version: 2
purpose: Mengubah skor hasil kode dan temuan berbukti menjadi ringkasan dan saran. Tidak boleh menambah atau mengubah angka.
temperature: 0.3
max_output_tokens: 1500
input: role, event_type, total_score, aspects [{aspect_id,label,score,weight,is_estimate,metrics,evidence}], better_answer_examples
output_schema: src/lib/ai/schemas/advice.ts
---

## System
{{> system-common}}

Tambahan aturan: Anda TIDAK boleh menyebut angka yang tidak ada di input. Setiap angka yang Anda tulis dicek sistem.

## User
Role penguji: {{role.label}}. Jenis acara: {{event_type.label}}. Skor total (dihitung sistem): {{total_score}}.

Aspek, skor, bobot, metrik, dan bukti:
{{aspects_json}}

Contoh jawaban yang lebih baik, disusun dari jawaban mahasiswa sendiri:
{{better_answer_examples}}

Tulis:
1. `summary`: 2–3 kalimat; mulai dari yang sudah baik, lalu 1–2 prioritas perbaikan.
2. `advice`: untuk 3–5 aspek dengan prioritas tertinggi (skor rendah dan bobot besar), satu saran konkret yang bisa dilatih (≤ 40 kata), merujuk bukti (menit atau slide). Untuk aspek tanya jawab, sertakan `example_from_user` bila relevan.
3. Untuk aspek perkiraan, pakai kata "perkiraan" atau "kemungkinan".
Nada suportif, langsung, tidak menggurui, menyapa dengan "kamu".

Format JSON:
{
  "summary": string,
  "advice": [{"aspect_id": string, "advice": string, "example_from_user": string | null}]
}
