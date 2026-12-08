"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { Check, Eye, Globe, Phone, Smartphone, Store } from "lucide-react";
import { HERO } from "@/lib/constants";

/** Illustrative only: qualitative states, no invented figures. */
const TOUCHPOINTS = [
  { icon: Store, label: "In-store visit", status: "Standard met" },
  { icon: Phone, label: "Phone inquiry", status: "Observed" },
  { icon: Globe, label: "Website journey", status: "Gap identified" },
  { icon: Smartphone, label: "Mobile app", status: "Insight ready" },
];

const PINS = [
  { top: "16%", left: "30%", label: "Greeting & engagement" },
  { top: "60%", left: "7%", label: "Checkout experience" },
];

export default function JourneyVisual() {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const t = window.setInterval(() => setStep((s) => (s + 1) % TOUCHPOINTS.length), 2200);
    return () => window.clearInterval(t);
  }, [reduce]);

  return (
    <div className="relative" aria-hidden>
      {/* Photograph with evaluation pins */}
      <m.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.1, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="relative aspect-[4/3] w-full overflow-hidden rounded-[18px] bg-sage sm:aspect-[16/10] lg:aspect-[5/4] lg:w-[66%]"
      >
        <Image
          src={HERO.image.src}
          alt=""
          fill
          preload
          sizes="(min-width: 1320px) 470px, (min-width: 1024px) 36vw, 100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest/45 via-transparent to-transparent" />
        {/* Viewfinder corners: the "observer" frame */}
        {["left-4 top-4 border-l-2 border-t-2", "right-4 top-4 border-r-2 border-t-2", "bottom-4 left-4 border-b-2 border-l-2", "bottom-4 right-4 border-b-2 border-r-2"].map((c) => (
          <span key={c} className={`absolute size-6 border-ivory/80 ${c}`} />
        ))}
        {PINS.map((p, i) => (
          <m.div
            key={p.label}
            className="absolute flex items-center gap-2"
            style={{ top: p.top, left: p.left }}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1 + i * 0.25, duration: 0.6 }}
          >
            <span className="relative grid size-5 place-items-center">
              <span className="absolute inset-0 animate-ping rounded-full bg-lime/70 [animation-duration:2.4s]" />
              <span className="relative size-2.5 rounded-full bg-lime ring-4 ring-lime/30" />
            </span>
            <span className="rounded-full bg-charcoal/75 px-3 py-1 text-[0.7rem] font-medium text-ivory backdrop-blur-sm">{p.label}</span>
          </m.div>
        ))}
        <div className="absolute bottom-5 left-5 hidden items-center gap-2 rounded-full bg-ivory/95 py-1.5 pl-2 pr-3.5 text-[0.7rem] font-semibold text-forest sm:flex">
          <span className="grid size-5 place-items-center rounded-full bg-forest text-lime">
            <Eye className="size-3" />
          </span>
          Real customer interaction
        </div>
      </m.div>

      {/* Journey evaluation panel (outer div positions, inner m.div animates: keeps transforms separate) */}
      <div className="relative z-10 mx-4 -mt-16 sm:mx-auto sm:max-w-[360px] lg:absolute lg:right-0 lg:top-1/2 lg:mx-0 lg:mt-0 lg:w-[48%] lg:max-w-none lg:-translate-y-1/2">
      <m.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-2xl border border-line bg-white p-4 shadow-[0_30px_60px_-30px_rgba(18,59,50,.45)] lg:p-5"
      >
        <div className="flex items-center justify-between px-1 pb-3">
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-muted">Customer journey</p>
          <span className="flex items-center gap-1.5 text-[0.7rem] font-semibold text-forest">
            <span className="size-1.5 rounded-full bg-lime [animation:blink_1.6s_infinite]" /> Evaluating
          </span>
        </div>
        <ol className="relative space-y-1">
          <span className="absolute bottom-5 left-[22px] top-5 w-px bg-line" />
          {TOUCHPOINTS.map((t, i) => {
            const active = i === step;
            const done = i < step || reduce;
            const Icon = t.icon;
            return (
              <li
                key={t.label}
                className={`relative flex items-center gap-3 rounded-xl px-2 py-2 transition-colors duration-500 ${active ? "bg-sage-soft" : ""}`}
              >
                <span
                  className={`relative z-10 grid size-7 shrink-0 place-items-center rounded-full border transition-colors duration-500 ${
                    active ? "border-forest bg-forest text-lime" : done ? "border-forest/20 bg-white text-forest" : "border-line bg-white text-muted"
                  }`}
                >
                  <Icon className="size-3.5" />
                </span>
                <span className={`flex-1 text-[0.82rem] font-medium ${active ? "text-forest" : "text-charcoal/80"}`}>{t.label}</span>
                <AnimatePresence mode="wait">
                  {(active || done) && (
                    <m.span
                      key={active ? "active" : "done"}
                      initial={{ opacity: 0, x: 6 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.66rem] font-semibold ${
                        t.status === "Gap identified" ? "bg-[#f6ead2] text-[#7a5413]" : "bg-lime-soft text-forest"
                      }`}
                    >
                      {done && !active && <Check className="size-3" strokeWidth={3} />}
                      {t.status}
                    </m.span>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ol>
      </m.div>
      </div>
    </div>
  );
}
