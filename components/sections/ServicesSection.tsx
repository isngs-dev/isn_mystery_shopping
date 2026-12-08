import Image from "next/image";
import { Check, Globe, Lock, MessageSquare, Phone, ShoppingBag, Smartphone, Store } from "lucide-react";
import { SERVICES } from "@/lib/constants";
import SectionHeading from "@/components/ui/SectionHeading";
import ServiceCard from "@/components/ui/ServiceCard";
import Reveal from "@/components/ui/Reveal";
import { CompareBars, Timecode } from "@/components/ui/ServiceVisuals";

const [inPerson, telephone, digital, video, competitive] = SERVICES.items;

/* ---------- 01 In-person: editorial photograph with evaluation markers ---------- */
function InPersonVisual() {
  const markers = [
    { top: "14%", left: "12%" },
    { top: "30%", left: "58%" },
    { top: "44%", left: "22%" },
    { top: "22%", left: "36%" },
  ];
  return (
    <>
      <Image
        src={inPerson.image!.src}
        alt={inPerson.image!.alt}
        fill
        sizes="(min-width: 1320px) 760px, (min-width: 1024px) 58vw, 100vw"
        className="object-cover object-[center_80%] transition-transform duration-[1.4s] ease-out-expo group-hover:scale-[1.04]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-forest-deep via-forest-deep/55 to-forest-deep/5" />
      <ul aria-label="Evaluated areas" className="absolute inset-0 hidden sm:block">
        {inPerson.focus.map((f, i) => (
          <li
            key={f}
            style={{ top: markers[i].top, left: markers[i].left, transitionDelay: `${i * 70}ms` }}
            className="absolute flex items-center gap-2 transition-all duration-500 ease-out-expo [@media(hover:hover)]:translate-y-2 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100"
          >
            <span className="grid size-5 place-items-center rounded-full bg-lime text-forest">
              <Check className="size-3" strokeWidth={3} />
            </span>
            <span className="rounded-full bg-ivory px-3 py-1 text-[0.72rem] font-semibold text-forest shadow-lg">{f}</span>
          </li>
        ))}
      </ul>
      <span className="absolute right-6 top-6 hidden items-center gap-2 rounded-full border border-ivory/30 px-3 py-1.5 text-[0.7rem] font-semibold text-ivory backdrop-blur-sm sm:flex">
        <Store className="size-3.5" /> On location
      </span>
    </>
  );
}

