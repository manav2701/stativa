import 'server-only';
import { randomBytes } from 'node:crypto';

/** The short key in the embed code. Not a secret: it only says which widget to load. */
export const newWidgetKey = () => randomBytes(9).toString('base64url');

const slugify = (v: string) =>
  v
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);

/** A readable review-page address: the business name plus four random characters so two shops never collide. */
export const newReviewSlug = (name: string) => `${slugify(name) || 'review'}-${randomBytes(3).toString('hex').slice(0, 4)}`;
