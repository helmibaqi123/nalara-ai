"use client";

import { useId, useState, type ReactNode } from "react";

type AccordionProps = {
  /** Teks ringkasan pemicu akordeon. */
  summary: ReactNode;
  /** Konten tambahan di sisi kanan header sebelum ikon panah. */
  trailing?: ReactNode;
  defaultOpen?: boolean;
  className?: string;
  triggerClassName?: string;
  panelClassName?: string;
  children: ReactNode;
};

/** Akordeon aksesibel dengan transisi buka/tutup halus berbasis grid-template-rows. */
export function EditorialAccordion({
  summary,
  trailing,
  defaultOpen = false,
  className = "",
  triggerClassName = "",
  panelClassName = "",
  children,
}: AccordionProps) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();
  const buttonId = useId();

  return (
    <div className={className}>
      <button
        id={buttonId}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex min-h-11 w-full items-center justify-between gap-4 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ${triggerClassName}`}
      >
        <span className="min-w-0 flex-1">{summary}</span>
        <span className="flex shrink-0 items-center gap-3">
          {trailing}
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className={`size-5 text-muted transition-transform duration-200 ease-out motion-reduce:transition-none ${
              open ? "rotate-180" : ""
            }`}
          >
            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.75" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </button>

      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        aria-hidden={!open}
        inert={!open}
        className={`grid transition-[grid-template-rows,opacity] duration-[220ms] ease-out motion-reduce:transition-none ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className={panelClassName}>{children}</div>
        </div>
      </div>
    </div>
  );
}
