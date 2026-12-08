"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, m } from "motion/react";
import { X } from "lucide-react";
import { NAV, SERVICES } from "@/lib/constants";
import Logo from "./Logo";
import ContactLink from "@/components/ui/ContactLink";

export default function MobileNavigation({ open, onClose }: { open: boolean; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLElement>("a,button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      // Keep Tab focus inside the drawer while it is open.
      if (e.key === "Tab" && panel.current) {
        const items = panel.current.querySelectorAll<HTMLElement>("a,button");
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <m.div
          className="fixed inset-0 z-[60] lg:hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button aria-label="Close menu" tabIndex={-1} className="absolute inset-0 bg-charcoal/40" onClick={onClose} />
          <m.div
            id="mobile-nav"
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            className="on-dark absolute inset-y-0 right-0 flex w-full max-w-[420px] flex-col overflow-y-auto bg-forest px-6 pb-8 text-ivory"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", ease: [0.16, 1, 0.3, 1], duration: 0.5 }}
          >
            <div className="flex h-20 shrink-0 items-center justify-between">
              <a href="#home" onClick={onClose}>
                <Logo tone="light" />
              </a>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className="grid size-11 place-items-center rounded-full border border-ivory/20 hover:border-lime hover:text-lime"
              >
                <X className="size-5" />
              </button>
            </div>
            <nav aria-label="Mobile" className="mt-6">
              <ul className="divide-y divide-ivory/10 border-y border-ivory/10">
                {NAV.map((item, i) => (
                  <m.li
                    key={item.id}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.12 + i * 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <a href={item.href} onClick={onClose} className="flex items-baseline gap-4 py-4 font-display text-2xl font-semibold tracking-tight hover:text-lime">
                      <span className="text-xs font-medium tabular-nums text-sage/70">0{i + 1}</span>
                      {item.label}
                    </a>
                    {item.id === "services" && (
                      <ul className="-mt-1 mb-4 space-y-1 pl-9">
                        {SERVICES.items.map((s) => (
                          <li key={s.key}>
                            <a href={`#service-${s.key}`} onClick={onClose} className="block py-1.5 text-[0.95rem] text-sage/80 hover:text-lime">
                              {s.title}
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </m.li>
                ))}
              </ul>
            </nav>
            <div className="mt-auto pt-10">
              <ContactLink variant="lime" className="w-full justify-between" onNavigate={onClose}>
                Contact
              </ContactLink>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
