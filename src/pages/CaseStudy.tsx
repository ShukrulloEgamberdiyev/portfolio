import { Link, Navigate, useParams } from 'react-router-dom';
import { useLang } from '../i18n';
import { CASES, EXPERTISE } from '../data/site';
import { PageHeader } from '../components/PageHeader';
import { CtaBlock } from '../components/CtaBlock';
import { Label } from '../ui/Label';
import { Reveal } from '../ui/Reveal';
import { Arrow } from '../ui/Button';

export default function CaseStudy() {
  const { slug = '' } = useParams();
  const { t, p } = useLang();
  const index = CASES.findIndex((c) => c.slug === slug);
  if (index < 0) return <Navigate to="/work" replace />;

  const meta = CASES[index];
  const c = t.work.cases[index];
  const d = p.caseDetail;
  const next = CASES[(index + 1) % CASES.length];
  const nextCopy = t.work.cases[(index + 1) % CASES.length];
  const stages = EXPERTISE.filter((e) => e.cases.includes(slug)).flatMap((e) => e.steps);
  const usedStages = [...new Set(stages)].sort((a, b) => a - b);

  return (
    <>
      <PageHeader
        label={t.work.label}
        title={[{ t: meta.name.split(' · ')[0] }, ...(meta.name.includes(' · ') ? [{ t: meta.name.split(' · ')[1], outline: true }] : [])]}
        intro={c.headline}
        back={{ to: '/work', label: d.back }}
        meta={[{ label: d.industry, value: c.industry }]}
      />

      {/* Project media appears only when there is real material — never an empty placeholder frame. */}
      {(meta.media?.video || meta.media?.poster) && (
        <section className="shell mt-10 lg:mt-14">
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-surface-2">
            {meta.media.video ? (
              <video className="h-full w-full object-cover" src={meta.media.video} poster={meta.media.poster} muted loop playsInline autoPlay />
            ) : (
              <img className="h-full w-full object-cover" src={meta.media.poster} alt={meta.name} loading="lazy" decoding="async" />
            )}
          </div>
        </section>
      )}

      <section className="shell mt-10 grid gap-10 lg:mt-16 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Reveal>
            <Label>{d.challenge}</Label>
            <p className="mt-6 text-[1.4rem] leading-snug tracking-[-0.02em] sm:text-[1.7rem]">{c.challenge}</p>
          </Reveal>
          <Reveal className="mt-14">
            <Label>{d.approach}</Label>
            <p className="mt-6 text-[1.1rem] leading-relaxed text-mist">{d.approaches[slug]}</p>
          </Reveal>
          <Reveal className="mt-14">
            <Label>{d.work}</Label>
            <ul className="mt-6 flex flex-wrap gap-2">
              {c.work.map((w) => <li key={w} className="border border-line-strong px-4 py-2 text-[0.95rem]">{w}</li>)}
            </ul>
          </Reveal>
        </div>

        <div className="lg:col-span-5">
          <Reveal className="border border-line-strong bg-surface-1 p-4 sm:p-8">
            <h2 className="text-[1.25rem] font-bold tracking-[-0.02em]">{d.result}</h2>
            <p className="mt-3 leading-relaxed text-mist">{d.disclaimer}</p>
            <Link to="/#proof" className="mt-2 inline-flex min-h-11 items-center underline underline-offset-4 hover:text-violet-soft">{d.proofLink}</Link>
          </Reveal>

          {usedStages.length > 0 && (
            <Reveal className="mt-10">
              <Label>{d.systemUsed}</Label>
              <ol className="mt-5 space-y-2 text-[0.95rem] text-mist">
                {usedStages.map((s) => (
                  <li key={s} className="flex items-center gap-3">
                    <span className="tabular text-ash">{String(s + 1).padStart(2, '0')}</span>
                    <span className="h-px w-6 bg-violet" />{t.system.steps[s].name}
                  </li>
                ))}
              </ol>
            </Reveal>
          )}
        </div>
      </section>

      <section className="shell mt-10 lg:mt-14">
        <Link to={`/work/${next.slug}`} className="group flex flex-col justify-between gap-6 border-t border-line pt-8 sm:flex-row sm:items-end" data-cursor="hover">
          <div>
            <p className="eyebrow">{d.next}</p>
            <p className="mt-4 text-[2rem] font-bold leading-none tracking-[-0.045em] transition-transform duration-500 group-hover:translate-x-2 sm:text-[3rem]">{next.name}</p>
            <p className="mt-3 text-mist">{nextCopy.headline}</p>
          </div>
          <span className="flex h-12 w-12 items-center justify-center border border-line-strong transition-colors duration-500 group-hover:border-bone group-hover:bg-bone group-hover:text-ink"><Arrow /></span>
        </Link>
      </section>

      <div className="mt-10 lg:mt-14"><CtaBlock /></div>
    </>
  );
}
