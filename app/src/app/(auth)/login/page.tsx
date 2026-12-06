import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/session';
import { Logo } from '@/app/components/Logo';
import { LoginForm } from './form';

export const metadata = { title: 'Log in' };

export default async function Page({ searchParams }: PageProps<'/login'>) {
  const sp = await searchParams;
  if (await currentUser()) redirect('/dashboard');
  return (
    <main className="auth">
      <div className="auth__box">
        <Logo />
        <h1>Log in</h1>
        {sp.reset && <p className="msg" role="status">Password changed. Log in with the new one.</p>}
        <LoginForm />
        <p className="auth__alt">New here? <a href="/signup">Start your free trial</a></p>
      </div>
    </main>
  );
}
