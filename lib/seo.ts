import { FAQ, SERVICES, SITE } from "./constants";

/** JSON-LD graph. Only facts present in the approved content are included. */
export function structuredData() {
  const orgId = `${SITE.url}/#organization`;
  const { email, phone, address } = SITE.contact;

  const organization: Record<string, unknown> = {
    "@type": "Organization",
    "@id": orgId,
    name: SITE.name,
    url: SITE.url,
    description:
      "iSN Mystery Shopping provides mystery shopping services that help businesses evaluate service quality, identify operational gaps, measure employee performance, and improve customer satisfaction.",
  };
  if (email) organization.email = email;
  if (phone) organization.telephone = phone;
  if (address) organization.address = address;
  if (SITE.social.length) organization.sameAs = SITE.social.map((s) => s.href);

  return {
    "@context": "https://schema.org",
    "@graph": [
      organization,
      {
        "@type": "WebSite",
        "@id": `${SITE.url}/#website`,
        url: SITE.url,
        name: `${SITE.name} – ${SITE.tagline}`,
        publisher: { "@id": orgId },
        inLanguage: "en",
      },
      {
        "@type": "Service",
        "@id": `${SITE.url}/#service`,
        name: "Mystery Shopping Services",
        serviceType: "Mystery shopping",
        description: SITE.description,
        provider: { "@id": orgId },
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Mystery Shopping Services",
          itemListElement: SERVICES.items.map((s) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: s.title, description: s.text },
          })),
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE.url}/#faq`,
        mainEntity: FAQ.items.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };
}
