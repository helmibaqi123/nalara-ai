"use client";

import Link from "next/link";
import { useState } from "react";

import type { DashboardData } from "@/components/dashboard/types";
import { DeleteAccountDialog } from "@/components/profile/delete-account-dialog";
import { formatDayMonth, formatTime } from "@/components/profile/format";
import { ProfileSessions, sessionHref } from "@/components/profile/profile-sessions";
import { ProfileSkeleton } from "@/components/profile/profile-skeleton";
import { AspectTrendCard, ImprovementList, LatestScoreTile } from "@/components/profile/profile-stats";
import type { AspectTrend, ProfileData, ProfileEditInput } from "@/components/profile/types";

type Result = { ok: boolean; error?: string };

type ProfileViewProps = {
  profile: ProfileData | null;
  /** Data latihan (kuota, skor, riwayat). Kosong = bagian statistik tidak ditampilkan. */
  dashboard?: DashboardData | null;
  aspectTrends?: AspectTrend[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onUpdateProfile?: (input: ProfileEditInput) => Promise<Result>;
  onDeleteAccount?: () => Promise<Result>;
};

const CARD = "rounded-[28px] bg-white shadow-[0_8px_24px_rgba(30,36,51,0.06)]";
const PRIMARY_LG =
  "flex min-h-16 w-full items-center justify-center rounded-full bg-navy text-lg font-semibold text-white transition hover:bg-navy-dark";
const INPUT =
  "min-h-12 w-full rounded-2xl border-[1.5px] border-warm-border bg-white px-4 text-base text-ink focus:border-navy focus:outline-3 focus:outline-navy/20";

function InfoCard({
  profile,
  onUpdate,
}: {
  profile: ProfileData;
  onUpdate?: (input: ProfileEditInput) => Promise<Result>;
}) {
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fields = [
    { key: "displayName", label: "Nama", editLabel: "Nama tampilan", value: profile.displayName },
    { key: "institution", label: "Institusi", editLabel: "Institusi", value: profile.institution },
    { key: "studyProgram", label: "Program studi", editLabel: "Program studi", value: profile.studyProgram },
  ] as const;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!onUpdate) return;
    const form = new FormData(e.currentTarget);
    const input = {
      displayName: String(form.get("displayName") ?? "").trim(),
      institution: String(form.get("institution") ?? "").trim(),
      studyProgram: String(form.get("studyProgram") ?? "").trim(),
    };
    if (!input.displayName) {
      setError("Nama tampilan wajib diisi.");
      return;
    }
    setBusy(true);
    setError(null);
    const result = await onUpdate(input);
    setBusy(false);
    if (result.ok) setEditing(false);
    else setError(result.error ?? "Data diri gagal disimpan. Coba lagi.");
  }

  if (editing) {
    return (
      <form onSubmit={handleSubmit} className={`${CARD} flex flex-col gap-4 p-6 sm:p-8`}>
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Ubah data diri</h2>
        {fields.map((f) => (
          <label key={f.key} className="flex flex-col gap-1.5 text-sm font-medium text-ink">
            {f.editLabel}
            <input
              name={f.key}
              defaultValue={f.value ?? ""}
              required={f.key === "displayName"}
              maxLength={80}
              autoFocus={f.key === "displayName"}
              className={INPUT}
            />
          </label>
        ))}
        {error && (
          <p role="alert" className="rounded-2xl bg-[#F7E0DE] px-4 py-2.5 text-sm text-[#7a1a14]">
            {error}
          </p>
        )}
        <div className="flex items-center gap-5">
          <button
            type="submit"
            disabled={busy}
            className="min-h-12 rounded-full bg-navy px-7 text-base font-semibold text-white transition hover:bg-navy-dark disabled:opacity-60"
          >
            {busy ? "Menyimpan..." : "Simpan"}
          </button>
          <button
            type="button"
            onClick={() => {
              setEditing(false);
              setError(null);
            }}
            className="text-base font-medium text-navy underline underline-offset-4"
          >
            Batal
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className={`${CARD} flex flex-wrap items-center gap-x-10 gap-y-4 px-6 py-5 sm:px-8`}>
      {fields.map((f) => (
        <div key={f.key} className={f.key === "institution" ? "sm:mr-auto" : undefined}>
          <p className="text-xs font-medium text-muted">{f.label}</p>
          <p className="text-base font-semibold text-ink">{f.value || "–"}</p>
        </div>
      ))}
      {onUpdate && (
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="text-sm font-medium text-navy underline underline-offset-4"
        >
          Ubah
        </button>
      )}
    </div>
  );
}

