'use client';
import { useActionState } from 'react';
import { signup, type FormState } from '@/app/actions';
import { BUSINESS_TYPES } from '@/lib/validation';

const empty: FormState = {};

export function SignupForm() {
  const [s, action, pending] = useActionState(signup, empty);
  const v = s.values ?? {};
  const e = s.errors ?? {};
  return (
    <form className="form" action={action} noValidate>
      {s.message && <p className="msg msg--bad" role="alert">{s.message}</p>}
      <div className="field">
        <label htmlFor="firstName">First name</label>
        <input id="firstName" name="firstName" type="text" autoComplete="given-name" defaultValue={v.firstName} required />
        {e.firstName && <span className="err">{e.firstName}</span>}
      </div>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" defaultValue={v.email} required />
        {e.email && <span className="err">{e.email}</span>}
      </div>
      <div className="field">
        <label htmlFor="website">Your website</label>
        <input id="website" name="website" type="text" inputMode="url" autoComplete="url" placeholder="yourbusiness.com" defaultValue={v.website} required />
        {e.website && <span className="err">{e.website}</span>}
      </div>
      <div className="field">
        <label htmlFor="businessType">Type of business</label>
        <select id="businessType" name="businessType" defaultValue={v.businessType ?? ''} required>
          <option value="" disabled>Choose one</option>
          {BUSINESS_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        {e.businessType && <span className="err">{e.businessType}</span>}
      </div>
      <div className="field">
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="new-password" minLength={10} required />
        <small>At least 10 characters.</small>
        {e.password && <span className="err">{e.password}</span>}
      </div>
      <label className="check">
        <input type="checkbox" name="agree" defaultChecked={v.agree === 'on'} />
        <span>I agree to the <a href="https://stativa.website/terms.html" target="_blank" rel="noopener">Terms of Service</a> and have read the <a href="https://stativa.website/privacy.html" target="_blank" rel="noopener">Privacy Policy</a>.</span>
      </label>
      {e.agree && <span className="err">{e.agree}</span>}
      <button className="btn" disabled={pending}>{pending ? 'Creating your account…' : 'Start your free trial'}</button>
    </form>
  );
}
