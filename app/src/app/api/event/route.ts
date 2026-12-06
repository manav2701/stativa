import { z } from 'zod';
import { sql } from '@/lib/db';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400',
};

const body = z.object({
  key: z.string().regex(/^[A-Za-z0-9_-]{6,32}$/),
  type: z.enum(['view', 'play', 'complete', 'primary', 'secondary']),
  url: z.string().max(300).default(''),
});

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}

// The widget reports that it was shown, played, finished, or that a button was pressed. It sends the key,
// the kind of event and the address of the page. No cookie, no identifier and no IP address is stored.
export async function POST(req: Request) {
  let json: unknown;
  try {
    // sendBeacon posts text/plain, so the body is read as text and parsed here
    json = JSON.parse(await req.text());
  } catch {
    return new Response(null, { status: 400, headers: CORS });
  }
  const parsed = body.safeParse(json);
  if (!parsed.success) return new Response(null, { status: 400, headers: CORS });
  const { key, type, url } = parsed.data;
  // keep the address of the page, without its query string or fragment, which can carry personal data
  let page = '';
  try {
    const u = new URL(url);
    page = (u.origin + u.pathname).slice(0, 300);
  } catch {
    /* not an address: stored empty */
  }
  try {
    await sql()`
      insert into events (widget_id, type, page_url)
      select id, ${type}, ${page} from widgets where public_key = ${key}`;
  } catch {
    return new Response(null, { status: 503, headers: CORS });
  }
  return new Response(null, { status: 204, headers: CORS });
}
