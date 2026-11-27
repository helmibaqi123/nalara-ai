"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";

import { ProfileView } from "@/components/profile/profile-view";
import type { ProfileData } from "@/components/profile/types";
import { useToast } from "@/components/toast";
import { createClient } from "@/lib/supabase/browser";

type ProfileClientProps = {
  profile: ProfileData | null;
  error?: string | null;
};

export function ProfileClient({ profile, error = null }: ProfileClientProps) {
  const router = useRouter();
  const toast = useToast();

  const handleDeleteAccount = useCallback(async (): Promise<{ ok: boolean; error?: string }> => {
    try {
      const response = await fetch("/api/v1/me", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm: "HAPUS" }),
      });

      if (response.ok) {
        try {
          await createClient().auth.signOut();
        } catch {
          // Sesi di server sudah terhapus; tetap alihkan ke beranda.
        }
        toast.info("Akun berhasil dihapus.");
        router.replace("/");
        router.refresh();
        return { ok: true };
      }

      const body = await response.json().catch(() => null);
      if (response.status === 405 || response.status === 404) {
        return {
          ok: false,
          error:
            body?.error?.message ??
            "Fitur hapus akun belum tersedia di server saat ini.",
        };
      }

      return {
        ok: false,
        error: body?.error?.message ?? "Akun gagal dihapus. Coba lagi.",
      };
    } catch {
      return {
        ok: false,
        error: "Koneksi terputus. Akun tidak dapat dihapus saat ini.",
      };
    }
  }, [router, toast]);

  return (
    <ProfileView
      profile={profile}
      error={error}
      onRetry={() => router.refresh()}
      onDeleteAccount={handleDeleteAccount}
    />
  );
}
