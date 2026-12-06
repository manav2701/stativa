'use client';
import { useActionState } from 'react';
import { login, type FormState } from '@/app/actions';

const empty: FormState = {};

export function LoginForm() {
  const [s, action, pending] = useActionState(login, empty);
  const e = s.errors ?? {};
  return (
    <form className="form" action={action} noValidate>
      {s.message && <p className="msg msg--bad" role="alert">{s.message}</p>}
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" defaultValue={s.values?.email} required />
        {e.email && <span className="err">{e.email}</span>}
      </div>
      <div className="field">
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required />
        {e.password && <span className="err">{e.password}</span>}
        <small><a href="/forgot">Forgot your password?</a></small>
      </div>
      <button className="btn" disabled={pending}>{pending ? 'Logging in…' : 'Log in'}</button>
    </form>
  );
}
