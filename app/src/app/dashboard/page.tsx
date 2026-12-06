import { requireUser } from '@/lib/dal';
import { statsForWidget, widgetForUser } from '@/lib/data';
import { WidgetEditor } from './editor';

export const metadata = { title: 'Your widget' };

export default async function Page() {
  const user = await requireUser();
  const widget = await widgetForUser(user.id);
  if (!widget) return <main className="page"><p>Your widget could not be found. Contact support.</p></main>;
  const stats = await statsForWidget(widget.id);
  const trialMs = new Date(user.trialEndsAt).getTime() - Date.now();
  const trialDays = Math.max(0, Math.ceil(trialMs / 86_400_000));
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? '').replace(/\/$/, '');
  return (
    <main className="page">
      <div>
        <h1>Your widget</h1>
        <p className="muted">{trialDays > 0 ? `${trialDays} day${trialDays === 1 ? '' : 's'} left in your free trial.` : 'Your free trial has ended.'}</p>
      </div>
      <div className="card">
        <h2>Last 30 days</h2>
        <div className="stats">
          <div className="stat"><b>{stats.view}</b><span>Page views</span></div>
          <div className="stat"><b>{stats.play}</b><span>Opened full screen</span></div>
          <div className="stat"><b>{stats.complete}</b><span>Watched to the end</span></div>
          <div className="stat"><b>{stats.primary}</b><span>Main button taps</span></div>
          <div className="stat"><b>{stats.secondary}</b><span>Other taps</span></div>
        </div>
      </div>
      <WidgetEditor widget={widget} userId={user.id} appUrl={appUrl} />
    </main>
  );
}
