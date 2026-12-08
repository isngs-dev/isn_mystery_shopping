"use client";

import { useEffect, useState } from "react";
import { ChevronDown, Menu } from "lucide-react";
import { NAV, SERVICES } from "@/lib/constants";
import Logo from "./Logo";
import MobileNavigation from "./MobileNavigation";
import ContactLink from "@/components/ui/ContactLink";

const SECTION_IDS = [...NAV.map((n) => n.id), "why-intellishop", "faq"];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // Highlight the nav item for whichever section crosses the upper-middle of the viewport.
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-35% 0px -60% 0px" },
    );
    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => {
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, []);

  return (
    <>
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-500 ${
        scrolled ? "bg-ivory/88 shadow-[0_1px_0_rgba(18,59,50,.08)] backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <div className={`container-x flex items-center justify-between transition-[height] duration-500 ${scrolled ? "h-[68px]" : "h-20"}`}>
        <a href="#home" className="shrink-0">
          <Logo />
        </a>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((item) => {
              const isActive = active === item.id;
              const isServices = item.id === "services";
              return (
                <li key={item.id} className={isServices ? "group relative" : "relative"}>
                  <a
                    href={item.href}
                    aria-current={isActive ? "location" : undefined}
                    className={`relative flex items-center gap-1 rounded-full px-3.5 py-2 text-[0.9rem] font-medium transition-colors duration-300 ${
                      isActive ? "bg-sage/70 text-forest" : "text-charcoal/70 hover:bg-sage/40 hover:text-forest"
                    }`}
                  >
                    {item.label}
                    {isServices && (
                      <ChevronDown aria-hidden className="size-3.5 transition-transform duration-300 group-hover:rotate-180 group-focus-within:rotate-180" />
                    )}
                  </a>
                  {isServices && (
                    <div className="invisible absolute left-1/2 top-full w-[340px] -translate-x-1/2 translate-y-2 pt-3 opacity-0 transition-all duration-300 ease-out-expo group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                      <ul className="rounded-2xl border border-line bg-white p-2 shadow-[0_24px_60px_-24px_rgba(18,59,50,.35)]">
                        {SERVICES.items.map((s, i) => (
                          <li key={s.key}>
                            <a
                              href={`#service-${s.key}`}
                              className="group/item flex items-baseline gap-3 rounded-xl px-3.5 py-3 transition-colors hover:bg-sage-soft focus-visible:bg-sage-soft"
                            >
                              <span className="font-display text-xs font-semibold tabular-nums text-muted">0{i + 1}</span>
                              <span className="text-[0.92rem] font-medium text-charcoal group-hover/item:text-forest">{s.title}</span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <ContactLink className="hidden !min-h-11 sm:inline-flex">Contact</ContactLink>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            className="grid size-11 place-items-center rounded-full border border-forest/15 text-forest transition-colors hover:bg-sage lg:hidden"
          >
            <Menu className="size-5" />
          </button>
        </div>
      </div>
    </header>
    {/* Outside <header>: its backdrop-filter would otherwise become the containing block for the fixed drawer */}
    <MobileNavigation open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
