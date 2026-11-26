// Tampilan sementara; digantikan komponen FinishView dari frontend (props sama, lihat contract.md).
import type { FinishViewProps } from "@/components/types";

const primary = "rounded-lg bg-neutral-900 px-5 py-3 font-medium text-white disabled:opacity-50";
const secondary = "rounded-lg border border-neutral-400 px-5 py-3 disabled:opacity-50";

export function FinishView(props: FinishViewProps) {
  const { naming, name, saving, error } = props;

  return (
    <section aria-label="Setelah latihan" className="flex flex-col gap-3 border-t border-neutral-300 pt-4">
      {naming ? (
        <form
          className="flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            props.onSave();
          }}
        >
          <label className="flex flex-col gap-1">
            Nama latihan
            <input
              className="rounded-lg border border-neutral-400 px-3 py-2"
              value={name}
              maxLength={80}
              onChange={(e) => props.onNameChange(e.target.value)}
              required
            />
          </label>
          <button type="submit" className={`self-start ${primary}`} disabled={saving || !name.trim()}>
            {saving ? "Menyimpan..." : "Simpan dan selesai"}
          </button>
        </form>
      ) : (
        <>
          <p className="text-sm text-neutral-600">Laporan sudah tersimpan di riwayat.</p>
          <div className="flex flex-wrap gap-3">
            <button type="button" className={primary} onClick={props.onRepeat}>Ulangi latihan ini</button>
            <button type="button" className={secondary} onClick={props.onFinish}>Selesai</button>
          </div>
        </>
      )}
      {error && <p role="alert" className="text-red-700">{error}</p>}
    </section>
  );
}
