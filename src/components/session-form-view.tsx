"use client";

import { useState, type FormEvent, type ReactNode } from "react";

import type { Option, SessionFormViewProps } from "@/components/types";

// Desain dari tim frontend (form bernomor + ringkasan); isi dan aturan isian mengikuti main.
const SAMPLE_NAME = "contoh-deck.pdf";

const INPUT =
  "min-h-12 rounded-2xl border-[1.5px] border-warm-border bg-white px-4 text-[0.9375rem] text-ink focus:border-navy focus:outline-3 focus:outline-navy/20 disabled:cursor-not-allowed disabled:bg-transparent disabled:text-muted";

function Select(props: React.ComponentProps<"select">) {
  return (
    <span className="relative block">
      <select {...props} className={`${INPUT} w-full appearance-none pr-12`} />
      <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-navy">
        <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

function Section({
  n,
  title,
  htmlFor,
  enabled,
  done = false,
  children,
}: {
  n: string;
  title: string;
  htmlFor?: string;
  enabled: boolean;
  /** Bagian sudah terisi: nomor berganti tanda centang. */
  done?: boolean;
  children: ReactNode;
}) {
  return (
    <fieldset
      disabled={!enabled}
      style={{ animationDelay: `${(Number(n) - 1) * 50}ms` }}
      className={`animate-fade-up grid grid-cols-[2.25rem_minmax(0,1fr)] items-center gap-x-3 gap-y-3 rounded-[24px] p-5 transition-colors duration-300 sm:grid-cols-[3.5rem_minmax(0,1fr)] sm:items-start sm:gap-x-3 sm:p-6 ${
        enabled ? "bg-white" : "bg-white/50"
      } ${done && enabled ? "ring-1 ring-[#2F6B3A]/15" : ""}`}
    >
      {/* Di HP nomor sejajar judul agar isian memakai lebar penuh; di layar lebar nomor jadi kolom kiri. */}
      {done ? (
        <span aria-hidden="true" className="animate-pop-in grid size-8 place-items-center rounded-full bg-[#E3EFE3] text-[#2F6B3A] sm:row-span-2 sm:size-10">
          <svg viewBox="0 0 24 24" className="size-5 sm:size-6">
            <path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      ) : (
        <span aria-hidden="true" className={`font-display text-xl leading-none font-extrabold sm:row-span-2 sm:text-3xl ${enabled ? "text-rust" : "text-rust/50"}`}>
          {n}
        </span>
      )}
      <label htmlFor={htmlFor} className={`flex min-w-0 items-center justify-between gap-2 font-display text-base font-extrabold tracking-tight sm:text-xl ${enabled ? "text-ink" : "text-muted"}`}>
        {title}
        {!enabled && (
          <svg role="img" aria-label="Terkunci" viewBox="0 0 24 24" className="size-5 shrink-0 text-muted">
            <rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" fill="none" stroke="currentColor" strokeWidth="1.8" />
          </svg>
        )}
      </label>
      <div className="col-span-2 flex min-w-0 flex-col gap-4 sm:col-span-1 sm:col-start-2">{children}</div>
    </fieldset>
  );
}

const label = (list: Option[], id: string) => list.find((o) => o.id === id)?.label;

export function SessionFormView({
  eventTypes,
  roles,
  themes,
  values,
  locked,
  busy,
  canSubmit,
  error,
  fileName,
  sampleHref,
  onUseSample,
  onChange,
  onFileChange,
  onSubmit,
}: SessionFormViewProps) {
  const [dragging, setDragging] = useState(false);
  const allowed = eventTypes.find((e) => e.id === values.eventType)?.allowed_roles ?? [];
  const duration = Number(values.minutes);
  const durationValid = Number.isInteger(duration) && duration >= 1 && duration <= 15;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (canSubmit && !busy) onSubmit();
  }

  const filled = [values.eventType, values.role, values.theme, durationValid, fileName].filter(Boolean).length;
  const summary: [string, string | undefined][] = [
    ["Jenis acara", label(eventTypes, values.eventType)],
    ["Role penguji", label(roles, values.role)],
    ["Tema", label(themes, values.theme)],
    ["Durasi", durationValid ? `${duration} menit` : undefined],
    ["Deck", fileName ?? undefined],
  ];

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Siapkan latihanmu.</h1>
        <p className="mt-1.5 text-base text-muted">Isi berurutan, lima bagian.</p>
      </header>

    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <form onSubmit={submit} className="flex flex-col gap-4">
        <Section n="01" title="Jenis acara" htmlFor="f-acara" enabled={!locked} done={!!values.eventType}>
          <Select id="f-acara" value={values.eventType} onChange={(e) => onChange("eventType", e.target.value)} required>
            <option value="">Pilih jenis acara</option>
            {eventTypes.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </Select>
        </Section>

        <Section n="02" title="Role penguji" htmlFor="f-role" enabled={!locked && !!values.eventType} done={!!values.role}>
          <Select id="f-role" value={values.role} onChange={(e) => onChange("role", e.target.value)} required>
            <option value="">{values.eventType ? "Pilih role" : "Pilih jenis acara dulu"}</option>
            {roles
              .filter((o) => allowed.includes(o.id))
              .map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
          </Select>
        </Section>

        <Section n="03" title="Tema" htmlFor="f-tema" enabled={!locked} done={!!values.theme}>
          <Select id="f-tema" value={values.theme} onChange={(e) => onChange("theme", e.target.value)} required>
            <option value="">Pilih tema</option>
            {themes.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </Select>
        </Section>

        <Section n="04" title="Durasi latihan" htmlFor="f-durasi" enabled={!locked} done={durationValid}>
          <div className="flex items-center gap-4">
            <input
              id="f-durasi"
              className={`${INPUT} w-40`}
              type="number"
              inputMode="numeric"
              min={1}
              max={15}
              step={1}
              value={values.minutes}
              onChange={(e) => onChange("minutes", e.target.value)}
              required
            />
            <span className="text-base font-semibold text-muted">menit, 1–15</span>
          </div>
        </Section>

        <Section n="05" title="Deck" htmlFor="f-deck" enabled done={!!fileName}>
          <label
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              onFileChange(e.dataTransfer.files[0] ?? null);
            }}
            className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-[24px] border-[1.5px] px-6 py-6 text-center transition ${
              dragging ? "min-h-32 border-navy bg-navy-tint" : fileName ? "border-warm-border bg-cream" : "min-h-32 border-dashed border-warm-border hover:bg-cream"
            }`}
          >
            {fileName ? (
              <>
                <span className="flex max-w-full items-center gap-2">
                  <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-xl bg-rust text-[0.65rem] font-bold text-white">PDF</span>
                  <span className="truncate text-base font-semibold text-ink">{fileName}</span>
                </span>
                <span className="text-sm font-semibold text-navy underline underline-offset-4">Ganti file</span>
              </>
            ) : (
              <>
                <svg aria-hidden="true" viewBox="0 0 24 24" className="size-7 text-muted">
                  <path d="M12 16V4m0 0l-5 5m5-5l5 5M5 20h14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="text-base font-semibold text-ink">Tarik PDF ke sini atau pilih file</span>
              </>
            )}
            <span className="text-sm text-muted">PDF, maksimal 20 MB dan 40 slide</span>
            <input
              id="f-deck"
              type="file"
              accept="application/pdf,.pdf"
              className="sr-only"
              onChange={(e) => onFileChange(e.target.files?.[0] ?? null)}
            />
          </label>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onUseSample}
              className="press inline-flex min-h-11 items-center rounded-full border-[1.5px] border-navy px-5 text-sm font-semibold text-navy hover:bg-navy-tint"
            >
              Pakai deck contoh
            </button>
            <a href={sampleHref} download className="min-h-11 py-2.5 text-sm font-semibold text-navy underline underline-offset-4">
              Unduh deck contoh
            </a>
          </div>
          {fileName === SAMPLE_NAME && (
            <p role="status" className="text-sm text-ink">
              Deck contoh dipilih (data karangan). Cocok dicoba dengan Lomba, Juri lomba, tema Teknik.
            </p>
          )}

          <p className="rounded-2xl bg-butter px-5 py-3 text-sm font-semibold text-ink">Jangan unggah materi rahasia atau data pribadi.</p>
        </Section>

        {error && (
          <p role="alert" className="rounded-[20px] bg-[#F7E0DE] px-5 py-3 text-base text-[#7a1a14]">
            {error}
          </p>
        )}

        {/* Di HP tombol menempel di bawah layar, dengan jumlah bagian yang sudah terisi. */}
        <div className="sticky bottom-0 z-10 -mx-(--page-gutter) flex flex-col gap-2 border-t border-warm-border bg-cream/95 px-(--page-gutter) pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
          <p className="text-center text-sm font-semibold text-muted lg:hidden">{filled} dari 5 bagian terisi</p>
          <button
            type="submit"
            disabled={!canSubmit || busy}
            aria-busy={busy}
            className="press inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-navy text-base font-semibold text-white hover:bg-navy-dark disabled:cursor-not-allowed disabled:bg-[#E3DDD0] disabled:text-muted"
          >
            {busy && (
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5 animate-spin">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2.5" />
                <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            )}
            {busy ? "Memeriksa deck..." : "Periksa deck"}
          </button>
        </div>
      </form>

      <aside aria-label="Ringkasan" className="animate-fade-up hidden rounded-[24px] bg-butter p-6 lg:sticky lg:top-6 lg:block">
        <h2 className="font-display text-xl font-extrabold tracking-tight text-ink sm:text-2xl">Ringkasan</h2>
        <dl className="mt-4 flex flex-col gap-4">
          {summary.map(([k, v]) => (
            <div key={k}>
              <dt className="text-sm font-medium text-muted">{k}</dt>
              <dd className="text-base font-bold break-words text-ink">{v ?? "–"}</dd>
            </div>
          ))}
        </dl>
      </aside>
    </div>
    </div>
  );
}
