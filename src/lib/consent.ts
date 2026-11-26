// Naikkan versi bila isi persetujuan berubah; pengguna akan diminta menyetujui lagi.
export const CONSENT_VERSION = process.env.NEXT_PUBLIC_CONSENT_VERSION || "2026-11-v1";

export const CONSENT_KINDS = ["age_18", "data_processing"] as const;

export const CONSENT_TEXT =
  "Rekaman suaramu ditranskripsi oleh Groq; teks slide dan transkripmu dinilai oleh Google Gemini. " +
  "Pada layanan gratis, Google dapat memakai data tersebut untuk mengembangkan produknya, dan " +
  "peninjau manusia dapat membacanya. Jangan unggah atau ucapkan materi rahasia maupun data pribadi.";
