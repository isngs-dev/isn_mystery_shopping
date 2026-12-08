import { FINAL_CTA } from "@/lib/constants";
import ContactLink from "@/components/ui/ContactLink";
import Reveal from "@/components/ui/Reveal";

/** Journey-inspired line art: a path through touchpoint nodes. */
function JourneyPattern() {
  const nodes: [number, number][] = [
    [80, 330],
    [300, 210],
    [520, 290],
    [760, 140],
    [1000, 230],
    [1240, 90],
  ];
  return (
    <svg aria-hidden viewBox="0 0 1320 420" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      <defs>
        <pattern id="cta-dots" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="#C6DB72" opacity="0.13" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#cta-dots)" />
      <path
        d="M80 330 C 180 330, 200 210, 300 210 S 420 290, 520 290 S 660 140, 760 140 S 900 230, 1000 230 S 1140 90, 1240 90"
        fill="none"
        stroke="#C6DB72"
        strokeOpacity="0.35"
        strokeWidth="1.5"
        strokeDasharray="6 8"
      />
      {nodes.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="18" fill="none" stroke="#C6DB72" strokeOpacity="0.18" />
          <circle cx={x} cy={y} r={i === nodes.length - 1 ? 7 : 4} fill="#C6DB72" fillOpacity={i === nodes.length - 1 ? 0.9 : 0.45} />
        </g>
      ))}
    </svg>
  );
}

export default function FinalCTA() {
  return (
    <section aria-labelledby="cta-title" className="on-dark relative overflow-hidden bg-forest text-ivory">
      <div className="absolute inset-0 opacity-90">
        <JourneyPattern />
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-forest via-forest/85 to-forest/30" />
      <div className="container-x relative py-28 sm:py-32 lg:py-40">
        <Reveal className="max-w-3xl">
          <h2 id="cta-title" className="text-[2.4rem] font-semibold leading-[1.05] tracking-[-0.035em] sm:text-6xl lg:text-[4.2rem]">
            {FINAL_CTA.headline}
          </h2>
        </Reveal>
        <Reveal delay={0.1} className="mt-8 max-w-xl">
          <p className="text-lg leading-relaxed text-sage/85">{FINAL_CTA.text}</p>
        </Reveal>
        <Reveal delay={0.2} className="mt-11">
          <ContactLink variant="lime" className="!min-h-14 !pl-7 text-base">
            {FINAL_CTA.cta}
          </ContactLink>
        </Reveal>
      </div>
    </section>
  );
}
