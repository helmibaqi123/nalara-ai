"use client";

import { useState } from "react";

import { createClient } from "@/lib/supabase/browser";

export function GoogleButton() {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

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

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={signIn}
        disabled={busy}
        className="rounded-lg bg-neutral-900 px-5 py-3 font-medium text-white disabled:opacity-60"
      >
        {busy ? "Menghubungkan..." : "Masuk dengan Google"}
      </button>
      {failed && (
        <p role="alert" className="text-red-700">
          Tidak bisa menghubungi Google. Coba lagi.
        </p>
      )}
    </div>
  );
}
