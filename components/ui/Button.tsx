import { ArrowUpRight } from "lucide-react";

export type ButtonVariant = "primary" | "lime" | "outline-light";

const base =
  "group/btn inline-flex min-h-12 items-center justify-center gap-3 rounded-full pl-6 pr-2 py-2 text-[0.95rem] font-semibold tracking-[-0.005em] transition-[background-color,color,box-shadow,transform] duration-300 ease-out-expo active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60";

const variants: Record<ButtonVariant, { btn: string; dot: string }> = {
  primary: {
    btn: "bg-forest text-ivory hover:bg-forest-deep hover:shadow-[0_10px_30px_-12px_rgba(18,59,50,.6)]",
    dot: "bg-lime text-forest",
  },
  lime: {
    btn: "bg-lime text-forest hover:bg-[#d3e58a] hover:shadow-[0_10px_34px_-12px_rgba(198,219,114,.7)]",
    dot: "bg-forest text-lime",
  },
  "outline-light": {
    btn: "border border-ivory/30 text-ivory hover:border-lime hover:text-lime",
    dot: "bg-ivory/10 text-current",
  },
};

export function buttonClasses(variant: ButtonVariant = "primary", extra = "") {
  return `${base} ${variants[variant].btn} ${extra}`;
}

/** The round arrow badge that sits inside every primary button. */
export function ButtonArrow({ variant = "primary" }: { variant?: ButtonVariant }) {
  return (
    <span
      aria-hidden
      className={`grid size-8 place-items-center rounded-full transition-transform duration-300 ease-out-expo group-hover/btn:rotate-45 ${variants[variant].dot}`}
    >
      <ArrowUpRight className="size-4" strokeWidth={2.25} />
    </span>
  );
}
