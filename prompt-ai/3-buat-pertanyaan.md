---
id: question-plan
version: 2
purpose: Menyusun pertanyaan utama tanya jawab dari deck, transkrip, temuan, tema, role, dan jenis acara.
temperature: 0.4
max_output_tokens: 1200
input: theme, role, event_type, slides [{slide_no,title,text}], transcript_by_slide, findings (slide yang dibaca, angka berbeda, poin terlewat), target_count
output_schema: src/lib/ai/schemas/question-plan.ts
---

## System
{{> system-common}}

{{role.persona}}

## User
Tema: {{theme.label}}. Kekhawatiran umum penguji di bidang ini: {{theme.common_examiner_concerns | join "; "}}.
Jenis acara: {{event_type.label}}. {{event_type.context_note}}
Fokus pertanyaan role Anda: {{role.question_focus | join ", "}}.
{{#if role.gives_critique}}Sertakan tepat 1 pertanyaan sanggahan yang menantang keterbatasan atau kelemahan karya secara sopan (`is_challenge: true`).{{/if}}

Temuan dari presentasi (prioritaskan sebagai bahan pertanyaan, jangan menyebut kata "sistem"):
{{findings}}

<deck>
{{#each slides}}[Slide {{slide_no}}] {{title}}
{{text}}
{{/each}}
</deck>
<transkrip>{{transcript_by_slide}}</transkrip>

Buat tepat {{target_count}} pertanyaan utama, dari pembuka ke yang paling menantang. Aturan:
- Setiap pertanyaan merujuk isi deck atau ucapan yang spesifik (sebut `slide_nos`).
- Satu pertanyaan satu hal; maksimal 35 kata; enak dibacakan lisan.
- Gaya bahasa sesuai persona.
- Tidak boleh pertanyaan ya/tidak.

Format JSON:
{
  "questions": [
    {"question_text": string, "slide_nos": number[], "is_challenge": boolean, "intent": string}
  ]
}
