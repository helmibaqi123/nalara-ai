"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import type { Report, SessionStatus } from "@/components/types";
import { getJson, postJson, toApiError } from "@/features/practice/api";
import { QaSession } from "@/features/qa/qa-session";
import { ReportView } from "@/features/report/report-view";

function ReportLoader({ sessionId, completed }: { sessionId: string; completed: boolean }) {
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

  if (report) return <ReportView report={report} />;
  return (
    <section className="flex flex-col gap-3">
      <p role="status">{error ?? "Menyusun laporan. Bisa memakan waktu sekitar setengah menit."}</p>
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

export function SessionScreen({ sessionId, status }: { sessionId: string; status: SessionStatus }) {
  const [current, setCurrent] = useState(status);
  const finished = useCallback(() => setCurrent("scoring"), []);

  if (current === "qa_in_progress") return <QaSession sessionId={sessionId} onFinished={finished} />;
  if (current === "scoring" || current === "completed") {
    return <ReportLoader sessionId={sessionId} completed={current === "completed"} />;
  }
  return (
    <section className="flex flex-col gap-3">
      <p>
        Sesi ini belum sampai ke tanya jawab dan tidak bisa dilanjutkan dari sini, karena file PDF tidak disimpan.
      </p>
      <Link href="/latihan" className="underline">
        Mulai latihan baru
      </Link>
    </section>
  );
}
