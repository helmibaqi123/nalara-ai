"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

import type { Report } from "@/components/types";
import { getJson, postJson, toApiError } from "@/features/practice/api";
import { ReportView } from "@/features/report/report-view";

/** Menyusun laporan (bila belum ada) lalu menampilkannya. */
export function ReportLoader({ sessionId, completed, footer }: { sessionId: string; completed: boolean; footer?: ReactNode }) {
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);
  const key = useRef<string | null>(null);

  const load = useCallback(async () => {
    const url = `/api/v1/sessions/${sessionId}/report`;
    try {
      key.current ??= crypto.randomUUID();
      setReport(completed ? await getJson<Report>(url) : await postJson<Report>(url, {}, key.current));
    } catch (cause) {
      setError(toApiError(cause).message);
    }
  }, [sessionId, completed]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const timer = setTimeout(() => void load(), 0);
    return () => {
      clearTimeout(timer);
      started.current = false;
    };
  }, [load]);

  if (report) {
    return (
      <div className="flex flex-col gap-6">
        <ReportView report={report} />
        {footer}
      </div>
    );
  }
  return (
    <section className="flex flex-col gap-3">
      <p role="status">{error ?? "Menyiapkan laporan. Bisa memakan waktu sekitar setengah menit."}</p>
      {error && (
        <button
          type="button"
          className="self-start rounded-lg border border-neutral-400 px-5 py-3"
          onClick={() => {
            setError(null);
            void load();
          }}
        >
          Coba lagi
        </button>
      )}
    </section>
  );
}
