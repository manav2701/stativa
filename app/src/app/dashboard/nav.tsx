'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function Nav() {
  const p = usePathname();
  return (
    <>
      <Link href="/dashboard" aria-current={p === '/dashboard' ? 'page' : undefined}>Widget</Link>
      <Link href="/dashboard/reviews" aria-current={p.startsWith('/dashboard/reviews') ? 'page' : undefined}>Reviews and QR</Link>
    </>
  );
}
