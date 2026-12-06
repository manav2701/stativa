import 'server-only';
import { redirect } from 'next/navigation';
import { currentUser } from './session';

/** Use in every page and action that needs a signed-in user. The proxy is never the only check. */
export async function requireUser() {
  const user = await currentUser();
  if (!user) redirect('/login');
  return user;
}
