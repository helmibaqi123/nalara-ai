"use client";

import { useState } from "react";

import { AccountView } from "@/features/account/account-view";
import { postJson, toApiError } from "@/features/practice/api";

type Props = { name: string; email: string; remaining: number; dailyLimit: number };

export function AccountScreen(props: Props) {
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove() {
    if (confirmText !== "HAPUS") return;
    setDeleting(true);
    setError(null);
    try {
      await postJson("/api/v1/me", { confirm: "HAPUS" }, undefined, "DELETE");
      // Keluar lewat form biasa: cookie sesi dibersihkan dan halaman dimuat ulang penuh.
      const form = document.createElement("form");
      form.method = "post";
      form.action = "/auth/keluar";
      document.body.append(form);
      form.submit();
      return;
    } catch (cause) {
      setError(toApiError(cause).message);
    }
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
