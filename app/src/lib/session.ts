import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { cache } from 'react';
import { sql } from './db';

const COOKIE = 'sv_session';
const DAYS = 30;

export type SessionUser = {
  id: string;
  email: string;
  firstName: string;
  website: string;
  businessType: string;
  trialEndsAt: string;
};

const hash = (token: string) => createHash('sha256').update(token).digest('hex');

/** Opens a session for the user and sets its cookie. Only a hash of the token is stored. */
export async function createSession(userId: string) {
  const token = randomBytes(32).toString('base64url');
  const expires = new Date(Date.now() + DAYS * 864e5);
  await sql()`insert into sessions (user_id, token_hash, expires_at) values (${userId}, ${hash(token)}, ${expires.toISOString()})`;
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires,
  });
}

/** The signed-in user for this request, or null. Cached for the length of one request. */
export const currentUser = cache(async (): Promise<SessionUser | null> => {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  const rows = (await sql()`
    select u.id, u.email, u.first_name, u.website, u.business_type, u.trial_ends_at
    from sessions s join users u on u.id = s.user_id
    where s.token_hash = ${hash(token)} and s.expires_at > now()
    limit 1`) as Record<string, string>[];
  const r = rows[0];
  if (!r) return null;
  return {
    id: r.id,
    email: r.email,
    firstName: r.first_name,
    website: r.website,
    businessType: r.business_type,
    trialEndsAt: new Date(r.trial_ends_at).toISOString(),
  };
});

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await sql()`delete from sessions where token_hash = ${hash(token)}`;
  jar.delete(COOKIE);
}
