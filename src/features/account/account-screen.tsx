"use client";

import { useRef, useState } from "react";

import { AccountView } from "@/components/account-view";
import { useToast } from "@/components/toast";
import { formatErrorToast, postJson, toApiError } from "@/features/practice/api";

type Props = { name: string; email: string; remaining: number; dailyLimit: number };

export function AccountScreen(props: Props) {
  const toast = useToast();
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const deletingRef = useRef(false);

  async function remove() {
    if (deletingRef.current || confirmText !== "HAPUS") return;
    deletingRef.current = true;
    setDeleting(true);
    setError(null);
    try {
      await postJson("/api/v1/me", { confirm: "HAPUS" }, undefined, "DELETE");
      // Keluar lewat form biasa: cookie sesi dibersihkan dan halaman dimuat ulang penuh.
      const form = document.createElement("form");
      form.method = "post";
      form.action = "/auth/keluar";
      const reason = document.createElement("input");
      reason.type = "hidden";
      reason.name = "reason";
      reason.value = "account_deleted";
      form.append(reason);
      document.body.append(form);
      form.submit();
      return;
    } catch (cause) {
      const apiError = toApiError(cause);
      setError(apiError.message);
      toast.error(formatErrorToast("Gagal menghapus akun.", apiError).title, {
        id: "account-delete",
        dedupeKey: "account-delete-error",
      });
    }
    deletingRef.current = false;
    setDeleting(false);
  }

  return (
    <AccountView
      {...props}
      confirmText={confirmText}
      deleting={deleting}
      error={error}
      onConfirmTextChange={setConfirmText}
      onDelete={() => void remove()}
    />
  );
}
