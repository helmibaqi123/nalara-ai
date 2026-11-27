// Laporan latihan. Bahasa visual dari desain frontend (kartu skor navy, kartu putih, saran bernomor);
// isi dan teks mengikuti main. Tidak ada perbandingan "naik/turun" antarpercobaan.
import type { AspectScore, Evidence, GroupId, ReportViewProps } from "@/components/types";
import { CARD, Chip } from "@/components/report/report-ui";

const GROUPS: { id: GroupId; label: string }[] = [
  { id: "tanya_jawab", label: "Tanya jawab" },
  { id: "penyampaian", label: "Penyampaian" },
  { id: "slide", label: "Slide" },
];

const percent = (value: number) => `${Number((value * 100).toFixed(1))}%`;

// m:ss, sama dengan formatClock di features/recording/media.
function clock(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(totalSec / 60)}:${String(totalSec % 60).padStart(2, "0")}`;
}

function evidenceText(item: Evidence): string {
  return `${item.slide_no ? `Slide ${item.slide_no}: ` : ""}${item.at_ms != null ? `[${clock(item.at_ms)}] ` : ""}${item.text}`;
}

function AspectRow({ aspect }: { aspect: AspectScore }) {
  const estimate = aspect.is_estimate && !aspect.label.includes("perkiraan");
  return (
    <li className="grid gap-x-8 gap-y-3 border-t border-warm-border px-6 py-6 first:border-t-0 sm:grid-cols-[minmax(0,1fr)_9rem] sm:px-8">
      <div className="flex min-w-0 flex-col gap-1">
        <h4 className="text-lg font-bold break-words text-ink">
          {aspect.label}
          {estimate && " (perkiraan)"}
        </h4>
        <p className="text-sm text-muted">Bobot {percent(aspect.weight)}</p>
        {aspect.evidence.length > 0 && (
          <ul className="mt-2 flex flex-col gap-2">
            {aspect.evidence.map((item, index) => (
              <li key={index} className="rounded-2xl bg-cream px-4 py-2 text-sm break-words text-ink">
                {evidenceText(item)}
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-right">
        {aspect.score === null ? <span className="text-base font-semibold text-muted">Tidak bisa diukur</span> : Math.round(aspect.score)}
      </p>
    </li>
  );
}

export function ReportView({ report }: ReportViewProps) {
  const labels = new Map(report.aspects.map((aspect) => [aspect.aspect_id, aspect.label]));

  return (
    <article className="flex flex-col gap-8 break-words">
      <header>
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-6xl">Laporan latihan</h1>
      </header>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section className="flex min-h-64 flex-col justify-between gap-6 rounded-[28px] bg-navy p-6 text-white sm:p-8">
          <h2 className="text-lg font-medium">Skor total</h2>
          <p className="flex items-end gap-4">
            <span className="font-display text-[7rem] leading-none font-extrabold tracking-tight sm:text-[9rem]">{Math.round(report.total_score)}</span>
            <span className="pb-3 text-2xl font-medium">dari 100</span>
          </p>
        </section>
        <section className={`${CARD} flex flex-col gap-4`}>
          <h2 className="text-base font-semibold text-muted">
            Bobot {report.weights.basis === "rubrik" ? "dari rubrik" : "dari penalaran tim"}: {report.weights.source}
          </h2>
          <ul className="flex flex-col gap-3">
            {GROUPS.map((group) => (
              <li key={group.id} className="flex items-center justify-between gap-3">
                <span className="text-base font-semibold text-ink">{group.label}</span>
                <span className="font-display text-2xl font-extrabold text-ink">{percent(report.weights.groups[group.id])}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className={CARD}>
        <h2 className="text-base font-semibold text-muted">Ringkasan</h2>
        <p className="mt-2 font-serif text-xl leading-snug text-ink italic">{report.summary}</p>
      </section>

      <section className={`${CARD} flex flex-col gap-4`}>
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Cara skor dihitung</h2>
        <div className="flex flex-col gap-2 sm:flex-row">
          {GROUPS.map((group) => (
            <div key={group.id} className="flex min-w-0 flex-col gap-2" style={{ flexGrow: report.weights.groups[group.id], flexBasis: 0 }}>
              <span aria-hidden="true" className="block h-6 rounded-xl bg-navy" />
              <span className="text-sm font-medium text-muted">
                {group.label} {percent(report.weights.groups[group.id])}
              </span>
            </div>
          ))}
        </div>
        <p className="text-sm text-muted">Skor total = jumlah (skor aspek × bobot). Aspek yang tidak terukur dibagi ulang bobotnya.</p>
      </section>

      {GROUPS.map((group) => {
        const aspects = report.aspects.filter((aspect) => aspect.group === group.id);
        if (aspects.length === 0) return null;
        return (
          <section key={group.id} aria-labelledby={`grup-${group.id}`} className="flex flex-col gap-4">
            <h2 id={`grup-${group.id}`} className="font-display text-3xl font-extrabold tracking-tight text-ink">
              {group.label}
            </h2>
            <ul className="rounded-[28px] bg-white">
              {aspects.map((aspect) => (
                <AspectRow key={aspect.aspect_id} aspect={aspect} />
              ))}
            </ul>
          </section>
        );
      })}

      {report.advice.length > 0 && (
        <section aria-labelledby="saran-heading" className="flex flex-col gap-4">
          <h2 id="saran-heading" className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Yang perlu dilatih
          </h2>
          <ol className="grid gap-5 md:grid-cols-3">
            {report.advice.map((item, index) => (
              <li key={item.aspect_id} className={`${CARD} flex flex-col items-start gap-3`}>
                <span aria-hidden="true" className="font-display text-6xl leading-none font-extrabold text-rust">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <Chip>{labels.get(item.aspect_id) ?? item.aspect_id}</Chip>
                <p className="text-lg font-semibold text-ink">{item.advice}</p>
                {item.example_from_user && (
                  <p className="text-sm text-muted">Susunan ulang jawabanmu: “{item.example_from_user}”</p>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className={CARD}>
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Info (tidak dinilai)</h2>
        <p className="mt-2 text-base text-ink">
          Tempo bicara {Math.round(report.info.wpm)} kata per menit · Durasi presentasi {clock(report.info.duration_ms)}
        </p>
      </section>

      <details className={`${CARD} group`}>
        <summary className="flex cursor-pointer list-none items-center justify-between font-display text-2xl font-extrabold tracking-tight text-ink [&::-webkit-details-marker]:hidden">
          Tanya jawab
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 text-muted transition group-open:rotate-180">
            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </summary>
        <ol className="mt-5 flex flex-col gap-5">
          {report.qa_turns.map((turn) => (
            <li key={turn.seq} className="flex flex-col gap-1">
              <p className="font-semibold text-ink">
                Pertanyaan {turn.seq}
                {turn.is_followup ? " (lanjutan)" : ""}: {turn.question_text}
              </p>
              <p className="text-ink">{turn.answer_text || <span className="text-muted">(tidak ada ucapan yang terbaca)</span>}</p>
            </li>
          ))}
        </ol>
      </details>

      <details className={`${CARD} group`}>
        <summary className="flex cursor-pointer list-none items-center justify-between font-display text-2xl font-extrabold tracking-tight text-ink [&::-webkit-details-marker]:hidden">
          Transkrip presentasi
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 text-muted transition group-open:rotate-180">
            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </summary>
        <p className="mt-5 text-base text-ink">{report.transcript.presentation}</p>
      </details>

      <p className="text-sm text-muted">{report.disclaimer}</p>
    </article>
  );
}
