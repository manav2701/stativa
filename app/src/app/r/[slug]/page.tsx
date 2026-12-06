import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { reviewPageBySlug } from '@/lib/data';

type Props = PageProps<'/r/[slug]'>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await reviewPageBySlug(slug);
  return { title: p ? `Review ${p.businessName}` : 'Review', robots: { index: false } };
}

const safe = (u: string) => { try { const x = new URL(u); return x.protocol === 'https:' || x.protocol === 'http:' ? x.href : ''; } catch { return ''; } };

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const p = await reviewPageBySlug(slug);
  if (!p) notFound();
  const links = [
    ['Google Review', safe(p.googleUrl)],
    ['Trustpilot', safe(p.trustpilotUrl)],
    ['Facebook Review', safe(p.facebookUrl)],
  ].filter(([, u]) => u);
  const tel = p.phone.replace(/[^\d+]/g, '');
  return (
    <main className="rev">
      <div className="rev__box">
        <h1>{p.businessName}</h1>
        <p className="muted">Thanks for choosing us. A review takes a minute and helps other people find us.</p>
        {links.map(([label, url], i) => (
          <a key={label} className={`pill${i === 0 ? ' pill--main' : ''}`} href={url} target="_blank" rel="noopener noreferrer">
            <span>{label}</span><span aria-hidden>→</span>
          </a>
        ))}
        {safe(p.bookingUrl) && <a className="pill" href={safe(p.bookingUrl)} target="_blank" rel="noopener noreferrer"><span>Book again</span><span aria-hidden>→</span></a>}
        {tel && <a className="pill" href={`tel:${tel}`}><span>Call us</span><span aria-hidden>→</span></a>}
        <p className="muted" style={{ fontSize: 13 }}>Made with <a href="https://stativa.website">Stativa</a></p>
      </div>
    </main>
  );
}
