// Har bir forma qaysi Google Apps Script'ga yozilishi — faqat shu yerda (server sozlamasi).
// Tashrifchi yuborgan manzil o‘qilmaydi ham: brauzer qayerga yozilishini tanlay olmaydi.
// Standart qiymatlar src/lib/submit.ts va src/lib/submitCard.ts bilan bir xil (tests/leadQueue.test.mjs tekshiradi).

export type TargetEnv = { VITE_APPLICATION_ENDPOINT?: string; VITE_CARD_ENDPOINT?: string };

const SITE = 'https://script.google.com/macros/s/AKfycbzBvnC8i5tglLCg_7ZX2op1BuAQ79c2mRHAYtX__XJfQa4aD3htuXs9lUYWWam_mylr1Q/exec';
const CARD = 'https://script.google.com/macros/s/AKfycbzP5dn7y1OtlEaEbDF4t7PYF_DRO9ic_fda_yP-d32Wkinoc6CUcw1wYzxzdlcXDfwQ/exec';
const SCRIPT = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,120}\/exec$/;

const TARGETS: Record<string, (env: TargetEnv) => string> = {
  '': (e) => e.VITE_APPLICATION_ENDPOINT?.trim() || SITE,
  avtosalon: (e) => e.VITE_APPLICATION_ENDPOINT?.trim() || SITE,
  qurilish: (e) => e.VITE_APPLICATION_ENDPOINT?.trim() || SITE,
  ishlab_chiqarish: (e) => e.VITE_APPLICATION_ENDPOINT?.trim() || SITE,
  card: (e) => e.VITE_CARD_ENDPOINT?.trim() || CARD,
};

/** null = bu forma uchun manzil yo‘q yoki sozlama Google Apps Script manzili emas: hech qayerga yuborilmaydi. */
export function sheetTarget(formType: string | undefined, env: TargetEnv): string | null {
  const key = formType ?? '';
  if (!Object.prototype.hasOwnProperty.call(TARGETS, key)) return null;
  const url = TARGETS[key](env);
  return SCRIPT.test(url) ? url : null;
}
