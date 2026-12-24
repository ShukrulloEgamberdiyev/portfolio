import { useLang } from '../i18n';
import { Button } from '../ui/Button';
import { Headline } from '../ui/Headline';

/** Nine stages at a glance. They are a real sequence, so they are numbered; nothing is pinned and no scrolling is taken over. */
export function GrowthSystem() {
  const { t } = useLang();
  return (
    <section id="system" aria-labelledby="system-title" className="relative border-t border-line py-16 lg:py-28">
      <div className="shell">
        <Headline id="system-title" lines={t.system.title} className="display-md" />
        <p className="lead mt-4 max-w-[52ch] lg:mt-6">{t.system.intro}</p>
        <ol className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-2 lg:mt-12 lg:grid-cols-3">
          {t.system.steps.map((s, i) => (
            <li key={s.name} className={`grid grid-cols-[2rem_1fr] gap-x-2 bg-ink p-4 sm:p-6 lg:p-8 ${i === 8 ? 'sm:col-span-2 lg:col-span-1' : ''}`}>
              <span className="tabular text-violet-soft">{i + 1}</span>
              <div>
                <h3 className="text-[1.1rem] font-semibold leading-snug [overflow-wrap:anywhere] lg:text-[1.25rem]">{s.name}</h3>
                <p className="mt-1 leading-snug text-mist">{s.desc}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-7"><Button variant="ghost" to="/process">{t.system.more}</Button></div>
      </div>
    </section>
  );
}
