/**
 * Centralised site content. All copy below is the approved copy from
 * "MS Services - Landing page.docx". Edit here, not in the components.
 */

export const SITE = {
  name: "iSN Mystery Shopping",
  tagline: "Mystery Shopping Services",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  title: "Mystery Shopping Services | Customer Experience Evaluation – iSN Mystery Shopping",
  description:
    "Discover iSN's mystery shopping services to evaluate customer experiences, improve employee performance, identify operational gaps, and strengthen service quality.",
  /**
   * Contact details were not supplied. Fill these in to show them in the footer
   * and in the Organization structured data. Empty values are simply not rendered.
   */
  contact: {
    email: "",
    phone: "",
    address: "",
  } as { email: string; phone: string; address: string },
  /** e.g. [{ label: "LinkedIn", href: "https://www.linkedin.com/company/..." }] */
  social: [] as { label: string; href: string }[],
} as const;

export const NAV = [
  { label: "Home", href: "#home", id: "home" },
  { label: "Why Mystery Shopping", href: "#why-mystery-shopping", id: "why-mystery-shopping" },
  { label: "Our Services", href: "#services", id: "services" },
  { label: "How It Works", href: "#how-it-works", id: "how-it-works" },
  { label: "Industries", href: "#industries", id: "industries" },
] as const;

