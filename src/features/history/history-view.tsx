// Tampilan sementara; digantikan komponen HistoryView dari frontend (props sama, lihat contract.md).
import type { HistoryViewProps, Practice } from "@/components/types";
import { formatDate, practiceName } from "@/lib/practice-name";

const field = "rounded-lg border border-neutral-400 bg-white px-3 py-2";

function latestState(practice: Practice): string {
  const latest = practice.attempts[0];
  if (latest.status === "completed") return `Skor terakhir ${Math.round(latest.total_score ?? 0)}`;
  if (latest.status === "scoring") return "Menunggu laporan";
  return `Tanya jawab ${latest.answered_count} dari ${latest.target_count}`;
}

export function HistoryView(props: HistoryViewProps) {
  const { items, eventTypes, roles, themes, loading, error, noMatch, query, eventFilter } = props;
  const label = (options: { id: string; label: string }[], id: string) =>
    options.find((item) => item.id === id)?.label ?? id;

  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">Riwayat latihan</h1>

      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="flex flex-1 flex-col gap-1 text-sm">
          Cari nama latihan
          <input className={field} type="search" value={query} onChange={(e) => props.onQueryChange(e.target.value)} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Jenis acara
          <select className={field} value={eventFilter} onChange={(e) => props.onEventFilterChange(e.target.value)}>
            <option value="">Semua jenis acara</option>
            {eventTypes.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
        </label>
      </div>

      {loading && <p role="status">Memuat riwayat.</p>}
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {!loading && !error && items.length === 0 && (
        <p>{noMatch ? "Tidak ada latihan yang cocok." : "Belum ada latihan yang sampai ke tanya jawab."}</p>
      )}

      <ul className="flex flex-col gap-3">
        {items.map((practice) => {
          const name = practiceName(practice, label(eventTypes, practice.event_type_id), label(themes, practice.theme_id));
          return (
            <li key={practice.id} className="flex flex-col gap-2 rounded-lg border border-neutral-300 p-4 break-words">
              <p className="text-lg font-medium">{name}</p>
              <p className="text-sm text-neutral-700">
                {label(eventTypes, practice.event_type_id)} · {label(roles, practice.role_id)} ·{" "}
                {label(themes, practice.theme_id)} · {practice.target_duration_sec / 60} menit
              </p>
              <p className="text-sm text-neutral-600">
                {formatDate(practice.last_attempt_at)} · {practice.attempts.length} percobaan
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium">{latestState(practice)}</p>
                <button
                  type="button"
                  className="rounded-lg bg-neutral-900 px-5 py-2 text-white"
                  onClick={() => props.onOpen(practice.id)}
                  aria-label={`Buka latihan ${name}`}
                >
                  Buka
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
