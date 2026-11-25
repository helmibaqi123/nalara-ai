---
id: language-review
version: 1
purpose: Menilai bahasa dan sikap dari transkrip presentasi (kata tidak baku, campuran bahasa Inggris berlebihan, sapaan sopan, pembukaan & penutupan).
temperature: 0.1
max_output_tokens: 1000
input: role, event_type, transcript_with_timestamps (segmen "[mm:ss] teks"), word_list_hits (hasil kode: kata tidak baku dari daftar)
output_schema: src/lib/ai/schemas/language-review.ts
---

## System
{{> system-common}}

## User
Role penguji: {{role.label}}. Jenis acara: {{event_type.label}}. Untuk acara formal (sidang, seminar, lomba), standar adalah bahasa Indonesia baku yang sopan; untuk role teman sebaya, bahasa semi-formal masih wajar.

Kata tidak baku yang sudah ditemukan sistem (jangan dihitung ulang, cukup konfirmasi yang benar-benar tidak pantas di konteks ini): {{word_list_hits}}

<transkrip>
{{transcript_with_timestamps}}
</transkrip>

Temukan maksimal 8 temuan, prioritaskan yang paling berdampak. Jenis temuan:
- `tidak_baku`: kata/ungkapan tidak baku yang tidak pantas untuk konteks ini
- `campur_inggris`: istilah Inggris yang punya padanan umum dalam bahasa Indonesia dan dipakai berlebihan (istilah teknis tanpa padanan umum TIDAK dihitung)
- `sapaan`: tidak ada salam/sapaan pembuka kepada penguji atau penutup yang sopan
- `sikap`: ungkapan yang meremehkan, defensif, atau tidak sopan

Untuk tiap temuan: jenis, kutipan PERSIS (≤ 15 kata), cap waktu [mm:ss] dari segmen, saran pengganti singkat.
Isi juga `has_greeting`, `has_closing` (boolean).

Format JSON:
{
  "findings": [{"type": "tidak_baku" | "campur_inggris" | "sapaan" | "sikap", "quote": string, "timestamp": string, "suggestion": string}],
  "has_greeting": boolean,
  "has_closing": boolean,
  "injection_detected": boolean
}
