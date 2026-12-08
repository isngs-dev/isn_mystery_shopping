"use client";

import { useRef } from "react";
import { m, useScroll, useSpring } from "motion/react";
import { Globe, Phone, Smartphone, Store } from "lucide-react";
import { WHY } from "@/lib/constants";

/* Small illustrative diagrams, one per benefit. Purely decorative: no data implied. */
function Touchpoints() {
  const icons = [Store, Phone, Globe, Smartphone];
  return (
    <div className="flex items-center">
      {icons.map((Icon, i) => (
        <div key={i} className="flex items-center">
          <m.span
            initial={{ scale: 0.6, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 + i * 0.12, type: "spring", stiffness: 300, damping: 20 }}
            className="grid size-8 place-items-center rounded-full border border-forest/15 bg-white text-forest"
          >
            <Icon className="size-4" />
          </m.span>
          {i < icons.length - 1 && <span className="h-px w-4 border-t border-dashed border-forest/30 sm:w-5" />}
        </div>
      ))}
    </div>
  );
}

function Gaps() {
  const bars = [0.82, 0.74, 0.38, 0.8, 0.7];
  return (
    <div className="relative flex h-16 items-end gap-2">
      <span className="absolute inset-x-0 top-[22%] border-t border-dashed border-forest/35" />
      {bars.map((h, i) => (
        <m.span
          key={i}
          initial={{ height: 0 }}
          whileInView={{ height: `${h * 100}%` }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 + i * 0.08, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className={`w-5 rounded-t-[3px] ${i === 2 ? "bg-[#e3b45c]" : "bg-forest/80"}`}
        />
      ))}
      <span className="ml-2 self-center rounded-full bg-[#f6ead2] px-2 py-0.5 text-[0.65rem] font-semibold text-[#7a5413]">Gap</span>
    </div>
  );
}

function Growth() {
  return (
    <svg viewBox="0 0 160 64" className="h-16 w-40 overflow-visible">
      <path d="M0 63 H160" stroke="currentColor" className="text-forest/15" />
      <m.path
        d="M2 54 L36 48 L62 50 L92 34 L122 26 L156 8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-forest"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
      />
      <m.circle
        cx="156"
        cy="8"
        r="5"
        className="fill-lime stroke-forest"
        strokeWidth="2"
        initial={{ scale: 0 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 1.2 }}
      />
    </svg>
  );
}

function Decide() {
  return (
    <div className="flex items-center gap-3">
      <div className="space-y-1.5">
        {[0.9, 0.7, 0.8].map((w, i) => (
          <m.span
            key={i}
            initial={{ width: 0 }}
            whileInView={{ width: `${w * 64}px` }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.12, duration: 0.6 }}
            className="block h-1.5 rounded-full bg-forest/25"
          />
        ))}
      </div>
      <svg viewBox="0 0 32 12" className="w-8 text-forest/50">
        <path d="M0 6h28m-5-5 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
      <m.span
        initial={{ opacity: 0, x: -6 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.5 }}
        className="rounded-md bg-forest px-2.5 py-1.5 text-[0.7rem] font-semibold text-lime"
      >
        Action plan
      </m.span>
    </div>
  );
}

const DIAGRAMS = [Touchpoints, Gaps, Growth, Decide];

export default function BenefitsJourney() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  return (
    <div className="relative">
      <p aria-hidden className="mb-4 pl-12 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-muted">Observation</p>
      <ol ref={ref} className="relative">
        {/* Rail */}
        <span aria-hidden className="absolute bottom-3 left-[15px] top-3 w-[2px] bg-sage" />
        <m.span
          aria-hidden
          style={{ scaleY: progress }}
          className="absolute bottom-3 left-[15px] top-3 w-[2px] origin-top bg-forest"
        />
        {WHY.benefits.map((b, i) => {
          const Diagram = DIAGRAMS[i];
          return (
            <m.li
              key={b.title}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -20% 0px" }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="relative pb-14 pl-12 last:pb-0 sm:pl-16"
            >
              <span className="absolute left-0 top-0 grid size-8 place-items-center rounded-full border-2 border-forest bg-white font-display text-xs font-bold text-forest">
                {i + 1}
              </span>
              <div className="grid gap-6 rounded-2xl border border-line bg-ivory/60 p-6 transition-colors duration-500 hover:border-forest/25 hover:bg-sage-soft sm:grid-cols-[1fr_auto] sm:items-center sm:p-7">
                <div>
                  <h3 className="text-xl font-semibold text-forest sm:text-[1.35rem]">{b.title}</h3>
                  <p className="mt-2.5 leading-relaxed text-muted">{b.text}</p>
                </div>
                <div aria-hidden className="sm:justify-self-end">
                  <Diagram />
                </div>
              </div>
            </m.li>
          );
        })}
      </ol>
      <p aria-hidden className="mt-5 flex items-center gap-3 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-forest">
        <span className="grid size-8 place-items-center rounded-full bg-lime">
          <span className="size-2 rounded-full bg-forest" />
        </span>
        Business improvement
      </p>
    </div>
  );
}
