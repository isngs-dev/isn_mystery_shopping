"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import ContactLink from "@/components/ui/ContactLink";
import { HERO } from "@/lib/constants";

/** Mobile-only bottom bar: shown once the inquiry form has scrolled away, hidden while the form or footer is visible. */
export default function MobileStickyCTA() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const form = document.getElementById("contact");
    const footer = document.querySelector("footer");
    if (!form) return;
    // A scroll check (not IntersectionObserver): anchor jumps can move the form from below the
    // viewport to above it in one step, which an observer never reports.
    const update = () =>
      setShow(form.getBoundingClientRect().bottom < 0 && (!footer || footer.getBoundingClientRect().top > window.innerHeight));
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <m.div
          initial={{ y: "120%" }}
          animate={{ y: 0 }}
          exit={{ y: "120%" }}
          transition={{ type: "spring", stiffness: 320, damping: 34 }}
          className="fixed inset-x-0 bottom-0 z-40 border-t border-forest/10 bg-ivory/95 px-4 pb-[max(env(safe-area-inset-bottom),12px)] pt-3 backdrop-blur-md lg:hidden"
        >
          <ContactLink className="w-full justify-between">{HERO.cta}</ContactLink>
        </m.div>
      )}
    </AnimatePresence>
  );
}
