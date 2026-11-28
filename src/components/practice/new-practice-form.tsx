"use client";

import { useState, type FormEvent, type ReactNode } from "react";

type Option = { id: string; label: string; description?: string };

// ponytail: contoh pertanyaan sama dengan section "Pilih pengujimu" di landing; pindah ke modul-penilaian kalau mau diatur dari JSON.
const EXAMPLE_QUESTION: Record<string, string> = {
  dosen: "Mengapa Saudara memilih uji-t, bukan ANOVA?",
  juri: "Apa bedanya karya ini dengan yang sudah ada?",
  profesional: "Berapa biaya menjalankan ini di satu kampus?",
  teman_sebaya: "Bisa kasih contoh sederhananya?",
};

const MAX_BYTES = 20 * 1024 * 1024;

/** Cek cepat saat file dipilih; pemeriksaan isi PDF tetap di extractDeck. */
export function deckFileError(file: File): string | null {
  const name = file.name.toLowerCase();
  if (name.endsWith(".ppt") || name.endsWith(".pptx")) return "PowerPoint belum bisa. Ekspor ke PDF dulu: File → Export → PDF.";
  if (!name.endsWith(".pdf")) return "File harus PDF.";
  if (file.size > MAX_BYTES) return "Ukurannya lebih dari 20 MB. Kompres gambar lalu ekspor ulang.";
  return null;
}

const mb = (bytes: number) => `${(bytes / 1024 / 1024).toLocaleString("id-ID", { maximumFractionDigits: 1 })} MB`;

export type NewPracticeValues = {
  eventType: string;
  role: string;
  theme: string;
  minutes: string;
  rubric: string;
  file: File | null;
};

type Props = {
  eventTypes: (Option & { allowed_roles: string[] })[];
  roles: Option[];
  themes: Option[];
  values: NewPracticeValues;
  onChange: (patch: Partial<NewPracticeValues>) => void;
  onSubmit: () => void;
  busy?: boolean;
  /** Field 01–04 dikunci setelah sesi dibuat. */
  locked?: boolean;
  /** Sedang membaca deck: tampilkan progres di kotak deck. */
  readingProgress?: number | null;
  sampleHref?: string;
  onUseSample?: () => void;
};

const INPUT =
  "min-h-[52px] rounded-2xl border-[1.5px] border-warm-border bg-white px-5 text-base text-ink focus:border-navy focus:outline-3 focus:outline-navy/20 disabled:cursor-not-allowed disabled:bg-transparent disabled:text-muted";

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

function Section({ n, title, enabled, children }: { n: string; title: string; enabled: boolean; children: ReactNode }) {
  return (
    <fieldset
      aria-label={title}
      disabled={!enabled}
      className={`grid grid-cols-[3.5rem_1fr] gap-x-4 rounded-[28px] p-6 sm:grid-cols-[5rem_1fr] sm:p-8 ${enabled ? "bg-white" : "bg-white/50"}`}
    >
      <span className={`font-display text-4xl leading-none font-extrabold sm:text-5xl ${enabled ? "text-rust" : "text-rust/50"}`}>{n}</span>
      <div className="flex min-w-0 flex-col gap-4">
        <h2 className={`flex items-center justify-between font-display text-2xl font-extrabold tracking-tight sm:text-3xl ${enabled ? "text-ink" : "text-muted"}`}>
          {title}
          {!enabled && (
            <svg role="img" aria-label="Terkunci" viewBox="0 0 24 24" className="size-6 text-muted">
              <rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" fill="none" stroke="currentColor" strokeWidth="1.8" />
            </svg>
          )}
        </h2>
        {children}
      </div>
    </fieldset>
  );
}

