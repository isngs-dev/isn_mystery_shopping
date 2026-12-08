/**
 * Typographic placeholder. Replace the contents with the official IntelliShop logo
 * asset (e.g. <Image src="/images/intellishop-logo.svg" ... />) when available.
 */
export default function Logo({ tone = "dark" }: { tone?: "dark" | "light" }) {
  return (
    <span className="flex flex-col leading-none">
      <span className={`font-display text-[1.35rem] font-bold tracking-[-0.03em] ${tone === "dark" ? "text-forest" : "text-ivory"}`}>
        IntelliShop
      </span>
      <span
        className={`mt-1 text-[0.6rem] font-semibold uppercase tracking-[0.22em] ${tone === "dark" ? "text-muted" : "text-sage/70"}`}
      >
        Mystery Shopping
      </span>
    </span>
  );
}
