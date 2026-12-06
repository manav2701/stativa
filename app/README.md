# Stativa app

Next.js 16 (App Router) + Neon Postgres. Customers sign up, upload a video, set colours and buttons, and paste one script tag on their site. They also get a review link and QR code.

## Run it

1. Create a Neon project and copy the **pooled** connection string.
2. `cp .env.example .env.local` and fill in `DATABASE_URL`, `NEXT_PUBLIC_APP_URL` and `BLOB_READ_WRITE_TOKEN` (Vercel Blob, for video uploads).
3. `npm install`, then `npm run db:migrate`, then `npm run dev`.

## Deploy

Vercel project with root directory `app`, the same three environment variables, and the domain `app.stativa.website`.

## How it fits together

- `public/embed.js` is the widget. It reads `data-key`, fetches `/api/widget/{key}` and draws a Shadow DOM panel.
- `/api/event` stores view, play, complete and button events with no cookies, identifiers or IP addresses.
- Auth is our own: scrypt password hashes, opaque session tokens stored only as hashes, DB-backed rate limits.
- Every page checks the session itself (`src/lib/dal.ts`).

## Not built yet

Billing, password reset, email sending, video testimonial recording.
