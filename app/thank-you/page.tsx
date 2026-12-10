import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck, Check, PhoneCall } from "lucide-react";
import { FAQ, SITE } from "@/lib/constants";
import Logo from "@/components/layout/Logo";
import { ButtonArrow, buttonClasses } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: `Thank You | ${SITE.name}`,
  description: "Your mystery shopping inquiry has been received.",
  alternates: { canonical: "/thank-you" },
  robots: { index: false, follow: true },
};

const NEXT_STEPS = [
  {
    title: "Expect a call in 10–20 seconds",
    text: "Our AI assistant will call the phone number you provided to learn more about your inquiry. Please keep your phone nearby.",
  },
  {
    title: "We connect with you",
    // Approved copy from the "How do I get started?" FAQ answer.
    text: FAQ.items[4].a.replace(/^Simply submit your details through our inquiry form\.\s*/, ""),
  },
];

export default async function ThankYouPage({ searchParams }: { searchParams: Promise<{ call?: string; booked?: string }> }) {
  const { call, booked } = await searchParams;
  // "?call=no" when the visitor didn't consent to the AI call: no call is placed, so don't promise one.
  const willCall = call !== "no";
  // "?booked=<ISO time>" when they booked a call in the scheduling pop-up.
  const bookedAt =
    booked && !Number.isNaN(Date.parse(booked))
      ? new Date(booked).toLocaleString("en-US", {
          timeZone: "America/New_York",
          weekday: "long",
          month: "long",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
          timeZoneName: "short",
        })
      : undefined;
  const steps = willCall ? NEXT_STEPS : NEXT_STEPS.slice(1);
  return (
    <div className="relative flex min-h-svh flex-col overflow-x-clip bg-ivory">
      <div aria-hidden className="grain pointer-events-none absolute inset-0 opacity-[0.05]" />

      <header className="container-x relative flex h-20 items-center">
        <Link href="/" aria-label={`${SITE.name} home`} className="rounded">
          <Logo />
        </Link>
      </header>

      <main id="main" className="container-x relative flex flex-1 items-center py-12 sm:py-20">
        <div className="mx-auto w-full max-w-2xl">
          <span className="rise grid size-16 place-items-center rounded-full bg-lime text-forest">
            <Check className="size-8" strokeWidth={2.5} />
          </span>
          <p className="eyebrow rise mt-8 text-forest/75">Inquiry received</p>
          <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.08] tracking-[-0.035em] text-forest sm:text-5xl">
            Thank You for Your Inquiry.
          </h1>
          <p className="rise mt-5 max-w-xl text-lg leading-relaxed text-muted">
            We&apos;ve received your details and sent a confirmation to your email. Our team will be in touch to discuss a mystery shopping program designed
            around your business needs.
          </p>

          {willCall && (
            <div
              role="status"
              className="rise mt-10 flex items-center gap-5 rounded-2xl bg-forest p-5 text-ivory shadow-[0_24px_60px_-30px_rgba(18,59,50,.8)] sm:p-6"
            >
              <span className="relative grid size-12 shrink-0 place-items-center">
                <span aria-hidden className="absolute inset-0 rounded-full bg-lime/40 motion-safe:animate-ping" />
                <span className="relative grid size-12 place-items-center rounded-full bg-lime text-forest">
                  <PhoneCall className="size-5" strokeWidth={2.25} />
                </span>
              </span>
              <p className="leading-relaxed text-sage">
                <strong className="block font-semibold text-ivory">Your phone is about to ring.</strong>
                Our AI assistant will call you within 10–20 seconds.
              </p>
            </div>
          )}

          {bookedAt && (
            <div role="status" className={`rise ${willCall ? "mt-4" : "mt-10"} flex items-center gap-5 rounded-2xl border border-line bg-white p-5 sm:p-6`}>
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-lime-soft text-forest">
                <CalendarCheck className="size-5" strokeWidth={2.25} />
              </span>
              <p className="leading-relaxed text-muted">
                <strong className="block font-semibold text-charcoal">
                  Your call is booked for {bookedAt}.
                </strong>
                A calendar invite with the meeting link is on its way to your email.
              </p>
            </div>
          )}

          <ol className="rise mt-12 space-y-6 border-t border-line pt-10">
            {steps.map((s, i) => (
              <li key={s.title} className="flex gap-5">
                <span className="grid size-9 shrink-0 place-items-center rounded-full border border-forest/20 font-display text-sm font-bold text-forest">
                  {i + 1}
                </span>
                <div>
                  <h2 className="font-semibold text-charcoal">{s.title}</h2>
                  <p className="mt-1 leading-relaxed text-muted">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>

          <Link href="/" className={buttonClasses("primary", "rise mt-12")}>
            Back to homepage
            <ButtonArrow />
          </Link>
        </div>
      </main>

      <footer className="container-x relative py-8 text-sm text-muted">
        © {new Date().getFullYear()} {SITE.name}. All rights reserved.
      </footer>
    </div>
  );
}
