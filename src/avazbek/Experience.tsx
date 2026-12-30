import { useRef } from 'react';
import { experience } from './content';
import { useScrollFx } from './motion';

/**
 * TAJRIBA — iliq-oq bo'lim. Har bir agentlik: chapda davr, o'rtada ulkan kompaniya nomi va lavozim,
 * pastda vazifalar ro'yxati (ikki ustun). Scroll paytida nomlar yon tomondan kirib keladi.
 */
export default function Experience() {
  const ref = useRef<HTMLElement>(null);

  useScrollFx(ref, ({ gsap }) => {
    gsap.utils.toArray<HTMLElement>('[data-exp-name]').forEach((el, i) => {
      gsap.fromTo(el, { xPercent: i % 2 ? -8 : 8, opacity: 0.25 }, { xPercent: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 55%', scrub: 0.8 } });
    });
    gsap.fromTo('[data-exp-line]', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '[data-exp-list]', start: 'top 70%', end: 'bottom 70%', scrub: 0.6 } });
  });

  return (
    <section ref={ref} id="experience" aria-labelledby="exp-title" className="section relative z-10 -mt-10 overflow-hidden rounded-t-[32px] bg-paper text-ink sm:-mt-14 sm:rounded-t-[48px]">
      <div aria-hidden className="data-grid pointer-events-none absolute inset-0 [--grid-c:rgb(11_11_16/0.045)]" />

      <div className="shell relative">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p data-reveal className="t-label flex items-center gap-2 text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" /> {experience.items.length} ta agentlik · 2025 — 2026
            </p>
            <h2 id="exp-title" data-reveal className="t-mega mt-5 text-[clamp(3.5rem,12vw,12rem)]">
              {experience.title}
              <span aria-hidden className="grad-text">.</span>
            </h2>
          </div>
          <p data-reveal className="t-body max-w-[34ch] text-graphite lg:mb-6">{experience.text}</p>
        </div>

        <ol data-exp-list className="relative mt-14 lg:mt-20">
          <span aria-hidden className="absolute bottom-0 left-0 top-0 hidden w-px bg-ink/10 lg:block" />
          <span aria-hidden data-exp-line className="absolute bottom-0 left-0 top-0 hidden w-px origin-top bg-linear-to-b from-violet-1 via-violet-3 to-violet-4 lg:block" />
          {experience.items.map((x, i) => (
            <li key={x.company} className="group relative border-t border-ink/15 py-10 lg:pl-12 lg:py-14">
              <span aria-hidden className="absolute -left-[5px] top-[3.9rem] hidden h-[11px] w-[11px] rounded-full border-2 border-accent bg-paper transition-colors duration-300 group-hover:bg-accent lg:block" />
              <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
                <div className="lg:col-span-3">
                  <p className="font-mono text-[11px] tracking-[0.16em] text-accent">{String(i + 1).padStart(2, '0')}</p>
                  <p className="t-label mt-3 text-ink">{x.period}</p>
                  <p className="t-small mt-1 text-graphite">{x.duration}</p>
                </div>
                <div className="min-w-0 lg:col-span-9">
                  <div data-exp-name className="flex items-center gap-4 sm:gap-6">
                    <img
                      src={x.logo}
                      alt={`${x.company} logotipi`}
                      width={512}
                      height={512}
                      loading="lazy"
                      decoding="async"
                      className="h-[clamp(3.25rem,2.2rem+4vw,6.5rem)] w-[clamp(3.25rem,2.2rem+4vw,6.5rem)] shrink-0 rounded-full shadow-[0_12px_30px_-14px_rgb(11_11_16/0.45)] ring-1 ring-ink/10 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-105"
                    />
                    <h3 className="t-mega min-w-0 text-[clamp(2.25rem,1.2rem+4.6vw,6.5rem)] transition-colors duration-300 group-hover:text-accent">
                      {x.company}
                    </h3>
                  </div>
                  <p className="t-label mt-3 inline-flex rounded-full bg-ink px-3 py-1.5 text-paper">{x.role}</p>
                  <ul className="mt-8 grid gap-x-10 gap-y-3 sm:grid-cols-2">
                    {x.points.map((t) => (
                      <li key={t} data-reveal className="t-small flex gap-3 text-graphite">
                        <span aria-hidden className="mt-[0.55em] h-1 w-1 shrink-0 rounded-full bg-accent" />
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
