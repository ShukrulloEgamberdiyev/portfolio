import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useLang } from '../i18n';
import { seoFor } from '../lib/seo';
import { scrollToId } from '../lib/scroll';
import { track } from '../lib/tracking';

const OG_LOCALE = { uz: 'uz_UZ', ru: 'ru_RU', en: 'en_US' } as const;

function upsert(selector: string, create: () => HTMLElement, apply: (el: HTMLElement) => void) {
  let el = document.head.querySelector(selector) as HTMLElement | null;
  if (!el) { el = create(); document.head.appendChild(el); }
  apply(el);
}

/** Keeps title, description, canonical, Open Graph and robots in sync on client-side navigation. */
export function Seo() {
  const { pathname } = useLocation();
  const { lang } = useLang();
  const first = useRef(true);

  useEffect(() => {
    const seo = seoFor(pathname === '' ? '/' : pathname, lang);
    document.title = seo.title;
    upsert('meta[name="description"]', () => Object.assign(document.createElement('meta'), { name: 'description' }), (el) => el.setAttribute('content', seo.description));
    upsert('link[rel="canonical"]', () => Object.assign(document.createElement('link'), { rel: 'canonical' }), (el) => el.setAttribute('href', seo.canonical));
    upsert('meta[property="og:title"]', () => { const m = document.createElement('meta'); m.setAttribute('property', 'og:title'); return m; }, (el) => el.setAttribute('content', seo.title));
    upsert('meta[property="og:url"]', () => { const m = document.createElement('meta'); m.setAttribute('property', 'og:url'); return m; }, (el) => el.setAttribute('content', seo.canonical));
    upsert('meta[property="og:description"]', () => { const m = document.createElement('meta'); m.setAttribute('property', 'og:description'); return m; }, (el) => el.setAttribute('content', seo.description));
    upsert('meta[property="og:locale"]', () => { const m = document.createElement('meta'); m.setAttribute('property', 'og:locale'); return m; }, (el) => el.setAttribute('content', OG_LOCALE[lang]));
    // A page that does not exist must not be indexed, however the visitor reached it.
    const robots = document.head.querySelector('meta[name="robots"]');
    if (seo.noindex) upsert('meta[name="robots"]', () => Object.assign(document.createElement('meta'), { name: 'robots' }), (el) => el.setAttribute('content', 'noindex, follow'));
    else robots?.remove();
    document.documentElement.lang = lang;

    // The served page already carries its own structured data; after moving to another page it is made again (loaded only then).
    if (first.current) { first.current = false; return; }
    let gone = false;
    const old = document.head.querySelector('script[type="application/ld+json"]');
    if (seo.noindex) old?.remove();
    else void import('../lib/structuredData').then(({ structuredData }) => {
      if (gone) return;
      upsert('script[type="application/ld+json"]', () => Object.assign(document.createElement('script'), { type: 'application/ld+json' }), (el) => { el.textContent = structuredData(pathname === '' ? '/' : pathname, lang); });
    }).catch(() => old?.remove()); // another page's description is worse than none
    return () => { gone = true; };
  }, [pathname, lang]);

  return null;
}

/** Scrolls to the top on route change (anchor links handle their own scrolling). */
export function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; } // the browser restores or anchors the first view; the pixel already counted it
    if (hash) scrollToId(hash.slice(1)); else window.scrollTo(0, 0);
    track('PageView');
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
