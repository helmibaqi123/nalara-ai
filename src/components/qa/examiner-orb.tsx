export type OrbMood = "ready" | "speaking" | "listening" | "thinking" | "quiet" | "off" | "done";

type Blob = [x: number, y: number, w: number, h: number, rot?: number];
type BlobSet = { light: Blob; butter: Blob; rust: Blob; navy: Blob };

// Koordinat dalam satuan orb 160px, diambil dari SVG desain (siap, bicara, orb, mikir).
const READY: BlobSet = {
  light: [-12, -12, 90, 80],
  butter: [82, -8, 78, 66],
  rust: [98, 100, 52, 46],
  navy: [0, 35, 125, 110, -15],
};
const BLOBS: Record<"ready" | "speaking" | "listening" | "thinking", BlobSet> = {
  ready: READY,
  speaking: {
    light: [-12, -14, 70, 60],
    butter: [25, -12, 125, 110],
    rust: [-22, 52, 105, 95],
    navy: [92, 98, 68, 58, -15],
  },
  listening: {
    light: [-5, -18, 80, 66],
    butter: [60, 0, 105, 100],
    rust: [108, 112, 40, 36],
    navy: [-20, 40, 100, 100, -15],
  },
  thinking: {
    light: [60, -30, 90, 44, -60],
    butter: [0, 104, 72, 44, 35],
    rust: [96, 40, 58, 36, -100],
    navy: [-10, 8, 175, 112, -22],
  },
};

const COLORS: Record<keyof BlobSet, string> = {
  light: "#E8ECF5",
  butter: "#F5E283",
  rust: "#833514",
  navy: "#3B5183",
};

const pct = (n: number) => `${(n / 160) * 100}%`;

const BAR_HEIGHTS = [12, 26, 36, 20, 30];

type ExaminerOrbProps = {
  mood: OrbMood;
  /** 0–1, hanya dipakai saat listening untuk membesarkan cincin. */
  micLevel?: number;
  /** "sm" untuk orb di dalam kartu (cek suara): lebih kecil, tanpa baris bar/titik. */
  size?: "md" | "sm";
};

export function ExaminerOrb({ mood, micLevel = 0, size = "md" }: ExaminerOrbProps) {
  const sm = size === "sm";
  if (mood === "done") {
    return (
      <div className="flex h-44 items-center justify-center">
        <span className="animate-fade-up flex size-12 items-center justify-center rounded-full bg-navy text-white shadow-[0_12px_32px_rgba(30,36,51,0.13)]">
          <svg viewBox="0 0 24 24" fill="none" className="size-6">
            <path d="M5 12.5l4.5 4.5L19 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    );
  }

  const blobs = BLOBS[mood === "quiet" || mood === "off" ? "ready" : mood];
  const level = Math.min(1, Math.max(0, micLevel));

  return (
    <div className={`relative flex flex-col items-center justify-start ${sm ? "py-12" : "h-44 sm:h-52"}`}>
      <div className={`relative ${sm ? "size-28 sm:size-32" : "size-36 sm:size-40"}`}>
        {mood === "listening" &&
          [
            [1.15, 0.4],
            [1.3, 0.25],
            [1.45, 0.1],
          ].map(([scale, opacity], i) => (
            <span
              key={i}
              aria-hidden="true"
              className="absolute inset-0 rounded-full border-[1.5px] border-navy transition-transform duration-150"
              style={{ opacity, transform: `scale(${scale + level * 0.08 * (i + 1)})` }}
            />
          ))}

        <div
          aria-hidden="true"
          className={`relative size-full overflow-hidden rounded-full shadow-[0_12px_32px_rgba(30,36,51,0.13)] transition-[background-color,transform] duration-500 ${
            mood === "off" ? "bg-[#C9C2B3]" : "bg-cream"
          } ${mood === "quiet" ? "scale-90" : ""}`}
        >
          {mood !== "off" && (
            <div
              className={`absolute inset-0 transition-opacity duration-500 ${
                mood === "quiet" ? "opacity-60" : ""
              } ${mood === "speaking" || mood === "thinking" ? "animate-orb-drift" : ""}`}
            >
              {(Object.keys(COLORS) as (keyof BlobSet)[]).map((key) => {
                const [x, y, w, h, rot = 0] = blobs[key];
                return (
                  <span
                    key={key}
                    className="absolute rounded-full blur-[12px] transition-all duration-700 ease-out"
                    style={{
                      left: pct(x),
                      top: pct(y),
                      width: pct(w),
                      height: pct(h),
                      transform: `rotate(${rot}deg)`,
                      backgroundColor: COLORS[key],
                    }}
                  />
                );
              })}
            </div>
          )}

          {mood === "off" && (
            <svg viewBox="0 0 160 160" fill="none" className="absolute inset-0 size-full">
              <g stroke="#3B5183" strokeWidth="3" strokeLinecap="round">
                <rect x="73.5" y="59.5" width="13" height="23" rx="6.5" />
                <path d="M64 72c0 11 7 17 16 17s16-6 16-17M80 89v9M73 98h14M62 56l36 44" />
              </g>
            </svg>
          )}

          {/* Kilau kaca, sama di semua state */}
          <span className="absolute inset-0 rounded-full ring-[1.5px] ring-white/50 ring-inset" />
          <svg viewBox="0 0 160 160" className="absolute inset-0 size-full">
            <path d="M26 62C24 42 40 25 62 24C46 32 36 44 32 62Z" fill="white" fillOpacity="0.3" />
          </svg>
        </div>
      </div>

      <div aria-hidden="true" className={`mt-5 h-9 items-center gap-2 ${sm ? "hidden" : "flex"}`}>
        {mood === "speaking" &&
          BAR_HEIGHTS.map((h, i) => (
            <span
              key={i}
              className="animate-orb-bar w-1.5 rounded-full bg-navy"
              style={{ height: h, animationDelay: `${i * 120}ms` }}
            />
          ))}
        {mood === "thinking" &&
          [1, 0.6, 0.3].map((opacity, i) => (
            <span
              key={i}
              className="animate-orb-dot size-2.5 rounded-full bg-navy"
              style={{ opacity, animationDelay: `${i * 180}ms` }}
            />
          ))}
      </div>
    </div>
  );
}
