"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import type { Option, Practice } from "@/components/types";
import { HistoryView } from "@/components/history-view";
import { startNavigationProgress } from "@/components/loading";
import { useToast } from "@/components/toast";
import { formatErrorToast, getJson, toApiError } from "@/features/practice/api";
import { practiceName } from "@/lib/practice-name";

type Props = { eventTypes: Option[]; roles: Option[]; themes: Option[] };

export function HistoryList({ eventTypes, roles, themes }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [practices, setPractices] = useState<Practice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [eventFilter, setEventFilter] = useState("");
  const loadingRef = useRef(false);

  const loadPractices = useCallback(
    async (isActive: () => boolean = () => true) => {
      if (loadingRef.current) return;
      loadingRef.current = true;
      setLoading(true);
      setError(null);
      try {
        const data = await getJson<{ items: Practice[] }>("/api/v1/practices");
        if (!isActive()) return;
        setPractices(data.items);
        setLoading(false);
      } catch (cause) {
        if (!isActive()) return;
        const apiError = toApiError(cause);
        setError(apiError.message);
        setLoading(false);
        toast.error(formatErrorToast("Gagal memuat riwayat latihan.", apiError).title, {
          id: "history-load",
          dedupeKey: "history-load-error",
        });
      } finally {
        loadingRef.current = false;
      }
    },
    [toast],
  );

  useEffect(() => {
    let active = true;
    const frameId = window.requestAnimationFrame(() => {
      void loadPractices(() => active);
    });
    return () => {
      active = false;
      window.cancelAnimationFrame(frameId);
    };
  }, [loadPractices]);

  const label = (options: Option[], id: string) => options.find((item) => item.id === id)?.label ?? id;
  const needle = query.trim().toLowerCase();
  const items = practices.filter((practice) => {
    const name = practiceName(practice, label(eventTypes, practice.event_type_id), label(themes, practice.theme_id));
    return (!eventFilter || practice.event_type_id === eventFilter) && name.toLowerCase().includes(needle);
  });

  return (
    <HistoryView
      items={items}
      eventTypes={eventTypes}
      roles={roles}
      themes={themes}
      loading={loading}
      error={error}
      noMatch={practices.length > 0 && items.length === 0}
      query={query}
      eventFilter={eventFilter}
      onQueryChange={setQuery}
      onEventFilterChange={setEventFilter}
      onOpen={(id) => {
        startNavigationProgress();
        router.push(`/riwayat/${id}`);
      }}
      onRetry={() => void loadPractices()}
    />
  );
}