export function ProfileView({
  profile,
  dashboard = null,
  aspectTrends = [],
  loading = false,
  error = null,
  onRetry,
  onUpdateProfile,
  onDeleteAccount,
}: ProfileViewProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  if (loading) return <ProfileSkeleton />;

  if (error || !profile) {
    return (
      <section role="alert" className="flex flex-col items-start gap-4 rounded-[28px] bg-[#F7E0DE] p-6 text-[#7a1a14]">
        <h1 className="font-display text-xl font-extrabold">Profil nggak bisa dimuat</h1>
        <p className="text-sm">{error ?? "Data akunmu belum bisa ditampilkan saat ini."}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="min-h-11 rounded-full bg-navy px-5 text-sm font-semibold text-white hover:bg-navy-dark"
          >
            Coba lagi
          </button>
        )}
      </section>
    );
  }

  async function handleConfirmDelete() {
    if (deleteBusy || !onDeleteAccount) return;
    setDeleteBusy(true);
    setDeleteError(null);
    const result = await onDeleteAccount();
    if (!result.ok) {
      setDeleteError(result.error ?? "Akun gagal dihapus. Coba lagi.");
      setDeleteBusy(false);
    }
  }

  const firstName = profile.displayName?.trim().split(/\s+/)[0];
  const quota = dashboard?.quota;
  const remaining = quota ? Math.max(quota.dailyLimit - quota.usedLast24h, 0) : null;
  const quotaOut = remaining === 0;
  const resume = dashboard?.resumableSession;
  const latest = dashboard?.latestScore;

  return (
    <div className="flex flex-col gap-8">
      {/* Sapaan, data diri, tombol mulai, kuota */}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
        <div className="flex flex-col gap-5">
          <h1 className="font-display text-5xl font-extrabold tracking-tight text-ink sm:text-6xl">
            Halo{firstName ? `, ${firstName}` : ""}.
          </h1>
          <InfoCard profile={profile} onUpdate={onUpdateProfile} />
        </div>

        {quota && remaining !== null && (
          <div className="flex flex-col gap-3">
            {quotaOut ? (
              <>
                <span aria-disabled="true" className={`${PRIMARY_LG} cursor-not-allowed bg-warm-border text-muted hover:bg-warm-border`}>
                  Mulai latihan
                </span>
                <p className="text-sm text-muted">
                  Kuota hari ini habis.
                  {quota.resetsAt && ` Bisa latihan lagi mulai ${formatTime(quota.resetsAt)}.`}
                </p>
              </>
            ) : (
              <Link href="/latihan" className={PRIMARY_LG}>
                Mulai latihan
              </Link>
            )}
            <div className="flex items-center justify-between rounded-[28px] bg-butter px-7 py-6">
              <p className="text-base font-semibold text-ink">Kuota hari ini</p>
              <p className="font-display text-6xl leading-none font-extrabold text-ink" aria-label={`Sisa ${remaining} dari ${quota.dailyLimit}`}>
                {remaining}/{quota.dailyLimit}
              </p>
            </div>
          </div>
        )}
      </div>

      {resume && (
        <div className="flex flex-wrap items-center gap-4 rounded-[20px] bg-butter px-6 py-4">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-6 shrink-0 text-ink">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
            <path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <p className="mr-auto text-base font-semibold text-ink">
            Sesi {formatDayMonth(resume.createdAt)} belum selesai (
            {resume.qaAnsweredCount !== undefined && resume.qaTargetCount
              ? `tanya jawab ${resume.qaAnsweredCount} dari ${resume.qaTargetCount}`
              : resume.stageLabel}
            ).
          </p>
          <Link
            href={sessionHref(resume)}
            className="inline-flex min-h-11 items-center rounded-full border-[1.5px] border-navy px-7 text-base font-semibold text-navy transition hover:bg-white/40"
          >
            Lanjutkan
          </Link>
        </div>
      )}

      {dashboard && !dashboard.hasAnySession && (
        <section className="flex flex-col items-start gap-5 rounded-[28px] bg-butter p-8 sm:p-12">
          <h2 className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">Belum ada sesi.</h2>
          <p className="max-w-xl text-lg text-ink">
            Sesi pertama cuma sekitar 15 menit: upload deck, presentasi, lalu tanya jawab.
          </p>
          {!quotaOut && (
            <Link href="/latihan" className="inline-flex min-h-14 items-center rounded-full bg-navy px-8 text-lg font-semibold text-white hover:bg-navy-dark">
              Mulai latihan
            </Link>
          )}
        </section>
      )}

      {dashboard?.hasAnySession && (latest || aspectTrends.length > 0) && (
        <section aria-labelledby="statistik-heading" className="flex flex-col gap-4">
          <h2 id="statistik-heading" className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Statistik
          </h2>
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            {latest && <LatestScoreTile data={latest} />}
            {aspectTrends.length > 0 && <AspectTrendCard trends={aspectTrends} />}
          </div>
          <ImprovementList aspects={dashboard.improvementAspects} reportHref={latest ? `/sesi/${latest.sessionId}` : null} />
        </section>
      )}

      {dashboard?.hasAnySession && <ProfileSessions sessions={dashboard.recentSessions} />}

      <section className="flex flex-col items-start gap-3 rounded-[28px] border-[1.5px] border-[#B3261E] bg-white p-6 sm:p-8">
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Hapus akun</h2>
        <p className="text-base text-muted">Menghapus akun, semua sesi, transkrip, dan skor. Nggak bisa dibatalkan.</p>
        <button
          type="button"
          onClick={() => {
            setDeleteError(null);
            setDialogOpen(true);
          }}
          className="mt-1 min-h-12 rounded-full bg-[#B3261E] px-7 text-base font-semibold text-white transition hover:bg-[#9c2218]"
        >
          Hapus akun
        </button>
      </section>

      <DeleteAccountDialog
        open={dialogOpen}
        busy={deleteBusy}
        error={deleteError}
        onCancel={() => {
          if (!deleteBusy) {
            setDialogOpen(false);
            setDeleteError(null);
          }
        }}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
