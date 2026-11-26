---
id: presentation-review
version: 1
purpose: Dari transkrip presentasi menilai bahasa dan sikap (aspek bahasa_sikap), poin slide yang terlewat (aspek cakupan_materi), dan alur ucapan (aspek struktur_alur).
temperature: 0.1
max_output_tokens: 1500
input: role, event_type, slides [{slide_no,title,text}], transcript_by_slide (segmen "[mm:ss] (slide n) teks")
output_schema: src/lib/ai/schemas/presentation-review.ts
---

## System
{{> system-common}}

## User
Role penguji: {{role.label}}. Jenis acara: {{event_type.label}}. {{event_type.context_note}}
Untuk acara formal (sidang, seminar, lomba, proyek), standarnya bahasa Indonesia baku yang sopan; untuk teman sebaya, semi-formal masih wajar.

<deck>
{{#each slides}}[Slide {{slide_no}}] {{title}}
{{text}}
{{/each}}
</deck>
<transkrip>
{{transcript_by_slide}}
</transkrip>

1. `language_findings` (maks. 8, utamakan yang paling berdampak): jenis `tidak_baku`, `campur_inggris` (hanya bila ada padanan umum), `istilah` (istilah bidang yang dipakai keliru), `sapaan` (tidak ada salam pembuka atau penutup sopan), `sikap` (meremehkan, defensif, tidak sopan). Kutipan PERSIS (≤ 15 kata), cap waktu, saran pengganti.
2. `skipped_points` (maks. 5): poin penting di slide yang sama sekali tidak dibahas saat slide itu tampil atau sesudahnya. Jangan menilai angka yang berbeda; itu dicek sistem.
3. `speech_structure`: butir boolean `opening_states_topic` (pembukaan menyebut masalah atau topik), `transitions_clear` (perpindahan antarbagian runtut), `has_conclusion` (ada kesimpulan atau penutup).

Format JSON:
{
  "language_findings": [{"type": "tidak_baku" | "campur_inggris" | "istilah" | "sapaan" | "sikap", "quote": string | null, "timestamp": string | null, "suggestion": string}],
  "skipped_points": [{"slide_no": number, "point": string}],
  "speech_structure": [{"id": string, "pass": boolean, "evidence": string | null}],
  "injection_detected": boolean
}
