"use client";

import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";

import { useConfirm, useRegisterLeaveGuard } from "@/components/confirm/confirm-provider";
import { startNavigationProgress } from "@/components/loading";
import { PracticeView } from "@/components/practice-view";
import { StatusView } from "@/components/status-view";
import { useToast } from "@/components/toast";
import type { Practice } from "@/components/types";
import { formatErrorToast, postJson, toApiError } from "@/features/practice/api";
import { ReportLoader } from "@/features/report/report-loader";

type Props = { practice: Practice; initialName: string; settings: string };

export function PracticeScreen({ practice, initialName, settings }: Props) {
  const router = useRouter();
  const confirm = useConfirm();
  const toast = useToast();
  const [selected, setSelected] = useState(practice.attempts[0].session_id);
  const [name, setName] = useState(initialName);
  const [draft, setDraft] = useState(initialName);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const actionLockRef = useRef(false);
  const url = `/api/v1/practices/${practice.id}`;
  const attempt = practice.attempts.find((item) => item.session_id === selected) ?? practice.attempts[0];
  const hasUnsavedRename = editing && draft.trim() !== name.trim();

  const leaveGuard = useMemo(
    () =>
      hasUnsavedRename
        ? {
            title: "Batalkan perubahan nama?",
            description: "Perubahan nama latihan yang belum disimpan akan hilang jika kamu meninggalkan halaman ini.",
            confirmLabel: "Buang perubahan",
            cancelLabel: "Tetap di sini",
            tone: "danger" as const,
          }
        : null,
    [hasUnsavedRename],
  );
  useRegisterLeaveGuard(leaveGuard);

  async function remove() {
    if (actionLockRef.current) return;
    actionLockRef.current = true;
    try {
      const count = practice.attempts.length;
      const ok = await confirm({
        title: `Hapus latihan "${name}"?`,
        description: `Beserta ${count} percobaan, skor, transkrip, dan laporannya. Tindakan ini tidak bisa dibatalkan.`,
        confirmLabel: "Hapus latihan",
        tone: "danger",
      });
      if (!ok) {
        actionLockRef.current = false;
        return;
      }
      setSaving(true);
      setError(null);
      await postJson(url, {}, undefined, "DELETE");
      toast.success("Latihan dihapus.", {
        id: "practice-delete",
        description: "Riwayat percobaan dan rekaman terkait telah dihapus.",
        dedupeKey: `delete-${practice.id}`,
      });
      startNavigationProgress();
      router.push("/riwayat");
      router.refresh();
      return;
    } catch (cause) {
      const apiError = toApiError(cause);
      setError(apiError.message);
      toast.error(formatErrorToast("Gagal menghapus latihan.", apiError).title, {
        id: "practice-delete",
        dedupeKey: `delete-error-${practice.id}`,
      });
    }
    actionLockRef.current = false;
    setSaving(false);
  }

  async function saveName() {
    if (actionLockRef.current || !draft.trim()) return;
    actionLockRef.current = true;
    setSaving(true);
    setError(null);
    try {
      const saved = await postJson<{ title: string }>(url, { title: draft }, undefined, "PATCH");
      setName(saved.title);
      setEditing(false);
      toast.success("Nama latihan disimpan.", {
        id: "practice-rename",
        dedupeKey: `rename-${practice.id}`,
      });
    } catch (cause) {
      const apiError = toApiError(cause);
      setError(apiError.message);
      toast.error(formatErrorToast("Gagal menyimpan nama latihan.", apiError).title, {
        id: "practice-rename",
        dedupeKey: `rename-error-${practice.id}`,
      });
    }
    actionLockRef.current = false;
    setSaving(false);
  }

  return (
    <PracticeView
      practice={practice}
      name={name}
      settings={settings}
      selectedSessionId={attempt.session_id}
      onSelectAttempt={setSelected}
      editing={editing}
      nameDraft={draft}
      saving={saving}
      error={error}
      onEditName={() => {
        setError(null);
        setDraft(name);
        setEditing(true);
      }}
      onNameDraftChange={setDraft}
      onSaveName={() => void saveName()}
      onCancelEdit={() => {
        setError(null);
        setEditing(false);
      }}
      onRepeat={() => {
        startNavigationProgress();
        router.push(`/latihan?ulang=${practice.id}`);
      }}
      onDelete={() => void remove()}
    >
      {attempt.status === "qa_in_progress" ? (
        <StatusView
          message={`Tanya jawab percobaan ini belum selesai (${attempt.answered_count} dari ${attempt.target_count}).`}
          tone="status"
          action={{ label: "Lanjutkan", href: `/sesi/${attempt.session_id}` }}
        />
      ) : (
        <ReportLoader key={attempt.session_id} sessionId={attempt.session_id} completed={attempt.status === "completed"} />
      )}
    </PracticeView>
  );
}
