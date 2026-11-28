"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

import { ReportSkeleton } from "@/components/loading";
import { ReportView } from "@/components/report-view";
import { StatusView } from "@/components/status-view";
import { useToast } from "@/components/toast";
import type { Report } from "@/components/types";
import { formatErrorToast, getJson, postJson, toApiError } from "@/features/practice/api";

/** Menyusun laporan (bila belum ada) lalu menampilkannya. */
export function ReportLoader({ sessionId, completed, footer }: { sessionId: string; completed: boolean; footer?: ReactNode }) {
  const toast = useToast();
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);
  const loadingRef = useRef(false);
  const key = useRef<string | null>(null);

  const load = useCallback(async () => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    const url = `/api/v1/sessions/${sessionId}/report`;
    try {
      key.current ??= crypto.randomUUID();
      const loaded = completed ? await getJson<Report>(url) : await postJson<Report>(url, {}, key.current);
      setReport(loaded);
      if (!completed) {
        toast.success("Laporan evaluasi siap.", {
          id: `report-${sessionId}`,
          description: "Ringkasan skor dan saran latihan sudah tersedia.",
          duration: 5000,
          dedupeKey: `report-ready-${sessionId}`,
        });
      }
    } catch (cause) {
      const apiError = toApiError(cause);
      setError(apiError.message);
      toast.error(
        formatErrorToast(completed ? "Gagal memuat laporan." : "Gagal menyiapkan laporan.", apiError).title,
        {
          id: `report-${sessionId}`,
          dedupeKey: `report-error-${sessionId}`,
        },
      );
    } finally {
      loadingRef.current = false;
    }
  }, [sessionId, completed, toast]);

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
  ) : completed ? (
    <ReportSkeleton />
  ) : (
    <StatusView message="Menyiapkan laporan. Bisa memakan waktu sekitar setengah menit." tone="status" busy />
  );
}
