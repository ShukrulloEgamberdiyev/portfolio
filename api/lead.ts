// Vercel Function: /api/lead — arizani saytning o‘z navbatiga saqlaydi va javobdan keyin CRM/Google’ga yetkazadi.
import { waitUntil } from '@vercel/functions';
import { handleLead } from '../src/server/lead.js';
import { leadStore } from '../src/server/leadDb.js';

declare const process: { env: Record<string, string | undefined> };

/** Apps Script sekin javob beradi; funksiya undan oldin to‘xtab qolmasin. */
export const maxDuration = 60;

export function POST(request: Request): Promise<Response> {
  return handleLead(request, process.env, { store: leadStore(process.env.LEAD_QUEUE_DATABASE_URL), after: waitUntil });
}
