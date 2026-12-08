import Reveal from "./Reveal";

type Props = {
  id: string;
  eyebrow: string;
  title: string;
  intro?: string;
  tone?: "light" | "dark";
  /** "split": title left, intro right on large screens. "stack": everything stacked. */
  layout?: "split" | "stack";
  className?: string;
};

export default function SectionHeading({ id, eyebrow, title, intro, tone = "light", layout = "stack", className = "" }: Props) {
  const dark = tone === "dark";
  return (
    <div
      className={`${layout === "split" ? "grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10" : "max-w-2xl"} ${className}`}
    >
      <Reveal className={layout === "split" ? "lg:col-span-7" : ""}>
        <p className={`eyebrow ${dark ? "text-lime" : "text-forest"}`}>{eyebrow}</p>
        <h2 id={id} className={`h2 mt-5 ${dark ? "text-ivory" : "text-forest"}`}>
          {title}
        </h2>
      </Reveal>
      {intro && (
        <Reveal delay={0.1} className={layout === "split" ? "lg:col-span-5 lg:pb-2" : ""}>
          <p className={`text-lg leading-relaxed ${layout === "stack" ? "mt-6" : ""} ${dark ? "text-sage/80" : "text-muted"}`}>
            {intro}
          </p>
        </Reveal>
      )}
    </div>
  );
}
