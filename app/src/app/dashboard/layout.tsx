import { requireUser } from '@/lib/dal';
import { logout } from '@/app/actions';
import { Logo } from '@/app/components/Logo';
import { Nav } from './nav';

export default async function DashboardLayout({ children }: LayoutProps<'/dashboard'>) {
  const user = await requireUser();
  return (
    <>
      <header className="top">
        <Logo />
        <nav aria-label="Dashboard">
          <Nav />
          <span className="muted" style={{ padding: '0 8px' }}>{user.firstName}</span>
          <form action={logout}><button type="submit">Log out</button></form>
        </nav>
      </header>
      {children}
    </>
  );
}
