import { Logo } from '@/app/components/Logo';
import { ResetForm } from './form';

export const metadata = { title: 'Choose a new password', robots: { index: false } };

export default async function Page({ params }: PageProps<'/reset/[token]'>) {
  const { token } = await params;
  return (
    <main className="auth">
      <div className="auth__box">
        <Logo />
        <h1>Choose a new password</h1>
        <ResetForm token={token} />
      </div>
    </main>
  );
}
