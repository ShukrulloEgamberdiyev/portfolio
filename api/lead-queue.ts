// Vercel Function: /api/lead-queue — kutayotgan arizalarni yetkazadi. Har daqiqa cron-job.org, kuniga bir marta Vercel Cron chaqiradi
// (sarlavha: Authorization: Bearer CRON_SECRET). Javobda mijoz ma’lumoti yo‘q.
import { handleQueueJob } from '../src/server/lead.js';
import { leadStore } from '../src/server/leadDb.js';

declare const process: { env: Record<string, string | undefined> };

export const maxDuration = 60;

export function GET(request: Request): Promise<Response> {
  return handleQueueJob(request, process.env, { store: leadStore(process.env.LEAD_QUEUE_DATABASE_URL) });
}
