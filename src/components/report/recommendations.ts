/**
 * Penanganan teks saran generik dari backend (`AI_MOCK=1` mengembalikan "Latih bagian ini sekali lagi."
 * di `src/lib/ai/tasks/advice.ts`) serta panduan latihan umum per aspek rubrik.
 */

const GENERIC_MOCK_ADVICE = "latih bagian ini sekali lagi.";

export function isGenericAdvice(text: string): boolean {
  return text.trim().toLowerCase() === GENERIC_MOCK_ADVICE;
}

/** Panduan latihan umum berbasis kriteria rubrik resmi (bukan temuan personal AI). */
export const GENERAL_PRACTICE_TIPS: Record<string, string> = {
  ketepatan_jawaban:
    "Mulai jawaban langsung dari inti pertanyaan, lalu dukung dengan angka atau contoh konkret dari karyamu.",
  penguasaan_materi:
    "Jaga konsistensi istilah dan angka dengan isi slide; bila tidak yakin pada detail tertentu, jelaskan batasannya secara jujur.",
  cara_menjawab:
    "Susun jawaban ringkas dan langsung pada poin utama, serta tanggapi sanggahan penguji secara terarah.",
  kesigapan:
    "Latih merumuskan satu kalimat pembuka inti di pikiran agar jeda sebelum mulai berbicara tetap singkat dan tenang.",
  struktur_alur:
    "Pastikan pembukaan menyebut topik dengan jelas, perpindahan antarbagian terasa runtut, dan presentasi ditutup dengan kesimpulan.",
  bahasa_sikap:
    "Gunakan bahasa Indonesia yang baku dan konsisten, serta hindari sisipan istilah asing yang tidak diperlukan.",
  waktu_proporsi:
    "Atur pembagian durasi tiap bagian presentasi agar waktu aktual mendekati target yang dipilih.",
  cakupan_materi:
    "Pastikan angka dan poin penting yang tertulis di slide benar-benar dibahas dan diucapkan konsisten saat presentasi.",
  terpaku_slide:
    "Gunakan teks slide sebagai jangkar poin, lalu jelaskan maknanya dengan kalimat sendiri daripada membaca kata per kata.",
  kata_penambal:
    "Ganti kata pengisi seperti \"eee\" atau \"kayak\" dengan jeda napas singkat antar kalimat.",
  keterbacaan_slide:
    "Kurangi kepadatan kata di tiap slide dan gunakan ukuran huruf yang cukup besar agar mudah dipindai.",
};
