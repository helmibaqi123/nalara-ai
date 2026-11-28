type SkeletonTone = "light" | "navy";

/** Blok skeleton reusable yang selaras dengan palet dan radius Nalara. */
export function Skeleton({
  className = "",
  tone = "light",
}: {
  className?: string;
  tone?: SkeletonTone;
}) {
  const toneClass = tone === "navy" ? "bg-white/15" : "bg-[#E7E1D4]/85";
  return (
    <span
      aria-hidden="true"
      className={`block animate-pulse rounded-full motion-reduce:animate-none ${toneClass} ${className}`}
    />
  );
}

/** Skeleton daftar kartu riwayat latihan sesuai tata letak HistoryView. */
export function HistoryListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-3">
      <span className="sr-only">Memuat riwayat latihan.</span>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="flex flex-col gap-4 rounded-2xl border border-warm-border bg-white px-5 py-4 shadow-[0_2px_10px_rgba(32,37,52,0.02)] sm:flex-row sm:items-center sm:justify-between sm:px-6"
        >
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Skeleton className="h-5 w-48 max-w-[75%]" />
            <Skeleton className="h-4 w-72 max-w-[90%]" />
            <Skeleton className="h-4 w-40 max-w-[60%]" />
          </div>
          <div className="flex items-center justify-between gap-4 sm:justify-end">
            <div className="flex items-center gap-3">
              <Skeleton className="h-7 w-9 rounded-lg" />
              <Skeleton className="h-6 w-20" />
            </div>
            <Skeleton className="h-11 w-20" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Skeleton halaman daftar riwayat lengkap (judul, filter, dan kartu). */
export function HistoryPageSkeleton() {
  return (
    <section aria-busy="true" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2" aria-hidden="true">
        <Skeleton className="h-9 w-56 max-w-[70%] rounded-xl" />
        <Skeleton className="h-5 w-96 max-w-[85%]" />
      </div>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_16rem]" aria-hidden="true">
        <Skeleton className="h-12 w-full rounded-2xl" />
        <Skeleton className="h-12 w-full rounded-2xl" />
      </div>
      <HistoryListSkeleton />
    </section>
  );
}

/** Skeleton laporan evaluasi (hero skor navy + rincian aspek). */
export function ReportSkeleton() {
  return (
    <section role="status" aria-live="polite" className="flex flex-col gap-6">
      <span className="sr-only">Memuat laporan evaluasi.</span>
      <div
        aria-hidden="true"
        className="flex flex-col gap-6 rounded-[24px] bg-navy p-6 sm:p-8"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2.5">
            <Skeleton tone="navy" className="h-4 w-28" />
            <Skeleton tone="navy" className="h-12 w-32 rounded-2xl" />
            <Skeleton tone="navy" className="h-4 w-64 max-w-full" />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:w-72">
            <Skeleton tone="navy" className="h-16 rounded-2xl" />
            <Skeleton tone="navy" className="h-16 rounded-2xl" />
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="grid gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-3 rounded-[24px] border border-warm-border bg-white p-6">
          <Skeleton className="h-6 w-44 rounded-lg" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="mt-2 h-24 w-full rounded-2xl" />
        </div>
        <div className="flex flex-col gap-3 rounded-[24px] border border-warm-border bg-white p-6">
          <Skeleton className="h-6 w-40 rounded-lg" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="mt-2 h-24 w-full rounded-2xl" />
        </div>
      </div>
    </section>
  );
}

