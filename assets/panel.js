// The Stativa panel, running on Stativa's own page: the product is the demo.
//
// Three states on one element:
//   mini    open when the page loads, small, muted, looping. Tap it to go full.
//   full    sound on, the buttons, and the whole screen on a phone.
//   closed  only the round bubble; tap it to bring the mini panel back.
//
// Two steps: "start" (the line and two buttons) and "reviews" (the review buttons and who it is for).

const STEPS = {
  start: {
    src: 'assets/client/ugc.mp4', poster: 'assets/client/ugc.jpg',
    h: 'Meet the person behind the business.',
    p: 'A real face builds trust before the first call.',
  },
  reviews: {
    src: 'assets/client/ugc.mp4', poster: 'assets/client/ugc.jpg',
  },
};

const REVIEWS = [
  { label: 'Trustpilot', icon: 'assets/icons/trustpilot.svg' },
  { label: 'Google Review', icon: 'assets/icons/google-icon.svg' },
  { label: 'Facebook Review', icon: 'assets/icons/facebook.svg' },
];

const TRADES = [
  ['Plumbers', 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z'],
  ['Real Estate', 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z'],
  ['Barbershops', 'M8.1 8.1 20 20M14.5 9.5 20 4M8.1 15.9 12 12', 'circles'],
  ['Retail Stores', 'M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0'],
  ['Restaurants', 'M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7'],
  ['Electricians', 'M13 2 3 14h9l-1 8 10-12h-9z'],
  ['Dentists', 'M12 5.5C10.5 4 7 3.5 5.5 6S5 12 7 14c1 1 1.5 3 1.5 5.5 0 1 1.5 1 2-.5.5-2 1-4 1.5-4s1 2 1.5 4c.5 1.5 2 1.5 2 .5 0-2.5.5-4.5 1.5-5.5 2-2 2.5-6 1-8.5S13.5 4 12 5.5z'],
  ['Gyms', 'M6.5 6.5 17.5 17.5M21 21l-1-1M3 3l1 1M18 22l4-4M2 6l4-4M3 10l7-7M14 21l7-7'],
  ['Cleaners', 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z'],
  ['Landscapers', 'M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10zM2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12'],
];

const SIGNUP = 'https://app.stativa.website/signup';

const bubble = document.getElementById('sv-open');
if (bubble) boot();

function boot() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let panel, scrim, video, state = 'mini', step = 'start', raf = 0, muted = true;

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const btn = (cls, label, onClick, text) => {
    const b = el('button', cls, text); b.type = 'button'; b.setAttribute('aria-label', label); b.addEventListener('click', (e) => { e.stopPropagation(); onClick(e); }); return b;
  };

  scrim = el('div', 'sv-scrim');
  scrim.addEventListener('click', () => setState('mini'));
  panel = el('div', 'sv-panel sv-panel--live');
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'A video from the business, with buttons');
  document.body.append(scrim, panel);

  function trades() {
    const wrap = el('div', 'sv-trade sv-trade--panel');
    wrap.append(el('p', '', 'Made for local businesses'));
    const ul = el('ul');
    for (const [name, d, extra] of TRADES) {
      const li = el('li');
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true');
      if (extra === 'circles') {
        for (const cy of [6, 18]) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('cx', 6); c.setAttribute('cy', cy); c.setAttribute('r', 3); svg.append(c); }
      }
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('d', d); svg.append(path);
      li.append(svg, document.createTextNode(name)); ul.append(li);
    }
    wrap.append(ul);
    return wrap;
  }

  function draw() {
    const s = STEPS[step];
    cancelAnimationFrame(raf);
    panel.textContent = '';

    video = el('video', 'sv-panel__vid');
    Object.assign(video, { src: s.src, poster: s.poster, muted, loop: step === 'start' && state !== 'full', playsInline: true, preload: 'auto' });
    video.setAttribute('playsinline', '');
    panel.append(video);

    // controls that belong to one state
    panel.append(el('span', 'sv-panel__grow'));
    panel.append(btn('sv-panel__x', 'Close the video', () => setState('closed'), '×'));
    panel.append(btn('sv-panel__min', 'Make the video small', () => setState('mini'), '−'));
    if (step !== 'start') panel.append(btn('sv-panel__back', 'Back', () => go('start'), '←'));

    const side = el('div', 'sv-panel__side');
    const pop = (b) => { b.classList.remove('is-pop'); void b.offsetWidth; b.classList.add('is-pop'); };
    const sound = btn('sv-panel__ctl', muted ? 'Turn the sound on' : 'Turn the sound off', () => {
      muted = !muted; video.muted = muted;
      sound.dataset.g = muted ? 'muted' : 'sound'; pop(sound);
      sound.setAttribute('aria-label', muted ? 'Turn the sound on' : 'Turn the sound off');
    }); sound.dataset.g = muted ? 'muted' : 'sound';
    const play = btn('sv-panel__ctl', 'Pause the video', () => {
      if (video.paused) { video.play(); play.dataset.g = 'pause'; play.setAttribute('aria-label', 'Pause the video'); }
      else { video.pause(); play.dataset.g = 'play'; play.setAttribute('aria-label', 'Play the video'); }
      pop(play);
    }); play.dataset.g = 'pause';
    side.append(sound, play); panel.append(side);

    const foot = el('div', 'sv-panel__foot');
    if (step === 'start') {
      foot.append(el('p', 'sv-panel__h', s.h), el('p', 'sv-panel__p', s.p));
      const go1 = el('a', 'sv-panel__cta sv-panel__cta--go', 'Get in touch'); go1.href = '#pricing';
      go1.append(Object.assign(el('i'), { textContent: '→' })); go1.addEventListener('click', (e) => { e.stopPropagation(); setState('mini'); });
      const rev = btn('sv-panel__cta', 'Leave us a review', () => go('reviews'), 'Leave us a review');
      rev.append(Object.assign(el('i'), { textContent: '★' }));
      foot.append(go1, rev);
    } else {
      const ask = el('p', 'sv-ask', 'Could you take a moment to leave us a review?');
      ask.append(el('span', '', 'It really helps others find us.'));
      foot.append(ask);
      for (const r of REVIEWS) {
        const a = el('a', 'sv-rev'); a.href = SIGNUP;
        const logo = el('span', 'sv-rev__logo'); const img = el('img'); img.src = r.icon; img.alt = ''; img.width = 18; img.height = 18; logo.append(img);
        a.append(logo, el('span', '', r.label), Object.assign(el('i'), { textContent: '→' }));
        a.addEventListener('click', (e) => e.stopPropagation());
        foot.append(a);
      }
      const demo = el('a', 'sv-panel__cta sv-panel__cta--go', 'Try a Free Demo'); demo.href = SIGNUP;
      demo.append(Object.assign(el('i'), { textContent: '→' })); demo.addEventListener('click', (e) => e.stopPropagation());
      foot.append(demo, trades());
    }
    const by = el('span', 'sv-panel__by'); by.innerHTML = 'stat<span class="sv-logo__i">ı<i></i></span>va';
    foot.append(by);
    panel.append(foot);

    const bar = el('span', 'sv-panel__bar'); const fill = el('i'); fill.style.width = '0%'; bar.append(fill); panel.append(bar);
    const tick = () => {
      if (!video || !panel.isConnected) return;
      if (video.duration) fill.style.width = (video.currentTime / video.duration * 100).toFixed(1) + '%';
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    if (reduced && state === 'mini') { video.pause(); }
    else { const t = video.play(); if (t && t.catch) t.catch(() => {}); }
  }

  function go(next) { step = next; draw(); apply(); }

  function apply() {
    const full = state === 'full', closed = state === 'closed';
    panel.hidden = closed; bubble.hidden = !closed;
    panel.classList.toggle('is-full', full);
    panel.classList.toggle('is-reviews', step !== 'start');
    scrim.classList.toggle('is-on', full && innerWidth >= 640);
    panel.setAttribute('aria-modal', full ? 'true' : 'false');
    panel.style.cursor = full ? 'default' : 'pointer';
    if (video && step === 'start') video.loop = !full;
  }

  function setState(next) {
    if (next === state) return;
    const prev = state; state = next;
    if (next === 'full') {
      // a tap is a gesture, so the sound may start; the video starts again from the top
      muted = false; step = 'start'; draw();
      try { video.currentTime = 0; } catch (e) { /* not seekable yet */ }
    } else if (prev === 'full') {
      muted = true; step = 'start'; draw();
    }
    apply();
    if (next === 'full') { const f = panel.querySelector('.sv-panel__cta'); if (f) f.focus({ preventScroll: true }); }
    if (next === 'closed') bubble.focus({ preventScroll: true });
  }

  panel.addEventListener('click', () => { if (state === 'mini') setState('full'); });
  bubble.addEventListener('click', () => setState('mini'));
  document.querySelectorAll('[data-open-panel]').forEach((b) => b.addEventListener('click', () => setState('full')));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && state === 'full') setState('mini'); });

  // the page's own link, the bubble and the panel are never in each other's way
  draw(); apply();
  document.addEventListener('visibilitychange', () => {
    if (!video) return;
    if (document.hidden) video.pause(); else if (!reduced || state === 'full') { const t = video.play(); if (t && t.catch) t.catch(() => {}); }
  });
}
