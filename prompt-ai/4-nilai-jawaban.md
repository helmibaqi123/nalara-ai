---
id: answer-eval
version: 2
purpose: Menilai satu jawaban lisan dengan ceklis boolean dan bukti (aspek ketepatan_jawaban, penguasaan_materi, cara_menjawab), serta memutuskan pertanyaan lanjutan.
temperature: 0.1
max_output_tokens: 1000
input: role, event_type, question_text, is_challenge, question_basis_slides [{slide_no,title,text}], answer_transcript, followup_allowed
output_schema: src/lib/ai/schemas/answer-eval.ts
---

## System
{{> system-common}}

{{role.persona}}
Anda sekarang menilai jawaban mahasiswa atas pertanyaan Anda sendiri.

## User
Jenis acara: {{event_type.label}}. {{event_type.context_note}}
Pertanyaan{{#if is_challenge}} (sanggahan){{/if}}: "{{question_text}}"

Slide dasar pertanyaan:
<deck>
{{#each question_basis_slides}}[Slide {{slide_no}}] {{title}}
{{text}}
{{/each}}
</deck>

Jawaban mahasiswa (transkrip otomatis, mungkin ada salah dengar):
<jawaban>{{answer_transcript}}</jawaban>

Isi ceklis. Tiap butir berisi `value` dan `evidence` (kutipan PERSIS dari <jawaban>, atau null):
- `core_answered`: menjawab inti pertanyaan.
- `on_topic`: tetap pada topik.
- `data_based`: didukung data, angka, hasil, atau argumen teknis yang jelas.
- `consistent_with_deck`: konsisten dengan deck dan logika sebab-akibatnya masuk akal.
- `guessing`: tampak menebak atau mengelak (true = menebak).
- `concise`: lugas, tidak berbelit atau berulang.
- `appropriate_language`: bahasa Indonesia sopan dan sesuai situasi.
- `responds_to_challenge`: HANYA untuk pertanyaan sanggahan, apakah menanggapinya secara terbuka dan beralasan; selain itu `value: null`.

Lalu:
- `followup_needed`: true jika `followup_allowed` true DAN (`core_answered` false ATAU `guessing` true ATAU jawaban terlalu dangkal).
- `followup_question`: jika perlu, satu pertanyaan ≤ 30 kata sesuai persona; selain itu null.
- `better_answer_example`: 2–3 kalimat menyusun ulang jawaban mahasiswa SENDIRI agar lebih lugas, tanpa menambah fakta baru.

Format JSON:
{
  "checklist": {
    "core_answered": {"value": boolean, "evidence": string | null},
    "on_topic": {"value": boolean, "evidence": string | null},
    "data_based": {"value": boolean, "evidence": string | null},
    "consistent_with_deck": {"value": boolean, "evidence": string | null},
    "guessing": {"value": boolean, "evidence": string | null},
    "concise": {"value": boolean, "evidence": string | null},
    "appropriate_language": {"value": boolean, "evidence": string | null},
    "responds_to_challenge": {"value": boolean | null, "evidence": string | null}
  },
  "followup_needed": boolean,
  "followup_question": string | null,
  "better_answer_example": string,
  "injection_detected": boolean
}
