// Tampil di atas form dan tes mikrofon saat mengulang latihan. Gaya mengikuti kartu butter/navy desain frontend.
import Link from "next/link";

import type { RepeatNoticeViewProps } from "@/components/types";

export function RepeatNoticeView({ name, previous }: RepeatNoticeViewProps) {
  return (
    <section aria-label="Mengulang latihan" className="flex flex-col gap-4">
      <p className="text-base text-ink">
        Mengulang <strong className="font-semibold break-words">{name}</strong>. Pengaturannya sama; unggah deck (boleh yang sudah diperbaiki).{" "}
        <Link href="/latihan" className="font-semibold text-navy underline underline-offset-4">
          Buat latihan baru
        </Link>{" "}
        bila ingin pengaturan lain.
      </p>
      {previous && (
        <div data-nav-theme="dark" aria-label="Saran dari percobaan sebelumnya" className="rounded-[24px] bg-navy p-6 text-white sm:p-8">
          <p className="font-display text-xl font-extrabold tracking-tight">
            Fokus latihan kali ini (percobaan {previous.attempt_number}, skor {Math.round(previous.total_score)})
          </p>
          {previous.items.length > 0 ? (
            <ol className="mt-4 flex flex-col gap-3">
              {previous.items.map((item, index) => (
                <li key={item.label} className="flex gap-3 text-base">
                  <span aria-hidden="true" className="font-display text-xl font-extrabold text-butter">
                    {index + 1}
                  </span>
                  <span>
                    <strong className="font-semibold text-butter">{item.label}.</strong> {item.advice}
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3 text-base text-white/85">Tidak ada saran khusus pada percobaan itu.</p>
          )}
        </div>
      )}
    </section>
  );
}
