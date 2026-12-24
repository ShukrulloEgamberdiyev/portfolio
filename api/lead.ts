// Vercel Function: /api/lead — bitta arizani qabul qiladi: avval CRM navbatiga, u ishlamasa to‘g‘ridan-to‘g‘ri Google jadvalga.
import { handleLead } from '../src/server/lead.js';

declare const process: { env: Record<string, string | undefined> };

/** Apps Script sekin javob beradi; funksiya undan oldin to‘xtab qolmasin. */
export const maxDuration = 60;

export function POST(request: Request): Promise<Response> {
  return handleLead(request, { CRM_LEADS_URL: process.env.CRM_LEADS_URL, CRM_LEADS_SECRET: process.env.CRM_LEADS_SECRET });
}
