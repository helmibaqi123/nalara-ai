"use client";

import { useState } from "react";

import { DemoStrip, MobileGateView, NotFoundView, ServerErrorView } from "@/components/support/status-pages";
import { type ToastItem, ToastStack } from "@/components/support/toast";

const MODES = ["404", "500", "buka di laptop", "strip demo", "toast"] as const;
type Mode = (typeof MODES)[number];

const SAMPLE_TOASTS: ToastItem[] = [
  { id: "1", tone: "success", message: "Data diri tersimpan." },
  { id: "2", tone: "info", message: "Sesi dihapus." },
  { id: "3", tone: "error", message: "Koneksi terputus. Mencoba lagi..." },
];

export function PendukungPreview() {
  const [mode, setMode] = useState<Mode>("404");
  const [toasts, setToasts] = useState(SAMPLE_TOASTS);

  return (
    <div className="min-h-dvh bg-cream">
      <div className="relative z-[60] flex flex-wrap items-center justify-between gap-2 border-b border-warm-border bg-white px-5 py-2.5 text-xs">
        <span className="font-semibold text-ink">Pratinjau Pendukung:</span>
        <div className="flex flex-wrap gap-1.5">
          {MODES.map((next) => (
            <button
              key={next}
              type="button"
              onClick={() => {
                setMode(next);
                if (next === "toast") setToasts(SAMPLE_TOASTS);
              }}
              className={`rounded-lg border px-2.5 py-1 font-medium ${
                mode === next ? "border-navy bg-navy text-white" : "border-warm-border text-ink"
              }`}
            >
              {next}
            </button>
          ))}
        </div>
      </div>

      {mode === "404" && <NotFoundView />}
      {mode === "500" && <ServerErrorView onRetry={() => {}} />}
      {mode === "buka di laptop" && (
        <div className="mx-auto my-6 max-w-[390px] overflow-hidden rounded-[32px] border border-warm-border">
          <MobileGateView />
        </div>
      )}
      {mode === "strip demo" && (
        <>
          <DemoStrip />
          <p className="p-8 text-sm text-muted">Strip ini dipasang di atas navbar halaman Profil saat mode demo aktif.</p>
        </>
      )}
      {mode === "toast" && (
        <>
          <p className="p-8 text-sm text-muted">Toast muncul di pojok kanan atas. Klik × untuk menutup.</p>
          <ToastStack toasts={toasts} onClose={(id) => setToasts((t) => t.filter((x) => x.id !== id))} />
        </>
      )}
    </div>
  );
}
