import Image from "next/image";
import { ArrowUpRight, Plus } from "lucide-react";
import { INDUSTRIES } from "@/lib/constants";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";

/* Asymmetric editorial grid: position i → layout classes + responsive image sizes. */
const LAYOUT = [
  { cls: "md:col-span-2 lg:col-span-6 lg:row-span-2", sizes: "(min-width: 1024px) 50vw, 100vw" },
  { cls: "lg:col-span-6", sizes: "(min-width: 1024px) 50vw, (min-width: 768px) 50vw, 100vw" },
  { cls: "lg:col-span-3", sizes: "(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 100vw" },
  { cls: "lg:col-span-3", sizes: "(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 100vw" },
  { cls: "lg:col-span-5", sizes: "(min-width: 1024px) 42vw, (min-width: 768px) 50vw, 100vw" },
  { cls: "lg:col-span-7", sizes: "(min-width: 1024px) 58vw, (min-width: 768px) 50vw, 100vw" },
];

export default function IndustriesSection() {
  return (
    <section id="industries" aria-labelledby="industries-title" className="section-y bg-ivory">
      <div className="container-x">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading id="industries-title" eyebrow={INDUSTRIES.eyebrow} title={INDUSTRIES.headline} intro={INDUSTRIES.intro} className="lg:max-w-3xl" />
          <p aria-hidden className="hidden shrink-0 font-display text-sm font-semibold text-forest/75 lg:block">
            06 industries
          </p>
        </div>

        <ul className="mt-16 grid auto-rows-[340px] gap-4 md:grid-cols-2 md:auto-rows-[300px] lg:mt-20 lg:grid-cols-12 lg:auto-rows-[290px]">
          {INDUSTRIES.items.map((ind, i) => (
            <li key={ind.title} className={LAYOUT[i].cls}>
              <Reveal delay={(i % 3) * 0.08} className="h-full">
                <article className="group relative h-full overflow-hidden rounded-[20px] bg-forest-deep text-ivory">
                  <Image
                    src={ind.image.src}
                    alt={ind.image.alt}
                    fill
                    sizes={LAYOUT[i].sizes}
                    className="object-cover transition-transform duration-[1.2s] ease-out-expo group-hover:scale-[1.06] group-focus-within:scale-[1.06]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/95 via-forest-deep/30 to-transparent transition-colors duration-700 group-hover:from-forest-deep group-hover:via-forest-deep/65" />
                  <span
                    aria-hidden
                    className="absolute right-5 top-5 grid size-10 place-items-center rounded-full border border-ivory/35 text-ivory backdrop-blur-sm transition-all duration-500 ease-out-expo group-hover:rotate-45 group-hover:border-lime group-hover:bg-lime group-hover:text-forest"
                  >
                    <Plus className="size-4" />
                  </span>
                  <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7">
                    <p className="font-display text-xs font-semibold tabular-nums text-lime">0{i + 1}</p>
                    <h3 className="mt-1.5 text-2xl font-semibold sm:text-[1.65rem]">{ind.title}</h3>
                    {/* Description: always visible on touch, revealed on hover/focus where hover exists */}
                    <div className="grid transition-[grid-template-rows,opacity] duration-500 ease-out-expo [@media(hover:hover)]:grid-rows-[0fr] [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:grid-rows-[1fr] [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:grid-rows-[1fr] [@media(hover:hover)]:group-focus-within:opacity-100">
                      <div className="overflow-hidden">
                        <p className="max-w-md pt-3 text-[0.95rem] leading-relaxed text-sage/90">{ind.text}</p>
                        <a
                          href="#contact"
                          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-lime underline-offset-4 hover:underline"
                        >
                          Discuss your program
                          <span className="sr-only"> for {ind.title}</span>
                          <ArrowUpRight className="size-4" />
                        </a>
                      </div>
                    </div>
                  </div>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
