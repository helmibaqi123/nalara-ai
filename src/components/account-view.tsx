"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

import { Spinner, startNavigationProgress } from "@/components/loading";
import { PageTitleView } from "@/components/page-title-view";
import type { AccountViewProps } from "@/components/types";
import { useCountUp } from "@/components/use-count-up";

function initials(name: string, email: string): string {
  const source = name.trim() || email.trim() || "U";
  const parts = source.split(/\s+/).filter(Boolean);
  return (parts.length >= 2 ? `${parts[0][0]}${parts[1][0]}` : source.slice(0, 2)).toUpperCase();
}

const ChevronRight = ({ className = "" }: { className?: string }) => (
  <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className={`size-[18px] shrink-0 ${className}`}>
    <path d="M7.5 5 12.5 10l-5 5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ArrowRight = () => (
  <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-4 shrink-0">
    <path d="M4.5 10h11m-4.5-4.5 4.5 4.5-4.5 4.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PrivacyIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5 shrink-0">
    <path
      d="M12 3.5 5 6.5v5.3c0 4.3 2.9 8.1 7 9.2 4.1-1.1 7-4.9 7-9.2V6.5l-7-3Z"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    <path d="m9.5 12 1.8 1.8 3.5-3.6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const LogoutIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5 shrink-0">
    <path
      d="M15 7.5V6a2 2 0 0 0-2-2H6.5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2H13a2 2 0 0 0 2-2v-1.5"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
    <path d="M10 12h10m-3-3 3 3-3 3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const TrashIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5 shrink-0">
    <path
      d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 12.5a1.5 1.5 0 0 0 1.5 1.5h6a1.5 1.5 0 0 0 1.5-1.5L17.5 7M10 11v5.5M14 11v5.5"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

type DeleteModalProps = {
  confirmText: string;
  deleting: boolean;
  error: string | null;
  onConfirmTextChange: (value: string) => void;
  onDelete: () => void;
  onClose: () => void;
};

function DeleteAccountModal({
  confirmText,
  deleting,
  error,
  onConfirmTextChange,
  onDelete,
  onClose,
}: DeleteModalProps) {
  const titleId = useId();
  const descId = useId();
  const inputId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const ready = confirmText === "HAPUS";

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    inputRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !deleting) {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusables = panelRef.current.querySelectorAll<HTMLElement>(
        "input:not(:disabled), button:not(:disabled)",
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      previous?.focus?.();
    };
  }, [deleting, onClose]);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4"
      onClick={() => {
        if (!deleting) onClose();
      }}
    >
      <div aria-hidden="true" className="animate-fade-in absolute inset-0 bg-ink/50 backdrop-blur-xs" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        onClick={(event) => event.stopPropagation()}
        className="animate-sheet-up sm:animate-pop-in relative w-full max-w-lg rounded-t-[28px] bg-white px-6 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-ink shadow-[0_-12px_40px_rgba(25,38,64,0.18)] sm:rounded-[24px] sm:p-8 sm:shadow-[0_20px_50px_rgba(25,38,64,0.25)]"
      >
        <span aria-hidden="true" className="mx-auto mb-4 block h-1.5 w-12 rounded-full bg-warm-border sm:hidden" />

        <div className="flex items-start gap-4">
          <span
            aria-hidden="true"
            className="grid size-11 shrink-0 place-items-center rounded-full bg-[#F7E0DE] text-[#B3261E]"
          >
            <TrashIcon />
          </span>
          <div className="min-w-0">
            <h2 id={titleId} className="font-display text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
              Hapus akun
            </h2>
            <p id={descId} className="mt-1.5 text-sm leading-relaxed text-muted sm:text-base">
              Semua latihan, transkrip, dan laporan akan dihapus permanen. Tidak bisa dibatalkan.
            </p>
          </div>
        </div>

        <form
          className="mt-6 flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (ready && !deleting) onDelete();
          }}
        >
          <label htmlFor={inputId} className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-ink">Ketik HAPUS untuk melanjutkan</span>
            <input
              ref={inputRef}
              id={inputId}
              className={`min-h-12 w-full rounded-2xl border-[1.5px] bg-white px-4 text-base text-ink transition-colors focus:outline-3 ${
                ready
                  ? "border-[#2F6B3A] focus:outline-[#2F6B3A]/20"
                  : "border-warm-border focus:border-[#B3261E] focus:outline-[#B3261E]/20"
              }`}
              value={confirmText}
              onChange={(event) => onConfirmTextChange(event.target.value)}
              disabled={deleting}
              autoComplete="off"
              placeholder="HAPUS"
            />
          </label>

          {error && (
            <p role="alert" className="rounded-[16px] bg-[#F7E0DE] px-4 py-3 text-sm text-[#7a1a14]">
              {error}
            </p>
          )}

          <div className="mt-2 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={deleting}
              className="press inline-flex min-h-12 items-center justify-center rounded-full border-[1.5px] border-warm-border px-6 text-base font-semibold text-ink hover:bg-cream disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={!ready || deleting}
              aria-busy={deleting}
              className="press inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#B3261E] px-6 text-base font-semibold text-white hover:bg-[#9c2218] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {deleting && <Spinner size="sm" />}
              <span>{deleting ? "Menghapus..." : "Hapus akun saya"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const ROW_BASE =
  "group flex min-h-[60px] w-full items-center justify-between gap-4 px-3 -mx-3 rounded-xl text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-4 sm:-mx-4";

export function AccountView(props: AccountViewProps) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const loggingOutRef = useRef(false);
  const shownRemaining = useCountUp(props.remaining, 600);
  const segments = Math.max(1, props.dailyLimit);

  useEffect(() => {
    const resetLogout = () => {
      loggingOutRef.current = false;
      setLoggingOut(false);
    };
    window.addEventListener("pageshow", resetLogout);
    return () => window.removeEventListener("pageshow", resetLogout);
  }, []);

  function closeModal() {
    if (props.deleting) return;
    setDeleteOpen(false);
    props.onConfirmTextChange("");
  }

  return (
    <section className="flex flex-col gap-8 break-words">
      <PageTitleView title="Akun" description="Profil, kuota latihan, dan pengaturan akun." />

      {/* Dua kolom atas: identitas profil tanpa card di kiri & ringkasan kuota navy di kanan */}
      <div className="animate-fade-up grid items-center gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-12">
        <section aria-label="Informasi profil" className="border-b border-warm-border pb-6">
          <div className="flex items-center gap-4 sm:gap-5">
            <div
              aria-hidden="true"
              className="flex size-14 shrink-0 items-center justify-center rounded-full bg-navy font-display text-lg font-extrabold text-butter sm:size-16 sm:text-xl"
            >
              {initials(props.name, props.email)}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-[1.75rem]">
                {props.name}
              </h2>
              <p className="mt-0.5 text-sm [overflow-wrap:anywhere] text-muted sm:text-base">{props.email}</p>
            </div>
          </div>
        </section>

        <section
          data-nav-theme="dark"
          aria-label="Kuota latihan"
          className="flex flex-col gap-5 rounded-[24px] bg-navy p-6 text-white shadow-[0_18px_40px_-16px_rgba(25,38,64,0.34)] sm:p-7"
        >
          <div className="flex items-baseline justify-between gap-4">
            <p className="text-sm font-medium text-white/80 sm:text-base">Sisa sesi 24 jam ini</p>
            <p className="flex items-baseline gap-1.5 whitespace-nowrap">
              <span className="font-display text-3xl leading-none font-extrabold tabular-nums text-white sm:text-4xl">
                <span aria-hidden="true">{shownRemaining}</span>
                <span className="sr-only">{props.remaining}</span>
              </span>
              <span className="text-sm font-medium text-white/75">/ {props.dailyLimit}</span>
            </p>
          </div>

          <div
            aria-hidden="true"
            className="grid gap-2"
            style={{ gridTemplateColumns: `repeat(${segments}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: segments }).map((_, index) => {
              const active = index < props.remaining;
              return (
                <span key={index} className="relative h-2 overflow-hidden rounded-full bg-white/15">
                  {active && (
                    <span
                      className="animate-grow-x absolute inset-0 rounded-full bg-butter"
                      style={{ animationDelay: `${index * 90}ms` }}
                    />
                  )}
                </span>
              );
            })}
          </div>

          <Link
            href="/latihan"
            className="press inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-butter px-6 text-[0.9375rem] font-bold text-navy-deep transition hover:bg-[#f9ebad] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-butter"
          >
            <span>Mulai latihan</span>
            <ArrowRight />
          </Link>
        </section>
      </div>

      {/* Pengaturan akun tanpa card pembungkus, tiap row dapat diklik seluruhnya */}
      <section aria-labelledby="pengaturan-akun-heading" className="animate-fade-up flex flex-col gap-3">
        <h2
          id="pengaturan-akun-heading"
          className="font-display text-lg font-extrabold tracking-tight text-ink sm:text-xl"
        >
          Pengaturan akun
        </h2>

        <div className="divide-y divide-warm-border border-y border-warm-border">
          <div>
            <Link
              href="/kebijakan-privasi"
              className={`${ROW_BASE} text-ink hover:bg-warm-border/35 focus-visible:outline-navy`}
            >
              <span className="flex min-w-0 items-center gap-3.5">
                <span className="text-navy">
                  <PrivacyIcon />
                </span>
                <span className="text-[0.9375rem] font-semibold">Kebijakan privasi</span>
              </span>
              <ChevronRight className="text-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-navy motion-reduce:transition-none motion-reduce:group-hover:translate-x-0" />
            </Link>
          </div>

          <form
            action="/auth/keluar"
            method="post"
            onSubmit={(event) => {
              if (loggingOutRef.current) {
                event.preventDefault();
                return;
              }
              loggingOutRef.current = true;
              setLoggingOut(true);
              startNavigationProgress();
            }}
          >
            <button
              type="submit"
              disabled={loggingOut}
              aria-busy={loggingOut}
              className={`${ROW_BASE} text-ink hover:bg-warm-border/35 focus-visible:outline-navy disabled:cursor-wait disabled:opacity-70`}
            >
              <span className="flex min-w-0 items-center gap-3.5">
                <span className="text-navy">
                  <LogoutIcon />
                </span>
                <span className="text-[0.9375rem] font-semibold">{loggingOut ? "Keluar..." : "Keluar"}</span>
              </span>
              {loggingOut ? (
                <Spinner size="sm" className="text-navy" />
              ) : (
                <ChevronRight className="text-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-navy motion-reduce:transition-none motion-reduce:group-hover:translate-x-0" />
              )}
            </button>
          </form>

          <div>
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className={`${ROW_BASE} text-[#B3261E] hover:bg-[#F7E0DE]/55 focus-visible:outline-[#B3261E]`}
            >
              <span className="flex min-w-0 items-center gap-3.5">
                <TrashIcon />
                <span className="text-[0.9375rem] font-semibold">Hapus akun</span>
              </span>
              <ChevronRight className="text-[#B3261E]/75 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#B3261E] motion-reduce:transition-none motion-reduce:group-hover:translate-x-0" />
            </button>
          </div>
        </div>

        {props.error && !deleteOpen && (
          <p role="alert" className="rounded-[16px] bg-[#F7E0DE] px-4 py-3 text-sm text-[#7a1a14]">
            {props.error}
          </p>
        )}
      </section>

      {deleteOpen && (
        <DeleteAccountModal
          confirmText={props.confirmText}
          deleting={props.deleting}
          error={props.error}
          onConfirmTextChange={props.onConfirmTextChange}
          onDelete={props.onDelete}
          onClose={closeModal}
        />
      )}
    </section>
  );
}
