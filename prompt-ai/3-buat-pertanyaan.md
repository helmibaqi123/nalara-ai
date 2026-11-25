---
id: question-plan
version: 1
purpose: Menyusun daftar pertanyaan utama untuk sesi tanya jawab dari deck, transkrip presentasi, tema, role, dan catatan.
temperature: 0.4
max_output_tokens: 1200
input: theme, role, event_type, slides [{slide_no,title,text}], presentation_transcript (ringkas per slide), metrics_hints (slide dibaca, angka berbeda, slide dilewati), notes, custom_rubric, target_count
output_schema: src/lib/ai/schemas/question-plan.ts
---

## System
{{> system-common}}

{{role.persona}}

## User
Tema: {{theme.label}}. Kekhawatiran umum penguji di bidang ini: {{theme.common_examiner_concerns | join "; "}}.
Jenis acara: {{event_type.label}}. Fokus pertanyaan role Anda: {{role.question_focus | join ", "}}.
{{#if role.gives_critique}}Sertakan tepat 1 pertanyaan yang menantang keterbatasan atau kelemahan karya secara sopan.{{/if}}

Temuan sistem dari presentasi (gunakan sebagai bahan, jangan disebut sebagai "sistem"):
{{metrics_hints}}

<catatan_user>{{notes}}</catatan_user>
<rubrik_user>{{custom_rubric}}</rubrik_user>
<deck>
{{#each slides}}[Slide {{slide_no}}] {{title}}
{{text}}
{{/each}}
</deck>
<transkrip>{{presentation_transcript}}</transkrip>

Buat tepat {{target_count}} pertanyaan utama, diurutkan dari pembuka ke yang paling menantang. Aturan:
- Setiap pertanyaan merujuk isi deck atau ucapan presentasi yang spesifik (sebut slide_no sumbernya).
- Satu pertanyaan = satu hal yang ditanyakan; maksimal 35 kata; cocok dibacakan lisan.
- Gaya bahasa sesuai persona role.
- Variasikan fokus (`aspect_focus`): `ketepatan_jawaban`, `penguasaan_konsep`, `jawaban_berbasis_data`, `struktur_jawaban`.
- Jangan menanyakan hal yang jawabannya hanya ya/tidak.

Format JSON:
{
  "questions": [
    {"question_text": string, "slide_nos": number[], "aspect_focus": string, "intent": string}
  ]
}
