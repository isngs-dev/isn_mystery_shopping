"use client";

import { useRef, useState } from "react";
import { m } from "motion/react";
import { Plus } from "lucide-react";

type Item = { q: string; a: string };

/**
 * WAI-ARIA accordion. Answers stay in the DOM (good for search engines) and are
 * made inert when collapsed. Up/Down/Home/End move between questions.
 */
export default function FAQAccordion({ items }: { items: readonly Item[] }) {
  const [open, setOpen] = useState<Set<number>>(() => new Set([0]));
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const toggle = (i: number) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    const last = items.length - 1;
    const to = { ArrowDown: i === last ? 0 : i + 1, ArrowUp: i === 0 ? last : i - 1, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    buttons.current[to]?.focus();
  };

  return (
    <div className="border-t border-forest/15">
      {items.map((item, i) => {
        const isOpen = open.has(i);
        return (
          <div key={item.q} className="border-b border-forest/15">
            <h3>
              <button
                ref={(el) => {
                  buttons.current[i] = el;
                }}
                id={`faq-q-${i}`}
                type="button"
                aria-expanded={isOpen}
                aria-controls={`faq-a-${i}`}
                onClick={() => toggle(i)}
                onKeyDown={(e) => onKeyDown(e, i)}
                className="group flex w-full items-start gap-5 py-7 text-left"
              >
                <span className="pt-1 font-display text-xs font-semibold tabular-nums text-forest/75">0{i + 1}</span>
                <span className="flex-1 font-display text-lg font-semibold leading-snug tracking-[-0.015em] text-forest transition-colors group-hover:text-forest-soft sm:text-[1.3rem]">
                  {item.q}
                </span>
                <span
                  aria-hidden
                  className={`grid size-9 shrink-0 place-items-center rounded-full border transition-all duration-500 ease-out-expo ${
                    isOpen ? "rotate-45 border-forest bg-forest text-lime" : "border-forest/20 text-forest group-hover:border-forest"
                  }`}
                >
                  <Plus className="size-4" />
                </span>
              </button>
            </h3>
            <m.div
              id={`faq-a-${i}`}
              role="region"
              aria-labelledby={`faq-q-${i}`}
              initial={false}
              animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
              inert={!isOpen}
            >
              <p className="max-w-2xl pb-8 pl-10 pr-12 text-[1.02rem] leading-relaxed text-muted">{item.a}</p>
            </m.div>
          </div>
        );
      })}
    </div>
  );
}
