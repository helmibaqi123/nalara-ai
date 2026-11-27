type AccountDangerZoneProps = {
  onOpenDelete: () => void;
};

export function AccountDangerZone({ onOpenDelete }: AccountDangerZoneProps) {
  return (
    <section
      aria-labelledby="danger-zone-heading"
      className="animate-fade-up flex flex-col justify-between gap-4 rounded-[1.5rem] border border-red-300 bg-white px-6 py-5 shadow-[0_6px_22px_rgba(32,37,52,0.03)] sm:flex-row sm:items-center"
    >
      <div className="flex flex-col gap-1">
        <h2 id="danger-zone-heading" className="font-display text-lg font-extrabold text-ink">
          Hapus akun
        </h2>
        <p className="text-sm text-muted">
          Menghapus akun, seluruh sesi latihan, transkrip, skor, dan laporan. Tindakan ini tidak
          dapat dibatalkan.
        </p>
      </div>

      <button
        type="button"
        onClick={onOpenDelete}
        className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 self-start rounded-full bg-red-700 px-5 py-2.5 text-sm font-semibold text-white transition duration-150 hover:bg-red-800 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 sm:self-auto"
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-4 shrink-0">
          <path
            d="M4.5 6h11M8 6V4.5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1V6m2.5 0-.6 9.2a1.5 1.5 0 0 1-1.5 1.3H7.6a1.5 1.5 0 0 1-1.5-1.3L5.5 6"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span>Hapus akun</span>
      </button>
    </section>
  );
}
