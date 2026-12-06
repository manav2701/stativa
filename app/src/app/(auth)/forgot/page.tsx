import { Logo } from '@/app/components/Logo';
import { ForgotForm } from './form';

export const metadata = { title: 'Reset your password' };

export default function Page() {
  return (
    <main className="auth">
      <div className="auth__box">
        <Logo />
        <h1>Reset your password</h1>
        <p className="auth__alt">Enter your email and we will send you a link to choose a new password.</p>
        <ForgotForm />
        <p className="auth__alt"><a href="/login">Back to log in</a></p>
      </div>
    </main>
  );
}
