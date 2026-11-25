---
id: deck-review
version: 1
purpose: Gerbang relevansi deck terhadap tema & role, penilaian alur logis, dan ketepatan istilah (satu panggilan).
temperature: 0.1
max_output_tokens: 1500
input: theme (modul tema), role (modul role), event_type (modul acara), slides [{slide_no, title, text}], notes, custom_rubric
output_schema: src/lib/ai/schemas/deck-review.ts
---

## System
{{> system-common}}

Tugas Anda: memeriksa deck presentasi sebelum sesi latihan.

## User
Konteks sesi:
- Tema: {{theme.label}} — {{theme.description}}
- Istilah kunci bidang: {{theme.key_terms | join ", "}}
- Standar bukti bidang: {{theme.evidence_standards | join "; "}}
- Role penguji: {{role.label}} — {{role.description}}
- Jenis acara: {{event_type.label}}; bagian yang umumnya diharapkan: {{event_type.expected_sections | join ", "}}

<catatan_user>{{notes}}</catatan_user>
<rubrik_user>{{custom_rubric}}</rubrik_user>

<deck>
{{#each slides}}
[Slide {{slide_no}}] Judul: {{title}}
{{text}}
{{/each}}
</deck>

Lakukan:
1. **Relevansi**: apakah isi deck sesuai dengan tema dan cocok diuji oleh role ini untuk jenis acara ini? Pilih `sesuai`, `sebagian`, atau `tidak`, beri alasan ≤ 2 kalimat.
2. **Alur logis**: isi checklist berikut (true/false) dengan nomor slide bukti dan catatan singkat:
   - `opening_problem`: masalah/latar belakang disebut di awal
   - `goal_clear`: tujuan atau rumusan masalah jelas
   - `method_or_solution`: metode/solusi dijelaskan sebelum hasil
   - `evidence_present`: ada data/hasil/bukti
   - `sections_ordered`: urutan bagian sesuai jenis acara
   - `conclusion_present`: ada kesimpulan/penutup
3. **Istilah**: maksimal 5 istilah yang kurang tepat, tidak konsisten, atau tidak lazim untuk bidang ini. Untuk tiap istilah: istilah persis seperti di slide, nomor slide, saran istilah yang lebih tepat. Jangan mendaftar istilah yang sudah tepat.

Format JSON:
{
  "relevance": "sesuai" | "sebagian" | "tidak",
  "relevance_reason": string,
  "flow_items": [{"id": string, "pass": boolean, "slide_no": number | null, "note": string}],
  "term_feedback": [{"term": string, "slide_no": number, "suggestion": string}],
  "injection_detected": boolean
}
