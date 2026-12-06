// The Stativa panel, running on Stativa's own page: the product is the demo.
// The panel's markup is built when the visitor opens it, so the page itself holds only the bubble.
const STEPS = {
  start: {
    src: 'assets/client/demo-1.mp4', poster: 'assets/client/demo-1.jpg',
    h: 'This is the panel we sell.',
    p: 'Your video, your words, your buttons, on your own site.',
    go: { label: 'Start your free trial', href: '#pricing' },
    branch: { label: 'What does it cost?', to: 'price' },
  },
  price: {
    src: 'assets/client/demo-2.mp4', poster: 'assets/client/demo-2.jpg',
    h: '$17 a month, billed yearly.',
    p: 'The first week is free. Cancel in Settings, and that is that.',
    go: { label: 'Start your free trial', href: '#pricing' },
    back: 'start',
  },
};

const bubble = document.getElementById('sv-open');
if (bubble) {
  let panel = null, video = null, step = 'start', raf = 0;

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };

  function draw(id) {
    step = id;
    const s = STEPS[id];
    panel.textContent = '';

    video = el('video', 'sv-panel__vid');
    Object.assign(video, { src: s.src, poster: s.poster, muted: true, loop: false, playsInline: true, preload: 'auto' });
    video.setAttribute('playsinline', '');
    panel.append(video);

    if (s.back) {
      const back = el('span', 'sv-panel__back', '\u2190');
      back.setAttribute('role', 'button'); back.tabIndex = 0;
      back.setAttribute('aria-label', 'Back to the first video');
      back.addEventListener('click', () => draw(s.back));
      panel.append(back);
    }
    const min = el('span', 'sv-panel__min', '\u2212');
    min.setAttribute('role', 'button'); min.tabIndex = 0;
    min.setAttribute('aria-label', 'Close the panel');
    min.addEventListener('click', close);
    panel.append(min);

    const side = el('div', 'sv-panel__side');
    const sound = el('span', 'sv-panel__ctl'); sound.dataset.g = 'sound';
    sound.setAttribute('role', 'button'); sound.tabIndex = 0; sound.setAttribute('aria-label', 'Turn the sound on');
    sound.addEventListener('click', () => {
      video.muted = !video.muted;
      sound.setAttribute('aria-label', video.muted ? 'Turn the sound on' : 'Turn the sound off');
      sound.style.opacity = video.muted ? '' : '1';
    });
    const play = el('span', 'sv-panel__ctl'); play.dataset.g = 'pause';
    play.setAttribute('role', 'button'); play.tabIndex = 0; play.setAttribute('aria-label', 'Pause the video');
    play.addEventListener('click', () => {
      if (video.paused) { video.play(); play.dataset.g = 'pause'; play.setAttribute('aria-label', 'Pause the video'); }
      else { video.pause(); play.dataset.g = 'play'; play.setAttribute('aria-label', 'Play the video'); }
    });
    side.append(sound, play);
    panel.append(side);

    const foot = el('div', 'sv-panel__foot');
    foot.append(el('p', 'sv-panel__h', s.h), el('p', 'sv-panel__p', s.p));

    const go = el('a', 'sv-panel__cta sv-panel__cta--go', s.go.label);
    go.href = s.go.href;
    go.append(Object.assign(el('i'), { textContent: '\u2192' }));
    go.addEventListener('click', close);
    foot.append(go);

    if (s.branch) {
      const b = el('span', 'sv-panel__cta', s.branch.label);
      b.setAttribute('role', 'button'); b.tabIndex = 0;
      b.append(el('i', 'sv-panel__cam'));
      b.addEventListener('click', () => draw(s.branch.to));
      foot.append(b);
    }
    const by = el('span', 'sv-panel__by'); by.innerHTML = 'stat<span class="sv-logo__i">\u0131<i></i></span>va';
    foot.append(by);
    panel.append(foot);

    const bar = el('span', 'sv-panel__bar'); const fill = el('i'); fill.style.width = '0%';
    bar.append(fill); panel.append(bar);

    const tick = () => {
      if (!video || !panel.isConnected) return;
      if (video.duration) fill.style.width = (video.currentTime / video.duration * 100).toFixed(1) + '%';
      raf = requestAnimationFrame(tick);
    };
    cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);

    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) { video.pause(); play.dataset.g = 'play'; play.setAttribute('aria-label', 'Play the video'); }
    else { const t = video.play(); if (t && t.catch) t.catch(() => {}); }
  }

  function open() {
    if (panel) return;
    panel = el('div', 'sv-panel sv-panel--live');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'The Stativa panel');
    document.body.append(panel);
    bubble.hidden = true;
    draw('start');
    panel.querySelector('.sv-panel__cta').focus({ preventScroll: true });
  }
  function close() {
    cancelAnimationFrame(raf);
    if (panel) panel.remove();
    panel = null; video = null;
    bubble.hidden = false;
    bubble.focus({ preventScroll: true });
  }

  bubble.addEventListener('click', open);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && panel) close();
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const t = e.target;
    if (t && t.getAttribute && t.getAttribute('role') === 'button' && panel && panel.contains(t)) { e.preventDefault(); t.click(); }
  });
}
