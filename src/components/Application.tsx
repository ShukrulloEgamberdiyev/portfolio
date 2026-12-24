import { useReducedMotion } from 'framer-motion';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useLang } from '../i18n';
import type { Option } from '../i18n/types';
import { CONTACT, SECTION_IDS, SERVICES, usd } from '../data/site';
import '../lib/crmMirror';
import { applyFields, cleanDraft, isServiceId, missing, OTHER_REGION, serviceOf, servesRegion, TASHKENT, type ApplyData, type ApplyField } from '../lib/applyForm';
import { DeliveryError } from '../lib/applicationTransport';
import { formatPhone, phoneDigits } from '../lib/phone';
import { newSiteSubmissionId, submitApplication } from '../lib/submit';
import { track } from '../lib/tracking';
import { Button } from '../ui/Button';
import { Headline } from '../ui/Headline';

const MIN_FILL_MS = 4000;
const DRAFT_KEY = 'fazo.apply.v2';
const LAST = 2;

const labelCls = 'block text-[0.95rem] font-medium text-bone';
const errId = (k: string) => `apply-${k}-err`;

function FieldError({ k, text }: { k: string; text?: string }) {
  return text ? <p id={errId(k)} className="mt-2 text-[0.9rem] text-alert">{text}</p> : null;
}

/** Radio chips: native inputs, so arrows, Tab and screen readers work as usual. */
function Choice({ k, label, options, value, onChange, error }: { k: ApplyField; label: string; options: Option[]; value?: string; onChange: (v: string) => void; error?: string }) {
  const id = useId();
  return (
    <fieldset data-field={k} role="radiogroup" aria-labelledby={id} aria-required="true" aria-invalid={error ? true : undefined} aria-describedby={error ? errId(k) : undefined} className="min-w-0">
      <legend id={id} className={labelCls}>{label}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value} className={`relative flex min-h-11 cursor-pointer items-center border px-3.5 py-2 text-[0.95rem] leading-tight transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-violet ${value === o.value ? 'border-bone bg-bone text-ink' : error ? 'border-alert/60 text-bone' : 'border-line-strong text-bone hover:border-bone/50'}`}>
            <input type="radio" name={`${id}-${k}`} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="sr-only" />
            {o.label}
          </label>
        ))}
      </div>
      <FieldError k={k} text={error} />
    </fieldset>
  );
}

function Note({ children, action, onAction }: { children: ReactNode; action: string; onAction: () => void }) {
  return (
    <div className="mt-3 border-l-2 border-violet bg-violet/10 px-4 py-3 text-[0.95rem] leading-snug text-bone">
      <p>{children}</p>
      <button type="button" onClick={onAction} className="mt-1 min-h-11 font-medium underline underline-offset-4 hover:text-violet-soft">{action}</button>
    </div>
  );
}

