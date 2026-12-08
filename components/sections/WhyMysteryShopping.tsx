import { WHY } from "@/lib/constants";
import Reveal from "@/components/ui/Reveal";
import BenefitsJourney from "./BenefitsJourney";

export default function WhyMysteryShopping() {
  return (
    <section id="why-mystery-shopping" aria-labelledby="why-title" className="section-y relative bg-white">
      <div className="container-x grid gap-16 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <Reveal>
              <p className="eyebrow text-forest">{WHY.eyebrow}</p>
              <h2 id="why-title" className="h2 mt-5 text-forest">
                {WHY.headline}
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-7 text-lg leading-relaxed text-charcoal/80">{WHY.intro}</p>
            </Reveal>
            <Reveal delay={0.15}>
              <blockquote className="relative my-9 border-y border-forest/15 py-7">
                <span aria-hidden className="absolute -top-px left-0 h-px w-16 bg-forest" />
                <p className="font-display text-[1.45rem] font-medium leading-snug tracking-[-0.02em] text-forest sm:text-[1.6rem]">
                  {WHY.question}
                </p>
              </blockquote>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="leading-relaxed text-muted">{WHY.body}</p>
            </Reveal>
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <Reveal>
            <p className="mb-10 text-[0.95rem] font-semibold text-charcoal">{WHY.listLead}</p>
          </Reveal>
          <BenefitsJourney />
        </div>
      </div>
    </section>
  );
}
