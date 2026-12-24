import { ARTICLES } from '../content/articles';
import { CASES, CONTACT, EXPERTISE, SERVICES, SITE_URL } from '../data/site';
import { dictionaries, langPrefix, pageDictionaries } from '../i18n';
import type { Lang } from '../i18n/types';
import { industryAt } from '../content/industries';
import { normalizePath, seoFor } from './seo';

/** schema.org for one page: the agency and its services, the page's place in the site, and the article. Nothing that is not on the page. */
export function structuredData(rawPath: string, lang: Lang): string {
  const path = normalizePath(rawPath);
  const t = dictionaries[lang];
  const p = pageDictionaries[lang];
  const seo = seoFor(path, lang);
  const url = (r: string) => `${SITE_URL}${langPrefix(lang)}${r === '/' ? (langPrefix(lang) ? '' : '/') : r}`;
  const org = {
    '@type': 'ProfessionalService', '@id': `${SITE_URL}/#org`, name: 'FAZO Digital', description: t.meta.description, url: `${SITE_URL}/`,
    logo: `${SITE_URL}/logo-512.png`, image: `${SITE_URL}/og-image.jpg`, telephone: CONTACT.phone.url.replace('tel:', ''),
    address: { '@type': 'PostalAddress', addressLocality: 'Tashkent', addressCountry: 'UZ' }, areaServed: { '@type': 'Country', name: 'Uzbekistan' },
    sameAs: [CONTACT.instagram.url, CONTACT.telegram.url],
  };
  const graph: Record<string, unknown>[] = [org];
  if (path === '/' || path === '/expertise') {
    SERVICES.forEach((s, i) => graph.push({
      '@type': 'Service', name: t.services.items[i].name, description: t.services.items[i].short, provider: { '@id': org['@id'] },
      areaServed: s.nationwide ? { '@type': 'Country', name: 'Uzbekistan' } : [{ '@type': 'City', name: 'Tashkent' }, { '@type': 'AdministrativeArea', name: 'Tashkent Region' }],
      offers: { '@type': 'Offer', url: url(`/apply?xizmat=${s.id}`), priceSpecification: { '@type': 'UnitPriceSpecification', minPrice: s.price, priceCurrency: 'USD', unitCode: 'MON' } },
    }));
  }
  const article = ARTICLES.find((a) => path === `/insights/${a.slug}`);
  if (article) graph.push({ '@type': 'Article', headline: article.title, description: article.lead, datePublished: article.date, inLanguage: 'uz', mainEntityOfPage: seo.canonical, author: { '@id': org['@id'] }, publisher: { '@id': org['@id'] } });

  const top: Record<string, string> = { '/work': p.work.title, '/expertise': p.expertise.title, '/process': p.processPage.title, '/about': p.about.title, '/insights': p.insightsPage.title, '/apply': p.applyPage.title, '/privacy': p.privacy.title };
  const parent = `/${path.split('/')[1]}`;
  const k = CASES.findIndex((c) => path === `/work/${c.slug}`);
  const e = EXPERTISE.findIndex((x) => path === `/expertise/${x.slug}`);
  const leaf = k >= 0 ? CASES[k].name : e >= 0 ? t.expertise.modules[e].name.join(' ') : article?.title;
  const trail: [string, string][] = path === '/' ? [] : [[p.common.home, url('/')], [top[parent] ?? industryAt(path)?.name ?? '', url(parent)], ...(leaf ? [[leaf, url(path)] as [string, string]] : [])];
  if (trail.length && trail.every(([n]) => n)) graph.push({ '@type': 'BreadcrumbList', itemListElement: trail.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}
