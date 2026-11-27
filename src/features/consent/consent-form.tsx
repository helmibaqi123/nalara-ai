"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { ConsentView } from "@/components/consent-view";
import { useToast } from "@/components/toast";

export function ConsentForm({ version, text }: { version: string; text: string }) {
  const router = useRouter();
  const toast = useToast();
  const [age, setAge] = useState(false);
  const [data, setData] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/v1/me/consents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ age_18: age, data_processing: data, version }),
      });
      if (response.ok) {
        toast.success("Persetujuan tersimpan. Selamat berlatih!");
        router.replace("/latihan");
        return;
      }
      const body = await response.json().catch(() => null);
      setError(body?.error?.message ?? "Persetujuan gagal disimpan. Coba lagi.");
    } catch {
      setError("Koneksi terputus. Coba lagi.");
    }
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
