import QRCode from 'qrcode';
import { requireUser } from '@/lib/dal';
import { reviewPageForUser } from '@/lib/data';
import { ReviewForm } from './form';

export const metadata = { title: 'Reviews and QR' };

export default async function Page() {
  const user = await requireUser();
  const page = await reviewPageForUser(user.id);
  if (!page) return <main className="page"><p>Your review page could not be found. Contact support.</p></main>;
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? '').replace(/\/$/, '');
  const link = `${appUrl}/r/${page.slug}`;
  const qr = await QRCode.toDataURL(link, { margin: 2, width: 640, errorCorrectionLevel: 'M' });
  return (
    <main className="page">
      <div>
        <h1>Reviews and QR</h1>
        <p className="muted">One link and one QR code that send customers to your review pages. Print it, put it on a card, or text it after a job.</p>
      </div>
      <div className="cols">
        <ReviewForm page={page} />
        <aside className="sticky">
          <div className="card">
            <h3>Your review link</h3>
            <a href={link} target="_blank" rel="noopener" style={{ wordBreak: 'break-all' }}>{link}</a>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qr} alt={`QR code for ${link}`} width={240} height={240} style={{ width: '100%', maxWidth: 240, margin: '0 auto' }} />
            <a className="btn btn--ghost" href={qr} download="stativa-review-qr.png">Download the QR code</a>
          </div>
        </aside>
      </div>
    </main>
  );
}
