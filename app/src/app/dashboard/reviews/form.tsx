'use client';
import { useActionState } from 'react';
import { saveReviewPage, type FormState } from '@/app/actions';
import type { ReviewPage } from '@/lib/data';

const empty: FormState = {};

export function ReviewForm({ page }: { page: ReviewPage }) {
  const [s, action, pending] = useActionState(saveReviewPage, empty);
  const e = s.errors ?? {};
  const v = s.values ?? {};
  const field = (name: string, label: string, def: string, hint?: string, type = 'text') => (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} defaultValue={v[name] ?? def} />
      {hint && <small>{hint}</small>}
      {e[name] && <span className="err">{e[name]}</span>}
    </div>
  );
  return (
    <form action={action} className="card" noValidate>
      {field('businessName', 'Business name', page.businessName)}
      {field('googleUrl', 'Google review link', page.googleUrl, 'In Google Business Profile, choose “Ask for reviews” and copy the link.')}
      {field('trustpilotUrl', 'Trustpilot review link', page.trustpilotUrl)}
      {field('facebookUrl', 'Facebook review link', page.facebookUrl)}
      {field('bookingUrl', 'Booking link (optional)', page.bookingUrl)}
      {field('phone', 'Phone number (optional)', page.phone, undefined, 'tel')}
      <p className="muted">Leave a platform empty and its button is hidden. Send every customer to the same buttons, whatever they think of you.</p>
      {s.message && <p className={s.ok ? 'msg' : 'msg msg--bad'} role="status">{s.message}</p>}
      <button className="btn" disabled={pending}>{pending ? 'Saving…' : 'Save'}</button>
    </form>
  );
}
