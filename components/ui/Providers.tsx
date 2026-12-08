"use client";

import { LazyMotion, MotionConfig } from "motion/react";

const loadFeatures = () => import("@/lib/motion-features").then((mod) => mod.default);

/**
 * Motion features load after hydration (smaller initial bundle); `strict` makes any stray
 * full `motion.*` component throw so the bundle stays small. Respects prefers-reduced-motion.
 */
export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
