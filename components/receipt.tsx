import type { ReactNode } from "react";

/** A paper receipt with a zigzag bottom edge and an ink outline. */
export function Receipt({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`receipt-frame ${className}`}>
      <div className="receipt rounded-t-2xl px-4 pt-5 sm:px-6 sm:pt-6">
        {children}
      </div>
    </div>
  );
}

/** One line of a receipt. Marked lines get the highlighter. */
export const lineClass =
  "group grid w-full grid-cols-[auto_1fr_auto] items-center gap-3 rounded-lg px-2 py-2.5 text-left transition-colors data-pressed:bg-lime";

export function Check() {
  return (
    <span
      aria-hidden="true"
      className="grid size-5 shrink-0 place-items-center rounded-md border-2 border-ink bg-paper text-transparent transition-colors group-data-pressed:bg-ink group-data-pressed:text-lime"
    >
      <svg viewBox="0 0 12 12" className="size-3">
        <path
          d="M2 6.5 5 9l5-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function LineText({
  title,
  detail,
}: {
  title: ReactNode;
  detail: ReactNode;
}) {
  return (
    <span className="min-w-0">
      <span className="block truncate font-semibold">{title}</span>
      <span className="block font-mono text-xs text-ink/60">{detail}</span>
    </span>
  );
}

export function ReceiptTotal({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="mt-4 flex items-end justify-between gap-4 border-t-2 border-dashed border-ink pt-4">
      <span className="eyebrow text-ink!">{label}</span>
      <span className="font-mono text-3xl font-semibold tracking-tight tabular-nums">
        {value}
      </span>
    </div>
  );
}

const palette = ["bg-coral", "bg-lime", "bg-sky", "bg-lilac", "bg-butter"];

export function Avatar({ name, className = "" }: { name: string; className?: string }) {
  const hash = [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  return (
    <span
      aria-hidden="true"
      className={`grid size-9 shrink-0 place-items-center rounded-full border-2 border-ink font-bold ${palette[hash % palette.length]} ${className}`}
    >
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}
