"use client";

import { useId, useState, type FormEvent } from "react";

import { StepIndicator } from "@/components/auth-split-layout";

export type ProfileSetupInput = { displayName: string; institution: string; studyProgram: string };

type Props = {
  busy?: boolean;
  /** Error dari server (mis. gagal simpan). Validasi nama kosong ditangani di sini. */
  error?: string | null;
  onSubmit: (input: ProfileSetupInput) => void;
};

const INPUT =
  "min-h-14 w-full rounded-2xl border-[1.5px] bg-white px-5 text-base text-ink placeholder:text-muted/70 focus:outline-3 focus:outline-navy/20";

/** Langkah 3: nama tampilan wajib, institusi & prodi opsional. */
export function ProfileSetupView({ busy = false, error = null, onSubmit }: Props) {
  const id = useId();
  const [nameError, setNameError] = useState(false);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = new FormData(e.currentTarget);
    const input = {
      displayName: String(form.get("displayName") ?? "").trim(),
      institution: String(form.get("institution") ?? "").trim(),
      studyProgram: String(form.get("studyProgram") ?? "").trim(),
    };
    setNameError(!input.displayName);
    if (input.displayName) onSubmit(input);
  }

  const optional = <span className="ml-2 font-normal text-muted">(opsional)</span>;

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <header className="flex flex-col gap-3">
        <StepIndicator step={3} />
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">Kenalan dulu.</h1>
        <p className="text-base text-muted sm:text-lg">Biar laporanmu lebih personal.</p>
      </header>

      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-name`} className="text-sm font-semibold text-ink">
          Nama tampilan
        </label>
        <input
          id={`${id}-name`}
          name="displayName"
          autoComplete="name"
          maxLength={80}
          placeholder="mis. Rina Aprilia"
          aria-invalid={nameError}
          aria-describedby={nameError ? `${id}-name-error` : undefined}
          onChange={() => nameError && setNameError(false)}
          className={`${INPUT} ${nameError ? "border-[#B3261E]" : "border-warm-border focus:border-navy"}`}
        />
        {nameError && (
          <p id={`${id}-name-error`} className="flex items-center gap-2 text-sm font-semibold text-[#B3261E]">
            <span aria-hidden="true" className="grid size-5 place-items-center rounded-full bg-[#B3261E] text-xs text-white">
              !
            </span>
            Isi nama tampilan dulu, ya.
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-inst`} className="text-sm font-semibold text-ink">
          Institusi{optional}
        </label>
        <input id={`${id}-inst`} name="institution" maxLength={120} placeholder="mis. Universitas Negeri Jakarta" className={`${INPUT} border-warm-border focus:border-navy`} />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-prodi`} className="text-sm font-semibold text-ink">
          Program studi{optional}
        </label>
        <input id={`${id}-prodi`} name="studyProgram" maxLength={120} placeholder="mis. Teknik Informatika" className={`${INPUT} border-warm-border focus:border-navy`} />
      </div>

      {error && (
        <p role="alert" className="rounded-2xl bg-[#F7E0DE] px-4 py-3 text-sm text-[#7a1a14]">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="min-h-14 w-full rounded-full bg-navy text-base font-semibold text-white transition hover:bg-navy-dark disabled:opacity-60"
      >
        {busy ? "Menyimpan..." : "Simpan & lanjut"}
      </button>
    </form>
  );
}