const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}`;

export const HERO = {
  eyebrow: "Mystery Shopping Services",
  headlineStart: "See Your Business Through Your",
  headlineAccent: "Customers' Eyes.",
  subheadline:
    "Understand what your customers really experience at every interaction. iSN's mystery shopping services help you evaluate service quality, identify operational gaps, measure employee performance, and uncover opportunities to improve customer satisfaction.",
  supporting:
    "Get the insights you need to deliver exceptional customer experiences and build a stronger business.",
  cta: "Get in Touch",
  image: {
    src: unsplash("1556742049-0cfed4f6a45d"),
    alt: "Store associate assisting a customer at a retail checkout counter",
  },
  formHeading: "Let's Talk About Your Business",
  formButton: "Submit Inquiry",
  /** Shown beside the required checkbox and stored with each lead as the consent record. Have counsel review before launch. */
  consent:
    "I agree to receive an automated AI voice call from iSN Mystery Shopping at the phone number above within seconds of submitting this form, to discuss my inquiry. Consent is not a condition of purchase.",
};

export const WHY = {
  eyebrow: "Why Mystery Shopping Matters",
  headline: "You Can't Improve What You Can't See.",
  intro:
    "Your customers' experiences shape how they perceive your brand, whether they return, and whether they recommend your business to others.",
  question: "But are your teams consistently delivering the experience your brand promises?",
  body: "Mystery shopping gives you an unbiased perspective of your business by evaluating real-world customer interactions. It helps you understand what's working, where improvements are needed, and how consistently your standards are being followed.",
  listLead: "With mystery shopping, you can:",
  benefits: [
    {
      title: "Understand Customer Experiences",
      text: "Discover how customers experience your brand across different touchpoints.",
    },
    {
      title: "Identify Performance Gaps",
      text: "Uncover inconsistencies in customer service, employee interactions, and operational execution.",
    },
    {
      title: "Improve Employee Performance",
      text: "Identify opportunities for coaching, training, and better service delivery.",
    },
    {
      title: "Make Informed Decisions",
      text: "Turn customer experience observations into actionable business improvements.",
    },
  ],
};

export type ServiceKey = "in-person" | "telephone" | "digital" | "video" | "competitive";

export const SERVICES = {
  eyebrow: "Our Mystery Shopping Services",
  headline: "Evaluate Every Customer Touchpoint.",
  intro:
    "Every customer interaction matters. Our mystery shopping programs help you evaluate customer experiences across multiple channels and business environments.",
  items: [
    {
      key: "in-person" as ServiceKey,
      title: "In-Person Mystery Shopping",
      text: "Evaluate in-store customer service, employee interactions, store presentation, product knowledge, and the overall customer experience.",
      focus: ["Customer service", "Employee interactions", "Store presentation", "Product knowledge"],
      image: {
        src: unsplash("1546213290-e1b492ab3eee"),
        alt: "Bright, minimal clothing boutique with a shopper browsing the racks",
      },
    },
    {
      key: "telephone" as ServiceKey,
      title: "Telephone Mystery Shopping",
      text: "Assess how your teams handle customer calls, respond to inquiries, resolve concerns, and represent your brand over the phone.",
      focus: ["Call handling", "Inquiry response", "Concern resolution", "Brand representation"],
      image: {
        src: unsplash("1766066014237-00645c74e9c6"),
        alt: "Customer service representative wearing a headset while taking a call",
      },
    },
    {
      key: "digital" as ServiceKey,
      title: "Digital Mystery Shopping",
      text: "Evaluate websites, mobile applications, online shopping journeys, lead forms, and digital customer support experiences.",
      focus: ["Website", "Mobile app", "Online checkout", "Lead form", "Digital support"],
      image: {
        src: unsplash("1768987439370-bd60d3d0b28b"),
        alt: "Shopper browsing an online store on a smartphone",
      },
    },
    {
      key: "video" as ServiceKey,
      title: "Video Mystery Shopping",
      text: "Gain visual insights into customer interactions and service delivery to support employee coaching and operational improvements.",
      focus: ["Customer interactions", "Service delivery", "Employee coaching"],
      image: {
        src: unsplash("1778790508237-3c6cb00f152a"),
        alt: "Customer paying a smiling team member at a café counter",
      },
    },
    {
      key: "competitive" as ServiceKey,
      title: "Competitive Mystery Shopping",
      text: "Understand how your business compares with competitors in customer service, sales processes, pricing, and overall customer experience.",
      focus: ["Customer service", "Sales processes", "Pricing", "Overall customer experience"],
    },
  ],
};

export const PROCESS = {
  eyebrow: "How It Works",
  headline: "From Customer Experience to Actionable Insights.",
  intro:
    "Our mystery shopping process helps you move beyond assumptions and understand what's happening across your business.",
  steps: [
    {
      title: "Understand Your Business Goals",
      text: "We learn about your business, customer journey, service expectations, and the key performance areas you want to evaluate.",
    },
    {
      title: "Design Your Mystery Shopping Program",
      text: "We develop an evaluation approach based on your objectives, locations, customer touchpoints, and assessment criteria.",
    },
    {
      title: "Conduct Mystery Shopping Evaluations",
      text: "Trained evaluators assess real customer experiences through selected channels and document their observations.",
    },
    {
      title: "Analyze Results and Share Insights",
      text: "Receive structured reports and performance insights highlighting strengths, gaps, and areas requiring attention.",
    },
    {
      title: "Turn Insights Into Improvements",
      text: "Use the findings to strengthen employee training, improve operational consistency, and enhance customer experiences.",
    },
  ],
};

export const WHY_ISN = {
  eyebrow: "Why Choose iSN Mystery Shopping?",
  headline: "More Than Evaluations. Insights That Drive Improvement.",
  intro:
    "Choosing the right mystery shopping partner means having more than just someone evaluating your business. It means having a team that understands customer experience and knows how to turn observations into meaningful improvements.",
  metrics: [
    {
      value: 25,
      decimals: 0,
      suffix: "+",
      unit: "Years",
      title: "25+ Years of Industry Experience",
      text: "Decades of experience delivering customer experience and mystery shopping solutions.",
    },
    {
      value: 1.2,
      decimals: 1,
      suffix: "M+",
      unit: "Evaluators",
      title: "Extensive Evaluator Network",
      text: "Access to a nationwide network of more than 1.2 million evaluators.",
    },
  ],
  differentiators: [
    {
      title: "Customized Mystery Shopping Programs",
      text: "Evaluation programs designed around your business goals, industry, and customer experience requirements.",
    },
    {
      title: "Actionable Reporting",
      text: "Clear performance reporting and insights to help identify trends, measure progress, and prioritize improvements.",
    },
    {
      title: "Dedicated Client Support",
      text: "Experienced support to help you understand your results and make the most of your mystery shopping program.",
    },
  ],
};

export const INDUSTRIES = {
  eyebrow: "Industries We Serve",
  headline: "Customer Experience Matters Across Every Industry.",
  intro:
    "Mystery shopping helps businesses across industries understand how their customers are being treated and whether their service standards are being delivered consistently.",
  items: [
    {
      title: "Retail",
      text: "Evaluate employee engagement, sales interactions, product knowledge, and overall store experience.",
      image: { src: unsplash("1567958436049-f2903793328b"), alt: "Spacious department store floor with shoppers" },
    },
    {
      title: "Restaurants & QSR",
      text: "Assess service quality, order accuracy, cleanliness, and customer satisfaction.",
      image: { src: unsplash("1516788875874-c5912cae7b43"), alt: "Waiter carrying a tray of drinks through a restaurant" },
    },
    {
      title: "Hospitality",
      text: "Understand guest experiences, employee interactions, and consistency in service delivery.",
      image: { src: unsplash("1660557989695-14fac79c086d"), alt: "Hotel lobby with a black marble reception desk" },
    },
    {
      title: "Automotive",
      text: "Evaluate sales interactions, product knowledge, dealership experiences, and customer follow-ups.",
      image: { src: unsplash("1794208634836-4ed459bde8d9"), alt: "Salesperson speaking with customers beside a car in a dealership showroom" },
    },
    {
      title: "Financial Services",
      text: "Assess customer assistance, service quality, and consistency across customer interactions.",
      image: { src: unsplash("1758520144437-f068ecaf0d83"), alt: "Advisor meeting a client across a desk in a financial services office" },
    },
    {
      title: "Convenience & Fuel",
      text: "Evaluate customer service, cleanliness, and operational standards.",
      image: { src: unsplash("1759137065301-536573f9455e"), alt: "Brightly lit fuel station forecourt at night" },
    },
  ],
};

export const FINAL_CTA = {
  headline: "Ready to See What Your Customers Really Experience?",
  text: "Take the next step toward understanding your customer experience. Connect with our team to explore a mystery shopping program designed around your business needs.",
  cta: "Let's Start a Conversation",
};

export const FAQ = {
  eyebrow: "FAQ",
  headline: "Frequently Asked Questions",
  items: [
    {
      q: "What is mystery shopping?",
      a: "Mystery shopping is a method of evaluating customer experience through trained evaluators who interact with a business as regular customers. They assess service quality, employee behavior, and other predefined business standards.",
    },
    {
      q: "How can mystery shopping benefit my business?",
      a: "Mystery shopping helps identify service gaps, measure employee performance, improve operational consistency, and understand how customers experience your brand.",
    },
    {
      q: "Can mystery shopping be conducted online and over the phone?",
      a: "Yes. Evaluations can cover physical locations, telephone interactions, websites, mobile applications, and other digital customer touchpoints.",
    },
    {
      q: "Are mystery shopping programs customized?",
      a: "Yes. Programs can be designed around your business objectives, industry, customer journey, locations, and specific performance indicators.",
    },
    {
      q: "How do I get started?",
      a: "Simply submit your details through our inquiry form. Our team will connect with you to understand your requirements and discuss an appropriate mystery shopping solution.",
    },
  ],
};
