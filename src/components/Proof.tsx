import { useLang } from '../i18n';
import { PROOF } from '../data/site';
import { Reveal } from '../ui/Reveal';
import { Headline } from '../ui/Headline';

/** The one result whose period, spend and sales are confirmed. Shown with all of them, or not at all. */
export function Proof() {
  const { t, lang } = useLang();
  const p = t.proof;
  const n = (v: number) => v.toLocaleString(lang === 'en' ? 'en-US' : 'ru-RU');
  const cells = [
    { v: `$${n(PROOF.spend)}`, k: p.spend }, { v: n(PROOF.customers), k: p.customers }, { v: n(PROOF.items), k: p.items },
    { v: `$${(PROOF.spend / PROOF.customers).toFixed(2)}`, k: p.perCustomer },
  ];
  return (
    <section id="proof" aria-labelledby="proof-title" className="relative scroll-mt-16 border-t border-line bg-surface-1 py-16 lg:py-28">
      <div className="shell">
        <Headline id="proof-title" lines={p.title} className="display-md" />
        <p className="lead mt-4 max-w-[56ch]">{p.text}</p>
        <Reveal className="mt-8 border border-line-strong bg-ink lg:mt-12">
          <p className="border-b border-line px-4 py-4 sm:px-8"><span className="font-semibold">{p.project}</span> <span className="whitespace-nowrap text-mist">· {p.period}</span></p>
          <dl className="grid grid-cols-2 lg:grid-cols-4">
            {cells.map((c, i) => (
              <div key={c.k} className={`flex flex-col-reverse justify-end gap-1 border-line p-4 sm:p-8 ${i % 2 ? '' : 'border-r'} ${i < 2 ? 'border-b lg:border-b-0' : ''} ${i === 1 ? 'lg:border-r' : ''}`}>
                <dt className="leading-snug text-mist">{c.k}</dt>
                <dd className="text-[2.1rem] font-bold leading-none tracking-[-0.04em] sm:text-[2.8rem] lg:text-[3.4rem]">{c.v}</dd>
              </div>
            ))}
          </dl>
          <p className="border-t border-line px-4 py-4 text-[0.95rem] leading-relaxed text-mist sm:px-8">{p.disclaimer}</p>
        </Reveal>
      </div>
    </section>
  );
}
