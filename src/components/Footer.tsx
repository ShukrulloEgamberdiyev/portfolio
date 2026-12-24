import { useLang } from '../i18n';
import { CONTACT, SIGNATURE } from '../data/site';
import { Link } from 'react-router-dom';
import { INDUSTRIES } from '../content/industries';
import { Logo } from './Logo';

export function Footer() {
  const { t, lang } = useLang();
  const nav = [
    { to: '/expertise', label: t.nav.expertise }, { to: '/work', label: t.nav.work },
    { to: '/process', label: t.nav.process }, { to: '/about', label: t.nav.about },
    { to: '/insights', label: t.nav.insights }, { to: '/apply', label: t.apply.label },
  ];
  const linkCls = 'tap text-mist transition-colors hover:text-bone';
  return (
    <footer className="relative overflow-hidden border-t border-line pt-12" style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
      <div className="shell relative">
        <div className="grid grid-cols-2 gap-x-6 gap-y-9 md:grid-cols-12 md:gap-12">
          <div className="col-span-2 md:col-span-5">
            <Logo className="text-[18px]" />
            <p className="mt-3 text-mist">{t.footer.tagline}</p>
            <p className="mt-3 text-[0.95rem] text-ash">{SIGNATURE}</p>
          </div>
          <nav aria-label={t.footer.navLabel} className="md:col-span-3">
            <p className="eyebrow">{t.footer.navLabel}</p>
            <ul className="mt-5 space-y-2.5">
              {nav.map((n) => <li key={n.to}><Link to={n.to} className={linkCls}>{n.label}</Link></li>)}
            </ul>
          </nav>
          <div className="md:col-span-2">
            <p className="eyebrow">{t.footer.socialLabel}</p>
            <ul className="mt-5 space-y-2.5">
              <li><a className={linkCls} href={CONTACT.instagram.url} target="_blank" rel="noopener noreferrer">Instagram</a></li>
              <li><a className={linkCls} href={CONTACT.telegram.url} target="_blank" rel="noopener noreferrer">Telegram</a></li>
            </ul>
          </div>
          <div className="md:col-span-2">
            {/* The industry pages exist in Uzbek only. The first three are separate builds, so they are ordinary links. */}
            {lang === 'uz' && (
              <>
                <p className="eyebrow">Sohalar</p>
                <ul className="mt-5 mb-9 space-y-2.5">
                  {INDUSTRIES.map((x) => <li key={x.path}><Link className={linkCls} to={x.path}>{x.name}</Link></li>)}
                  {[['/ishlab-chiqarish', 'Ishlab chiqarish'], ['/qurilish', 'Qurilish'], ['/avtosalon', 'Avtosalon']].map(([href, name]) => <li key={href}><a className={linkCls} href={href}>{name}</a></li>)}
                </ul>
              </>
            )}
            <p className="eyebrow">{t.footer.legalLabel}</p>
            <ul className="mt-5 space-y-2.5"><li><Link className={linkCls} to="/privacy">{t.footer.privacy}</Link></li></ul>
          </div>
        </div>


        <div className="mt-12 flex flex-col justify-between gap-3 border-t border-line py-6 text-[0.95rem] text-ash sm:flex-row">
          <span>{t.footer.rights}</span>
          <span>{t.footer.location}</span>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="tap text-left hover:text-bone sm:text-right">{t.footer.top} ↑</button>
        </div>
      </div>
    </footer>
  );
}
