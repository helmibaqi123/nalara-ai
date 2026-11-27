"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { PracticeView } from "@/components/practice-view";
import { StatusView } from "@/components/status-view";
import type { Practice } from "@/components/types";
import { postJson, toApiError } from "@/features/practice/api";
import { ReportLoader } from "@/features/report/report-loader";

type Props = { practice: Practice; initialName: string; settings: string };

export function PracticeScreen({ practice, initialName, settings }: Props) {
  const router = useRouter();
  const [selected, setSelected] = useState(practice.attempts[0].session_id);
  const [name, setName] = useState(initialName);
  const [draft, setDraft] = useState(initialName);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const url = `/api/v1/practices/${practice.id}`;
  const attempt = practice.attempts.find((item) => item.session_id === selected) ?? practice.attempts[0];

  async function remove() {
    const count = practice.attempts.length;
    if (!window.confirm(`Hapus latihan "${name}" beserta ${count} percobaannya? Tidak bisa dibatalkan.`)) return;
    setSaving(true);
    setError(null);
    try {
      await postJson(url, {}, undefined, "DELETE");
      router.push("/riwayat");
      router.refresh();
      return;
    } catch (cause) {
      setError(toApiError(cause).message);
    }
    setSaving(false);
  }

  async function saveName() {
    setSaving(true);
    setError(null);
    try {
      const saved = await postJson<{ title: string }>(url, { title: draft }, undefined, "PATCH");
      setName(saved.title);
      setEditing(false);
    } catch (cause) {
      setError(toApiError(cause).message);
    }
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
        setDraft(name);
        setEditing(true);
      }}
      onNameDraftChange={setDraft}
      onSaveName={() => void saveName()}
      onCancelEdit={() => setEditing(false)}
      onRepeat={() => router.push(`/latihan?ulang=${practice.id}`)}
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
