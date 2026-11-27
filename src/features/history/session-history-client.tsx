"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

import { SessionHistoryView } from "@/components/history/session-history-view";
import type { HistorySessionItem } from "@/components/history/types";
import { useToast } from "@/components/toast";
import type { SessionStatus } from "@/components/types";

type ApiSession = {
  id: string;
  status: SessionStatus;
  event_type_id: string;
  role_id: string;
  theme_id: string;
  total_score: number | null;
  created_at: string;
};

type LabelMaps = {
  events: Record<string, string>;
  roles: Record<string, string>;
  themes: Record<string, string>;
  stages: Record<string, string>;
};

type SessionHistoryClientProps = {
  initialItems: HistorySessionItem[];
  initialNextCursor: string | null;
  quotaRemaining: number;
  initialError?: string | null;
  labels: LabelMaps;
};

export function SessionHistoryClient({
  initialItems,
  initialNextCursor,
  quotaRemaining,
  initialError = null,
  labels,
}: SessionHistoryClientProps) {
  const router = useRouter();
  const toast = useToast();
  const [items, setItems] = useState<HistorySessionItem[]>(initialItems);
  const [nextCursor, setNextCursor] = useState<string | null>(initialNextCursor);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

  const handleLoadMore = useCallback(async () => {
    if (!nextCursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const params = new URLSearchParams({ cursor: nextCursor, limit: "20" });
      const response = await fetch(`/api/v1/sessions?${params.toString()}`, {
        method: "GET",
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        setError(body?.error?.message ?? "Gagal memuat riwayat berikutnya.");
        setLoadingMore(false);
        return;
      }

      const data = (await response.json()) as {
        items?: ApiSession[];
        next_cursor?: string | null;
      };
      const mapped: HistorySessionItem[] = (data.items ?? []).map((row) => ({
        id: row.id,
        status: row.status,
        eventTypeId: row.event_type_id,
        eventTypeLabel: labels.events[row.event_type_id] ?? row.event_type_id,
        roleLabel: labels.roles[row.role_id] ?? row.role_id,
        themeLabel: labels.themes[row.theme_id] ?? row.theme_id,
        createdAt: row.created_at,
        totalScore: row.total_score,
        stageLabel: labels.stages[row.status] ?? row.status,
      }));

      setItems((prev) => {
        const seen = new Set(prev.map((item) => item.id));
        return [...prev, ...mapped.filter((item) => !seen.has(item.id))];
      });
      setNextCursor(data.next_cursor ?? null);
    } catch {
      setError("Koneksi terputus saat memuat riwayat.");
    }
    setLoadingMore(false);
  }, [labels, loadingMore, nextCursor]);

  const handleDeleteSession = useCallback(
    async (sessionId: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const response = await fetch(`/api/v1/sessions/${encodeURIComponent(sessionId)}`, {
          method: "DELETE",
        });

        if (response.ok) {
          setItems((prev) => prev.filter((item) => item.id !== sessionId));
          toast.info("Sesi dihapus.");
          router.refresh();
          return { ok: true };
        }

        const body = await response.json().catch(() => null);
        if (response.status === 405 || response.status === 404) {
          return {
            ok: false,
            error:
              body?.error?.message ??
              "Fitur hapus sesi belum tersedia di server saat ini.",
          };
        }
        return {
          ok: false,
          error: body?.error?.message ?? "Sesi gagal dihapus. Coba lagi.",
        };
      } catch {
        return { ok: false, error: "Koneksi terputus. Sesi tidak dapat dihapus." };
      }
    },
    [router, toast],
  );

  return (
    <SessionHistoryView
      items={items}
      hasMore={Boolean(nextCursor)}
      quotaRemaining={quotaRemaining}
      loadingMore={loadingMore}
      error={error}
      onRetry={() => {
        setError(null);
        router.refresh();
      }}
      onLoadMore={handleLoadMore}
      onDeleteSession={handleDeleteSession}
    />
  );
}
