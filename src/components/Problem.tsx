import { useLang } from '../i18n';
import { Headline } from '../ui/Headline';

export function Problem() {
  const { t } = useLang();
  return (
    <section aria-labelledby="problem-title" className="relative border-t border-line py-16 lg:py-28">
      <div className="shell grid gap-8 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-5">
          <Headline id="problem-title" lines={t.problem.title} className="display-md" />
          <p className="lead mt-4 lg:mt-6">{t.problem.intro}</p>
        </div>
        <ul className="border-t border-line lg:col-span-7">
          {t.problem.rows.map((row) => (
            <li key={row.has} className="flex flex-wrap items-baseline gap-x-2 border-b border-line py-3.5 text-[1.1rem] leading-snug lg:py-5 lg:text-[1.3rem]">
              <span className="font-semibold">{row.has},</span><span className="text-violet-soft">{row.gap}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
