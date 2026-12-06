// Applies db/schema.sql to the database in DATABASE_URL. Statements are separated by a semicolon at the
// end of a line; the file holds no functions or DO blocks, so that is safe.
import { neon } from '@neondatabase/serverless';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('DATABASE_URL is not set. Copy .env.example to .env.local and fill it in.');
  process.exit(1);
}

const sql = neon(url);
const text = readFileSync(join(process.cwd(), 'db', 'schema.sql'), 'utf8');
const statements = text
  .split(/;\s*(?:\r?\n|$)/)
  .map((s) => s.replace(/^\s*--.*$/gm, '').trim())
  .filter(Boolean);

for (const statement of statements) {
  await sql.query(statement);
}
console.log(`Applied ${statements.length} statements.`);
