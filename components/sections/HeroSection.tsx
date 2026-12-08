import { ArrowDown } from "lucide-react";
import { HERO, SERVICES } from "@/lib/constants";
import ContactForm from "@/components/ui/ContactForm";
import ContactLink from "@/components/ui/ContactLink";
import JourneyVisual from "./JourneyVisual";

const d = (s: number) => ({ animationDelay: `${s}s` });

export default function HeroSection() {
  return (
    <section id="home" aria-labelledby="hero-title" className="relative overflow-x-clip bg-ivory pt-28 sm:pt-32 lg:pt-36">
      {/* Editorial column rules */}
      <div aria-hidden className="pointer-events-none absolute inset-0 hidden lg:block">
        <div className="container-x grid h-full grid-cols-12 gap-x-10">
          {Array.from({ length: 12 }).map((_, i) => (
            <span key={i} className="h-full border-l border-forest/[0.05]" />
          ))}
        </div>
      </div>

      <div className="container-x relative grid gap-y-14 lg:grid-cols-12 lg:gap-x-10">
        <div className="lg:col-span-7">
          <p className="eyebrow rise text-forest" style={d(0.05)}>
            {HERO.eyebrow}
          </p>
          <h1
            id="hero-title"
            className="mt-6 text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.04em] text-charcoal sm:text-6xl lg:text-[4.1rem] xl:text-[4.6rem]"
          >
            {/* No fade on the headline: it is the LCP element, so it paints immediately. */}
            <span className="block">{HERO.headlineStart}</span>
            <span className="relative mt-1 inline-block text-forest">
              {HERO.headlineAccent}
              <svg
                aria-hidden
                viewBox="0 0 400 18"
                preserveAspectRatio="none"
                className="absolute -bottom-2 left-0 h-3 w-full text-lime sm:-bottom-3 sm:h-4"
              >
                <path
                  d="M3 13 C 90 4, 220 2, 397 9"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="6"
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray="1"
                  style={{ animation: "draw 1.2s 0.5s cubic-bezier(.16,1,.3,1) both" }}
                />
              </svg>
            </span>
          </h1>

          <p className="rise mt-9 max-w-[38rem] text-lg leading-relaxed text-charcoal/80 sm:text-[1.15rem]" style={d(0.36)}>
            {HERO.subheadline}
          </p>
          <p
            className="rise mt-5 max-w-[34rem] border-l-2 border-lime pl-4 text-[0.98rem] leading-relaxed text-muted"
            style={d(0.44)}
          >
            {HERO.supporting}
          </p>

          <div className="rise mt-9 flex flex-wrap items-center gap-x-7 gap-y-4" style={d(0.52)}>
            <ContactLink>{HERO.cta}</ContactLink>
            <a
              href="#services"
              className="group inline-flex items-center gap-2 text-[0.95rem] font-semibold text-forest underline decoration-forest/25 decoration-1 underline-offset-[6px] transition-colors hover:decoration-forest"
            >
              Explore our services
              <ArrowDown className="size-4 transition-transform duration-300 group-hover:translate-y-0.5" />
            </a>
          </div>

          <div className="mt-14 lg:mt-16">
            <JourneyVisual />
          </div>
        </div>

        {/* Inquiry form */}
        {/* id lives on the static wrapper: scrolling to a sticky element lands in the wrong place */}
        <div id="contact" className="lg:col-span-5">
          <div
            className="rise rounded-[22px] border border-line bg-white p-6 shadow-[0_40px_80px_-40px_rgba(18,59,50,.35)] sm:p-8 lg:sticky lg:top-28"
            style={d(0.3)}
          >
            <div className="mb-7 flex items-start justify-between gap-4">
              <div>
                <p className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-muted">Inquiry</p>
                <h2 id="contact-title" className="mt-2 text-[1.6rem] font-semibold leading-tight text-forest sm:text-[1.8rem]">
                  {HERO.formHeading}
                </h2>
              </div>
              <span aria-hidden className="mt-1 hidden size-11 shrink-0 place-items-center rounded-full bg-sage text-forest sm:grid">
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </span>
            </div>
            <ContactForm />
          </div>
        </div>
      </div>

      {/* Channel index */}
      <nav aria-label="Mystery shopping channels" className="relative mt-20 border-t border-forest/10 lg:mt-24">
        <ul className="container-x flex gap-x-8 overflow-x-auto py-5 text-sm [scrollbar-width:none] sm:justify-between">
          {SERVICES.items.map((s, i) => (
            <li key={s.key} className="shrink-0">
              <a href={`#service-${s.key}`} className="group flex items-baseline gap-2.5 font-medium text-charcoal/70 transition-colors hover:text-forest">
                <span className="font-display text-xs tabular-nums text-forest/75">0{i + 1}</span>
                {s.title.replace(" Mystery Shopping", "")}
                <span className="h-px w-0 self-center bg-forest transition-all duration-300 group-hover:w-5" />
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
