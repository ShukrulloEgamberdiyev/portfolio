import { useLang } from '../i18n';
import { CASES, CLIENTS } from '../data/site';
import { PageHeader } from '../components/PageHeader';
import { CtaBlock } from '../components/CtaBlock';
import { Proof } from '../components/Proof';
import { CaseList } from '../components/SelectedWork';

export default function WorkIndex() {
  const { t, p } = useLang();
  const others = CLIENTS.filter((c) => !CASES.some((k) => k.name === c.name));
  return (
    <>
      <PageHeader title={p.work.title} intro={p.work.intro} />
      <section aria-label={p.work.featured} className="shell mt-10 lg:mt-14"><CaseList /></section>
      <div className="mt-14 lg:mt-24"><Proof /></div>
      <section aria-labelledby="others-title" className="shell py-14 lg:py-24">
        <h2 id="others-title" className="text-[1.5rem] font-bold tracking-[-0.03em] sm:text-[1.9rem]">{t.clients.title}</h2>
        <p className="mt-2 max-w-[60ch] text-mist">{p.work.otherNote}</p>
        <ul className="mt-6 grid border-t border-line sm:grid-cols-2 lg:grid-cols-3">
          {others.map((c) => <li key={c.name} className="border-b border-line py-3.5 text-[1.1rem]">{c.name}</li>)}
        </ul>
      </section>
      <CtaBlock />
    </>
  );
}
