import { useLang } from '../i18n';
import { CONTACT, SECTION_IDS } from '../data/site';
import { Button } from '../ui/Button';
import { Headline } from '../ui/Headline';

export function FinalCTA() {
  const { t } = useLang();
  const f = t.final;
  return (
    <section id={SECTION_IDS.contact} aria-labelledby="final-title" className="relative overflow-hidden border-t border-line py-16 lg:py-32">
      <span aria-hidden className="pointer-events-none absolute -bottom-[40vh] left-1/2 h-[80vh] w-[120vw] -translate-x-1/2 rounded-[50%] opacity-40 blur-[120px]"
        style={{ background: 'radial-gradient(closest-side, rgba(91,77,255,0.55), rgba(47,69,255,0.2) 55%, transparent)' }} />
      <div className="shell relative">
        <Headline id="final-title" lines={f.title} className="display-lg" />
        <p className="lead mt-4 max-w-[48ch] lg:mt-6">{f.sub}</p>
        <div className="mt-7 flex flex-col gap-2.5 sm:flex-row lg:mt-9">
          <Button to="/apply" className="justify-center">{f.cta}</Button>
          <Button variant="ghost" href={CONTACT.telegram.url} external arrow={false} className="justify-center">{f.telegram}</Button>
          <Button variant="ghost" href={CONTACT.phone.url} arrow={false} className="justify-center">{CONTACT.phone.display}</Button>
        </div>
      </div>
    </section>
  );
}
