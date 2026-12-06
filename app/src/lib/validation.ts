import { z } from 'zod';

export const BUSINESS_TYPES = [
  'Plumber',
  'Real estate',
  'Barbershop',
  'Retail store',
  'Restaurant',
  'Other',
] as const;

const text = (max: number) => z.string().trim().max(max);

/** A web address, with https:// added when the person leaves it off. Only http and https pass. */
export const webUrl = z
  .string()
  .trim()
  .min(1, 'Enter your website')
  .max(300)
  .transform((v) => (/^[a-z][a-z0-9+.-]*:/i.test(v) ? v : `https://${v}`))
  .refine((v) => {
    try {
      const u = new URL(v);
      return (u.protocol === 'https:' || u.protocol === 'http:') && u.hostname.includes('.');
    } catch {
      return false;
    }
  }, 'Enter a valid website address');

/** A link a button may open: a web address, a phone number or an email address. Never script or data URLs. */
export const buttonUrl = z
  .string()
  .trim()
  .max(300)
  .refine((v) => {
    if (v === '') return true;
    if (/^(tel:|mailto:)/i.test(v)) return v.length > 6;
    try {
      const u = new URL(v);
      return u.protocol === 'https:' || u.protocol === 'http:';
    } catch {
      return false;
    }
  }, 'Use a web address starting with https://, or tel: or mailto:');

export const optionalWebUrl = z
  .string()
  .trim()
  .max(300)
  .refine((v) => {
    if (v === '') return true;
    try {
      const u = new URL(v);
      return u.protocol === 'https:' || u.protocol === 'http:';
    } catch {
      return false;
    }
  }, 'Use a web address starting with https://');

export const signupSchema = z.object({
  firstName: text(60).min(1, 'Enter your first name'),
  email: z.string().trim().toLowerCase().max(254).pipe(z.email('Enter a valid email address')),
  website: webUrl,
  businessType: z.enum(BUSINESS_TYPES, { error: 'Choose your type of business' }),
  password: z.string().min(10, 'Use at least 10 characters').max(200),
  agree: z.literal('on', { error: 'You need to accept the Terms and the Privacy Policy' }),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().max(254),
  password: z.string().min(1).max(200),
});

const hex = z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, 'Use a six-digit colour like #15803d');

export const widgetSchema = z.object({
  title: text(80),
  subtitle: text(140),
  accent: hex,
  primaryLabel: text(32),
  primaryUrl: buttonUrl,
  secondaryLabel: text(32),
  secondaryUrl: buttonUrl,
  side: z.enum(['left', 'right']),
  enabled: z.boolean(),
  videoUrl: optionalWebUrl,
  posterUrl: optionalWebUrl,
});

export const reviewPageSchema = z.object({
  businessName: text(80).min(1, 'Enter your business name'),
  googleUrl: optionalWebUrl,
  trustpilotUrl: optionalWebUrl,
  facebookUrl: optionalWebUrl,
  bookingUrl: optionalWebUrl,
  phone: text(30),
});

export type FieldErrors = Record<string, string>;

export function fieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? '_');
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
