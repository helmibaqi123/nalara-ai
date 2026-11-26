// Tampilan sementara; digantikan komponen PracticeView dari frontend (props sama, lihat contract.md).
import type { PracticeViewProps } from "@/components/types";
import { formatDate } from "@/lib/practice-name";

const secondary = "rounded-lg border border-neutral-400 px-4 py-2 disabled:opacity-50";

export function PracticeView(props: PracticeViewProps) {
  const { practice, selectedSessionId, editing, saving } = props;

  return (
    <section className="flex flex-col gap-4 break-words">
      {editing ? (
        <form
          className="flex flex-col gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            props.onSaveName();
          }}
        >
          <label className="flex flex-col gap-1">
            Nama latihan
            <input
              className="rounded-lg border border-neutral-400 px-3 py-2"
              value={props.nameDraft}
              maxLength={80}
              onChange={(e) => props.onNameDraftChange(e.target.value)}
              required
            />
          </label>
          <div className="flex gap-2">
            <button type="submit" className={secondary} disabled={saving || !props.nameDraft.trim()}>Simpan nama</button>
            <button type="button" className={secondary} onClick={props.onCancelEdit}>Batal</button>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold">{props.name}</h1>
          <button type="button" className={secondary} onClick={props.onEditName}>Ubah nama</button>
        </div>
      )}
      <p className="text-neutral-700">{props.settings}</p>

      <div className="flex flex-wrap justify-between gap-3">
        <button type="button" className="rounded-lg bg-neutral-900 px-5 py-3 font-medium text-white" onClick={props.onRepeat}>
          Ulangi latihan ini
        </button>
        <button type="button" className={`${secondary} text-red-700`} onClick={props.onDelete} disabled={saving}>
          Hapus latihan
        </button>
      </div>
      {props.error && <p role="alert" className="text-red-700">{props.error}</p>}

      {practice.attempts.length > 1 && (
        <div role="group" aria-label="Pilih percobaan" className="flex gap-2 overflow-x-auto pb-1">
          {practice.attempts.map((attempt) => {
            const selected = attempt.session_id === selectedSessionId;
            const score = attempt.status === "completed" ? Math.round(attempt.total_score ?? 0) : "belum selesai";
            return (
              <button
                key={attempt.session_id}
                type="button"
                aria-pressed={selected}
                onClick={() => props.onSelectAttempt(attempt.session_id)}
                className={`shrink-0 rounded-lg border px-4 py-2 text-left ${selected ? "border-neutral-900 bg-neutral-900 text-white" : "border-neutral-400"}`}
              >
                <span className="block font-medium">Percobaan {attempt.number}: {score}</span>
                <span className="block text-sm">{formatDate(attempt.created_at)}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="border-t border-neutral-300 pt-4">{props.children}</div>
    </section>
  );
}
