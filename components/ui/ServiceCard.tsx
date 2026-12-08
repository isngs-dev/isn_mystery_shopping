import type { ServiceKey } from "@/lib/constants";

type Props = {
  serviceKey: ServiceKey;
  index: number;
  title: string;
  text: string;
  tone: "light" | "dark";
  className?: string;
  visual: React.ReactNode;
  /** Put the copy before the visual instead of after it. */
  textFirst?: boolean;
  textClassName?: string;
};

/** Shared shell for the five service tiles: anchor id, numbering, heading and copy. Each tile supplies its own visual. */
export default function ServiceCard({ serviceKey, index, title, text, tone, className = "", visual, textFirst, textClassName = "" }: Props) {
  const dark = tone === "dark";
  const copy = (
    <div className={`relative z-10 ${textClassName}`}>
      <p className={`font-display text-xs font-semibold tabular-nums tracking-[0.16em] ${dark ? "text-lime" : "text-forest/75"}`}>
        0{index + 1} / 05
      </p>
      <h3 id={`service-${serviceKey}-title`} className={`mt-3 text-[1.55rem] font-semibold leading-tight sm:text-[1.75rem] ${dark ? "text-ivory" : "text-forest"}`}>{title}</h3>
      <p className={`mt-3 max-w-md leading-relaxed ${dark ? "text-sage/80" : "text-muted"}`}>{text}</p>
    </div>
  );
  return (
    <article
      id={`service-${serviceKey}`}
      aria-labelledby={`service-${serviceKey}-title`}
      className={`group relative overflow-hidden rounded-[22px] ${dark ? "on-dark" : ""} ${className}`}
    >
      {textFirst ? (
        <>
          {copy}
          {visual}
        </>
      ) : (
        <>
          {visual}
          {copy}
        </>
      )}
    </article>
  );
}
