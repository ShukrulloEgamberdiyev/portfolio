// Navbat bazasi — CRM bazasidan ALOHIDA bo‘lishi shart, aks holda ikkalasi birga to‘xtaydi. Manzil bo‘sh bo‘lsa navbatsiz ishlanadi.
import pg from 'pg';
import { LeadStore } from './leadStore.js';

let made: { url: string; store: LeadStore } | null = null;
export function leadStore(url: string | undefined): LeadStore | null {
  if (!url) return null;
  if (made?.url !== url) {
    const pool = new pg.Pool({ connectionString: url, max: 3, connectionTimeoutMillis: 5_000, query_timeout: 6_000, idleTimeoutMillis: 10_000, ssl: /@(localhost|127\.0\.0\.1)[:/]/.test(url) ? undefined : { rejectUnauthorized: true } });
    pool.on('error', () => console.error('[lead queue] connection lost')); // ulanish uzilsa keyingi so‘rov yangisini ochadi
    made = { url, store: new LeadStore(pool) };
  }
  return made.store;
}
