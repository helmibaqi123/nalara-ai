"use client";

import { useEffect, useState } from "react";

import { DeleteSessionDialog } from "@/components/history/delete-session-dialog";
import { HistoryEmptyState } from "@/components/history/history-empty-state";
import { HistorySkeleton } from "@/components/history/history-skeleton";
import { SessionHistoryCard } from "@/components/history/session-history-card";
import { SessionHistoryFilters } from "@/components/history/session-history-filters";
import type { HistoryFilter, HistorySessionItem } from "@/components/history/types";

type SessionHistoryViewProps = {
  items: HistorySessionItem[];
  hasMore: boolean;
  quotaRemaining: number;
  loading?: boolean;
  loadingMore?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onLoadMore?: () => void;
  onDeleteSession?: (sessionId: string) => Promise<{ ok: boolean; error?: string }>;
};

function matchesFilter(item: HistorySessionItem, filter: HistoryFilter): boolean {
  if (filter === "all") return true;
  if (filter === "completed") return item.status === "completed";
  return item.status !== "completed";
}

export function SessionHistoryView({
  items,
  hasMore,
  quotaRemaining,
  loading = false,
  loadingMore = false,
  error = null,
  onRetry,
  onLoadMore,
  onDeleteSession,
}: SessionHistoryViewProps) {
  const [filter, setFilter] = useState<HistoryFilter>("all");
  const [pendingDelete, setPendingDelete] = useState<HistorySessionItem | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const filteredItems = items.filter((item) => matchesFilter(item, filter));

  // Jika filter aktif tidak menemukan item pada halaman yang sudah dimuat namun masih ada halaman berikutnya,
  // muat halaman berikutnya secara otomatis agar hasil filter tetap akurat.
  useEffect(() => {
    if (
      filter !== "all" &&
      filteredItems.length === 0 &&
      hasMore &&
      !loading &&
      !loadingMore &&
      onLoadMore
    ) {
      onLoadMore();
    }
  }, [filter, filteredItems.length, hasMore, loading, loadingMore, onLoadMore]);

  async function handleConfirmDelete() {
    if (!pendingDelete || deleteBusy || !onDeleteSession) return;
    setDeleteBusy(true);
    setDeleteError(null);

    const result = await onDeleteSession(pendingDelete.id);
    if (result.ok) {
      setPendingDelete(null);
    } else {
      setDeleteError(result.error ?? "Sesi gagal dihapus. Coba lagi.");
    }
    setDeleteBusy(false);
  }

  if (loading) {
    return <HistorySkeleton />;
  }

  if (error) {
    return (
      <section
        role="alert"
        className="flex flex-col items-start gap-4 rounded-[1.5rem] border border-red-200 bg-red-50 p-6 text-red-900"
      >
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-xl font-extrabold text-red-900">
            Riwayat tidak bisa dimuat
          </h1>
          <p className="text-sm text-red-800">{error}</p>
        </div>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-navy px-5 py-2 text-sm font-semibold text-white transition hover:bg-navy-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            Coba lagi
          </button>
        )}
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-[2.1rem]">
          Riwayat latihan
        </h1>
        <SessionHistoryFilters value={filter} onChange={setFilter} />
      </header>

      {items.length === 0 ? (
        <HistoryEmptyState mode="no_history" quotaRemaining={quotaRemaining} />
      ) : filteredItems.length === 0 && !hasMore ? (
        <HistoryEmptyState
          mode="no_filter_match"
          filter={filter}
          onResetFilter={() => setFilter("all")}
        />
      ) : (
        <div className="flex flex-col gap-3">
          <ul className="flex flex-col gap-3">
            {filteredItems.map((item) => (
              <li key={item.id}>
                <SessionHistoryCard
                  session={item}
                  onRequestDelete={(target) => {
                    setDeleteError(null);
                    setPendingDelete(target);
                  }}
                />
              </li>
            ))}
          </ul>

          {hasMore && onLoadMore && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={onLoadMore}
                disabled={loadingMore}
                aria-busy={loadingMore}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-warm-border bg-white px-6 py-2 text-sm font-semibold text-ink transition hover:border-navy/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:cursor-wait disabled:opacity-65"
              >
                {loadingMore ? "Memuat..." : "Muat lebih banyak"}
              </button>
            </div>
          )}
        </div>
      )}

      <DeleteSessionDialog
        open={Boolean(pendingDelete)}
        busy={deleteBusy}
        error={deleteError}
        onCancel={() => {
          if (!deleteBusy) {
            setPendingDelete(null);
            setDeleteError(null);
          }
        }}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
