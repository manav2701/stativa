import 'server-only';
import { headers } from 'next/headers';
import { sql } from './db';

/** The caller's address, as the platform reports it. Used only as a rate-limit key, never stored with content. */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'unknown';
}

/** True while `key` has fewer than `max` recorded attempts in the last `windowMinutes`. */
export async function underLimit(key: string, max: number, windowMinutes: number): Promise<boolean> {
  const rows = (await sql()`
    select count(*)::int as n from auth_attempts
    where key = ${key} and created_at > now() - make_interval(mins => ${windowMinutes})`) as { n: number }[];
  return (rows[0]?.n ?? 0) < max;
}

export async function recordAttempt(key: string) {
  await sql()`insert into auth_attempts (key) values (${key})`;
  // keep the table small: forget anything older than a day, now and then
  if (Math.random() < 0.02) await sql()`delete from auth_attempts where created_at < now() - interval '1 day'`;
}
