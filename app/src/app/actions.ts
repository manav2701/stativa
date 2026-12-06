'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { sql } from '@/lib/db';
import { DUMMY_HASH, hashPassword, verifyPassword } from '@/lib/password';
import { createSession, destroySession } from '@/lib/session';
import { requireUser } from '@/lib/dal';
import { clientIp, recordAttempt, underLimit } from '@/lib/rate-limit';
import { newReviewSlug, newWidgetKey } from '@/lib/ids';
import { fieldErrors, loginSchema, reviewPageSchema, signupSchema, widgetSchema, type FieldErrors } from '@/lib/validation';

export type FormState = { ok?: boolean; message?: string; errors?: FieldErrors; values?: Record<string, string> };

const str = (fd: FormData, k: string) => String(fd.get(k) ?? '');
const values = (fd: FormData, skip: string[] = []) =>
  Object.fromEntries([...fd.entries()].filter(([k, v]) => typeof v === 'string' && !skip.includes(k))) as Record<string, string>;

export async function signup(_: FormState, fd: FormData): Promise<FormState> {
  const keep = values(fd, ['password']);
  const parsed = signupSchema.safeParse({
    firstName: str(fd, 'firstName'),
    email: str(fd, 'email'),
    website: str(fd, 'website'),
    businessType: str(fd, 'businessType'),
    password: str(fd, 'password'),
    agree: fd.get('agree') ?? '',
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values: keep };

  const ip = await clientIp();
  if (!(await underLimit(`signup:${ip}`, 8, 60))) {
    return { message: 'Too many sign-ups from this connection. Try again in an hour.', values: keep };
  }
  await recordAttempt(`signup:${ip}`);

  const { firstName, email, website, businessType, password } = parsed.data;
  const exists = (await sql()`select 1 from users where lower(email) = ${email} limit 1`) as unknown[];
  if (exists.length) return { errors: { email: 'An account with this email already exists. Log in instead.' }, values: keep };

  const passwordHash = await hashPassword(password);
  const rows = (await sql()`
    insert into users (email, first_name, website, business_type, password_hash)
    values (${email}, ${firstName}, ${website}, ${businessType}, ${passwordHash})
    returning id`) as { id: string }[];
  const userId = rows[0].id;
  const host = new URL(website).hostname.replace(/^www\./, '');
  await sql()`insert into widgets (user_id, public_key, title) values (${userId}, ${newWidgetKey()}, ${`Hi, I'm ${firstName}`})`;
  await sql()`insert into review_pages (user_id, slug, business_name) values (${userId}, ${newReviewSlug(host.split('.')[0])}, ${host.split('.')[0]})`;

  await createSession(userId);
  redirect('/dashboard');
}

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({ email: str(fd, 'email'), password: str(fd, 'password') });
  const bad: FormState = { message: 'That email and password do not match.', values: { email: str(fd, 'email') } };
  if (!parsed.success) return bad;

  const ip = await clientIp();
  const key = `login:${parsed.data.email}:${ip}`;
  if (!(await underLimit(key, 8, 15))) return { message: 'Too many attempts. Wait 15 minutes and try again.', values: bad.values };

  const rows = (await sql()`select id, password_hash from users where lower(email) = ${parsed.data.email} limit 1`) as { id: string; password_hash: string }[];
  const user = rows[0];
  // always run one hash, so a wrong email and a wrong password take about the same time
  const ok = await verifyPassword(parsed.data.password, user?.password_hash ?? DUMMY_HASH);
  if (!user || !ok) {
    await recordAttempt(key);
    return bad;
  }
  await createSession(user.id);
  redirect('/dashboard');
}

export async function logout() {
  await destroySession();
  redirect('/login');
}

export async function saveWidget(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const keep = values(fd);
  const parsed = widgetSchema.safeParse({
    title: str(fd, 'title'),
    subtitle: str(fd, 'subtitle'),
    accent: str(fd, 'accent'),
    primaryLabel: str(fd, 'primaryLabel'),
    primaryUrl: str(fd, 'primaryUrl'),
    secondaryLabel: str(fd, 'secondaryLabel'),
    secondaryUrl: str(fd, 'secondaryUrl'),
    side: str(fd, 'side'),
    enabled: fd.get('enabled') === 'on',
    videoUrl: str(fd, 'videoUrl'),
    posterUrl: str(fd, 'posterUrl'),
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values: keep };
  const d = parsed.data;
  await sql()`
    update widgets set
      title = ${d.title}, subtitle = ${d.subtitle}, accent = ${d.accent},
      primary_label = ${d.primaryLabel}, primary_url = ${d.primaryUrl},
      secondary_label = ${d.secondaryLabel}, secondary_url = ${d.secondaryUrl},
      side = ${d.side}, enabled = ${d.enabled},
      video_url = ${d.videoUrl || null}, poster_url = ${d.posterUrl || null},
      updated_at = now()
    where user_id = ${user.id}`;
  revalidatePath('/dashboard');
  return { ok: true, message: 'Saved. The widget on your site updates within a minute.' };
}

export async function saveReviewPage(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const keep = values(fd);
  const parsed = reviewPageSchema.safeParse({
    businessName: str(fd, 'businessName'),
    googleUrl: str(fd, 'googleUrl'),
    trustpilotUrl: str(fd, 'trustpilotUrl'),
    facebookUrl: str(fd, 'facebookUrl'),
    bookingUrl: str(fd, 'bookingUrl'),
    phone: str(fd, 'phone'),
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values: keep };
  const d = parsed.data;
  await sql()`
    update review_pages set
      business_name = ${d.businessName}, google_url = ${d.googleUrl}, trustpilot_url = ${d.trustpilotUrl},
      facebook_url = ${d.facebookUrl}, booking_url = ${d.bookingUrl}, phone = ${d.phone}, updated_at = now()
    where user_id = ${user.id}`;
  revalidatePath('/dashboard/reviews');
  return { ok: true, message: 'Saved.' };
}
