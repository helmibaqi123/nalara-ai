"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function ConsentForm({ version, text }: { version: string; text: string }) {
  const router = useRouter();
  const [age, setAge] = useState(false);
  const [data, setData] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/v1/me/consents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ age_18: age, data_processing: data, version }),
      });
      if (response.ok) {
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
    <form onSubmit={submit} className="flex flex-col gap-4">
      <p className="rounded-lg border border-neutral-300 p-4 text-neutral-700">{text}</p>
      <label className="flex items-start gap-3">
        <input type="checkbox" checked={age} onChange={(e) => setAge(e.target.checked)} className="mt-1 size-5" />
        <span>Saya berusia 18 tahun atau lebih.</span>
      </label>
      <label className="flex items-start gap-3">
        <input type="checkbox" checked={data} onChange={(e) => setData(e.target.checked)} className="mt-1 size-5" />
        <span>Saya setuju data saya diproses seperti dijelaskan di atas.</span>
      </label>
      <button
        type="submit"
        disabled={!age || !data || busy}
        className="rounded-lg bg-neutral-900 px-5 py-3 font-medium text-white disabled:opacity-50"
      >
        {busy ? "Menyimpan..." : "Setuju dan lanjut"}
      </button>
      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}
    </form>
  );
}