export function NewPracticeForm({ eventTypes, roles, themes, values, onChange, onSubmit, busy = false, locked = false, readingProgress = null, sampleHref, onUseSample }: Props) {
  const [dragging, setDragging] = useState(false);
  const [fileError, setFileError] = useState<{ name: string; message: string } | null>(null);

  const allowed = eventTypes.find((e) => e.id === values.eventType)?.allowed_roles ?? [];
  const duration = Number(values.minutes);
  const durationValid = Number.isInteger(duration) && duration >= 1 && duration <= 15;
  const eventComplete = eventTypes.some((item) => item.id === values.eventType);
  const roleComplete = eventComplete && allowed.includes(values.role) && roles.some((item) => item.id === values.role);
  const themeComplete = roleComplete && themes.some((item) => item.id === values.theme);
  const settingsComplete = themeComplete && durationValid;
  const ready = settingsComplete && values.file !== null;
  const label = (list: Option[], id: string) => list.find((o) => o.id === id)?.label;

  function pickFile(file: File | undefined) {
    if (!settingsComplete || !file) return;
    const message = deckFileError(file);
    setFileError(message ? { name: file.name, message } : null);
    onChange({ file: message ? null : file });
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (ready && !busy) onSubmit();
  }

  const summary: [string, string | undefined][] = [
    ["Acara", label(eventTypes, values.eventType)],
    ["Penguji", label(roles, values.role)],
    ["Tema", label(themes, values.theme)],
    ["Durasi", durationValid ? `${duration} menit` : undefined],
    ["Deck", readingProgress !== null ? "Membaca deck..." : values.file?.name],
  ];

  return (
    <div className="flex flex-col gap-8">
      <header>
        <h1 className="font-display text-5xl font-extrabold tracking-tight text-ink sm:text-6xl">Siapin latihanmu.</h1>
        <p className="mt-2 text-lg text-muted">Isi berurutan, cuma 5 bagian.</p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <form onSubmit={submit} className="flex flex-col gap-4">
          <Section n="01" title="Jenis acara" enabled={!locked}>
            <Select
              aria-label="Jenis acara"
              value={values.eventType}
              onChange={(e) => {
                const choices = eventTypes.find((i) => i.id === e.target.value)?.allowed_roles ?? [];
                onChange({ eventType: e.target.value, role: choices.length === 1 ? choices[0] : "" });
              }}
              required
            >
              <option value="">Pilih jenis acara</option>
              {eventTypes.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </Select>
          </Section>

          <Section n="02" title="Penguji" enabled={!locked && eventComplete}>
            <Select aria-label="Penguji" value={values.role} onChange={(e) => onChange({ role: e.target.value })} required>
              <option value="">Pilih penguji</option>
              {roles
                .filter((o) => allowed.includes(o.id))
                .map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
            </Select>
            {values.role && EXAMPLE_QUESTION[values.role] && (
              <p className="self-start rounded-xl bg-[#E8ECF5] px-4 py-2 text-sm font-semibold text-navy">
                Contoh pertanyaan: “{EXAMPLE_QUESTION[values.role]}”
              </p>
            )}
          </Section>

          <Section n="03" title="Tema" enabled={!locked && roleComplete}>
            <Select aria-label="Tema" value={values.theme} onChange={(e) => onChange({ theme: e.target.value })} required>
              <option value="">Pilih tema</option>
              {themes.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </Select>
          </Section>

          <Section n="04" title="Durasi presentasi" enabled={!locked && themeComplete}>
            <label className="flex items-center gap-4">
              <input
                aria-label="Durasi presentasi dalam menit"
                className={`${INPUT} w-40`}
                type="number"
                inputMode="numeric"
                min={1}
                max={15}
                step={1}
                placeholder="mis. 7"
                value={values.minutes}
                onChange={(e) => onChange({ minutes: e.target.value })}
                required
              />
              <span className="text-base font-semibold text-muted">menit</span>
            </label>

          </Section>

          <Section n="05" title="Deck" enabled={settingsComplete}>
            {readingProgress !== null && values.file ? (
              <div role="status" className="flex flex-col gap-3 rounded-[24px] border-[1.5px] border-dashed border-warm-border px-8 py-6">
                <p className="text-base font-semibold text-ink">{values.file.name}</p>
                <span className="h-2 overflow-hidden rounded-full bg-[#E3DDD0]">
                  <span className="block h-full rounded-full bg-navy transition-[width]" style={{ width: `${Math.round(readingProgress * 100)}%` }} />
                </span>
                <p className="text-sm text-muted">Membaca deck...</p>
              </div>
            ) : values.file ? (
              <div className="flex items-center justify-between gap-4 rounded-[24px] border-[1.5px] border-warm-border bg-cream px-8 py-6">
                <p className="min-w-0 truncate text-base font-semibold text-ink">
                  {values.file.name} · {mb(values.file.size)}
                </p>
                <label className="shrink-0 cursor-pointer text-base font-semibold text-navy underline underline-offset-4">
                  Ganti
                  <input type="file" accept="application/pdf,.pdf" className="sr-only" onChange={(e) => pickFile(e.target.files?.[0])} />
                </label>
              </div>
            ) : (
              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  if (!settingsComplete) return;
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  pickFile(e.dataTransfer.files[0]);
                }}
                className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-[24px] border-[1.5px] px-6 text-center transition has-[:disabled]:cursor-not-allowed ${
                  !settingsComplete ? "min-h-40 cursor-not-allowed border-dashed border-warm-border text-muted" : dragging ? "min-h-32 border-navy bg-[#E8ECF5]" : "min-h-40 border-dashed border-warm-border hover:bg-cream"
                }`}
              >
                {dragging ? (
                  <span className="font-display text-3xl font-extrabold text-navy">Lepas di sini</span>
                ) : (
                  <>
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-7 text-muted">
                      <path d="M12 16V4m0 0l-5 5m5-5l5 5M5 20h14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span className="text-lg font-semibold text-ink">Tarik PDF ke sini atau pilih file</span>
                    <span className="text-sm text-muted">Maks. 20 MB, 40 slide</span>
                  </>
                )}
                <input type="file" accept="application/pdf,.pdf" className="sr-only" onChange={(e) => pickFile(e.target.files?.[0])} />
              </label>
            )}

            {fileError && (
              <div role="alert" className="flex items-center gap-4 rounded-[24px] border-[1.5px] border-rust bg-[#F6EAE4] px-6 py-5">
                <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-rust font-bold text-white">
                  !
                </span>
                <div>
                  <p className="font-bold text-ink">{fileError.name}</p>
                  <p className="text-rust">{fileError.message}</p>
                </div>
              </div>
            )}

            {sampleHref && onUseSample && (
              <div className="flex flex-col gap-2 text-sm text-muted">
                <div className="flex flex-wrap gap-4">
                  <button type="button" disabled={busy} onClick={onUseSample} className="min-h-11 font-semibold text-navy underline disabled:opacity-50">Pakai deck contoh</button>
                  <a href={settingsComplete ? sampleHref : undefined} aria-disabled={!settingsComplete} tabIndex={settingsComplete ? undefined : -1} download className="inline-flex min-h-11 items-center font-semibold text-navy underline aria-disabled:cursor-not-allowed aria-disabled:text-muted">Unduh PDF contoh</a>
                </div>
                <p>Deck contoh adalah materi fiktif untuk mencoba alur latihan. Nama file terpilih: {values.file?.name ?? "Belum dipilih"}.</p>
              </div>
            )}
            <p className="rounded-2xl bg-butter px-5 py-3 text-sm font-semibold text-ink">
              Jangan upload materi rahasia atau yang belum boleh dibagikan ya.
            </p>
          </Section>

          <button
            type="submit"
            disabled={!ready || busy}
            className="min-h-14 rounded-full bg-navy text-lg font-semibold text-white transition hover:bg-navy-dark disabled:cursor-not-allowed disabled:bg-[#E3DDD0] disabled:text-muted"
          >
            {busy ? "Memeriksa deck..." : "Periksa deck"}
          </button>
        </form>

        <aside aria-label="Ringkasan" className="rounded-[28px] bg-butter p-8 lg:sticky lg:top-6">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-ink">Ringkasan</h2>
          <dl className="mt-4 flex flex-col gap-4">
            {summary.map(([k, v]) => (
              <div key={k}>
                <dt className="text-sm font-medium text-muted">{k}</dt>
                <dd className="truncate text-lg font-bold text-ink">{v ?? "–"}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </div>
  );
}
