import { WHY_INTELLISHOP as W } from "@/lib/constants";
import AnimatedCounter from "@/components/ui/AnimatedCounter";
import Reveal from "@/components/ui/Reveal";

export default function WhyIntelliShop() {
  const [years, network] = W.metrics;
  return (
    <section id="why-intellishop" aria-labelledby="why-intellishop-title" className="section-y relative overflow-hidden bg-white">
      <div className="container-x">
        <div className="grid gap-x-10 gap-y-16 lg:grid-cols-12">
          {/* Heading */}
          <Reveal className="lg:col-span-6">
            <p className="eyebrow text-forest">{W.eyebrow}</p>
            <h2 id="why-intellishop-title" className="h2 mt-5 text-forest">
              {W.headline}
            </h2>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted">{W.intro}</p>
          </Reveal>

          {/* Metric 1: years */}
          <Reveal delay={0.1} className="lg:col-span-5 lg:col-start-8 lg:pt-6">
            <div className="border-t-2 border-forest pt-6">
              <p className="font-display text-[6.5rem] font-semibold leading-[0.85] tracking-[-0.06em] text-forest sm:text-[9rem] lg:text-[10.5rem]">
                <AnimatedCounter value={years.value} decimals={years.decimals} suffix={years.suffix} />
              </p>
              <h3 className="mt-6 text-xl font-semibold text-charcoal">{years.title}</h3>
              <p className="mt-2 max-w-sm leading-relaxed text-muted">{years.text}</p>
            </div>
          </Reveal>
        </div>

        {/* Metric 2 + other differentiators */}
        <div className="mt-20 grid gap-x-10 gap-y-14 lg:mt-28 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-[22px] bg-forest p-8 text-ivory sm:p-12">
              <svg aria-hidden viewBox="0 0 400 400" className="absolute -right-24 -top-24 size-[26rem] text-lime/[0.08]">
                {Array.from({ length: 9 }).map((_, i) => (
                  <circle key={i} cx="200" cy="200" r={30 + i * 22} fill="none" stroke="currentColor" strokeWidth="1.5" />
                ))}
              </svg>
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-lime">{network.unit}</p>
              <p className="relative mt-4 font-display text-[6rem] font-semibold leading-[0.85] tracking-[-0.06em] text-ivory sm:text-[8.5rem]">
                <AnimatedCounter value={network.value} decimals={network.decimals} suffix={network.suffix} />
              </p>
              <h3 className="relative mt-8 text-xl font-semibold text-ivory">{network.title}</h3>
              <p className="relative mt-2 max-w-sm leading-relaxed text-sage/80">{network.text}</p>
            </div>
          </Reveal>

          <div className="lg:col-span-5 lg:col-start-8">
            <ul className="divide-y divide-forest/12 border-y border-forest/12">
              {W.differentiators.map((d, i) => (
                <li key={d.title} className="group">
                  <Reveal delay={i * 0.08} className="grid grid-cols-[auto_1fr] gap-x-6 py-8">
                    <span className="font-display text-sm font-semibold tabular-nums text-forest/75 transition-colors group-hover:text-forest">
                      0{i + 3}
                    </span>
                    <div>
                      <h3 className="text-xl font-semibold text-forest">{d.title}</h3>
                      <p className="mt-2 leading-relaxed text-muted">{d.text}</p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
