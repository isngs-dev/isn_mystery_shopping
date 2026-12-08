"use client";

import { useEffect, useState } from "react";
import { m, useReducedMotion } from "motion/react";

/** Running "REC" timecode for the video tile. */
export function Timecode() {
  const reduce = useReducedMotion();
  const [t, setT] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => setT((v) => v + 1), 1000);
    return () => window.clearInterval(id);
  }, [reduce]);
  const mm = String(Math.floor(t / 60) % 60).padStart(2, "0");
  const ss = String(t % 60).padStart(2, "0");
  return <span className="tabular-nums">00:{mm}:{ss}</span>;
}

/** Relative comparison bars for the competitive tile. Illustrative only; no scores shown. */
export function CompareBars({ rows }: { rows: string[] }) {
  // Visual proportions only: a mixed picture that suggests where you lead and where you trail.
  const shapes: [number, number][] = [
    [0.86, 0.68],
    [0.62, 0.78],
    [0.74, 0.7],
    [0.9, 0.72],
  ];
  return (
    <div>
      <div className="mb-6 flex gap-5 text-[0.72rem] font-semibold text-muted">
        <span className="flex items-center gap-2">
          <span className="h-2 w-5 rounded-full bg-forest" /> Your business
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2 w-5 rounded-full bg-[#b9c4b9]" /> Competitor
        </span>
      </div>
      <ul className="space-y-5">
        {rows.map((r, i) => (
          <li key={r}>
            <p className="mb-2 text-[0.82rem] font-medium text-charcoal">{r}</p>
            <div className="space-y-1.5">
              {shapes[i % shapes.length].map((w, j) => (
                <div key={j} className="h-2 overflow-hidden rounded-full bg-sage-soft">
                  <m.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${w * 100}%` }}
                    viewport={{ once: true, margin: "0px 0px -10% 0px" }}
                    transition={{ duration: 1.1, delay: 0.15 + i * 0.1 + j * 0.05, ease: [0.16, 1, 0.3, 1] }}
                    className={`h-full rounded-full ${j === 0 ? "bg-forest" : "bg-[#b9c4b9]"}`}
                  />
                </div>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
