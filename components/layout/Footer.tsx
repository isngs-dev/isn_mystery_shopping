import { HERO, NAV, SERVICES, SITE } from "@/lib/constants";
import ContactLink from "@/components/ui/ContactLink";
import Logo from "./Logo";

export default function Footer() {
  const { email, phone, address } = SITE.contact;
  const hasContact = Boolean(email || phone || address);
  return (
    <footer className="on-dark bg-charcoal text-ivory">
      <div className="container-x">
        <div className="flex flex-col gap-8 border-b border-ivory/10 py-14 md:flex-row md:items-center md:justify-between">
          <p className="max-w-xl font-display text-2xl font-semibold leading-snug tracking-[-0.02em] sm:text-3xl">
            {HERO.formHeading}
          </p>
          <ContactLink variant="lime" className="self-start md:self-auto">
            {HERO.cta}
          </ContactLink>
        </div>

        <div className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-12">
          <div className="sm:col-span-2 lg:col-span-5">
            <Logo tone="light" />
            <p className="mt-6 max-w-sm leading-relaxed text-sage/70">
              IntelliShop&apos;s mystery shopping services help you evaluate service quality, identify operational gaps, measure
              employee performance, and uncover opportunities to improve customer satisfaction.
            </p>
            {hasContact && (
              <ul className="mt-6 space-y-1.5 text-sm text-sage/80">
                {email && (
                  <li>
                    <a href={`mailto:${email}`} className="hover:text-lime">
                      {email}
                    </a>
                  </li>
                )}
                {phone && (
                  <li>
                    <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="hover:text-lime">
                      {phone}
                    </a>
                  </li>
                )}
                {address && <li>{address}</li>}
              </ul>
            )}
          </div>

          <nav aria-label="Footer" className="lg:col-span-3">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-lime">Explore</p>
            <ul className="mt-5 space-y-3">
              {[...NAV, { label: "Why IntelliShop", href: "#why-intellishop", id: "why-intellishop" }, { label: "FAQ", href: "#faq", id: "faq" }].map((n) => (
                <li key={n.id}>
                  <a href={n.href} className="text-sage/80 transition-colors hover:text-lime">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Mystery shopping services" className="lg:col-span-4">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-lime">Mystery Shopping Services</p>
            <ul className="mt-5 space-y-3">
              {SERVICES.items.map((s) => (
                <li key={s.key}>
                  <a href={`#service-${s.key}`} className="text-sage/80 transition-colors hover:text-lime">
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="flex flex-col gap-4 border-t border-ivory/10 py-8 text-sm text-sage/70 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE.name}. All rights reserved.
          </p>
          {SITE.social.length > 0 && (
            <ul className="flex gap-5">
              {SITE.social.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="hover:text-lime">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
          <a href="#home" className="hover:text-lime">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
