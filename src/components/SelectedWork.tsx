import { Link } from 'react-router-dom';
import { useLang } from '../i18n';
import { CASES, CLIENTS, SECTION_IDS } from '../data/site';
import { Arrow, Button } from '../ui/Button';
import { Headline } from '../ui/Headline';

/** Projects as a readable list: who, which field, what was done. No empty picture frames where there is no picture. */
export function CaseList() {
  const { t } = useLang();
  return (
    <ul className="grid gap-px border border-line bg-line md:grid-cols-2">
      {t.work.cases.map((c, i) => (
        <li key={c.slug} className="bg-ink">
          <Link to={`/work/${c.slug}`} className="group flex h-full items-start justify-between gap-5 p-4 transition-colors hover:bg-surface-2 sm:p-7">
            <span>
              <span className="block text-[0.95rem] text-mist">{c.industry}</span>
              <span className="mt-1 block text-[1.3rem] font-bold leading-tight tracking-[-0.025em] sm:text-[1.6rem]">{CASES[i].name}</span>
              <span className="mt-2 block max-w-[44ch] leading-snug text-mist">{c.headline}</span>
            </span>
            <Arrow className="mt-1.5 shrink-0 text-mist transition-transform duration-300 group-hover:translate-x-1 group-hover:text-bone" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function SelectedWork() {
  const { t } = useLang();
  const others = CLIENTS.filter((c) => !CASES.some((k) => k.name === c.name));
  return (
    <section id={SECTION_IDS.work} aria-labelledby="work-title" className="relative border-t border-line py-16 lg:py-28">
      <div className="shell">
        <Headline id="work-title" lines={t.work.title} className="display-md" />
        <div className="mt-8 lg:mt-12"><CaseList /></div>
        <p className="mt-6 leading-relaxed text-mist"><span className="text-bone">{t.clients.title}:</span> {others.map((c) => c.name).join(', ')}.</p>
        <div className="mt-7"><Button variant="ghost" to="/work">{t.work.viewAll}</Button></div>
      </div>
    </section>
  );
}
