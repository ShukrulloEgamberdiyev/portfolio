import { Link } from 'react-router-dom';
import { Faq } from '../components/Faq';
import { Proof } from '../components/Proof';
import { Services } from '../components/Services';
import type { Industry } from '../content/industries';
import type { Line } from '../i18n/types';
import { CASES, CONTACT, SECTION_IDS } from '../data/site';
import { useLang } from '../i18n';
import { onAnchorClick } from '../lib/scroll';
import { Arrow, Button } from '../ui/Button';
import { Headline } from '../ui/Headline';

function Points({ title, items, id, numbered = false }: { title: Line[]; items: { h: string; p: string }[]; id: string; numbered?: boolean }) {
  const List = numbered ? 'ol' : 'ul';
  return (
    <section aria-labelledby={id} className="border-t border-line py-16 lg:py-28">
      <div className="shell">
        <Headline id={id} lines={title} className="display-md" />
        <List className="mt-8 grid gap-px border border-line bg-line md:grid-cols-2 lg:mt-12">
          {items.map((x, i) => (
            <li key={x.h} className="bg-ink p-4 sm:p-8">
              <h3 className="flex gap-3 text-[1.2rem] font-semibold leading-snug lg:text-[1.35rem]">{numbered && <span className="tabular text-violet-soft">{i + 1}</span>}{x.h}</h3>
              <p className="mt-2 max-w-[52ch] leading-relaxed text-mist">{x.p}</p>
            </li>
          ))}
        </List>
      </div>
    </section>
  );
}

/** One layout for every industry page; what differs is the content in content/industries.ts. */
export default function IndustryPage({ x }: { x: Industry }) {
  const { t } = useLang();
  const apply = `/apply?soha=${x.industry}`;
  const related = x.related.map((slug) => { const i = CASES.findIndex((c) => c.slug === slug); return { ...CASES[i], copy: t.work.cases[i] }; });
  return (
    <>
      <section className="relative overflow-hidden pb-14 pt-24 lg:pb-24 lg:pt-40">
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-[10%] h-[60vh] w-[90vw] -translate-x-1/2 rounded-full opacity-30 blur-[110px]"
          style={{ background: 'radial-gradient(closest-side, rgba(91,77,255,0.55), rgba(47,69,255,0.15) 60%, transparent)' }} />
        <div className="shell relative">
          <p className="eyebrow">{x.name}</p>
          <Headline as="h1" immediate lines={x.title} className="display-xl mt-3 max-w-[20ch] lg:mt-5" />
          <p className="lead mt-5 max-w-[52ch] lg:mt-7">{x.intro}</p>
          <div className="mt-7 flex flex-col gap-2.5 sm:flex-row lg:mt-9">
            <Button to={apply} className="justify-center">{x.cta}</Button>
            <Button variant="ghost" arrow={false} href={`#${SECTION_IDS.services}`} className="justify-center" onClick={(e) => onAnchorClick(e as React.MouseEvent<HTMLAnchorElement>, SECTION_IDS.services)}>{t.hero.ctaSecondary}</Button>
          </div>
        </div>
      </section>
      {x.proof && <Proof />}
      <Points id="leaks-title" title={x.leaksTitle} items={x.leaks} />
      <Points id="how-title" title={x.workTitle} items={x.work} numbered />
      {related.length > 0 && (
        <section className="shell pb-16 lg:pb-28">
          <p className="max-w-[60ch] text-mist">{x.relatedNote}</p>
          {related.map((r) => (
            <Link key={r.slug} to={`/work/${r.slug}`} className="group mt-5 flex items-start justify-between gap-5 border border-line-strong p-4 transition-colors hover:border-bone/50 sm:p-7">
              <span><span className="block text-[1.3rem] font-bold tracking-[-0.02em]">{r.name}</span><span className="mt-1 block text-mist">{r.copy.headline}</span></span>
              <Arrow className="mt-2 shrink-0" />
            </Link>
          ))}
        </section>
      )}
      <Services industry={x.industry} />
      <Faq items={x.faq} />
      <section aria-labelledby="industry-cta" className="border-t border-line py-16 lg:py-28">
        <div className="shell">
          <h2 id="industry-cta" className="display-md">{x.ctaText}</h2>
          <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
            <Button to={apply} className="justify-center">{x.cta}</Button>
            <Button variant="ghost" href={CONTACT.telegram.url} external arrow={false} className="justify-center">{t.final.telegram}</Button>
          </div>
        </div>
      </section>
    </>
  );
}
