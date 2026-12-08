"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m, useScroll, useSpring } from "motion/react";
import { PROCESS } from "@/lib/constants";
import Reveal from "@/components/ui/Reveal";

export default function ProcessSection() {
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 50%", "end 50%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    const items = listRef.current?.querySelectorAll<HTMLElement>("[data-step]");
    if (!items) return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.step))),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const total = PROCESS.steps.length;

  return (
    <section id="how-it-works" aria-labelledby="process-title" className="on-dark section-y relative overflow-x-clip bg-charcoal text-ivory">
      <div aria-hidden className="grain pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-overlay" />
      <div className="container-x relative grid gap-16 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <Reveal>
              <p className="eyebrow text-lime">{PROCESS.eyebrow}</p>
              <h2 id="process-title" className="h2 mt-5 text-ivory">
                {PROCESS.headline}
              </h2>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-sage/75">{PROCESS.intro}</p>
            </Reveal>

            {/* Live step indicator (desktop) */}
            <div aria-hidden className="mt-14 hidden lg:block">
              <div className="flex items-end gap-3">
                <div className="relative h-[7.5rem] w-[9.5rem] overflow-hidden">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <m.span
                      key={active}
                      initial={{ y: "100%", opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: "-100%", opacity: 0 }}
                      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-0 font-display text-[7.5rem] font-semibold leading-none tracking-[-0.06em] text-lime tabular-nums"
                    >
                      0{active + 1}
                    </m.span>
                  </AnimatePresence>
                </div>
                <span className="pb-3 font-display text-2xl font-medium text-sage/50">/ 0{total}</span>
              </div>
              <div className="mt-6 flex max-w-sm gap-1.5">
                {PROCESS.steps.map((_, i) => (
                  <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-ivory/10">
                    <m.span
                      className="block h-full bg-lime"
                      initial={false}
                      animate={{ width: i <= active ? "100%" : "0%" }}
                      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </span>
                ))}
              </div>
              <p className="mt-4 max-w-sm text-sm text-sage/70">{PROCESS.steps[active].title}</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <p aria-hidden className="mb-6 pl-14 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-sage/70">
            Business goals
          </p>
          <ol ref={listRef} className="relative">
            <span aria-hidden className="absolute bottom-6 left-[19px] top-6 w-px bg-ivory/12" />
            <m.span aria-hidden style={{ scaleY: fill }} className="absolute bottom-6 left-[19px] top-6 w-px origin-top bg-lime" />
            {PROCESS.steps.map((s, i) => {
              const on = i === active;
              const past = i < active;
              return (
                <li key={s.title} data-step={i} className="relative pb-16 pl-14 last:pb-0 sm:pl-20">
                  <span
                    className={`absolute left-0 top-0 grid size-10 place-items-center rounded-full border font-display text-sm font-bold transition-all duration-500 ${
                      on
                        ? "scale-110 border-lime bg-lime text-forest shadow-[0_0_0_8px_rgba(198,219,114,.12)]"
                        : past
                          ? "border-lime/60 bg-charcoal text-lime"
                          : "border-ivory/20 bg-charcoal text-sage/70"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <div className={`transition-opacity duration-500 ${on ? "opacity-100" : "opacity-45 lg:opacity-40"}`}>
                    <p className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-lime/80">Step {i + 1}</p>
                    <h3 className="mt-2 text-2xl font-semibold leading-snug text-ivory sm:text-[1.75rem]">{s.title}</h3>
                    <p className="mt-3 max-w-lg text-[1.02rem] leading-relaxed text-sage/80">{s.text}</p>
                  </div>
                </li>
              );
            })}
          </ol>
          <p aria-hidden className="mt-8 flex items-center gap-4 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-lime">
            <span className="grid size-10 place-items-center rounded-full border border-lime/40">
              <span className="size-2.5 rounded-full bg-lime" />
            </span>
            Actionable improvements
          </p>
        </div>
      </div>
    </section>
  );
}