/* ---------- 02 Telephone: live call card with waveform and checklist ---------- */
function TelephoneVisual() {
  return (
    <div aria-hidden className="relative mb-10 rounded-2xl bg-ivory p-4 text-charcoal shadow-[0_30px_50px_-30px_rgba(0,0,0,.6)] transition-transform duration-700 ease-out-expo group-hover:-translate-y-1">
      <div className="flex items-center gap-3">
        <span className="relative size-11 shrink-0 overflow-hidden rounded-full bg-sage">
          <Image src={telephone.image!.src} alt="" fill sizes="44px" className="object-cover" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[0.82rem] font-semibold text-forest">Customer inquiry call</p>
          <p className="flex items-center gap-1.5 text-[0.7rem] text-muted">
            <span className="size-1.5 rounded-full bg-[#3d9a5b] [animation:blink_1.4s_infinite]" /> Connected
          </p>
        </div>
        <span className="grid size-9 place-items-center rounded-full bg-forest text-lime">
          <Phone className="size-4" />
        </span>
      </div>
      <div className="mt-4 flex h-10 items-center gap-[3px] rounded-xl bg-sage-soft px-3">
        {Array.from({ length: 34 }).map((_, i) => (
          <span
            key={i}
            className="h-full flex-1 origin-center rounded-full bg-forest/70 group-hover:bg-forest"
            style={{ animation: `wave ${0.9 + ((i * 37) % 7) / 10}s ease-in-out ${(i % 6) * 0.08}s infinite` }}
          />
        ))}
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-2">
        {telephone.focus.map((f, i) => (
          <li key={f} className="flex items-center gap-2 text-[0.72rem] font-medium text-charcoal/80">
            <span
              style={{ transitionDelay: `${i * 90}ms` }}
              className="grid size-4 shrink-0 place-items-center rounded-full border border-forest/25 text-transparent transition-colors duration-300 group-hover:border-forest group-hover:bg-forest group-hover:text-lime"
            >
              <Check className="size-2.5" strokeWidth={3.5} />
            </span>
            {f}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- 03 Digital: browser + phone journey mockup ---------- */
function DigitalVisual() {
  const steps = [
    { icon: Globe, label: "Website" },
    { icon: Smartphone, label: "App" },
    { icon: ShoppingBag, label: "Checkout" },
    { icon: MessageSquare, label: "Support" },
  ];
  return (
    <div aria-hidden className="relative mb-10 h-[230px] sm:h-[210px]">
      {/* Browser */}
      <div className="absolute left-0 top-0 w-[82%] overflow-hidden rounded-xl border border-forest/10 bg-white shadow-[0_20px_40px_-24px_rgba(18,59,50,.5)] transition-transform duration-700 ease-out-expo group-hover:-translate-y-1.5 group-hover:-rotate-1">
        <div className="flex items-center gap-2 border-b border-line bg-ivory px-3 py-2">
          <span className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <span key={i} className="size-2 rounded-full bg-forest/15" />
            ))}
          </span>
          <span className="flex flex-1 items-center gap-1.5 rounded-md bg-white px-2 py-1 text-[0.62rem] text-muted">
            <Lock className="size-2.5" /> yourbrand.com/contact
          </span>
        </div>
        <div className="space-y-2.5 p-4">
          <span className="block h-2 w-1/2 rounded-full bg-forest/80" />
          <span className="block h-1.5 w-4/5 rounded-full bg-forest/15" />
          <span className="block h-1.5 w-3/5 rounded-full bg-forest/15" />
          <div className="mt-3 grid grid-cols-2 gap-2">
            <span className="h-6 rounded-md border border-line" />
            <span className="relative h-6 rounded-md border-2 border-forest bg-lime-soft/60">
              <span className="absolute left-2 top-1/2 h-3 w-px -translate-y-1/2 bg-forest [animation:blink_1s_steps(1)_infinite]" />
            </span>
          </div>
          <span className="block h-6 w-24 rounded-md bg-forest" />
        </div>
      </div>
      {/* Phone */}
      <div className="absolute bottom-0 right-0 w-[34%] max-w-[120px] rounded-[20px] border-[5px] border-charcoal bg-white p-2 shadow-[0_24px_40px_-20px_rgba(18,59,50,.6)] transition-transform duration-700 ease-out-expo group-hover:-translate-y-3">
        <span className="mx-auto mb-2 block h-1 w-8 rounded-full bg-charcoal/20" />
        <span className="block aspect-square rounded-lg bg-sage" />
        <span className="mt-2 block h-1.5 w-4/5 rounded-full bg-forest/20" />
        <span className="mt-1.5 block h-1.5 w-1/2 rounded-full bg-forest/20" />
        <span className="mt-3 block h-5 rounded-md bg-lime" />
      </div>
      {/* Journey steps */}
      <ol className="absolute bottom-1 left-0 flex w-[60%] items-center">
        {steps.map((s, i) => (
          <li key={s.label} className="flex flex-1 items-center last:flex-none">
            <span
              style={{ transitionDelay: `${i * 100}ms` }}
              className="grid size-7 place-items-center rounded-full border border-forest/20 bg-white text-forest transition-colors duration-300 group-hover:border-forest group-hover:bg-forest group-hover:text-lime"
              title={s.label}
            >
              <s.icon className="size-3.5" />
            </span>
            {i < steps.length - 1 && <span className="h-px flex-1 bg-forest/25" />}
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ---------- 04 Video: cinematic frame ---------- */
function VideoVisual() {
  return (
    <div aria-hidden className="relative mb-9 aspect-[16/10] overflow-hidden rounded-xl bg-black">
      <Image
        src={video.image!.src}
        alt=""
        fill
        sizes="(min-width: 1024px) 480px, 100vw"
        className="object-cover opacity-80 grayscale-[70%] transition-[filter,transform,opacity] duration-1000 ease-out-expo group-hover:scale-[1.03] group-hover:opacity-95 group-hover:grayscale-0"
      />
      {/* letterbox */}
      <span className="absolute inset-x-0 top-0 h-[9%] bg-black" />
      <span className="absolute inset-x-0 bottom-0 h-[9%] bg-black" />
      {/* scanline */}
      <span className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-transparent via-white/[0.06] to-transparent [animation:scan_4s_linear_infinite]" />
      {/* HUD */}
      <div className="absolute left-4 top-[12%] flex items-center gap-2 font-mono text-[0.68rem] font-semibold tracking-wider text-white">
        <span className="size-2 rounded-full bg-[#e5484d] [animation:blink_1.2s_infinite]" /> REC
      </div>
      <div className="absolute right-4 top-[12%] font-mono text-[0.68rem] tracking-wider text-white/85">
        <Timecode />
      </div>
      {["left-[6%] top-[22%] border-l border-t", "right-[6%] top-[22%] border-r border-t", "left-[6%] bottom-[22%] border-b border-l", "right-[6%] bottom-[22%] border-b border-r"].map((c) => (
        <span key={c} className={`absolute size-5 border-white/70 ${c}`} />
      ))}
      <div className="absolute inset-x-4 bottom-[12%] flex items-center gap-2">
        <span className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/25">
          <span className="block h-full w-1/3 bg-lime transition-[width] duration-[1.6s] ease-out-expo group-hover:w-4/5" />
        </span>
      </div>
    </div>
  );
}

export default function ServicesSection() {
  return (
    <section id="services" aria-labelledby="services-title" className="section-y bg-ivory">
      <div className="container-x">
        <SectionHeading id="services-title" eyebrow={SERVICES.eyebrow} title={SERVICES.headline} intro={SERVICES.intro} layout="split" />

        <div className="mt-16 grid gap-5 lg:mt-20 lg:grid-cols-12">
          <Reveal className="lg:col-span-7 lg:row-span-2">
            <ServiceCard
              serviceKey={inPerson.key}
              index={0}
              title={inPerson.title}
              text={inPerson.text}
              tone="dark"
              visual={<InPersonVisual />}
              className="flex h-full min-h-[560px] flex-col justify-end bg-forest-deep p-7 sm:p-10 lg:min-h-[760px]"
            />
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-5">
            <ServiceCard
              serviceKey={telephone.key}
              index={1}
              title={telephone.title}
              text={telephone.text}
              tone="dark"
              visual={<TelephoneVisual />}
              className="h-full bg-forest p-7 sm:p-9"
            />
          </Reveal>

          <Reveal delay={0.12} className="lg:col-span-5">
            <ServiceCard
              serviceKey={digital.key}
              index={2}
              title={digital.title}
              text={digital.text}
              tone="light"
              visual={<DigitalVisual />}
              className="h-full bg-sage p-7 sm:p-9"
            />
          </Reveal>

          <Reveal className="lg:col-span-5">
            <ServiceCard
              serviceKey={video.key}
              index={3}
              title={video.title}
              text={video.text}
              tone="dark"
              visual={<VideoVisual />}
              className="h-full bg-charcoal p-7 sm:p-9"
            />
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-7">
            <ServiceCard
              serviceKey={competitive.key}
              index={4}
              title={competitive.title}
              text={competitive.text}
              tone="light"
              textFirst
              textClassName="sm:pr-4"
              visual={
                <div aria-hidden className="mt-10 sm:mt-0">
                  <CompareBars rows={competitive.focus} />
                </div>
              }
              className="grid h-full items-center gap-6 border border-line bg-white p-7 sm:grid-cols-2 sm:gap-10 sm:p-10"
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
