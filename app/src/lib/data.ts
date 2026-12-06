import 'server-only';
import { sql } from './db';

export type Widget = {
  id: string;
  publicKey: string;
  title: string;
  subtitle: string;
  accent: string;
  primaryLabel: string;
  primaryUrl: string;
  secondaryLabel: string;
  secondaryUrl: string;
  videoUrl: string | null;
  posterUrl: string | null;
  side: 'left' | 'right';
  enabled: boolean;
};

export type ReviewPage = {
  slug: string;
  businessName: string;
  googleUrl: string;
  trustpilotUrl: string;
  facebookUrl: string;
  bookingUrl: string;
  phone: string;
};

type Row = Record<string, string | boolean | null>;

const toWidget = (r: Row): Widget => ({
  id: String(r.id),
  publicKey: String(r.public_key),
  title: String(r.title),
  subtitle: String(r.subtitle),
  accent: String(r.accent),
  primaryLabel: String(r.primary_label),
  primaryUrl: String(r.primary_url),
  secondaryLabel: String(r.secondary_label),
  secondaryUrl: String(r.secondary_url),
  videoUrl: (r.video_url as string) || null,
  posterUrl: (r.poster_url as string) || null,
  side: r.side === 'right' ? 'right' : 'left',
  enabled: Boolean(r.enabled),
});

const toReview = (r: Row): ReviewPage => ({
  slug: String(r.slug),
  businessName: String(r.business_name),
  googleUrl: String(r.google_url),
  trustpilotUrl: String(r.trustpilot_url),
  facebookUrl: String(r.facebook_url),
  bookingUrl: String(r.booking_url),
  phone: String(r.phone),
});

export async function widgetForUser(userId: string): Promise<Widget | null> {
  const rows = (await sql()`select * from widgets where user_id = ${userId} limit 1`) as Row[];
  return rows[0] ? toWidget(rows[0]) : null;
}

export async function reviewPageForUser(userId: string): Promise<ReviewPage | null> {
  const rows = (await sql()`select * from review_pages where user_id = ${userId} limit 1`) as Row[];
  return rows[0] ? toReview(rows[0]) : null;
}

export async function reviewPageBySlug(slug: string): Promise<ReviewPage | null> {
  const rows = (await sql()`select * from review_pages where slug = ${slug} limit 1`) as Row[];
  return rows[0] ? toReview(rows[0]) : null;
}

/** What the embed script needs, and nothing else: no email, no account details. */
export async function publicConfig(key: string) {
  const rows = (await sql()`
    select w.*, r.slug, r.business_name, r.google_url, r.trustpilot_url, r.facebook_url
    from widgets w left join review_pages r on r.user_id = w.user_id
    where w.public_key = ${key} limit 1`) as Row[];
  const r = rows[0];
  if (!r) return null;
  const w = toWidget(r);
  if (!w.enabled || !w.videoUrl) return { enabled: false as const };
  return {
    enabled: true as const,
    id: w.id,
    title: w.title,
    subtitle: w.subtitle,
    accent: w.accent,
    side: w.side,
    video: w.videoUrl,
    poster: w.posterUrl,
    primary: w.primaryLabel && w.primaryUrl ? { label: w.primaryLabel, url: w.primaryUrl } : null,
    secondary: w.secondaryLabel && w.secondaryUrl ? { label: w.secondaryLabel, url: w.secondaryUrl } : null,
    reviews: {
      business: String(r.business_name ?? ''),
      google: String(r.google_url ?? ''),
      trustpilot: String(r.trustpilot_url ?? ''),
      facebook: String(r.facebook_url ?? ''),
    },
  };
}

export type Stats = { view: number; play: number; complete: number; primary: number; secondary: number };

export async function statsForWidget(widgetId: string, days = 30): Promise<Stats> {
  const rows = (await sql()`
    select type, count(*)::int as n from events
    where widget_id = ${widgetId} and created_at > now() - make_interval(days => ${days})
    group by type`) as { type: keyof Stats; n: number }[];
  const out: Stats = { view: 0, play: 0, complete: 0, primary: 0, secondary: 0 };
  for (const r of rows) out[r.type] = r.n;
  return out;
}
