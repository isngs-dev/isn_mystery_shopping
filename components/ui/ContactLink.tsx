"use client";

import { buttonClasses, ButtonArrow, type ButtonVariant } from "./Button";

/** Scrolls to the inquiry form and focuses its first field (focus skipped on touch to avoid popping the keyboard). */
export function goToContact(e?: React.MouseEvent) {
  const target = document.getElementById("contact");
  if (!target) return;
  e?.preventDefault();
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // html has scroll-padding-top for the fixed header; the target lands that far from the top.
  const offset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const arrived = () => Math.abs(target.getBoundingClientRect().top - offset) < 4;
  const alreadyThere = arrived();
  target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  history.replaceState(null, "", "#contact");
  if (window.matchMedia("(pointer: coarse)").matches) return;
  const focus = () => document.getElementById("fullName")?.focus({ preventScroll: true });
  if (reduce || alreadyThere) return focus();
  // Focus once the smooth scroll has arrived (focusing mid-scroll can cancel it). Polling is
  // used because scrollend fires inconsistently across browsers for long smooth scrolls.
  const started = performance.now();
  const poll = window.setInterval(() => {
    if (arrived() || performance.now() - started > 3000) {
      window.clearInterval(poll);
      focus();
    }
  }, 100);
}

type Props = {
  children: React.ReactNode;
  variant?: ButtonVariant;
  className?: string;
  /** Render as a plain link instead of a pill button. */
  plain?: boolean;
  onNavigate?: () => void;
};

export default function ContactLink({ children, variant = "primary", className = "", plain, onNavigate }: Props) {
  return (
    <a
      href="#contact"
      onClick={(e) => {
        onNavigate?.();
        goToContact(e);
      }}
      className={plain ? className : buttonClasses(variant, className)}
    >
      {children}
      {!plain && <ButtonArrow variant={variant} />}
    </a>
  );
}
