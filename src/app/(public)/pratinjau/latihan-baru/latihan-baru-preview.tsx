"use client";

import { type ComponentProps, useState } from "react";

import { AppNavbar } from "@/components/dashboard/app-navbar";
import { NewPracticeForm, type NewPracticeValues } from "@/components/practice/new-practice-form";

type Props = Pick<ComponentProps<typeof NewPracticeForm>, "eventTypes" | "roles" | "themes">;

const EMPTY: NewPracticeValues = { eventType: "", role: "", theme: "", minutes: "", rubric: "", file: null };

export function LatihanBaruPreview(props: Props) {
  const filled: NewPracticeValues = {
    eventType: props.eventTypes[0]?.id ?? "",
    role: props.eventTypes[0]?.allowed_roles[0] ?? "",
    theme: props.themes[0]?.id ?? "",
    minutes: "7",
    rubric: "",
    file: new File([new Uint8Array(3_355_443)], "proposal-lomba.pdf", { type: "application/pdf" }),
  };
  const MODES = {
    awal: { values: EMPTY, reading: null },
    lengkap: { values: filled, reading: null },
    "membaca deck": { values: filled, reading: 0.45 },
  } as const;

  const [mode, setMode] = useState<keyof typeof MODES>("awal");
  const [values, setValues] = useState<NewPracticeValues>(EMPTY);

  return (
    <div className="min-h-dvh bg-cream text-ink">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-warm-border bg-white px-5 py-2.5 text-xs">
        <span className="font-semibold">Pratinjau Latihan baru (tarik file .pptx atau &gt;20 MB untuk lihat error):</span>
        <div className="flex gap-1.5">
          {(Object.keys(MODES) as (keyof typeof MODES)[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setValues(MODES[m].values);
              }}
              className={`rounded-lg border px-2.5 py-1 font-medium ${mode === m ? "border-navy bg-navy text-white" : "border-warm-border"}`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>
      <AppNavbar activePath="/latihan" />
      <main className="mx-auto w-[min(var(--content-width),calc(100%-var(--page-gutter)*2))] py-8 sm:py-10">
        <NewPracticeForm
          {...props}
          values={values}
          onChange={(patch) => setValues((v) => ({ ...v, ...patch }))}
          onSubmit={() => setMode("membaca deck")}
          readingProgress={MODES[mode].reading}
        />
      </main>
    </div>
  );
}
