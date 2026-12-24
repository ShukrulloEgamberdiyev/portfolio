import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../i18n';
import { SECTION_IDS, SERVICES, usd, type ServiceId } from '../data/site';
import { track } from '../lib/tracking';
import { Button } from '../ui/Button';
import { Headline } from '../ui/Headline';

/**
 * Three services. The price, the scope and the coverage of one open when it is picked, so a visitor never reads
 * a price that belongs to another service. On a phone the details open under the card, on a desktop beside the list.
 */
export function Services({ industry }: { industry?: string } = {}) {
  const soha = industry ? `&soha=${industry}` : '';
  const { t, lang } = useLang();
  const s = t.services;
  const [open, setOpen] = useState<ServiceId | null>(null);
  const pick = (id: ServiceId) => {
    setOpen((cur) => (cur === id ? null : id));
    track('ServiceView', { service: id }, { custom: true, onceKey: `service-${id}` });
  };

  return (
    <section id={SECTION_IDS.services} aria-labelledby="services-title" className="relative scroll-mt-16 border-t border-line py-16 lg:py-28">
      <div className="shell">
        <Headline id="services-title" lines={s.title} className="display-md" />
        <p className="lead mt-4 lg:mt-6">{s.intro}</p>
        <div className="mt-8 grid gap-2 lg:mt-12 lg:grid-cols-[5fr_7fr] lg:grid-rows-3 lg:gap-x-10">
          {SERVICES.map((x, i) => {
            const it = s.items[i];
            const on = open === x.id;
            return (
              <div key={x.id} className="contents">
                <h3 className="lg:col-start-1">
                  <button type="button" onClick={() => pick(x.id)} aria-expanded={on} aria-controls={`service-${x.id}`}
                    className={`flex h-full w-full items-center justify-between gap-4 border p-4 text-left transition-colors sm:p-6 ${on ? 'border-violet bg-violet/10' : 'border-line-strong bg-surface-1 hover:border-bone/50'}`}>
                    <span>
                      <span className="block text-[1.25rem] font-bold leading-tight tracking-[-0.02em] sm:text-[1.5rem]">{it.name}</span>
                      <span className="mt-1 block text-[1rem] font-normal leading-snug text-mist">{it.short}</span>
                    </span>
                    <span aria-hidden className={`shrink-0 text-[1.6rem] font-light leading-none transition-transform duration-300 ${on ? 'rotate-45 text-violet' : 'text-mist'}`}>+</span>
                  </button>
                </h3>
                <div id={`service-${x.id}`} hidden={!on} className="border border-line-strong bg-surface-1 p-4 sm:p-8 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:p-10">
                  <p className="hidden text-[1.6rem] font-bold tracking-[-0.03em] lg:block">{it.name}</p>
                  <p className="flex flex-wrap items-baseline gap-x-2 lg:mt-4">
                    {lang !== 'uz' && <span className="text-mist">{s.from}</span>}
                    <strong className="text-[2.4rem] leading-none tracking-[-0.04em] lg:text-[3.2rem]">{usd(x.price)}</strong>
                    <span className="text-mist">{lang === 'uz' ? `${s.from}, ${s.perMonth}` : s.perMonth}</span>
                  </p>
                  <p className="mt-2 text-[0.95rem] text-mist">{it.note ? `${it.note} ` : ''}{s.priceNote}</p>
                  <p className="mt-6 font-medium">{s.includes}</p>
                  <ul className="mt-2 space-y-1.5">
                    {it.includes.map((g) => <li key={g} className="flex gap-3 leading-snug text-bone/90"><span aria-hidden className="text-violet">+</span>{g}</li>)}
                  </ul>
                  <p className="mt-5 text-mist">{s.region}: <span className="text-bone">{it.region}</span></p>
                  <div className="mt-6"><Button to={`/apply?xizmat=${x.id}${soha}`} className="w-full sm:w-auto">{s.cta}</Button></div>
                </div>
              </div>
            );
          })}
          <Link to={`/apply?xizmat=unsure${soha}`} hidden={open !== null}
            className="border border-dashed border-line-strong p-4 text-left transition-colors hover:border-bone/50 sm:p-6 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:not-[[hidden]]:flex lg:flex-col lg:items-start lg:justify-center lg:p-10">
            <span className="block text-[1.15rem] font-semibold lg:text-[1.6rem]">{s.unsure.name}</span>
            <span className="mt-1 block text-mist">{s.unsure.short}</span>
            <span className="mt-3 inline-block underline underline-offset-4">{t.apply.label} →</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
