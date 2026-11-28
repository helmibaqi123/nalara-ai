"use client";

import { useEffect, useId, useRef, useState } from "react";

import { Spinner } from "@/components/loading";
import type { PracticeViewProps } from "@/components/types";
import { formatDate } from "@/lib/practice-name";

const PRIMARY =
  "press inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-navy px-6 text-sm font-semibold text-white transition hover:bg-navy-dark disabled:cursor-not-allowed disabled:opacity-60";
const SECONDARY =
  "press inline-flex min-h-10 items-center justify-center rounded-full border border-warm-border bg-white px-4 text-sm font-semibold text-navy transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-50";

export function PracticeView(props: PracticeViewProps) {
  const { practice, selectedSessionId, editing, saving } = props;
  const selectedAttempt = practice.attempts.find((item) => item.session_id === selectedSessionId) ?? practice.attempts[0];
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <section className="flex flex-col gap-6 break-words">
      <header className="flex flex-col gap-5 border-b border-warm-border pb-6">
        {editing ? (
          <form
            className="animate-pop-in flex flex-col gap-3 rounded-2xl border border-warm-border bg-white p-4 sm:p-5"
            onSubmit={(event) => {
              event.preventDefault();
              props.onSaveName();
            }}
          >
            <label htmlFor="ubah-nama" className="text-sm font-semibold text-ink">
              Nama latihan
            </label>
            <input
              id="ubah-nama"
              className="min-h-11 rounded-xl border-[1.5px] border-warm-border bg-white px-4 text-base text-ink focus:border-navy focus:outline-3 focus:outline-navy/20"
              value={props.nameDraft}
              maxLength={80}
              onChange={(e) => props.onNameDraftChange(e.target.value)}
              autoFocus
              required
            />
            <div className="flex flex-wrap gap-2.5">
              <button type="submit" aria-busy={saving} className={PRIMARY} disabled={saving || !props.nameDraft.trim()}>
                {saving && <Spinner size="sm" />}
                <span>{saving ? "Menyimpan..." : "Simpan nama"}</span>
              </button>
              <button type="button" className={SECONDARY} disabled={saving} onClick={props.onCancelEdit}>
                Batal
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-8">
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                {props.name}
              </h1>
              <p className="mt-1.5 text-sm text-muted sm:text-base">
                {props.settings}
                {selectedAttempt && ` · ${formatDate(selectedAttempt.created_at)}`}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button type="button" className={PRIMARY} onClick={props.onRepeat}>
                Ulangi latihan ini
              </button>

              <div ref={menuRef} className="relative">
                <button
                  ref={triggerRef}
                  type="button"
                  disabled={saving}
                  aria-label="Opsi lainnya"
                  title="Opsi lainnya"
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  aria-controls={menuId}
                  onClick={() => setMenuOpen((prev) => !prev)}
                  className="press inline-flex size-10 items-center justify-center rounded-xl text-muted transition hover:bg-navy-tint/55 hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-current">
                    <circle cx="12" cy="5.5" r="1.6" />
                    <circle cx="12" cy="12" r="1.6" />
                    <circle cx="12" cy="18.5" r="1.6" />
                  </svg>
                </button>

                {menuOpen && (
                  <div
                    id={menuId}
                    role="menu"
                    aria-label="Aksi latihan"
                    className="animate-pop-in absolute top-full right-0 z-20 mt-2 w-48 rounded-2xl border border-warm-border bg-white p-1.5 shadow-[0_12px_32px_rgba(30,36,51,0.12)]"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      disabled={saving}
                      onClick={() => {
                        setMenuOpen(false);
                        props.onEditName();
                      }}
                      className="flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm font-semibold text-ink transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-navy"
                    >
                      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 text-navy">
                        <path
                          d="M15.2 5.2 18.8 8.8M4 20h4.2L19.6 8.6a1.5 1.5 0 0 0 0-2.1l-2.1-2.1a1.5 1.5 0 0 0-2.1 0L4 15.8V20Z"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.75"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <span>Ubah nama</span>
                    </button>

                    <div role="separator" className="my-1 border-t border-warm-border/75" />

                    <button
                      type="button"
                      role="menuitem"
                      disabled={saving}
                      onClick={() => {
                        setMenuOpen(false);
                        props.onDelete();
                      }}
                      className="flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm font-semibold text-[#B3261E] transition hover:bg-[#F7E0DE]/70 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-navy"
                    >
                      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4">
                        <path
                          d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"
                          stroke="currentColor"
                          strokeWidth="1.75"
                          fill="none"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <span>Hapus latihan</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {props.error && (
          <p role="alert" className="rounded-2xl bg-[#F7E0DE] px-4 py-2.5 text-sm text-[#7a1a14]">
            {props.error}
          </p>
        )}

        {practice.attempts.length > 1 && (
          <div role="group" aria-label="Pilih percobaan" className="flex gap-2 overflow-x-auto pt-1">
            {practice.attempts.map((attempt) => {
              const selected = attempt.session_id === selectedSessionId;
              const score = attempt.status === "completed" ? Math.round(attempt.total_score ?? 0) : "belum selesai";
              return (
                <button
                  key={attempt.session_id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => props.onSelectAttempt(attempt.session_id)}
                  className={`press inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-1.5 text-sm transition ${
                    selected
                      ? "border-navy bg-navy font-semibold text-white"
                      : "border-warm-border bg-white font-medium text-ink hover:border-navy/40"
                  }`}
                >
                  <span className="tabular-nums">
                    Percobaan {attempt.number} · {score}
                  </span>
                  <span className={`text-xs ${selected ? "text-white/80" : "text-muted"}`}>
                    {formatDate(attempt.created_at)}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </header>

      <div>{props.children}</div>
    </section>
  );
}
