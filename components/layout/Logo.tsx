/**
 * Typographic placeholder. Replace the contents with the official iSN Mystery Shopping logo
 * asset (e.g. <Image src="/images/isn-logo.svg" ... />) when available.
 */
export default function Logo({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const dark = tone === "dark";
  return (
    <span className="flex items-center gap-2.5 whitespace-nowrap leading-none">
      <span className={`font-display text-[1.6rem] font-extrabold tracking-[-0.04em] ${dark ? "text-forest" : "text-ivory"}`}>
        iSN
      </span>
      <span aria-hidden className={`h-5 w-px ${dark ? "bg-forest/25" : "bg-ivory/25"}`} />
      <span className={`font-display text-[0.95rem] font-semibold tracking-[-0.01em] ${dark ? "text-charcoal/80" : "text-sage/80"}`}>
        Mystery Shopping
      </span>
    </span>
  );
}
