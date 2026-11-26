"use client";

export function AIProcessingWave({ active = true }: { active?: boolean }) {
  const heights = [30, 55, 78, 46, 92, 64, 40, 84, 58, 72, 42, 62];

  return (
    <div
      aria-hidden="true"
      className="flex h-12 w-full items-center justify-center gap-1.5 rounded-2xl bg-navy px-4 py-2"
    >
      {heights.map((height, index) => {
        const isButter = index % 3 === 1;
        return (
          <span
            key={index}
            className={`w-1.5 rounded-full transition-opacity duration-300 ${
              isButter ? "bg-butter" : "bg-white/75"
            } ${active ? "animate-pulse motion-reduce:animate-none" : "opacity-50"}`}
            style={{
              height: `${height}%`,
              animationDelay: `${index * 110}ms`,
              animationDuration: "1.6s",
            }}
          />
        );
      })}
    </div>
  );
}
