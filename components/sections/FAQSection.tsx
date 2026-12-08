import { FAQ } from "@/lib/constants";
import FAQAccordion from "@/components/ui/FAQAccordion";
import ContactLink from "@/components/ui/ContactLink";
import Reveal from "@/components/ui/Reveal";

export default function FAQSection() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="section-y bg-white">
      <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-10">
        <Reveal className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <p className="eyebrow text-forest">{FAQ.eyebrow}</p>
            <h2 id="faq-title" className="h2 mt-5 text-forest">
              {FAQ.headline}
            </h2>
            <p className="mt-6 max-w-sm leading-relaxed text-muted">
              Have a question that isn&apos;t covered here?{" "}
              <ContactLink plain className="font-semibold text-forest underline decoration-lime decoration-2 underline-offset-4 hover:decoration-forest">
                Get in touch
              </ContactLink>
              .
            </p>
          </div>
        </Reveal>
        <Reveal delay={0.1} className="lg:col-span-7 lg:col-start-6">
          <FAQAccordion items={FAQ.items} />
        </Reveal>
      </div>
    </section>
  );
}
