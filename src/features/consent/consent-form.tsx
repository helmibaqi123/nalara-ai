"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import { ConsentView } from "@/components/consent-view";
import { startNavigationProgress } from "@/components/loading";
import { useToast } from "@/components/toast";
import { formatErrorToast } from "@/features/practice/api";

export function ConsentForm({ version, text }: { version: string; text: string }) {
  const router = useRouter();
  const toast = useToast();
  const [age, setAge] = useState(false);
  const [data, setData] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const busyRef = useRef(false);

  async function submit() {
    if (busyRef.current || !age || !data) return;
    busyRef.current = true;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/v1/me/consents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ age_18: age, data_processing: data, version }),
      });
      if (response.ok) {
        toast.success("Persetujuan tersimpan.", {
          id: "consent-submit",
          description: "Selamat berlatih di Nalara!",
          duration: 5000,
          dedupeKey: "consent-saved",
        });
        startNavigationProgress();
        router.replace("/latihan");
        return;
      }
      const body = await response.json().catch(() => null);
      const message = body?.error?.message ?? "Persetujuan gagal disimpan. Coba lagi.";
      setError(message);
      toast.error(formatErrorToast("Persetujuan gagal disimpan.", message).title, {
        id: "consent-submit",
        dedupeKey: "consent-error",
      });
    } catch {
      const message = "Koneksi terputus. Coba lagi.";
      setError(message);
      toast.error(formatErrorToast("Persetujuan gagal disimpan.", message).title, {
        id: "consent-submit",
        dedupeKey: "consent-network",
      });
    }
    busyRef.current = false;
    setBusy(false);
  }

  return (
    <ConsentView
      text={text}
      ageChecked={age}
      dataChecked={data}
      busy={busy}
      error={error}
      onAgeChange={setAge}
      onDataChange={setData}
      onSubmit={() => void submit()}
    />
  );
}
