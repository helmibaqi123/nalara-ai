// Batas yang dipakai bersama browser dan server.

/** Maksimal panjang satu jawaban tanya jawab (AC-21). */
export const ANSWER_MAX_MS = 120_000;
/** Peringatan tampil saat sisa waktu tinggal segini. */
export const ANSWER_WARNING_MS = 30_000;
/** Toleransi panjang audio asli di atas batas, karena pengukur waktu browser tidak presisi. */
export const ANSWER_GRACE_MS = 5_000;
