import Link from "next/link";

/** PayHaven's own mark: a roofline over a doorway, set in a square. */
export function BrandMark({ className = "h-7 w-7", inverted = false }: { className?: string; inverted?: boolean }) {
  const bg = inverted ? "var(--p-inv-ink)" : "var(--p-ink)";
  const fg = inverted ? "var(--p-ink)" : "var(--p-inv-ink)";
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden="true" focusable="false">
      <rect width="28" height="28" fill={bg} />
      <path d="M6 13.5 14 6l8 7.5V22H6z" fill={fg} />
      <rect x="11.5" y="15" width="5" height="7" fill={bg} />
    </svg>
  );
}

export function Brand({ href = "/", inverted = false, size = "md" }: { href?: string; inverted?: boolean; size?: "md" | "lg" }) {
  return (
    <Link
      href={href}
      className={`inline-flex min-h-[44px] items-center gap-2.5 ${inverted ? "on-inv text-inv-ink" : "text-ink"}`}
      aria-label="PayHaven home"
    >
      <BrandMark inverted={inverted} className={size === "lg" ? "h-8 w-8" : "h-7 w-7"} />
      <span className={`display ${size === "lg" ? "text-[22px]" : "text-[19px]"} leading-none`}>PayHaven</span>
    </Link>
  );
}

export function DemoBadge({ inverted = false }: { inverted?: boolean }) {
  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 border px-2 py-1 text-[13px] font-medium leading-none ${
        inverted ? "border-inv-muted text-inv-ink" : "border-ink text-ink"
      }`}
    >
      <span aria-hidden="true" className={`h-1.5 w-1.5 ${inverted ? "bg-inv-ink" : "bg-ink"}`} />
      Demo · no real money
    </span>
  );
}
