"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import type { Option, SessionSummary } from "@/components/types";
import { HistoryView } from "@/features/history/history-view";
import { getJson, toApiError } from "@/features/practice/api";

type Page = { items: SessionSummary[]; next_cursor: string | null };

const url = (cursor: string | null) =>
  cursor ? `/api/v1/sessions?cursor=${encodeURIComponent(cursor)}` : "/api/v1/sessions";

export function HistoryList({ eventTypes }: { eventTypes: Option[] }) {
  const router = useRouter();
  const [items, setItems] = useState<SessionSummary[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const show = useCallback((page: Page, append: boolean) => {
    setItems((current) => (append ? [...current, ...page.items] : page.items));
    setCursor(page.next_cursor);
    setError(null);
    setLoading(false);
  }, []);

  const fail = useCallback((cause: unknown) => {
    setError(toApiError(cause).message);
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    getJson<Page>(url(null)).then(
      (page) => active && show(page, false),
      (cause) => active && fail(cause),
    );
    return () => {
      active = false;
    };
  }, [show, fail]);

  function loadMore() {
    setLoading(true);
    getJson<Page>(url(cursor)).then((page) => show(page, true), fail);
  }

  return (
    <HistoryView
      items={items}
      eventTypes={eventTypes}
      loading={loading}
      error={error}
      hasMore={cursor !== null}
      onLoadMore={loadMore}
      onOpen={(id) => router.push(`/sesi/${id}`)}
      onDelete={() => undefined}
    />
  );
}
