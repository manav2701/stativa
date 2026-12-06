import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/session';
import { Logo } from '@/app/components/Logo';
import { SignupForm } from './form';

export const metadata = { title: 'Start your free trial' };

export default async function Page() {
  if (await currentUser()) redirect('/dashboard');
  return (
    <main className="auth">
      <div className="auth__box">
        <Logo />
        <h1>Start your free trial</h1>
        <p className="auth__alt">One week free. Put your video on your website today.</p>
        <SignupForm />
        <p className="auth__alt">Already have an account? <a href="/login">Log in</a></p>
      </div>
    </main>
  );
}
