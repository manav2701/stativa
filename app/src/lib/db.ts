import 'server-only';
import { neon } from '@neondatabase/serverless';

let client: ReturnType<typeof neon> | undefined;

/** The Neon HTTP client. Created on first use so a missing DATABASE_URL fails at the query, not at import. */
export function sql() {
  if (!client) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('DATABASE_URL is not set');
    client = neon(url);
  }
  return client;
}
