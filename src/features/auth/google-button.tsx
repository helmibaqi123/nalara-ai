"use client";

import { useState } from "react";

import { GoogleButtonView } from "@/components/google-button-view";
import { createClient } from "@/lib/supabase/browser";

export function GoogleButton() {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function signIn() {
    setBusy(true);
    setFailed(false);
    try {
      const { error } = await createClient().auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      });
      // Bila berhasil, browser berpindah ke Google.
      if (error) {
        setBusy(false);
        setFailed(true);
      }
    } catch {
      setBusy(false);
      setFailed(true);
    }
  }

  return <GoogleButtonView busy={busy} failed={failed} onSignIn={signIn} />;
}
