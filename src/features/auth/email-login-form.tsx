"use client";

import { useState } from "react";

import { EmailLoginView } from "@/components/email-login-view";
import { useToast } from "@/components/toast";
import { createClient } from "@/lib/supabase/browser";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function EmailLoginForm({
  initialError,
  configured = true,
}: {
  initialError?: string | null;
  configured?: boolean;
}) {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(initialError ?? null);

  async function sendMagicLink(targetEmail: string) {
    const trimmed = targetEmail.trim();
    if (!EMAIL_PATTERN.test(trimmed)) {
      setError("Masukkan alamat email yang valid.");
      return;
    }

    if (!configured) {
      setError("Layanan masuk belum dikonfigurasi di server lokal.");
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const { error: authError } = await createClient().auth.signInWithOtp({
        email: trimmed,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (authError) {
        setError("Gagal mengirim link masuk. Periksa emailmu lalu coba lagi.");
      } else {
        setSentTo(trimmed);
        toast.success("Link masuk dikirim.", {
          description: "Periksa kotak masuk atau folder spam emailmu.",
        });
      }
    } catch {
      setError("Koneksi terputus. Periksa internetmu lalu coba lagi.");
    }
    setBusy(false);
  }

  return (
    <EmailLoginView
      email={email}
      sentTo={sentTo}
      busy={busy}
      error={error}
      onEmailChange={(value) => {
        setEmail(value);
        if (error) setError(null);
      }}
      onSubmit={() => sendMagicLink(email)}
      onResend={() => sendMagicLink(sentTo ?? email)}
      onReset={() => {
        setSentTo(null);
        setError(null);
      }}
    />
  );
}
