"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

import { ReportView } from "@/components/report-view";
import { StatusView } from "@/components/status-view";
import type { Report } from "@/components/types";
import { getJson, postJson, toApiError } from "@/features/practice/api";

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
      <div className="flex flex-col gap-8">
        <ReportView report={report} />
        {footer}
      </div>
    );
  }
  return error ? (
    <StatusView
      message={error}
      tone="alert"
      action={{
        label: "Coba lagi",
        onAction: () => {
          setError(null);
          void load();
        },
      }}
    />
  ) : (
    <StatusView message="Menyiapkan laporan. Bisa memakan waktu sekitar setengah menit." tone="status" busy />
  );
}
