import { useLang } from '../i18n';
import { Headline } from '../ui/Headline';

export function Faq({ items }: { items?: { q: string; a: string }[] } = {}) {
  const { t } = useLang();
  return (
    <section aria-labelledby="faq-title" className="relative border-t border-line py-16 lg:py-28">
      <div className="shell grid gap-8 lg:grid-cols-12 lg:gap-14">
        <Headline id="faq-title" lines={t.faq.title} className="display-md lg:col-span-5" />
        <div className="border-t border-line lg:col-span-7">
          {(items ?? t.faq.items).map((f) => (
            <details key={f.q} className="group border-b border-line">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-5 py-3 text-[1.1rem] font-semibold leading-snug lg:text-[1.25rem] [&::-webkit-details-marker]:hidden">
                {f.q}<span aria-hidden className="text-[1.5rem] font-light text-violet-soft transition-transform duration-300 group-open:rotate-45">+</span>
              </summary>
              <p className="max-w-[62ch] pb-5 leading-relaxed text-mist">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
