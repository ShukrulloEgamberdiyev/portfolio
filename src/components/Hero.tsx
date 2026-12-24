import { useLang } from '../i18n';
import { PROOF, SECTION_IDS, STATS } from '../data/site';
import { onAnchorClick } from '../lib/scroll';
import { Button } from '../ui/Button';
import { Headline } from '../ui/Headline';

/** Desktop only: the confirmed project in three figures: spend, customers, items. The full record is in <Proof>. */
function ProofTrail() {
  const { t } = useLang();
  const p = t.proof;
  const rows = [[`$${PROOF.spend}`, p.spend], [PROOF.customers, p.customers], [PROOF.items, p.items]] as const;
  return (
    <a href="#proof" onClick={(e) => onAnchorClick(e, 'proof')} className="mb-8 hidden border border-line-strong bg-ink/60 p-7 transition-colors hover:border-bone/50 lg:block">
      <span className="block font-semibold leading-snug">{p.project}</span>
      <span className="block text-mist">{p.period}</span>
      {rows.map(([v, k]) => (
        <span key={k} className="mt-4 flex items-baseline justify-between gap-3 border-t border-line pt-4">
          <span className="text-[1.9rem] font-bold leading-none tracking-[-0.03em]">{v}</span><span className="text-right text-[0.95rem] text-mist">{k}</span>
        </span>
      ))}
    </a>
  );
}

/** What we do, where, and one main action: all of it fits the first screen, from 320 px up. */
export function Hero() {
  const { t, lang } = useLang();
  const stats = [[STATS.campaigns, t.stats.campaigns], [STATS.clients, t.stats.clients], [STATS.brands, t.stats.brands]] as const;
  return (
    <section id="top" className="relative overflow-hidden pt-24 lg:pt-40">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-[10%] h-[60vh] w-[90vw] -translate-x-1/2 rounded-full opacity-30 blur-[110px]"
        style={{ background: 'radial-gradient(closest-side, rgba(91,77,255,0.55), rgba(47,69,255,0.15) 60%, transparent)' }} />
      <div className="shell relative lg:grid lg:grid-cols-[1fr_22rem] lg:items-end lg:gap-16 xl:grid-cols-[1fr_26rem]">
        <div>
        <p className="eyebrow">{t.hero.eyebrow}</p>
        <Headline key={lang} as="h1" immediate lines={t.hero.lines} className="display-xl mt-3 max-w-[20ch] lg:mt-5" />
        <p className="lead mt-5 max-w-[46ch] lg:mt-7">{t.hero.sub}</p>
        <div className="mt-7 flex flex-col gap-2.5 sm:flex-row lg:mt-9">
          <Button to="/apply" className="justify-center">{t.hero.ctaPrimary}</Button>
          <Button variant="ghost" arrow={false} href={`#${SECTION_IDS.services}`} className="justify-center" onClick={(e) => onAnchorClick(e as React.MouseEvent<HTMLAnchorElement>, SECTION_IDS.services)}>{t.hero.ctaSecondary}</Button>
        </div>
        <dl aria-label={t.stats.label} className="mt-10 grid grid-cols-3 gap-4 border-t border-line py-6 sm:max-w-xl lg:mt-16 lg:py-8">
          {stats.map(([n, label]) => (
            <div key={label} className="flex flex-col-reverse justify-end">
              <dt className="text-[0.95rem] leading-snug text-mist">{label}</dt>
              <dd className="text-[1.6rem] font-bold leading-tight tracking-[-0.03em] lg:text-[2.2rem]">{n}+</dd>
            </div>
          ))}
        </dl>
        </div>
        <ProofTrail />
      </div>
    </section>
  );
}
