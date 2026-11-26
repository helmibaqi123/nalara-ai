import Link from "next/link";

const PRIVACY_POINTS = [
  "File PDF asli diproses secara lokal di browser dan tidak diunggah ke server.",
  "Rekaman suara dihapus dari penyimpanan aplikasi setelah transkripsi berhasil.",
  "Transkrip, skor, dan laporan disimpan sampai kamu menghapus sesi atau akun.",
  "Pemrosesan data oleh layanan AI pihak ketiga mengikuti kebijakan privasi yang berlaku.",
] as const;

export function PrivacyDataCard({ consentComplete }: { consentComplete: boolean | null }) {
  return (
    <section
      aria-labelledby="privacy-data-heading"
      className="animate-fade-up flex flex-col justify-between gap-5 rounded-[1.5rem] border border-warm-border bg-white p-6 shadow-[0_6px_22px_rgba(32,37,52,0.03)]"
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="privacy-data-heading" className="font-display text-lg font-extrabold text-ink">
            Privasi &amp; data
          </h2>

          {consentComplete !== null && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                consentComplete
                  ? "bg-emerald-50 text-emerald-800"
                  : "bg-[#faf0c2] text-ink"
              }`}
            >
              <span
                aria-hidden="true"
                className={`size-1.5 rounded-full ${
                  consentComplete ? "bg-emerald-600" : "bg-rust"
                }`}
              />
              <span>
                {consentComplete
                  ? "Persetujuan 18+ & data aktif"
                  : "Persetujuan belum lengkap"}
              </span>
            </span>
          )}
        </div>

        <ul className="flex flex-col gap-2.5 text-sm leading-relaxed text-muted">
          {PRIVACY_POINTS.map((point) => (
            <li key={point} className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className="mt-2 size-1.5 shrink-0 rounded-full bg-navy/60"
              />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-warm-border/80 pt-4">
        <Link
          href="/kebijakan-privasi"
          className="inline-flex min-h-11 items-center text-sm font-semibold text-navy underline-offset-4 transition hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        >
          Baca kebijakan privasi
        </Link>
        <Link
          href="/riwayat"
          className="inline-flex min-h-11 items-center text-sm font-semibold text-navy underline-offset-4 transition hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        >
          Kelola riwayat latihan
        </Link>
      </div>
    </section>
  );
}
