"use client";

import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";

type Props = { value: number; decimals?: number; suffix?: string; className?: string };

/**
 * Server-renders the final value (crawlers and no-JS visitors see the real number),
 * then counts up from zero the first time it scrolls into view.
 */
export default function AnimatedCounter({ value, decimals = 0, suffix = "", className = "" }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduce = useReducedMotion();
  const format = (n: number) => n.toFixed(decimals);

  // Reset to zero on mount only if it's still off-screen, so nobody sees a jump.
  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    const r = el.getBoundingClientRect();
    if (r.top > window.innerHeight) el.textContent = format(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !inView || reduce || el.textContent === format(value)) return;
    const controls = animate(0, value, {
      duration: 2,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => (el.textContent = format(v)),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduce, value]);

  return (
    <span className={className}>
      <span ref={ref} className="tabular-nums">
        {format(value)}
      </span>
      {suffix}
    </span>
  );
}
