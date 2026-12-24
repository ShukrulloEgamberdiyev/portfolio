import { SERVICES, usd, type ServiceId } from '../data/site';
import { uz } from '../i18n/uz';
import { isPhone, phoneForServer } from './phone';

/** Rules of the /apply form, without React: which fields a step needs and what is sent. */
export type ApplyData = { service?: ServiceId; priceFit?: string; industry?: string; region?: string; name?: string; phone?: string; contactTime?: string };
export type ApplyField = keyof ApplyData;

/** `region` is the index in the region list (same order in every language); 'other' = outside Tashkent for a Tashkent-only service. */
export const OTHER_REGION = 'other';
export const TASHKENT = ['0', '1'];

export const serviceOf = (id?: string) => SERVICES.find((s) => s.id === id);
export const isServiceId = (id: unknown): id is ServiceId => id === 'unsure' || SERVICES.some((s) => s.id === id);
export const servesRegion = (service: string | undefined, region: string | undefined) => (serviceOf(service)?.nationwide ?? true) || TASHKENT.includes(region ?? '');

export function missing(step: number, d: ApplyData): ApplyField[] {
  if (step === 0) return [...(isServiceId(d.service) ? [] : ['service' as const]), ...(d.service && !d.priceFit ? ['priceFit' as const] : [])];
  if (step === 1) return [...(d.industry ? [] : ['industry' as const]), ...(d.region && d.region !== OTHER_REGION && servesRegion(d.service, d.region) ? [] : ['region' as const])];
  return [...((d.name ?? '').trim().length < 2 ? ['name' as const] : []), ...(isPhone(d.phone ?? '') ? [] : ['phone' as const]), ...(d.contactTime ? [] : ['contactTime' as const])];
}

/** A restored or linked draft: unknown values are dropped instead of being sent. */
export function cleanDraft(raw: unknown): ApplyData {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const a = uz.apply;
  const one = (v: unknown, list: { value: string }[]) => (list.some((o) => o.value === v) ? (v as string) : undefined);
  const region = typeof r.region === 'string' && (r.region === OTHER_REGION || (/^\d{1,2}$/.test(r.region) && a.regions[Number(r.region)])) ? r.region : undefined;
  return {
    service: isServiceId(r.service) ? r.service : undefined,
    priceFit: one(r.priceFit, a.priceFits), industry: one(r.industry, a.industries), contactTime: one(r.contactTime, a.contactTimes), region,
    name: typeof r.name === 'string' ? r.name.slice(0, 80) : undefined, phone: typeof r.phone === 'string' ? r.phone.slice(0, 14) : undefined,
  };
}

/** Not asked any more. The receiver deployed before this form still requires these keys, so they are never left empty. */
export const NOT_ASKED = '—';

/** Always in Uzbek: the team reads these words in Sheets and the CRM, whatever language the visitor used. */
export function applyFields(d: ApplyData): Record<string, string> {
  const a = uz.apply;
  const i = SERVICES.findIndex((s) => s.id === d.service);
  const label = (list: { value: string; label: string }[], v?: string) => list.find((o) => o.value === v)?.label ?? '';
  const service = i >= 0 ? uz.services.items[i].name : uz.services.unsure.name;
  const price = i >= 0 ? `${usd(SERVICES[i].price)} dan` : 'Xizmat tanlanmagan';
  const region = a.regions[Number(d.region)] ?? '';
  const contactTime = label(a.contactTimes, d.contactTime);
  const priceFit = label(a.priceFits, d.priceFit);
  const phone = phoneForServer(d.phone ?? '');
  return {
    formVersion: '2',
    name: (d.name ?? '').trim(), phone, contact: phone, service, priceFit, industry: label(a.industries, d.industry), region, contactTime,
    budget: price,
    // Older receiver: no column for the new answers, so they also travel in the note.
    problemDetail: `Xizmat: ${service} · Narx (${price}): ${priceFit} · Hudud: ${region} · Qo‘ng‘iroq: ${contactTime}`,
    company: NOT_ASKED, revenue: NOT_ASKED, spend: NOT_ASKED, problem: NOT_ASKED, objective: NOT_ASKED, decision: NOT_ASKED,
  };
}
