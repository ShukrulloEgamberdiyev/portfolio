import { Link } from 'react-router-dom';
import { useLang } from '../i18n';
import { EXPERTISE } from '../data/site';
import { CtaBlock } from '../components/CtaBlock';
import { PageHeader } from '../components/PageHeader';
import { Services } from '../components/Services';
import { Arrow } from '../ui/Button';

export default function ExpertiseIndex() {
  const { t, p } = useLang();
  return (
    <>
      <PageHeader title={p.expertise.title} intro={p.expertise.intro} />
      <div className="mt-10 lg:mt-14"><Services /></div>
      <section aria-labelledby="areas-title" className="border-t border-line py-14 lg:py-24">
        <div className="shell">
          <h2 id="areas-title" className="display-md">{p.expertise.open}</h2>
          <div className="mt-8 grid gap-px border border-line bg-line md:grid-cols-2 lg:mt-12">
            {EXPERTISE.map((m, i) => (
              <Link key={m.slug} to={`/expertise/${m.slug}`} className="group flex items-start justify-between gap-5 bg-ink p-4 transition-colors hover:bg-surface-2 sm:p-8">
                <span>
                  <span className="block text-[1.3rem] font-bold leading-tight tracking-[-0.025em] sm:text-[1.7rem]">{t.expertise.modules[i].name.join(' ')}</span>
                  <span className="mt-2 block max-w-[46ch] leading-relaxed text-mist">{p.expertiseDetail.modules[i].lead}</span>
                </span>
                <Arrow className="mt-2 shrink-0 text-mist transition-transform duration-300 group-hover:translate-x-1 group-hover:text-bone" />
              </Link>
            ))}
          </div>
        </div>
      </section>
      <CtaBlock />
    </>
  );
}
