"use client";

import Link from "next/link";
import { Fragment, useState } from "react";

import { DeleteSessionDialog } from "@/components/history/delete-session-dialog";
import { ReportAspects, ReportQaTurns } from "@/components/report/report-aspects";
import { ReportTimeline } from "@/components/report/report-timeline";
import { CARD, Chip, DeltaPill, mmss, TableToggle } from "@/components/report/report-ui";
import type { ReportPageData } from "@/components/report/types";

type ReportPageViewProps = {
  data: ReportPageData;
  onDeleteSession?: () => Promise<{ ok: boolean; error?: string }>;
};

const fmt1 = (n: number) => n.toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** Garis bawahi kata penambal di transkrip. */
function Highlighted({ text, words }: { text: string; words: string[] }) {
  if (words.length === 0) return <>{text}</>;
  const re = new RegExp(`\\b(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\b`, "gi");
  return (
    <>
      {text.split(re).map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="underline decoration-rust decoration-2 underline-offset-4">
            {part}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

function Accordion({ title, defaultOpen, children }: { title: string; defaultOpen?: boolean; children: React.ReactNode }) {
  return (
    <details open={defaultOpen} className={`${CARD} group`}>
      <summary className="flex cursor-pointer list-none items-center justify-between font-display text-2xl font-extrabold tracking-tight text-ink [&::-webkit-details-marker]:hidden">
        {title}
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 text-muted transition group-open:rotate-180">
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      <div className="mt-5">{children}</div>
    </details>
  );
}

export function ReportPageView({ data, onDeleteSession }: ReportPageViewProps) {
  const [whyTable, setWhyTable] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function handleDelete() {
    if (!onDeleteSession || busy) return;
    setBusy(true);
    setDeleteError(null);
    const r = await onDeleteSession();
    setBusy(false);
    if (r.ok) setDialogOpen(false);
    else setDeleteError(r.error ?? "Sesi gagal dihapus. Coba lagi.");
  }

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <p className="text-sm text-muted">{data.meta}</p>
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-6xl">Laporan latihanmu</h1>
      </header>

      {/* Skor total, skor per kelompok, catatan penguji */}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section className="flex min-h-72 flex-col justify-between rounded-[28px] bg-navy p-6 text-white sm:p-8">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-lg font-medium">Skor total</h2>
            {data.totalDelta !== null && data.totalDelta !== 0 && (
              <span className="rotate-2 rounded-full bg-butter px-4 py-1 font-display text-base font-extrabold text-ink">
                {data.totalDelta > 0 ? "+" : ""}
                {data.totalDelta} dari sesi lalu
              </span>
            )}
          </div>
          <p className="flex items-end gap-4">
            <span className="font-display text-[7rem] leading-none font-extrabold tracking-tight sm:text-[10rem]">{data.total}</span>
            <span className="pb-3 text-2xl font-medium">dari 100</span>
          </p>
        </section>

        <div className="flex flex-col gap-5">
          <section className={`${CARD} grid grid-cols-3 gap-4 lg:grid-cols-1 lg:gap-5`}>
            {data.groups.map((g) => (
              <div key={g.id} className="flex flex-col items-center gap-1 lg:flex-row lg:justify-between">
                <span className="text-base font-semibold text-muted">{g.label}</span>
                <span className="flex flex-col items-center gap-1 lg:flex-row lg:gap-3">
                  <span className="font-display text-5xl font-extrabold tracking-tight text-ink">{g.score}</span>
                  <DeltaPill delta={g.delta} />
                </span>
              </div>
            ))}
          </section>
          <section className={CARD}>
            <h2 className="text-base font-semibold text-muted">Catatan penguji</h2>
            <p className="mt-2 font-serif text-xl leading-snug text-ink italic">{data.examinerNote}</p>
          </section>
        </div>
      </div>

      {/* Kenapa skornya segini */}
      <section className={`${CARD} flex flex-col gap-4`}>
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Kenapa {data.total}?</h2>
        <p className="text-base text-muted">{data.whySubtitle}</p>
        {whyTable ? (
          <table className="w-full text-left text-sm">
            <thead className="text-muted">
              <tr>
                <th className="py-2 font-medium">Kelompok</th>
                <th className="py-2 font-medium">Skor</th>
                <th className="py-2 font-medium">Bobot</th>
                <th className="py-2 font-medium">Kontribusi</th>
              </tr>
            </thead>
            <tbody>
              {data.groups.map((g) => (
                <tr key={g.id} className="border-t border-warm-border">
                  <td className="py-2 font-semibold">{g.label}</td>
                  <td className="py-2">{g.score}</td>
                  <td className="py-2">{Math.round(g.weight * 100)}%</td>
                  <td className="py-2">{fmt1(g.score * g.weight)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="flex flex-col gap-2 sm:flex-row sm:gap-2">
            {data.groups.map((g) => (
              <div key={g.id} className="flex min-w-0 flex-col gap-2" style={{ flexGrow: g.weight, flexBasis: 0 }}>
                <span className="block h-6 overflow-hidden rounded-xl bg-[#E8ECF5]">
                  <span className="block h-full bg-navy" style={{ width: `${g.score}%` }} />
                </span>
                <span className="text-sm font-medium text-muted">
                  {g.label} {g.score} × {Math.round(g.weight * 100)}% = {fmt1(g.score * g.weight)}
                </span>
              </div>
            ))}
          </div>
        )}
        <TableToggle asTable={whyTable} onToggle={() => setWhyTable((v) => !v)} />
      </section>

      <ReportTimeline data={data.timeline} />
      <ReportAspects aspects={data.aspects} />
      <ReportQaTurns {...data.qa} />

      {/* Saran latihan berikutnya */}
      <section aria-labelledby="saran-heading" className="flex flex-col gap-4">
        <h2 id="saran-heading" className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Buat latihan berikutnya
        </h2>
        <ol className="grid gap-5 md:grid-cols-3">
          {data.advice.map((a, i) => (
            <li key={i} className={`${CARD} flex flex-col items-start gap-3`}>
              <span className="font-display text-6xl leading-none font-extrabold text-rust">{String(i + 1).padStart(2, "0")}</span>
              <p className="text-lg font-semibold text-ink">{a.text}</p>
              <Chip href={a.chip.href}>{a.chip.label}</Chip>
            </li>
          ))}
        </ol>
      </section>

      {/* Transkrip */}
      <section aria-labelledby="transkrip-heading" className="flex flex-col gap-4">
        <h2 id="transkrip-heading" className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Transkrip
        </h2>
        <Accordion title="Presentasi" defaultOpen>
          <ol className="flex flex-col gap-4">
            {data.transcript.presentation.map((line) => (
              <li key={line.atMs} className="grid gap-1 sm:grid-cols-[5rem_1fr] sm:gap-6">
                <span className="text-sm font-semibold text-muted tabular-nums">{mmss(line.atMs)}</span>
                <p className="text-base text-ink">
                  <Highlighted text={line.text} words={data.transcript.fillerWords} />
                </p>
              </li>
            ))}
          </ol>
        </Accordion>
        <Accordion title="Tanya jawab">
          <ol className="flex flex-col gap-5">
            {data.transcript.qa.map((t, i) => (
              <li key={i} className="flex flex-col gap-1">
                <p className="font-semibold text-ink">Penguji: {t.question}</p>
                <p className="text-ink">
                  Kamu:{" "}
                  {t.answer ? <Highlighted text={t.answer} words={data.transcript.fillerWords} /> : <span className="text-muted">(tidak terjawab)</span>}
                </p>
              </li>
            ))}
          </ol>
        </Accordion>
      </section>

      {/* Penutup */}
      <footer className="flex flex-col gap-6 pb-8">
        <div className="flex flex-col gap-1">
          <p className="flex items-center gap-3 text-base font-semibold text-ink">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 shrink-0 text-navy">
              <rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" fill="none" stroke="currentColor" strokeWidth="1.8" />
            </svg>
            Rekaman suaramu sudah dihapus. Skor tersimpan di profil.
          </p>
          <p className="text-sm text-muted">{data.disclaimer}</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/latihan" className="inline-flex min-h-[52px] items-center rounded-full bg-navy px-8 text-base font-semibold text-white hover:bg-navy-dark">
            Latihan lagi
          </Link>
          <Link
            href="/profil"
            className="inline-flex min-h-[52px] items-center rounded-full border-[1.5px] border-navy px-8 text-base font-semibold text-navy hover:bg-[#E8ECF5]"
          >
            Lihat di profil
          </Link>
          {onDeleteSession && (
            <button
              type="button"
              onClick={() => {
                setDeleteError(null);
                setDialogOpen(true);
              }}
              className="inline-flex min-h-11 items-center gap-2 px-3 text-base font-semibold text-[#B3261E] hover:underline"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
                <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Hapus sesi ini
            </button>
          )}
        </div>
      </footer>

      <DeleteSessionDialog
        open={dialogOpen}
        busy={busy}
        error={deleteError}
        onCancel={() => !busy && setDialogOpen(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
