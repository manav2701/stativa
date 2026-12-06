'use client';
import { useActionState } from 'react';
import { requestReset, type FormState } from '@/app/actions';

const empty: FormState = {};

export function ForgotForm() {
  const [s, action, pending] = useActionState(requestReset, empty);
  return (
    <form className="form" action={action} noValidate>
      {s.message && <p className={s.ok ? 'msg' : 'msg msg--bad'} role="status">{s.message}</p>}
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" defaultValue={s.values?.email} required />
        {s.errors?.email && <span className="err">{s.errors.email}</span>}
      </div>
      <button className="btn" disabled={pending}>{pending ? 'Sending…' : 'Send reset link'}</button>
    </form>
  );
}
