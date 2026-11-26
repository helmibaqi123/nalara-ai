// Tampilan sementara; digantikan komponen HistoryView dari frontend (props sama, lihat contract.md).
import type { HistoryViewProps, SessionStatus } from "@/components/types";

const STATUS: Record<SessionStatus, string> = {
  draft: "Belum presentasi",
  deck_checked: "Deck diperiksa",
  analyzing_presentation: "Sedang dianalisis",
  qa_in_progress: "Tanya jawab berjalan",
  scoring: "Menunggu laporan",
  completed: "Selesai",
  failed: "Analisis gagal",
  abandoned: "Ditinggalkan",
};

const secondary = "rounded-lg border border-neutral-400 px-4 py-2 disabled:opacity-50";

export function HistoryView({ items, eventTypes, loading, error, hasMore, onLoadMore, onOpen }: HistoryViewProps) {
  const labels = new Map(eventTypes.map((item) => [item.id, item.label]));
  const date = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" });

  return (
    <section className="flex flex-col gap-3">
      <h1 className="text-2xl font-semibold">Riwayat latihan</h1>
      {!loading && !error && items.length === 0 && <p>Belum ada latihan.</p>}
      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-neutral-300 p-3">
            <div>
              <p className="font-medium">{labels.get(item.event_type_id) ?? item.event_type_id}</p>
              <p className="text-sm text-neutral-600">
                {date.format(new Date(item.created_at))} · {STATUS[item.status]}
                {item.total_score !== null && ` · skor ${Math.round(item.total_score)}`}
              </p>
            </div>
            <button type="button" className={secondary} onClick={() => onOpen(item.id)}>
              Buka
            </button>
          </li>
        ))}
      </ul>
      {loading && <p role="status">Memuat riwayat.</p>}
      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}
      {hasMore && (
        <button type="button" className={`self-start ${secondary}`} onClick={onLoadMore} disabled={loading}>
          Muat lebih banyak
        </button>
      )}
    </section>
  );
}
