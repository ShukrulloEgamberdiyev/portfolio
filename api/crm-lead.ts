// Vercel Function: /api/crm-lead — sayt formalari arizasini imzolab FAZO CRM’ga uzatadi.
import { handleCrmLead } from '../src/server/crmLead.js';

declare const process: { env: Record<string, string | undefined> };

export function POST(request: Request): Promise<Response> {
  return handleCrmLead(request, { CRM_LEADS_URL: process.env.CRM_LEADS_URL, CRM_LEADS_SECRET: process.env.CRM_LEADS_SECRET });
}
