"use client";

import { useState } from "react";

import { GoogleButtonView } from "@/components/google-button-view";
import { createClient } from "@/lib/supabase/browser";

export function GoogleButton({ initialFailed = false }: { initialFailed?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(initialFailed);

  async function signIn() {
    setBusy(true);
    setFailed(false);
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    // Bila berhasil, browser berpindah ke Google.
    if (error) {
      setBusy(false);
      setFailed(true);
    }
  }

  return <GoogleButtonView busy={busy} failed={failed} onSignIn={() => void signIn()} />;
}
