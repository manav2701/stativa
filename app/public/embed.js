/*! Stativa widget. <script src="https://APP/embed.js" data-key="KEY" defer></script>
 *  A small video that opens full on tap, with the owner's buttons. Everything lives in a shadow root so
 *  the host page's styles cannot reach it and it cannot reach the page's. */
(function () {
  'use strict';
  if (window.__stativa) return;
  window.__stativa = true;

  var script = document.currentScript || document.querySelector('script[data-key][src*="embed.js"]');
  if (!script) return;
  var key = script.getAttribute('data-key');
  if (!key) return;
  var origin;
  try { origin = new URL(script.src).origin; } catch (e) { return; }

  function safeHref(u) {
    if (!u) return '';
    if (/^(tel:|mailto:)/i.test(u)) return u;
    try { var p = new URL(u, location.href); return (p.protocol === 'https:' || p.protocol === 'http:') ? p.href : ''; } catch (e) { return ''; }
  }
  function safeColour(c) { return /^#[0-9a-f]{6}$/i.test(c) ? c : '#15803d'; }
  function ink(hex) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    return (0.299 * r + 0.587 * g + 0.114 * b) > 160 ? '#0b0d0c' : '#ffffff';
  }
  function track(type) {
    try {
      var body = JSON.stringify({ key: key, type: type, url: location.href });
      if (navigator.sendBeacon) navigator.sendBeacon(origin + '/api/event', body);
      else fetch(origin + '/api/event', { method: 'POST', body: body, keepalive: true });
    } catch (e) { /* tracking never breaks the page */ }
  }

  fetch(origin + '/api/widget/' + encodeURIComponent(key))
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (cfg) { if (cfg && cfg.enabled) boot(cfg); })
    .catch(function () {});

  function boot(cfg) {
    var accent = safeColour(cfg.accent), accentInk = ink(accent), left = cfg.side !== 'right';
    var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var reviewLinks = [
      ['Trustpilot', cfg.reviews && safeHref(cfg.reviews.trustpilot)],
      ['Google Review', cfg.reviews && safeHref(cfg.reviews.google)],
      ['Facebook Review', cfg.reviews && safeHref(cfg.reviews.facebook)]
    ].filter(function (x) { return x[1]; });

    var host = document.createElement('div');
    host.id = 'stativa-widget';
    host.style.cssText = 'all:initial;position:fixed;z-index:2147483000;' + (left ? 'left' : 'right') + ':16px;bottom:16px;';
    var root = host.attachShadow({ mode: 'open' });
    var side = left ? 'left' : 'right';

    root.innerHTML =
      '<style>' +
      ':host{font:14px/1.35 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
      '*{box-sizing:border-box;margin:0}' +
      'button,a{font:inherit;color:inherit;text-decoration:none;cursor:pointer;border:0;background:none}' +
      '.bubble{position:fixed;' + side + ':16px;bottom:16px;width:60px;height:60px;border-radius:50%;overflow:hidden;box-shadow:0 8px 24px rgba(0,0,0,.35),0 0 0 3px #fff;background:#15171a;padding:0}' +
      '.bubble img{width:100%;height:100%;object-fit:cover;display:block}' +
      '.bubble i{position:absolute;left:50%;top:50%;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;background:rgba(255,255,255,.92)}' +
      '.bubble i:after{content:"";position:absolute;left:9px;top:6px;border:6px solid transparent;border-left:9px solid #0b0d0c;border-right:0}' +
      '.panel{--w:224px;--h:398px;position:fixed;' + side + ':16px;bottom:16px;width:var(--w);height:var(--h);max-height:calc(100vh - 32px);border-radius:24px;overflow:hidden;background:#15171a;color:#fff;box-shadow:0 22px 56px rgba(0,0,0,.4);cursor:pointer;transition:width .3s,height .3s,border-radius .3s,left .3s,right .3s,bottom .3s}' +
      '.panel.full{--h:min(calc(100vh - 32px),860px);--w:calc(var(--h)*9/16);cursor:default}' +
      '.panel video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}' +
      '.panel:after{content:"";position:absolute;left:0;right:0;bottom:0;height:70%;background:linear-gradient(to top,rgba(9,11,10,.94) 20%,rgba(9,11,10,.6) 55%,transparent);pointer-events:none}' +
      '.round{position:absolute;z-index:3;width:30px;height:30px;border-radius:50%;background:rgba(9,11,10,.5);color:#fff;display:flex;align-items:center;justify-content:center;font-size:17px;line-height:1}' +
      '.x{top:10px;right:10px}.min{top:10px;right:10px;display:none}.back{top:10px;left:10px;display:none}' +
      '.full .x{display:none}.full .min{display:flex}.full .back.on{display:flex}' +
      '.ctl{top:52px;right:10px;display:none}.full .ctl{display:flex}.ctl+.ctl{top:90px}' +
      '.foot{position:absolute;z-index:3;left:0;right:0;bottom:0;padding:0 14px 18px;display:grid;gap:8px}' +
      '.h{font-weight:600;font-size:14px}.full .h{font-size:16px}.p{display:none;font-size:13px;color:rgba(255,255,255,.8)}.full .p{display:block}' +
      '.btns{display:none;gap:8px}.full .btns{display:grid}' +
      '.btn{display:flex;align-items:center;justify-content:space-between;gap:8px;height:44px;padding:0 14px;border-radius:12px;background:#26292a;color:#fff;font-weight:500;transition:transform .15s}' +
      '.btn,.round{-webkit-tap-highlight-color:transparent;transition:transform .22s cubic-bezier(.2,.8,.2,1),box-shadow .22s,background-color .22s,opacity .22s}' +
      '.btn:hover{transform:translateY(-2px);box-shadow:0 8px 20px rgba(0,0,0,.3)}.btn:active,.round:active{transform:scale(.96);box-shadow:none;transition-duration:.08s}' +
      '.btn i{transition:transform .22s cubic-bezier(.2,.8,.2,1)}.btn:hover i{transform:translateX(3px)}' +
      '.btn:focus-visible,.round:focus-visible,.bubble:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
      '@keyframes rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}' +
      '.full .btns>*,.full .rev>*{animation:rise .45s cubic-bezier(.2,.8,.2,1) both}.full .btns>:nth-child(2),.full .rev>:nth-child(2){animation-delay:.06s}.full .btns>:nth-child(3),.full .rev>:nth-child(3){animation-delay:.12s}.full .rev>:nth-child(4){animation-delay:.18s}' +
      '.btn.main{background:' + accent + ';color:' + accentInk + '}' +
      '.rev{display:none;gap:8px}.rev.on{display:grid}.full .rev .btn{border-radius:99px;border:1.5px solid rgba(255,255,255,.8);background:rgba(9,11,10,.4)}' +
      '.ask{font-weight:500;font-size:15px}.step2 .h,.step2 .p,.step2 .btns{display:none}' +
      '.bar{position:absolute;z-index:3;left:0;right:0;bottom:0;height:3px;background:rgba(255,255,255,.2)}.bar i{display:block;height:100%;width:0;background:' + accent + '}' +
      '.by{justify-self:center;font-size:11px;color:rgba(255,255,255,.6);display:none}.full .by{display:block}' +
      '.scrim{position:fixed;inset:0;background:rgba(0,0,0,.5);opacity:0;pointer-events:none;transition:opacity .3s}.scrim.on{opacity:1;pointer-events:auto}' +
      '[hidden]{display:none!important}' +
      '@media (max-width:639px){.panel{--w:150px;--h:266px;' + side + ':12px;bottom:12px}.bubble{' + side + ':12px;bottom:12px}' +
      '.panel.full{--w:100vw;--h:100vh;--h:100dvh;' + side + ':0;bottom:0;max-height:none;border-radius:0}.full .foot{padding:0 18px calc(18px + env(safe-area-inset-bottom))}.scrim{display:none}}' +
      '@media (prefers-reduced-motion:reduce){.panel,.btn,.round,.btns>*,.rev>*{transition:none!important;animation:none!important}}' +
      '</style>' +
      '<div class="scrim"></div>' +
      '<button class="bubble" type="button" aria-label="Open the video" hidden><img alt="" ' + (cfg.poster ? 'src="' + encodeURI(cfg.poster) + '"' : '') + '><i></i></button>' +
      '<div class="panel" role="dialog" aria-label="' + (cfg.title ? String(cfg.title).replace(/"/g, '') : 'A video from this business') + '">' +
      '<video muted loop playsinline preload="auto"></video>' +
      '<button class="round x" type="button" aria-label="Close the video">×</button>' +
      '<button class="round min" type="button" aria-label="Make the video small">−</button>' +
      '<button class="round back" type="button" aria-label="Back">←</button>' +
      '<button class="round ctl snd" type="button" aria-label="Turn the sound off">♪</button>' +
      '<button class="round ctl pz" type="button" aria-label="Pause the video">❚❚</button>' +
      '<div class="foot"><p class="h"></p><p class="p"></p><div class="btns"></div><div class="rev"></div><span class="by">Powered by Stativa</span></div>' +
      '<span class="bar"><i></i></span></div>';

    var $ = function (s) { return root.querySelector(s); };
    var panel = $('.panel'), bubble = $('.bubble'), scrim = $('.scrim'), video = $('video'), fill = $('.bar i');
    var state = 'mini', muted = true;

    video.src = cfg.video; if (cfg.poster) video.poster = cfg.poster;
    $('.h').textContent = cfg.title || '';
    $('.p').textContent = cfg.subtitle || '';

    var btns = $('.btns');
    function addButton(parent, label, href, cls, evt, after) {
      var a = document.createElement('a');
      a.className = 'btn ' + (cls || '');
      var h = safeHref(href);
      if (h) { a.href = h; if (!/^(tel:|mailto:)/i.test(h)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } }
      var s = document.createElement('span'); s.textContent = label;
      var i = document.createElement('i'); i.style.fontStyle = 'normal'; i.textContent = after || '→';
      a.append(s, i);
      a.addEventListener('click', function (e) { e.stopPropagation(); if (evt) track(evt); });
      parent.append(a); return a;
    }
    if (cfg.primary) addButton(btns, cfg.primary.label, cfg.primary.url, 'main', 'primary');
    if (cfg.secondary) addButton(btns, cfg.secondary.label, cfg.secondary.url, '', 'secondary');
    if (reviewLinks.length) {
      var rb = document.createElement('button'); rb.type = 'button'; rb.className = 'btn';
      rb.innerHTML = '<span>Leave us a review</span><i style="font-style:normal">★</i>';
      rb.addEventListener('click', function (e) { e.stopPropagation(); step(2); });
      btns.append(rb);
    }
    var rev = $('.rev');
    var ask = document.createElement('p'); ask.className = 'ask';
    ask.textContent = 'Could you take a moment to leave ' + ((cfg.reviews && cfg.reviews.business) || 'us') + ' a review?';
    rev.append(ask);
    reviewLinks.forEach(function (r) { addButton(rev, r[0], r[1], '', 'secondary'); });

    function step(n) {
      var two = n === 2;
      $('.foot').classList.toggle('step2', two);
      rev.classList.toggle('on', two);
      $('.back').classList.toggle('on', two);
    }
    function play() { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
    function set(next) {
      var prev = state; state = next;
      panel.hidden = next === 'closed'; bubble.hidden = next !== 'closed';
      panel.classList.toggle('full', next === 'full');
      scrim.classList.toggle('on', next === 'full' && innerWidth >= 640);
      panel.style.cursor = next === 'full' ? 'default' : 'pointer';
      step(1);
      if (next === 'full') {
        muted = false; video.muted = false; video.loop = false;
        try { video.currentTime = 0; } catch (e) {}
        play(); track('play');
      } else if (prev === 'full') {
        muted = true; video.muted = true; video.loop = true; play();
      }
    }

    panel.addEventListener('click', function () { if (state === 'mini') set('full'); });
    $('.x').addEventListener('click', function (e) { e.stopPropagation(); set('closed'); });
    $('.min').addEventListener('click', function (e) { e.stopPropagation(); set('mini'); });
    $('.back').addEventListener('click', function (e) { e.stopPropagation(); step(1); });
    scrim.addEventListener('click', function () { set('mini'); });
    bubble.addEventListener('click', function () { set('mini'); });
    $('.snd').addEventListener('click', function (e) {
      e.stopPropagation(); muted = !muted; video.muted = muted;
      e.currentTarget.setAttribute('aria-label', muted ? 'Turn the sound on' : 'Turn the sound off');
      e.currentTarget.style.opacity = muted ? '.6' : '1';
    });
    $('.pz').addEventListener('click', function (e) {
      e.stopPropagation();
      if (video.paused) { play(); e.currentTarget.setAttribute('aria-label', 'Pause the video'); }
      else { video.pause(); e.currentTarget.setAttribute('aria-label', 'Play the video'); }
    });
    video.addEventListener('timeupdate', function () { if (video.duration) fill.style.width = (video.currentTime / video.duration * 100).toFixed(1) + '%'; });
    video.addEventListener('ended', function () { if (state === 'full') track('complete'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && state === 'full') set('mini'); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) video.pause(); else if (!reduced || state === 'full') play(); });

    (document.body || document.documentElement).appendChild(host);
    if (!reduced) play();
    track('view');
  }
})();
