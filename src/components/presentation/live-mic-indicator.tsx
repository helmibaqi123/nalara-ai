type LiveMicIndicatorProps = {
  level: number;
  disconnected?: boolean;
};


export function LiveMicIndicator({ level, disconnected = false }: LiveMicIndicatorProps) {
  if (disconnected) {
    return (
      <div
        role="alert"
        className="inline-flex items-center gap-1.5 rounded-full bg-red-950/70 px-2.5 py-1 text-[11px] font-semibold text-red-200"
      >
        <span aria-hidden="true" className="size-2 rounded-full bg-red-400" />
        <span>Mic terputus</span>
      </div>
    );
  }

  // Orb kecil berdenyut mengikuti level mic.
  return (
    <div aria-label="Mikrofon aktif, sedang merekam" className="flex items-center gap-3 px-2">
      <span
        aria-hidden="true"
        className="size-10 rounded-full shadow-[inset_0_0_0_1px_rgba(255,255,255,0.35)] transition-transform duration-100 motion-reduce:transition-none"
        style={{
          background:
            "radial-gradient(circle at 30% 55%, #3B5183 0 38%, transparent 62%), radial-gradient(circle at 78% 30%, #F5E283 0 26%, transparent 56%), radial-gradient(circle at 72% 82%, #833514 0 18%, transparent 46%), #FBF8F1",
          transform: `scale(${1 + Math.min(1, level) * 0.12})`,
          filter: "saturate(1.05)",
        }}
      />
      <span className="text-sm font-semibold text-white/90">Merekam</span>
    </div>
  );
}