export function Application() {
  const { t, lang } = useLang();
  const a = t.apply;
  const sv = t.services;
  const reduce = useReducedMotion();
  const [, setParams] = useSearchParams();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<ApplyData>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [errorReason, setErrorReason] = useState<'network' | 'busy' | 'generic'>('generic');
  const [showError, setShowError] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const box = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLParagraphElement>(null);
  const sending = useRef(false);
  const submissionId = useRef('');
  const startedAt = useRef(0);
  const hydrated = useRef(false);
  const set = (patch: ApplyData) => {
    track('ApplyFormStart', {}, { custom: true, onceKey: 'apply-start' });
    setData((d) => ({ ...d, ...patch }));
  };

  // Answers survive a reload or a trip to another page in this browser session; ?xizmat=targeting&soha=furniture opens with those chosen.
  useEffect(() => {
    startedAt.current = Date.now();
    try {
      const saved = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || 'null') as { data?: unknown; step?: number; id?: string } | null;
      const query = new URLSearchParams(window.location.search);
      const linked = query.get('xizmat');
      const draft = cleanDraft(saved?.data);
      draft.industry = cleanDraft({ industry: query.get('soha') }).industry ?? draft.industry;
      if (isServiceId(linked) && linked !== draft.service) { draft.service = linked; draft.priceFit = undefined; }
      // The link has done its work: left in the address, it would undo a later choice on reload or in another language.
      if (linked !== null) setParams((q) => { q.delete('xizmat'); return q; }, { replace: true });
      setData(draft);
      if (typeof saved?.id === 'string') submissionId.current = saved.id;
      // Never past a step that still misses an answer.
      const wanted = Math.min(LAST, Math.max(0, Number(saved?.step) || 0));
      const firstGap = [0, 1, 2].find((s) => missing(s, draft).length) ?? LAST;
      setStep(Math.min(wanted, firstGap));
    } catch { /* storage unavailable */ }
    hydrated.current = true;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const saveDraft = () => { try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ data, step, id: submissionId.current })); } catch { /* storage unavailable */ } };
  useEffect(() => { if (hydrated.current && status !== 'done') saveDraft(); }, [data, step, status]); // eslint-disable-line react-hooks/exhaustive-deps

  const gaps = missing(step, data);
  const message: Record<ApplyField, string> = { service: a.fieldChoice, priceFit: a.fieldChoice, industry: a.fieldChoice, region: a.fieldRegion, name: a.fieldName, phone: a.fieldPhone, contactTime: a.fieldChoice };
  const E = (k: ApplyField) => (showError && gaps.includes(k) ? message[k] : undefined);

  const focusField = (k: ApplyField) => requestAnimationFrame(() => {
    const wrap = box.current?.querySelector<HTMLElement>(`[data-field="${k}"]`);
    wrap?.querySelector<HTMLElement>('input,select')?.focus({ preventScroll: true });
    wrap?.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
  });
  const go = (to: number) => {
    setShowError(false);
    if (status === 'error') setStatus('idle');
    setStep(to);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      const top = box.current?.getBoundingClientRect().top ?? 0;
      if (top < 64) window.scrollBy({ top: top - 76, behavior: 'auto' });
    });
  };

  const next = async () => {
    if (sending.current) return; // double click / Enter held down
    for (let s = 0; s <= step; s++) {
      const g = missing(s, data);
      if (g.length) { if (s !== step) setStep(s); setShowError(true); focusField(g[0]); return; }
    }
    if (step < LAST) { track('ApplyFormStep', { step: step + 1 }, { custom: true, onceKey: `apply-step-${step}` }); go(step + 1); return; }
    sending.current = true;
    setStatus('sending');
    // One id per application, kept with the draft: a retry after a reload is the same application, not a second one.
    if (!submissionId.current) submissionId.current = newSiteSubmissionId();
    saveDraft();
    const id = submissionId.current;
    try {
      if (honeypot) throw new DeliveryError('rejected', 'spam'); // bots never get a success screen, nothing is sent
      const wait = MIN_FILL_MS + 250 - (Date.now() - startedAt.current);
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      await submitApplication(applyFields(data), lang, { hp: honeypot, elapsed: Date.now() - startedAt.current }, id);
      setStatus('done');
      track('Lead', { content_name: data.service ?? '', content_category: 'apply' }, { onceKey: `lead-${id}`, eventID: id });
      submissionId.current = '';
      try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* storage unavailable */ }
    } catch (err) {
      const { code, detail } = err instanceof DeliveryError ? err : { code: 'network', detail: '' };
      setErrorReason(['timeout', 'network', 'bad_response', 'http'].includes(code) || detail === 'busy' || detail === 'storage_failed' ? 'network' : detail === 'rate_limited' ? 'busy' : 'generic');
      setStatus('error');
    } finally {
      sending.current = false;
    }
  };

  const chosen = serviceOf(data.service);
  const pickService = (id: string) => { if (isServiceId(id)) set({ service: id, priceFit: undefined }); };
  const tashkentOnly = !!chosen && !chosen.nationwide;
  const names = [...sv.items.map((x, i) => ({ id: SERVICES[i].id as string, ...x, price: SERVICES[i].price as number })), { id: 'unsure', ...sv.unsure, price: 0, note: undefined }];
  const price = (n: number) => (lang === 'uz' ? `${usd(n)} ${sv.from} · ${sv.perMonth}` : `${sv.from} ${usd(n)} · ${sv.perMonth}`);
  const inputCls = (bad?: string) => `mt-2 h-12 w-full border bg-ink/60 px-3.5 text-[1.05rem] text-bone outline-none transition-colors placeholder:text-ash focus:border-violet ${bad ? 'border-alert' : 'border-line-strong'}`;

  const screens = [
    <div className="space-y-6" key="0">
      <fieldset data-field="service" role="radiogroup" aria-label={a.service} aria-required="true" aria-invalid={E('service') ? true : undefined} aria-describedby={E('service') ? errId('service') : undefined}>
        <legend className={labelCls}>{a.service}</legend>
        <div className="mt-3 grid gap-2">
          {names.map((o) => {
            const on = data.service === o.id;
            return (
              <label key={o.id} className={`relative grid cursor-pointer grid-cols-[1.25rem_1fr] gap-x-3 border px-3.5 py-2.5 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-violet ${on ? 'border-violet bg-violet/10' : E('service') ? 'border-alert/60' : 'border-line-strong hover:border-bone/50'}`}>
                <input type="radio" name="service" value={o.id} checked={on} onChange={() => pickService(o.id)} className="sr-only" />
                <span aria-hidden className={`mt-1 flex h-4 w-4 items-center justify-center rounded-full border ${on ? 'border-violet' : 'border-bone/40'}`}>{on && <span className="h-2 w-2 rounded-full bg-violet" />}</span>
                <span className="min-w-0">
                  <span className="block font-semibold leading-snug">{o.name}</span>
                  {!on && <span className="block text-[0.88rem] leading-snug text-mist">{o.short}</span>}
                  {on && o.price > 0 && (
                    <span className="mt-1 block text-[0.95rem] leading-snug">
                      <span className="sr-only">{a.priceHere}: </span><strong className="text-[1.15rem]">{price(o.price)}</strong>
                      {o.note && <span className="block text-[0.88rem] text-mist">{o.note}</span>}
                    </span>
                  )}
                  {on && o.id === 'unsure' && (
                    <span className="mt-1 block text-[0.9rem] leading-relaxed text-mist">
                      {SERVICES.map((s, i) => <span key={s.id} className="block">{sv.items[i].name}: <span className="text-bone">{price(s.price)}</span></span>)}
                    </span>
                  )}
                </span>
              </label>
            );
          })}
        </div>
        <FieldError k="service" text={E('service')} />
      </fieldset>
      {data.service && (
        <div>
          <Choice k="priceFit" label={a.priceFit} options={a.priceFits} value={data.priceFit} onChange={(v) => set({ priceFit: v })} error={E('priceFit')} />
          {data.priceFit === 'no' && data.service !== 'targeting' && (
            <Note action={a.priceSwitch} onAction={() => set({ service: 'targeting', priceFit: undefined })}>{a.priceTooHigh} {price(SERVICES[0].price)}.</Note>
          )}
        </div>
      )}
    </div>,
    <div className="space-y-6" key="1">
      <Choice k="industry" label={a.industry} options={a.industries} value={data.industry} onChange={(v) => set({ industry: v })} error={E('industry')} />
      {tashkentOnly ? (
        <div>
          <Choice k="region" label={a.region} value={servesRegion(data.service, data.region) ? data.region : data.region ? OTHER_REGION : undefined} onChange={(v) => set({ region: v })} error={data.region ? undefined : E('region')}
            options={[...TASHKENT.map((i) => ({ value: i, label: a.regions[Number(i)] })), { value: OTHER_REGION, label: a.regionOther }]} />
          {data.region && !servesRegion(data.service, data.region) && (
            <div role="alert"><Note action={a.regionSwitch} onAction={() => { set({ service: 'targeting', priceFit: undefined, region: data.region === OTHER_REGION ? undefined : data.region }); go(0); }}>{a.regionOnly}</Note></div>
          )}
        </div>
      ) : (
        <div data-field="region">
          <label htmlFor="apply-region" className={labelCls}>{a.region}</label>
          <select id="apply-region" value={data.region && data.region !== OTHER_REGION ? data.region : ''} onChange={(e) => set({ region: e.target.value || undefined })} required aria-invalid={E('region') ? true : undefined} aria-describedby={E('region') ? errId('region') : undefined} className={inputCls(E('region'))}>
            <option value="">{a.regionPick}</option>
            {a.regions.map((r, i) => <option key={r} value={String(i)}>{r}</option>)}
          </select>
          <FieldError k="region" text={E('region')} />
        </div>
      )}
    </div>,
    <div className="space-y-6" key="2">
      <div data-field="name">
        <label htmlFor="apply-name" className={labelCls}>{a.name}</label>
        <input id="apply-name" value={data.name ?? ''} onChange={(e) => set({ name: e.target.value.slice(0, 80) })} autoComplete="given-name" required aria-invalid={E('name') ? true : undefined} aria-describedby={E('name') ? errId('name') : undefined} className={inputCls(E('name'))} />
        <FieldError k="name" text={E('name')} />
      </div>
      <div data-field="phone">
        <label htmlFor="apply-phone" className={labelCls}>{a.phone}</label>
        <div className="relative">
          <span aria-hidden className="pointer-events-none absolute bottom-0 left-3.5 flex h-12 items-center text-[1.05rem] text-mist">+998</span>
          {/* Typed by hand on purpose: an autofilled old number is the most common reason a lead cannot be reached. */}
          <input id="apply-phone" type="tel" inputMode="numeric" autoComplete="off" placeholder="90 123 45 67" value={formatPhone(data.phone ?? '')} onChange={(e) => set({ phone: phoneDigits(e.target.value) })} required
            aria-invalid={E('phone') ? true : undefined} aria-describedby={`apply-phone-hint${E('phone') ? ` ${errId('phone')}` : ''}`} className={`${inputCls(E('phone'))} pl-16!`} />
        </div>
        <FieldError k="phone" text={E('phone')} />
        <p id="apply-phone-hint" className="mt-2 text-[0.88rem] text-mist">{a.phoneHint}</p>
      </div>
      <Choice k="contactTime" label={a.contactTime} options={a.contactTimes} value={data.contactTime} onChange={(v) => set({ contactTime: v })} error={E('contactTime')} />
    </div>,
  ];

  return (
    <section id={SECTION_IDS.apply} aria-labelledby="apply-title" className="relative pb-16 pt-24 lg:pb-24 lg:pt-36">
      <div className="shell grid gap-6 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <Headline id="apply-title" as="h1" immediate lines={a.title} className="display-md" />
            <p className="lead mt-3 lg:mt-6">{a.intro}</p>
            <p className="mt-8 hidden text-mist lg:block">{a.direct} <a className="text-bone underline underline-offset-4 hover:text-violet-soft" href={CONTACT.telegram.url} target="_blank" rel="noopener noreferrer">Telegram {CONTACT.telegram.handle}</a> · <a className="whitespace-nowrap text-bone underline underline-offset-4 hover:text-violet-soft" href={CONTACT.phone.url}>{CONTACT.phone.display}</a></p>
          </div>
        </div>

        <div ref={box} className="border border-line-strong bg-surface-1 lg:col-span-7">
          {status === 'done' ? (
            <div className="p-6 sm:p-10" role="status">
              <span aria-hidden className="flex h-12 w-12 items-center justify-center bg-violet text-xl text-white">✓</span>
              <p className="mt-6 text-[1.8rem] font-bold leading-tight tracking-[-0.03em]">{a.successTitle}</p>
              <p className="lead mt-3">{a.successText}</p>
              <div className="mt-8"><Button href={CONTACT.telegram.url} external>{a.successCta}</Button></div>
            </div>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); void next(); }} noValidate>
              <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
                <input id="fax_number" name="fax_number" type="text" aria-label="Fax" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
              </div>
              <div className="px-4 pt-4 sm:px-8 sm:pt-8">
                <p ref={heading} tabIndex={-1} className="text-[0.9rem] text-mist outline-none">{a.stepOf} {step + 1}/{LAST + 1}: <span className="font-medium text-bone">{a.stepNames[step]}</span></p>
                <div className="mt-2.5 flex gap-1.5" aria-hidden>
                  {a.stepNames.map((n, i) => <span key={n} className={`h-[3px] flex-1 transition-colors duration-300 ${i <= step ? 'bg-violet' : 'bg-line-strong'}`} />)}
                </div>
              </div>
              <fieldset disabled={status === 'sending'} className="min-w-0 border-0 px-4 py-5 disabled:opacity-60 sm:px-8 sm:py-7">{screens[step]}</fieldset>

              {/* The action bar stays on screen on a phone, however long the step is. */}
              <div className="sticky bottom-0 z-10 border-t border-line bg-surface-1 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] pt-3 sm:px-8 sm:py-5">
                <div aria-live="polite" className="text-[0.92rem]">
                  {status === 'error' ? <p role="alert" className="mb-3 border border-alert/40 bg-alert/10 px-3.5 py-3 leading-snug">{errorReason === 'network' ? a.errorNetwork : errorReason === 'busy' ? a.errorBusy : a.error}</p>
                    : showError && gaps.length > 0 ? <p className="mb-2 text-alert">{a.required}</p> : null}
                </div>
                <div className="flex items-center justify-between gap-3">
                  {step > 0 ? <button type="button" onClick={() => { if (!sending.current) go(step - 1); }} className="min-h-12 shrink-0 whitespace-nowrap px-1 text-[0.98rem] text-mist hover:text-bone">← {a.back}</button> : <span className="hidden sm:block" />}
                  <Button type="submit" disabled={status === 'sending'} className="grow justify-center sm:grow-0">
                    {status === 'sending' ? a.sending : step === LAST ? (status === 'error' ? a.retry : a.submit) : a.next}
                  </Button>
                </div>
                {step === LAST && <p className="mt-2.5 text-[0.82rem] leading-snug text-mist">{a.privacy} <Link to="/privacy" className="underline underline-offset-2 hover:text-bone">{a.privacyLink}</Link>.</p>}
              </div>
            </form>
          )}
        </div>
        <p className="text-mist lg:hidden">{a.direct} <a className="tap text-bone underline underline-offset-4" href={CONTACT.telegram.url} target="_blank" rel="noopener noreferrer">Telegram {CONTACT.telegram.handle}</a></p>
      </div>
    </section>
  );
}
