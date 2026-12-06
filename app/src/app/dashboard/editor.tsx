'use client';
import { useActionState, useState } from 'react';
import { upload } from '@vercel/blob/client';
import { saveWidget, type FormState } from '@/app/actions';
import type { Widget } from '@/lib/data';

const empty: FormState = {};

/** A still from the first second of the video, used as the poster and the closed bubble. */
function posterFrom(file: File): Promise<Blob | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url;
    const done = (b: Blob | null) => { URL.revokeObjectURL(url); resolve(b); };
    v.onerror = () => done(null);
    v.onloadeddata = () => { v.currentTime = Math.min(0.5, (v.duration || 1) / 2); };
    v.onseeked = () => {
      const c = document.createElement('canvas');
      const scale = Math.min(1, 720 / Math.max(v.videoWidth, 1));
      c.width = Math.round(v.videoWidth * scale); c.height = Math.round(v.videoHeight * scale);
      c.getContext('2d')?.drawImage(v, 0, 0, c.width, c.height);
      c.toBlob((b) => done(b), 'image/jpeg', 0.82);
    };
  });
}

export function WidgetEditor({ widget, userId, appUrl }: { widget: Widget; userId: string; appUrl: string }) {
  const [s, action, pending] = useActionState(saveWidget, empty);
  const e = s.errors ?? {};
  const [f, setF] = useState({
    title: widget.title, subtitle: widget.subtitle, accent: widget.accent,
    primaryLabel: widget.primaryLabel, primaryUrl: widget.primaryUrl,
    secondaryLabel: widget.secondaryLabel, secondaryUrl: widget.secondaryUrl,
    side: widget.side, enabled: widget.enabled,
    videoUrl: widget.videoUrl ?? '', posterUrl: widget.posterUrl ?? '',
  });
  const [up, setUp] = useState<{ busy: boolean; msg: string }>({ busy: false, msg: '' });
  const [copied, setCopied] = useState(false);
  const set = (k: keyof typeof f) => (ev: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setF((p) => ({ ...p, [k]: ev.target.type === 'checkbox' ? (ev.target as HTMLInputElement).checked : ev.target.value }));

  async function onFile(ev: React.ChangeEvent<HTMLInputElement>) {
    const file = ev.target.files?.[0];
    if (!file) return;
    if (file.size > 150 * 1024 * 1024) { setUp({ busy: false, msg: 'That file is over 150 MB. Trim it or export it smaller.' }); return; }
    setUp({ busy: true, msg: 'Uploading your video…' });
    try {
      const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'mp4';
      const video = await upload(`${userId}/video.${ext}`, file, { access: 'public', handleUploadUrl: '/api/upload' });
      let poster = '';
      const frame = await posterFrom(file);
      if (frame) poster = (await upload(`${userId}/poster.jpg`, frame, { access: 'public', handleUploadUrl: '/api/upload', contentType: 'image/jpeg' })).url;
      setF((p) => ({ ...p, videoUrl: video.url, posterUrl: poster }));
      setUp({ busy: false, msg: 'Uploaded. Press Save to put it on your widget.' });
    } catch {
      setUp({ busy: false, msg: 'The upload did not finish. Check your connection and try again.' });
    }
  }

  const snippet = `<script src="${appUrl}/embed.js" data-key="${widget.publicKey}" defer></script>`;
  async function copy() {
    try { await navigator.clipboard.writeText(snippet); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* user can select it */ }
  }

  return (
    <form action={action} className="cols" noValidate>
      <div style={{ display: 'grid', gap: 24 }}>
        <section className="card">
          <h2>Your video</h2>
          <p className="muted">Film it on your phone, upright, 15 to 60 seconds. Say who you are and why people can trust you.</p>
          <div className="drop">
            <input type="file" accept="video/mp4,video/quicktime,video/webm" onChange={onFile} disabled={up.busy} aria-label="Choose a video" />
            {up.msg && <span role="status" className="muted">{up.msg}</span>}
          </div>
          <input type="hidden" name="videoUrl" value={f.videoUrl} />
          <input type="hidden" name="posterUrl" value={f.posterUrl} />
          {e.videoUrl && <span className="err">{e.videoUrl}</span>}
        </section>

        <section className="card">
          <h2>Words and colour</h2>
          <div className="field">
            <label htmlFor="title">Headline</label>
            <input id="title" name="title" type="text" value={f.title} onChange={set('title')} maxLength={80} />
            {e.title && <span className="err">{e.title}</span>}
          </div>
          <div className="field">
            <label htmlFor="subtitle">Line under it</label>
            <input id="subtitle" name="subtitle" type="text" value={f.subtitle} onChange={set('subtitle')} maxLength={140} />
            {e.subtitle && <span className="err">{e.subtitle}</span>}
          </div>
          <div className="field">
            <label htmlFor="accent">Button colour</label>
            <input id="accent" name="accent" type="color" value={f.accent} onChange={set('accent')} />
            {e.accent && <span className="err">{e.accent}</span>}
          </div>
          <div className="field">
            <label htmlFor="side">Side of the screen</label>
            <select id="side" name="side" value={f.side} onChange={set('side')}>
              <option value="left">Bottom left</option><option value="right">Bottom right</option>
            </select>
          </div>
        </section>

        <section className="card">
          <h2>Buttons</h2>
          <p className="muted">Use a web address, <code>tel:+15551234567</code> to call, or <code>mailto:you@example.com</code>.</p>
          <div className="row2">
            <div className="field">
              <label htmlFor="primaryLabel">Main button text</label>
              <input id="primaryLabel" name="primaryLabel" type="text" value={f.primaryLabel} onChange={set('primaryLabel')} maxLength={32} />
              {e.primaryLabel && <span className="err">{e.primaryLabel}</span>}
            </div>
            <div className="field">
              <label htmlFor="primaryUrl">Main button link</label>
              <input id="primaryUrl" name="primaryUrl" type="text" value={f.primaryUrl} onChange={set('primaryUrl')} />
              {e.primaryUrl && <span className="err">{e.primaryUrl}</span>}
            </div>
            <div className="field">
              <label htmlFor="secondaryLabel">Second button text</label>
              <input id="secondaryLabel" name="secondaryLabel" type="text" value={f.secondaryLabel} onChange={set('secondaryLabel')} maxLength={32} />
              {e.secondaryLabel && <span className="err">{e.secondaryLabel}</span>}
            </div>
            <div className="field">
              <label htmlFor="secondaryUrl">Second button link</label>
              <input id="secondaryUrl" name="secondaryUrl" type="text" value={f.secondaryUrl} onChange={set('secondaryUrl')} />
              {e.secondaryUrl && <span className="err">{e.secondaryUrl}</span>}
            </div>
          </div>
          <p className="muted">Your review buttons come from the <a href="/dashboard/reviews">Reviews and QR</a> page.</p>
        </section>

        <section className="card">
          <label className="check">
            <input type="checkbox" name="enabled" checked={f.enabled} onChange={set('enabled')} />
            <span>Show the widget on my website</span>
          </label>
          {s.message && <p className={s.ok ? 'msg' : 'msg msg--bad'} role="status">{s.message}</p>}
          <button className="btn" disabled={pending || up.busy}>{pending ? 'Saving…' : 'Save'}</button>
        </section>

        <section className="card">
          <h2>Your code</h2>
          <p className="muted">Paste this just before the closing <code>&lt;/body&gt;</code> tag. In WordPress, Shopify, Squarespace, Wix and Framer, use the custom code or footer code setting.</p>
          <pre className="code">{snippet}</pre>
          <button type="button" className="btn btn--ghost" onClick={copy}>{copied ? 'Copied' : 'Copy the code'}</button>
        </section>
      </div>

      <aside className="sticky" aria-label="Preview">
        <div className="card">
          <h3>Preview</h3>
          <div className="preview">
            {f.videoUrl
              ? <video key={f.videoUrl} src={f.videoUrl} poster={f.posterUrl || undefined} muted loop autoPlay playsInline />
              : <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', padding: 20, textAlign: 'center', color: '#a8a9a9' }}>Upload a video to see it here</div>}
            <div className="preview__foot">
              <b>{f.title || 'Your headline'}</b>
              <span style={{ fontSize: 13, opacity: .8 }}>{f.subtitle}</span>
              {f.primaryLabel && <span className="preview__btn" style={{ background: f.accent, color: '#fff' }}>{f.primaryLabel}</span>}
              {f.secondaryLabel && <span className="preview__btn">{f.secondaryLabel}</span>}
            </div>
          </div>
          <p className="muted" style={{ fontSize: 13 }}>On your site it starts small and opens full screen when tapped.</p>
        </div>
      </aside>
    </form>
  );
}
