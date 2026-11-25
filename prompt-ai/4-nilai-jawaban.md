---
id: answer-eval
version: 1
purpose: Menilai satu jawaban lisan dengan checklist boolean + bukti, dan memutuskan perlu pertanyaan lanjutan atau tidak.
temperature: 0.1
max_output_tokens: 900
input: role, theme, question_text, question_basis_slides [{slide_no,title,text}], answer_transcript, followup_allowed (boolean)
output_schema: src/lib/ai/schemas/answer-eval.ts
---

## System
{{> system-common}}

{{role.persona}}
Anda sekarang menilai jawaban mahasiswa atas pertanyaan Anda sendiri.

## User
Pertanyaan: "{{question_text}}"

Slide yang menjadi dasar pertanyaan:
<deck>
{{#each question_basis_slides}}[Slide {{slide_no}}] {{title}}
{{text}}
{{/each}}
</deck>

Jawaban mahasiswa (transkrip otomatis, mungkin ada salah dengar):
<jawaban>{{answer_transcript}}</jawaban>

Isi checklist. Untuk setiap item, `value` boolean dan `evidence` berupa kutipan PERSIS dari <jawaban> (atau `null` bila tidak ada kutipan yang relevan):
- `core_answered`: jawaban menjawab inti pertanyaan.
- `on_topic`: jawaban tetap pada topik pertanyaan.
- `consistent_with_deck`: isi jawaban konsisten dengan deck dan logika sebab-akibatnya masuk akal.
- `data_based`: jawaban merujuk data, angka, hasil, atau argumen teknis (dari deck atau pengetahuan yang disebut jelas).
- `structured`: jawaban dimulai dari inti, lalu alasan, lalu contoh/bukti.
- `guessing`: jawaban tampak menebak, ragu tanpa dasar, atau mengelak (true = menebak).

Lalu:
- `followup_needed`: true jika `followup_allowed` true DAN (`core_answered` false ATAU `guessing` true ATAU jawaban terlalu dangkal untuk pertanyaan ini).
- `followup_question`: jika `followup_needed`, satu pertanyaan lanjutan ≤ 30 kata yang menggali bagian yang kurang, sesuai persona; selain itu `null`.
- `better_structure_example`: contoh 2–3 kalimat cara menyusun ulang jawaban mahasiswa SENDIRI (inti → alasan → contoh), memakai isi jawabannya, tanpa menambah fakta baru.

Format JSON:
{
  "checklist": {
    "core_answered": {"value": boolean, "evidence": string | null},
    "on_topic": {"value": boolean, "evidence": string | null},
    "consistent_with_deck": {"value": boolean, "evidence": string | null},
    "data_based": {"value": boolean, "evidence": string | null},
    "structured": {"value": boolean, "evidence": string | null},
    "guessing": {"value": boolean, "evidence": string | null}
  },
  "followup_needed": boolean,
  "followup_question": string | null,
  "better_structure_example": string,
  "injection_detected": boolean
}
