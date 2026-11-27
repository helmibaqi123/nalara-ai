/** Bilah progres tak tentu untuk proses yang lamanya tidak pasti (unggah, analisis, laporan). */
export function IndeterminateBar({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`relative block h-1.5 w-full overflow-hidden rounded-full bg-navy-tint ${className}`}>
      <span className="animate-indeterminate absolute inset-y-0 left-0 w-2/5 rounded-full bg-navy" />
    </span>
  );
}
