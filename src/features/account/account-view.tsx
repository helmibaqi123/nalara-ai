// Tampilan sementara; digantikan komponen AccountView dari frontend (props sama, lihat contract.md).
import Link from "next/link";

import type { AccountViewProps } from "@/components/types";

export function AccountView(props: AccountViewProps) {
  return (
    <section className="flex flex-col gap-6 break-words">
      <div>
        <h1 className="text-2xl font-semibold">Akun</h1>
        <p>{props.name}</p>
        <p className="text-neutral-600">{props.email}</p>
        <p className="text-neutral-600">
          Sisa sesi latihan 24 jam ini: {props.remaining} dari {props.dailyLimit}.
        </p>
      </div>

      <form action="/auth/keluar" method="post">
        <button type="submit" className="rounded-lg border border-neutral-400 px-4 py-2">Keluar</button>
      </form>
      <Link href="/kebijakan-privasi" className="underline">Kebijakan privasi</Link>

      <form
        className="flex flex-col gap-3 rounded-lg border border-red-700 p-4"
        onSubmit={(event) => {
          event.preventDefault();
          props.onDelete();
        }}
      >
        <h2 className="text-xl font-medium text-red-700">Hapus akun</h2>
        <p className="text-sm">
          Semua latihan, transkrip, dan laporan akan dihapus permanen. Tidak bisa dibatalkan.
        </p>
        <label className="flex flex-col gap-1 text-sm">
          Ketik HAPUS untuk melanjutkan
          <input
            className="rounded-lg border border-neutral-400 px-3 py-2"
            value={props.confirmText}
            onChange={(e) => props.onConfirmTextChange(e.target.value)}
            autoComplete="off"
          />
        </label>
        <button
          type="submit"
          className="self-start rounded-lg bg-red-700 px-5 py-3 text-white disabled:opacity-50"
          disabled={props.confirmText !== "HAPUS" || props.deleting}
        >
          {props.deleting ? "Menghapus..." : "Hapus akun saya"}
        </button>
        {props.error && <p role="alert" className="text-red-700">{props.error}</p>}
      </form>
    </section>
  );
}
