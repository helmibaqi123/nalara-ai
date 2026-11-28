"use client";

import { useEffect, useRef, useState } from "react";

import { GoogleButtonView } from "@/components/google-button-view";
import { useToast } from "@/components/toast";
import { createClient } from "@/lib/supabase/browser";

export function GoogleButton() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const busyRef = useRef(false);

  useEffect(() => {
    const resetBusy = () => {
      busyRef.current = false;
      setBusy(false);
    };
    window.addEventListener("pageshow", resetBusy);
    return () => window.removeEventListener("pageshow", resetBusy);
  }, []);

  async function signIn() {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setFailed(false);
    try {
      const { error } = await createClient().auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      });
      // Bila berhasil, browser berpindah ke Google.
      if (!error) return;
    } catch {
      // Tangani kegagalan jaringan/SDK agar tombol tidak terkunci dalam kondisi sibuk.
    }

    busyRef.current = false;
    setBusy(false);
    setFailed(true);
    toast.error("Tidak bisa menghubungi Google.", {
      id: "auth-google-signin",
      description: "Periksa koneksi internetmu lalu coba masuk kembali.",
      dedupeKey: "auth-google-signin",
    });
  }

  return <GoogleButtonView busy={busy} failed={failed} onSignIn={() => void signIn()} />;
}
