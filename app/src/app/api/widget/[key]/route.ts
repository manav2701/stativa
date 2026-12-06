import { publicConfig } from '@/lib/data';

// The embed script reads this from any customer's website, so it is open to every origin. It holds
// only what the widget shows: no email, no account details.
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Max-Age': '86400',
};

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}

export async function GET(_req: Request, ctx: { params: Promise<{ key: string }> }) {
  const { key } = await ctx.params;
  if (!/^[A-Za-z0-9_-]{6,32}$/.test(key)) return Response.json({ enabled: false }, { status: 404, headers: CORS });
  try {
    const config = await publicConfig(key);
    if (!config) return Response.json({ enabled: false }, { status: 404, headers: CORS });
    return Response.json(config, {
      headers: { ...CORS, 'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300' },
    });
  } catch {
    return Response.json({ enabled: false }, { status: 503, headers: CORS });
  }
}
