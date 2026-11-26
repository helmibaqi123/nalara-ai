"use client";

import { useState } from "react";

import { AccountDangerZone } from "@/components/profile/account-danger-zone";
import { AccountInformationCard } from "@/components/profile/account-information-card";
import { DeleteAccountDialog } from "@/components/profile/delete-account-dialog";
import { PrivacyDataCard } from "@/components/profile/privacy-data-card";
import { ProfileSkeleton } from "@/components/profile/profile-skeleton";
import type { ProfileData } from "@/components/profile/types";

type ProfileViewProps = {
  profile: ProfileData | null;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onDeleteAccount?: () => Promise<{ ok: boolean; error?: string }>;
};

export function ProfileView({
  profile,
  loading = false,
  error = null,
  onRetry,
  onDeleteAccount,
}: ProfileViewProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  if (loading) {
    return <ProfileSkeleton />;
  }

  if (error) {
    return (
      <section
        role="alert"
        className="flex flex-col items-start gap-4 rounded-[1.5rem] border border-red-200 bg-red-50 p-6 text-red-900"
      >
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-xl font-extrabold text-red-900">
            Profil tidak bisa dimuat
          </h1>
          <p className="text-sm text-red-800">{error}</p>
        </div>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-navy px-5 py-2 text-sm font-semibold text-white transition hover:bg-navy-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            Coba lagi
          </button>
        )}
      </section>
    );
  }

  if (!profile) {
    return (
      <section className="flex flex-col items-start gap-3 rounded-[1.5rem] border border-warm-border bg-white p-6">
        <h1 className="font-display text-xl font-extrabold text-ink">
          Data profil belum tersedia
        </h1>
        <p className="text-sm text-muted">
          Informasi akunmu belum dapat ditampilkan saat ini.
        </p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-navy px-5 py-2 text-sm font-semibold text-navy transition hover:bg-navy/5"
          >
            Muat ulang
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

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-[2.1rem]">
          Profil
        </h1>
        <p className="text-sm text-muted">Kelola informasi akun dan data latihanmu.</p>
      </header>

      <div className="grid gap-5 lg:grid-cols-[1fr_1.35fr]">
        <AccountInformationCard profile={profile} />
        <PrivacyDataCard consentComplete={profile.consentComplete} />
      </div>

      <AccountDangerZone
        onOpenDelete={() => {
          setDeleteError(null);
          setDialogOpen(true);
        }}
      />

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