/** Skeleton halaman Akun sesuai Minimalist Account Layout. */
export function AccountSkeleton() {
  return (
    <section role="status" aria-live="polite" className="flex flex-col gap-8">
      <span className="sr-only">Memuat halaman akun.</span>
      <div className="flex flex-col gap-2" aria-hidden="true">
        <Skeleton className="h-9 w-28 rounded-xl" />
        <Skeleton className="h-5 w-72 max-w-[80%]" />
      </div>

      <div aria-hidden="true" className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-12">
        <div className="flex items-center gap-4 border-b border-warm-border pb-6 sm:gap-5">
          <Skeleton className="size-14 shrink-0 sm:size-16" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Skeleton className="h-7 w-48 max-w-[80%] rounded-xl" />
            <Skeleton className="h-4 w-56 max-w-[90%]" />
          </div>
        </div>

        <div className="flex flex-col gap-5 rounded-[24px] bg-navy p-6 sm:p-7">
          <div className="flex items-center justify-between gap-4">
            <Skeleton tone="navy" className="h-4 w-32" />
            <Skeleton tone="navy" className="h-8 w-16 rounded-xl" />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <Skeleton tone="navy" className="h-2" />
            <Skeleton tone="navy" className="h-2" />
            <Skeleton tone="navy" className="h-2" />
          </div>
          <Skeleton tone="navy" className="h-12 w-full" />
        </div>
      </div>

      <div aria-hidden="true" className="flex flex-col gap-3">
        <Skeleton className="h-6 w-40 rounded-lg" />
        <div className="divide-y divide-warm-border border-y border-warm-border">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="flex min-h-[60px] items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <Skeleton className="size-5 rounded-md" />
                <Skeleton className="h-4 w-36" />
              </div>
              <Skeleton className="size-4 rounded-sm" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Skeleton halaman Latihan Baru (header kuota, langkah, dan kartu form). */
export function PracticePageSkeleton() {
  return (
    <section role="status" aria-live="polite" className="flex flex-col gap-6">
      <span className="sr-only">Memuat halaman latihan.</span>
      <div aria-hidden="true" className="flex flex-wrap items-center justify-between gap-3">
        <Skeleton className="h-5 w-44" />
        <Skeleton className="h-9 w-56" />
      </div>
      <div aria-hidden="true" className="flex gap-2 overflow-hidden">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-10 w-28 shrink-0 rounded-full" />
        ))}
      </div>
      <div aria-hidden="true" className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex flex-col gap-4 rounded-[24px] border border-warm-border bg-white p-6">
          <Skeleton className="h-6 w-48 rounded-lg" />
          <Skeleton className="h-12 w-full rounded-2xl" />
          <Skeleton className="h-6 w-40 rounded-lg" />
          <Skeleton className="h-12 w-full rounded-2xl" />
          <Skeleton className="mt-2 h-32 w-full rounded-[24px]" />
        </div>
        <div className="hidden rounded-[24px] bg-butter/45 p-6 lg:block">
          <Skeleton className="h-6 w-32 rounded-lg" />
          <div className="mt-5 flex flex-col gap-4">
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-10 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </section>
  );
}

/** Skeleton halaman detail latihan di Riwayat. */
export function PracticeDetailSkeleton() {
  return (
    <section role="status" aria-live="polite" className="flex flex-col gap-6">
      <span className="sr-only">Memuat detail latihan.</span>
      <div aria-hidden="true" className="flex flex-col gap-4 border-b border-warm-border pb-6 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-9 w-64 max-w-[80%] rounded-xl" />
          <Skeleton className="h-4 w-72 max-w-[90%]" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-11 w-40" />
          <Skeleton className="size-10 rounded-xl" />
        </div>
      </div>
      <ReportSkeleton />
    </section>
  );
}

/** Skeleton area tanya jawab saat memuat data sesi/pertanyaan pertama kali. */
export function QaSkeleton() {
  return (
    <section role="status" aria-live="polite" className="flex w-full flex-col items-center gap-8 py-4">
      <span className="sr-only">Memuat pertanyaan tanya jawab.</span>
      <div aria-hidden="true" className="flex w-full items-center justify-between gap-4">
        <Skeleton className="h-6 w-36" />
        <Skeleton className="h-6 w-28" />
      </div>
      <Skeleton className="size-36" />
      <div aria-hidden="true" className="flex w-full max-w-xl flex-col items-center gap-3">
        <Skeleton className="h-4 w-44" />
        <Skeleton className="h-8 w-full rounded-xl" />
        <Skeleton className="h-8 w-4/5 rounded-xl" />
      </div>
      <Skeleton className="mt-2 size-20" />
    </section>
  );
}

/** Skeleton halaman sesi (/sesi/[sessionId]) saat memuat data server. */
export function SessionPageSkeleton() {
  return (
    <section role="status" aria-live="polite" className="flex flex-col gap-6">
      <span className="sr-only">Memuat sesi latihan.</span>
      <div aria-hidden="true" className="flex flex-col gap-2 border-b border-warm-border pb-4">
        <Skeleton className="h-8 w-60 max-w-[75%] rounded-xl" />
        <Skeleton className="h-4 w-72 max-w-[85%]" />
      </div>
      <QaSkeleton />
    </section>
  );
}
