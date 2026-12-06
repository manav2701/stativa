'use client';
import { useActionState } from 'react';
import { resetPassword, type FormState } from '@/app/actions';

const empty: FormState = {};

export function ResetForm({ token }: { token: string }) {
  const [s, action, pending] = useActionState(resetPassword, empty);
  return (
    <form className="form" action={action} noValidate>
      <input type="hidden" name="token" value={token} />
      {s.message && <p className="msg msg--bad" role="alert">{s.message} <a href="/forgot">Ask for a new link</a></p>}
      <div className="field">
        <label htmlFor="password">New password</label>
        <input id="password" name="password" type="password" autoComplete="new-password" minLength={10} required />
        <small>At least 10 characters.</small>
        {s.errors?.password && <span className="err">{s.errors.password}</span>}
      </div>
      <button className="btn" disabled={pending}>{pending ? 'Saving…' : 'Save new password'}</button>
    </form>
  );
}
