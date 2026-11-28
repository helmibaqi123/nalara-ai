"use client";

import { useRouter } from "next/navigation";
import { useCallback, useRef, useState } from "react";

import { FinishView } from "@/components/finish-view";
import { startNavigationProgress } from "@/components/loading";
import { StatusView } from "@/components/status-view";
import { useToast } from "@/components/toast";
import type { SessionStatus } from "@/components/types";
import { formatErrorToast, postJson, toApiError } from "@/features/practice/api";
import { QaSession } from "@/features/qa/qa-session";
import { ReportLoader } from "@/features/report/report-loader";

type Props = { sessionId: string; status: SessionStatus; practiceId: string; practiceName: string; roleLabel?: string };

// Setelah laporan: ulangi, atau selesai sambil memberi nama.
function FinishActions({ practiceId, practiceName }: { practiceId: string; practiceName: string }) {
  const router = useRouter();
  const toast = useToast();
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState(practiceName);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const savingRef = useRef(false);

  async function save() {
    if (savingRef.current || !name.trim()) return;
    savingRef.current = true;
    setSaving(true);
    setError(null);
    try {
      await postJson(`/api/v1/practices/${practiceId}`, { title: name }, undefined, "PATCH");
      toast.success("Latihan disimpan di riwayat.", {
        id: "practice-save",
        dedupeKey: `practice-save-${practiceId}`,
      });
      startNavigationProgress();
      router.push("/riwayat");
      return;
    } catch (cause) {
      const apiError = toApiError(cause);
      setError(apiError.message);
      toast.error(formatErrorToast("Gagal menyimpan latihan.", apiError).title, {
        id: "practice-save",
        dedupeKey: `practice-save-error-${practiceId}`,
      });
    }
    savingRef.current = false;
    setSaving(false);
  }

  return (
    <FinishView
      naming={naming}
      name={name}
      saving={saving}
      error={error}
      onNameChange={setName}
      onRepeat={() => {
        startNavigationProgress();
        router.push(`/latihan?ulang=${practiceId}`);
      }}
      onFinish={() => setNaming(true)}
      onSave={() => void save()}
    />
  );
}

export function SessionScreen({ sessionId, status, practiceId, practiceName, roleLabel }: Props) {
  const [current, setCurrent] = useState(status);
  const finished = useCallback(() => setCurrent("scoring"), []);

  if (current === "qa_in_progress") return <QaSession sessionId={sessionId} roleLabel={roleLabel} onFinished={finished} />;
  if (current === "scoring" || current === "completed") {
    return (
      <ReportLoader
        sessionId={sessionId}
        completed={current === "completed"}
        footer={<FinishActions practiceId={practiceId} practiceName={practiceName} />}
      />
    );
  }
  return (
    <StatusView
      message="Sesi ini tidak bisa dilanjutkan: berhenti sebelum tanya jawab (file PDF tidak disimpan), atau tanya jawabnya ditinggalkan lebih dari tujuh hari."
      tone="status"
      action={{ label: "Mulai latihan baru", href: "/latihan" }}
    />
  );
}
