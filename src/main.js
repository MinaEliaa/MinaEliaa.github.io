(() => {
  const d = document, root = d.documentElement;
  const rm = matchMedia('(prefers-reduced-motion: reduce)');
  if (rm.matches) root.classList.add('rm');

  /* ---------- Navbar: full row at top, compact pill after 180px.
     The plus button opens the "more about Mina" panel (avatar + title + the two story highlights). ---------- */
  const nav = d.querySelector('.nav'), arrow = nav && nav.querySelector('.nav-arrow'), more = d.getElementById('nav-more');
  const svEl = d.getElementById('sv');
  const panelShown = () => nav.classList.contains('more') || nav.classList.contains('menu');
  const syncPanel = () => { if (more) more.inert = !panelShown(); };
  const setMore = (o, focus) => {
    nav.classList.toggle('more', o); arrow.setAttribute('aria-expanded', String(o));
    arrow.setAttribute('aria-label', o ? 'Close more about Mina' : 'More about Mina'); syncPanel();
    if (focus) arrow.focus();
  };
  if (nav && arrow) {
    const onScroll = () => { const c = scrollY > 180; if (c !== nav.classList.contains('compact')) { nav.classList.toggle('compact', c); nav.classList.toggle('open', c); } };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    arrow.addEventListener('click', () => setMore(!nav.classList.contains('more')));
    d.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('more') && (!svEl || svEl.hidden)) setMore(false, true); });
    d.addEventListener('pointerdown', e => { if (nav.classList.contains('more') && !nav.contains(e.target) && (!svEl || svEl.hidden)) setMore(false); });
  }
  /* ---------- Hero photo: on scroll it flies up into the navbar and replaces the logo as a square ---------- */
  const me = d.querySelector('.hero-me');
  if (nav && me) {
    const burgerEl = nav.querySelector('.burger');
    const logoEl = nav.querySelector('.logo');
    const target = () => { const r = logoEl && logoEl.getBoundingClientRect(); return r && r.width ? r : null; };
    const fly = me.cloneNode(true); fly.className = 'me-fly'; fly.setAttribute('aria-hidden', 'true');
    fly.querySelectorAll('img').forEach(i => { i.alt = ''; i.removeAttribute('fetchpriority'); }); d.body.appendChild(fly);
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    let until = 0, raf = 0;
    const frame = () => {
      raf = 0;
      const D = innerWidth < 810 ? 200 : 240, p = Math.min(1, Math.max(0, scrollY / D));
      if (rm.matches || p <= 0 || p >= 1) {
        fly.style.display = 'none'; me.classList.toggle('away', p >= 1 && !rm.matches); nav.classList.toggle('has-me', p >= 1);
      } else {
        const a = me.getBoundingClientRect(), b = target();
        if (!b) return;
        const e = ease(p), w = a.width, size = w + (b.width - w) * e, k = size / w;
        const x = a.left + (b.left - a.left) * e, y = a.top + (b.top - a.top) * e, rad = (w / 2 + (8 - w / 2) * e) / k;
        fly.style.display = 'block'; fly.style.width = fly.style.height = w + 'px';
        fly.style.transform = `translate(${x}px,${y}px) scale(${k})`; fly.style.borderRadius = rad + 'px';
        fly.style.boxShadow = `0 0 0 ${(3 * (1 - e) / k).toFixed(2)}px #05e273`;
        me.classList.add('away'); nav.classList.remove('has-me');
      }
      if (performance.now() < until) raf = requestAnimationFrame(frame);
    };
    const kick = () => { until = performance.now() + 800; if (!raf) raf = requestAnimationFrame(frame); };
    addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick); kick();
  }
  /* ---------- Services: scale each illustration to its frame's width (designed at 280px) ---------- */
  const svcIns = d.querySelectorAll('.svc-in');
  if (svcIns.length) {
    const fit = el => { const w = el.clientWidth; if (w) el.style.setProperty('--k', (w / 280).toFixed(4)); };
    svcIns.forEach(fit);
    if ('ResizeObserver' in window) { const ro = new ResizeObserver(es => es.forEach(e => fit(e.target))); svcIns.forEach(el => ro.observe(el)); }
    else addEventListener('resize', () => svcIns.forEach(fit));
  }
  /* ---------- Mobile menu (<810px): hamburger opens a sheet with LinkedIn, Behance, Start Project + the panel ---------- */
  const burger = nav && nav.querySelector('.burger'), sheet = d.getElementById('nav-sheet');
  if (burger && sheet) {
    const links = () => [...sheet.querySelectorAll('a')];
    const setMenu = (o, focus) => {
      nav.classList.toggle('menu', o); burger.setAttribute('aria-expanded', String(o)); burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
      links().forEach(a => o ? a.removeAttribute('tabindex') : a.setAttribute('tabindex', '-1'));
      syncPanel();
      if (focus) (o ? links()[0] : burger).focus();
    };
    setMenu(false);
    burger.addEventListener('click', () => setMenu(!nav.classList.contains('menu')));
    links().forEach(a => a.addEventListener('click', () => setMenu(false)));
    d.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('menu') && (!svEl || svEl.hidden)) setMenu(false, true); });
    d.addEventListener('pointerdown', e => { if (nav.classList.contains('menu') && !nav.contains(e.target) && (!svEl || svEl.hidden)) setMenu(false); });
    matchMedia('(min-width: 810px)').addEventListener('change', e => { if (e.matches) setMenu(false); else if (arrow) setMore(false); });
  }

  /* ---------- Scroll reveal (fade up once on entering viewport) ---------- */
  const rv = d.querySelectorAll('.rv, .chx');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0 });
    rv.forEach(el => io.observe(el));
    // tickers only run while visible (as on the original)
    const tio = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('inview', e.isIntersecting)));
    d.querySelectorAll('.tool-in').forEach(el => tio.observe(el));
  } else { rv.forEach(el => el.classList.add('in')); d.querySelectorAll('.tool-in').forEach(el => el.classList.add('inview')); }

  /* ---------- Pause animations button (WCAG 2.2.2) ---------- */
  d.querySelectorAll('.pause-btn').forEach(b => b.addEventListener('click', () => {
    const p = root.classList.toggle('paused');
    d.querySelectorAll('.pause-btn').forEach(x => { x.setAttribute('aria-pressed', String(p)); x.textContent = p ? 'Play animations' : 'Pause animations'; });
  }));

  /* ---------- Scroll-linked word reveal ---------- */
  const heads = [...d.querySelectorAll('.reveal-h')].map(h => ({ h, w: [...h.querySelectorAll('.w')] }));
  if (heads.length && !rm.matches) {
    let ticking = false;
    const ease = t => t * t * (3 - 2 * t);
    const update = () => {
      ticking = false;
      const vh = innerHeight;
      heads.forEach(({ h, w }) => {
        const top = h.getBoundingClientRect().top;
        if (top > vh * 1.2 || top < -h.offsetHeight - vh) return;
        const s = (vh * 0.8 - top) / vh, n = w.length - 1 || 1;
        w.forEach((el, i) => {
          const start = 0.02 + (i / n) * 0.47;
          const t = Math.min(1, Math.max(0, (s - start) / 0.33));
          el.style.opacity = (0.1 + 0.9 * ease(t)).toFixed(3);
        });
      });
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll, { passive: true });
    update();
  }

  /* ---------- Glass card tilt ---------- */
  const glass = d.querySelector('.glass');
  if (glass && !rm.matches) {
    const inner = glass.querySelector('.glass-in');
    glass.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = glass.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      inner.style.transform = `scale(1.05) rotateX(${((0.5 - y) * 15.5).toFixed(2)}deg) rotateY(${((x - 0.5) * 15).toFixed(2)}deg)`;
      glass.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      glass.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    });
    glass.addEventListener('pointerleave', () => { inner.style.transform = ''; });
  }

  /* ---------- Website plan: page dropdown + no-code toggle ---------- */
  const card = d.querySelector('[data-plan]');
  if (card) {
    const prices = { 'Landing Page': ['$350', '$550'], '4–6 Pages': ['$600', '$1.2k'], 'More than 6 Pages': ['$800', '+$1.6k'] };
    const priceEl = card.querySelector('.price'), unitEl = card.querySelector('.dd-label');
    const btn = card.querySelector('.dd-btn'), menu = card.querySelector('.dd-menu'), sw = card.querySelector('.switch');
    const opts = [...menu.querySelectorAll('button')];
    let sel = 'Landing Page', noCode = false, shown = '$350', raf = 0;
    const plus = (txt, s) => s === 'More than 6 Pages' && /\d+/.test(txt) && parseInt(txt.match(/\d+/)[0], 10) >= 800 && !txt.trim().startsWith('+') ? '+' + txt : txt;
    const live = card.querySelector('#price-live');
    const render = () => {
      const target = prices[sel][noCode ? 1 : 0];
      if (live) live.textContent = `Price ${plus(target, sel)}${noCode ? ' with no-code development' : ''}`;
      cancelAnimationFrame(raf);
      const a = shown.match(/\d+/), b = target.match(/\d+/);
      if (rm.matches || !a || !b || a[0] === b[0]) { shown = target; priceEl.textContent = plus(target, sel); return; }
      const from = parseInt(a[0], 10), delta = parseInt(b[0], 10) - from, t0 = performance.now();
      const step = now => {
        const t = Math.min((now - t0) / 500, 1), e = t * (2 - t);
        shown = target.replace(/\d+/, String(Math.round(from + delta * e)));
        priceEl.textContent = plus(shown, sel);
        if (t < 1) raf = requestAnimationFrame(step); else shown = target;
      };
      raf = requestAnimationFrame(step);
    };
    const setOpen = o => { menu.hidden = !o; btn.setAttribute('aria-expanded', String(o)); if (o) (opts.find(x => x.getAttribute('aria-checked') === 'true') || opts[0]).focus(); };
    btn.addEventListener('click', () => setOpen(menu.hidden));
    opts.forEach(o => o.addEventListener('click', () => {
      sel = o.dataset.v; opts.forEach(x => x.setAttribute('aria-checked', String(x === o)));
      unitEl.textContent = o.textContent; btn.setAttribute('aria-label', 'Website size: ' + o.textContent); setOpen(false); btn.focus(); render();
    }));
    menu.addEventListener('keydown', e => {
      const i = opts.indexOf(d.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); opts[(i + 1) % opts.length].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); opts[(i - 1 + opts.length) % opts.length].focus(); }
      if (e.key === 'Escape') { setOpen(false); btn.focus(); }
    });
    d.addEventListener('mousedown', e => { if (!menu.hidden && !card.querySelector('.dd').contains(e.target)) setOpen(false); });
    d.addEventListener('focusin', e => { if (!menu.hidden && !card.querySelector('.dd').contains(e.target)) setOpen(false); });
    sw.addEventListener('click', () => { noCode = !noCode; sw.setAttribute('aria-checked', String(noCode)); render(); });
  }

  /* ---------- FAQ accordion ---------- */
  d.querySelectorAll('.qa-q').forEach(q => q.addEventListener('click', () => {
    const open = q.getAttribute('aria-expanded') !== 'true';
    const box = q.closest('.qa-in'), ans = d.getElementById(q.getAttribute('aria-controls'));
    const from = box.offsetHeight;
    q.setAttribute('aria-expanded', String(open));
    ans.hidden = !open;
    if (!rm.matches && box.animate) box.animate([{ height: from + 'px' }, { height: box.offsetHeight + 'px' }], { duration: 200, easing: 'ease-out' });
  }));
  /* ---------- Story highlights (navbar panel) + Instagram-style story viewer ---------- */
  const hero = d.querySelector('.hero'), cards = [...d.querySelectorAll('.story')], sv = d.getElementById('sv');
  if (hero && cards.length && sv) {
    const LIST = [];
    const SETS = {};
    cards.forEach(c => { let items = []; try { items = JSON.parse(c.dataset.items); } catch (e) {}
      SETS[c.dataset.k] = { title: c.dataset.title, audio: c.dataset.audio, cover: c.dataset.cover, count: items.length };
      items.forEach((it, j) => LIST.push({ k: c.dataset.k, n: j + 1, id: it.id, label: it.label || '', flag: it.flag || '', title: c.dataset.title })); });
    const FLAGS = {
      fi: '<rect width="18" height="12" fill="#fff"/><path d="M0 4.5h18v3H0zM5 0h3v12H5z" fill="#002f6c"/>',
      es: '<rect width="18" height="12" fill="#aa151b"/><rect y="3" width="18" height="6" fill="#f1bf00"/>',
      ps: '<rect width="18" height="4" fill="#000"/><rect y="4" width="18" height="4" fill="#fff"/><rect y="8" width="18" height="4" fill="#007a3d"/><path d="M0 0l7 6-7 6z" fill="#ce1126"/>',
    };

    /* muted preview loops: only after load, only on screen, never with reduced motion / data saver */
    const previews = cards.map(c => c.querySelector('video'));
    const canPreview = () => !rm.matches && !root.classList.contains('paused') && sv.hidden;
    const saveData = navigator.connection && navigator.connection.saveData;
    if (!rm.matches && !saveData && 'IntersectionObserver' in window) {
      const vis = new Set();
      const start = () => {
        const io = new IntersectionObserver(es => es.forEach(e => {
          const v = e.target.querySelector('video');
          if (e.isIntersecting) {
            vis.add(v);
            if (!v.src) { v.src = v.dataset.src; v.addEventListener('playing', () => v.classList.add('on'), { once: true }); }
            if (canPreview()) v.play().catch(() => {});
          } else { vis.delete(v); v.pause(); }
        }));
        cards.forEach(c => io.observe(c));
      };
      // start on first interaction (keeps the load quiet), with a late fallback
      let started = false; const evs = ['pointermove', 'pointerdown', 'scroll', 'keydown', 'touchstart', 'wheel'];
      const kick = () => { if (started) return; started = true; evs.forEach(n => removeEventListener(n, kick)); start(); };
      evs.forEach(n => addEventListener(n, kick, { passive: true, once: true }));
      const late = () => setTimeout(kick, 7000);
      if (d.readyState === 'complete') late(); else addEventListener('load', late, { once: true });
      previews.forEach(v => v.addEventListener('timeupdate', () => { if (v.duration) v.parentNode.querySelector('.bars i').style.setProperty('--p', (v.currentTime / v.duration).toFixed(3)); }));
      cards.resume = () => vis.forEach(v => canPreview() && v.play().catch(() => {}));
      d.querySelectorAll('.pause-btn').forEach(b => b.addEventListener('click', () => root.classList.contains('paused') ? previews.forEach(v => v.pause()) : cards.resume()));
    }

    /* tap a highlight to open the story viewer */
    cards.forEach(c => c.addEventListener('click', () => open(LIST.findIndex(s => s.k === c.dataset.k), c)));

    /* viewer */
    const card = d.getElementById('sv-card'), media = d.getElementById('sv-media');
    const titleEl = d.getElementById('sv-title'), soundBtn = d.getElementById('sv-sound'), barsEl = d.getElementById('sv-bars');
    let bars = [], barsK = '', soundOff = false;
    /* Highlight music: Web Audio buffer with loop = seamless, endless loop on every browser (incl. iOS Safari).
       Falls back to an <audio loop> element where Web Audio is missing. */
    const music = (() => {
      const AC = window.AudioContext || window.webkitAudioContext;
      let ctx = null, gain = null, node = null, cur = '', want = '', playing = false, muted = false, el = null;
      const bufs = {};
      const load = src => bufs[src] || (bufs[src] = fetch(src).then(r => r.arrayBuffer()).then(a => new Promise((ok, ko) => ctx.decodeAudioData(a, ok, ko))));
      const stopNode = () => { if (node) { try { node.stop(); } catch (e) {} node.disconnect(); node = null; } cur = ''; };
      const apply = () => {
        if (el) { el.muted = muted; playing ? el.play().catch(() => {}) : el.pause(); return; }
        if (!ctx) return;
        gain.gain.value = muted ? 0 : 1;
        playing ? ctx.resume().catch(() => {}) : ctx.suspend().catch(() => {});
      };
      const start = src => load(src).then(buf => {
        if (want !== src || cur === src) return;
        stopNode(); node = ctx.createBufferSource(); node.buffer = buf; node.loop = true; node.connect(gain); node.start(0); cur = src; apply();
      }).catch(() => { useEl(src); });
      const useEl = src => { if (el && el.dataset.src === src) return apply(); if (el) el.pause(); el = new Audio(src); el.dataset.src = src; el.loop = true; el.addEventListener('ended', () => { el.currentTime = 0; if (playing) el.play().catch(() => {}); }); apply(); };
      return {
        set(src, play, mute) {
          want = src; playing = !!src && play; muted = mute;
          if (!src) { stopNode(); if (el) { el.pause(); el = null; } if (ctx) ctx.suspend().catch(() => {}); return; }
          if (!AC) return useEl(src);
          if (!ctx) { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} ctx = new AC(); gain = ctx.createGain(); gain.connect(ctx.destination); }
          if (el && !AC) return useEl(src);
          if (cur !== src) start(src);
          apply();
        },
      };
    })();
    const avEl = d.getElementById('sv-av'), intro = d.getElementById('sv-intro'), introName = intro.querySelector('b');
    const placeEl = d.getElementById('sv-place'), live = d.getElementById('sv-live'), pauseBtn = d.getElementById('sv-pause'), closeBtn = d.getElementById('sv-close');
    const prevBtn = sv.querySelector('.sv-arrow.prev');
    const vids = {};
    let cur = 0, userPaused = false, held = false, raf = 0, hideT = 0;
    const idOf = i => LIST[i].id;
    const getVid = i => {
      const id = idOf(i);
      if (!vids[id]) {
        const v = d.createElement('video');
        v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.disablePictureInPicture = true;
        v.setAttribute('aria-hidden', 'true'); v.poster = `img/story-${id}-480.webp`; v.src = `media/story-${id}.mp4?v=3`;
        v.addEventListener('ended', () => {
          if (idOf(cur) !== id) return;
          // auto-advance stays inside the open highlight: after its last story it starts again, so its music keeps looping
          const s = LIST[cur]; if (LIST[cur + 1] && LIST[cur + 1].k === s.k) go(1); else show(LIST.findIndex(x => x.k === s.k));
        });
        media.appendChild(v); vids[id] = v;
      }
      return vids[id];
    };
    const syncAudio = () => {
      // each highlight has its own soundtrack; it loops until you move to the other highlight or close
      const s = LIST[cur], src = s && SETS[s.k].audio, want = !sv.hidden && !!src;
      music.set(want ? src : '', want && !userPaused && !held, soundOff);
    };
    const sync = () => {
      const v = vids[idOf(cur)]; if (!v) return;
      (userPaused || held) ? v.pause() : v.play().catch(() => {});
      syncAudio();
      pauseBtn.setAttribute('aria-pressed', String(userPaused)); pauseBtn.setAttribute('aria-label', userPaused ? 'Play story' : 'Pause story');
    };
    const show = i => {
      cur = i; const s = LIST[i];
      Object.values(vids).forEach(v => { v.classList.remove('cur'); v.pause(); });
      const v = getVid(i); try { v.currentTime = 0; } catch (e) {}
      v.classList.add('cur'); sync();
      if (LIST[i + 1]) getVid(i + 1);
      if (barsK !== s.k) {
        barsK = s.k; barsEl.innerHTML = '<i></i>'.repeat(SETS[s.k].count); bars = [...barsEl.children];
        const src = `img/story-${SETS[s.k].cover}-240.webp`; avEl.src = src;
        // Instagram-highlight intro: cover + name over a soft overlay, then fade away
        introName.textContent = s.title;
        intro.classList.remove('on'); void intro.offsetWidth; if (!rm.matches) intro.classList.add('on');
      }
      titleEl.textContent = s.title;
      placeEl.innerHTML = s.label ? `<span>${s.label}</span>${FLAGS[s.flag] ? `<svg class="flag" viewBox="0 0 18 12" aria-hidden="true" focusable="false">${FLAGS[s.flag]}</svg>` : ''}` : '';
      soundBtn.hidden = !SETS[s.k].audio;
      bars.forEach((b, j) => b.style.setProperty('--p', j < s.n - 1 ? 1 : 0));
      live.textContent = `${s.title}${s.label ? ', ' + s.label : ''}, story ${s.n} of ${SETS[s.k].count}`;
      prevBtn.disabled = i === 0;
    };
    const tick = () => {
      const v = vids[idOf(cur)];
      if (v && v.duration) bars[LIST[cur].n - 1].style.setProperty('--p', Math.min(1, v.currentTime / v.duration).toFixed(4));
      raf = requestAnimationFrame(tick);
    };
    const go = dir => { const n = cur + dir; if (n >= LIST.length) close(); else if (n < 0) { const v = vids[idOf(cur)]; v.currentTime = 0; sync(); } else show(n); };
    let lastFocus = null;
    const open = (i, from) => {
      clearTimeout(hideT); lastFocus = from; userPaused = false; held = false;
      previews.forEach(v => v.pause());
      sv.hidden = false; root.classList.add('sv-lock'); show(i);
      requestAnimationFrame(() => sv.classList.add('open'));
      cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); closeBtn.focus();
    };
    const close = () => {
      sv.classList.remove('open', 'held', 'swiping'); cancelAnimationFrame(raf);
      Object.values(vids).forEach(v => v.pause()); music.set('', false, soundOff); barsK = ''; root.classList.remove('sv-lock');
      hideT = setTimeout(() => { sv.hidden = true; cards.resume && cards.resume(); }, rm.matches ? 0 : 250);
      if (lastFocus) lastFocus.focus();
    };

    // tap right = next, tap left = previous, press and hold = pause, swipe down = close (touch)
    let pd = null, holdT = 0;
    const setHeld = h => { held = h; sv.classList.toggle('held', h); sync(); };
    card.addEventListener('pointerdown', e => {
      if (e.button || e.target.closest('button')) return;
      pd = { x: e.clientX, y: e.clientY, swipe: false, touch: e.pointerType === 'touch' };
      if (!sv.contains(d.activeElement) || d.activeElement === d.body) card.focus({ preventScroll: true });
      card.setPointerCapture(e.pointerId);
      holdT = setTimeout(() => setHeld(true), 200);
    });
    card.addEventListener('pointermove', e => {
      if (!pd) return; const dx = e.clientX - pd.x, dy = e.clientY - pd.y;
      if (!pd.swipe && pd.touch && dy > 12 && dy > Math.abs(dx)) { pd.swipe = true; clearTimeout(holdT); sv.classList.add('swiping'); held = true; sync(); }
      if (pd.swipe) { const y = Math.max(0, dy); card.style.setProperty('--dy', y + 'px'); card.style.setProperty('--sc', (1 - Math.min(y / 2000, .1)).toFixed(3)); }
    });
    const up = e => {
      if (!pd) return; clearTimeout(holdT); const p = pd; pd = null;
      if (p.swipe) {
        sv.classList.remove('swiping'); card.style.removeProperty('--dy'); card.style.removeProperty('--sc'); held = false;
        if (e.clientY - p.y > 110) close(); else sync(); return;
      }
      if (held) { setHeld(false); return; }
      if (e.type === 'pointercancel') return;
      const r = card.getBoundingClientRect(); go(e.clientX - r.left < r.width * .3 ? -1 : 1);
    };
    card.addEventListener('pointerup', up); card.addEventListener('pointercancel', up);
    card.addEventListener('contextmenu', e => e.preventDefault());
    sv.querySelectorAll('.sv-arrow').forEach(b => b.addEventListener('click', () => go(+b.dataset.go)));
    pauseBtn.addEventListener('click', () => { userPaused = !userPaused; sync(); });
    soundBtn.addEventListener('click', () => { soundOff = !soundOff; soundBtn.setAttribute('aria-pressed', String(soundOff)); soundBtn.setAttribute('aria-label', soundOff ? 'Play music' : 'Mute music'); syncAudio(); });
    closeBtn.addEventListener('click', close);
    sv.addEventListener('click', e => { if (e.target === sv) close(); });
    d.addEventListener('keydown', e => {
      if (sv.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      else if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); userPaused = !userPaused; sync(); }
      else if (e.key === 'Tab') {
        const f = [...sv.querySelectorAll('button')].filter(b => !b.disabled && b.offsetParent !== null);
        const i = f.indexOf(d.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    d.addEventListener('visibilitychange', () => { if (!sv.hidden) { held = d.hidden; sync(); } });
  }
  /* ---------- Featured Projects: bottom sheet with project details + stacked flows ---------- */
  const ps = d.getElementById('ps');
  if (ps) {
    const panel = d.getElementById('ps-panel'), scroller = d.getElementById('ps-scroll'), closeX = d.getElementById('ps-close');
    let current = null, opener = null, hideTimer = 0;
    const show = (key, from) => {
      const art = d.getElementById('project-' + key); if (!art) return;
      clearTimeout(hideTimer); opener = from || d.activeElement;
      ps.querySelectorAll('.pd').forEach(a => { a.hidden = a !== art; });
      current = key; ps.setAttribute('aria-labelledby', art.getAttribute('aria-labelledby')); ps.removeAttribute('aria-label');
      ps.hidden = false; root.classList.add('sv-lock'); scroller.scrollTop = 0;
      requestAnimationFrame(() => requestAnimationFrame(() => ps.classList.add('open')));
      closeX.focus({ preventScroll: true });
      if (location.hash !== '#project-' + key) history.replaceState(null, '', '#project-' + key);
    };
    const hide = () => {
      if (ps.hidden) return;
      ps.classList.remove('open', 'drag'); panel.style.removeProperty('--dy'); root.classList.remove('sv-lock');
      hideTimer = setTimeout(() => { ps.hidden = true; }, rm.matches ? 0 : 450);
      if (location.hash.startsWith('#project-')) history.replaceState(null, '', location.pathname + location.search);
      if (opener && opener.focus) opener.focus({ preventScroll: true });
      current = null;
    };
    d.querySelectorAll('.proj-card').forEach(a => a.addEventListener('click', e => { e.preventDefault(); show(a.getAttribute('href').slice(9), a); }));
    closeX.addEventListener('click', hide);
    ps.addEventListener('click', e => { if (e.target === ps) hide(); });
    d.addEventListener('keydown', e => {
      if (ps.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); hide(); return; }
      if (e.key === 'Tab') {
        const art = d.getElementById('project-' + current);
        const f = [closeX, ...art.querySelectorAll('a[href], [tabindex="0"]')].filter(el => el.offsetParent !== null);
        const i = f.indexOf(d.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    const fromHash = () => { const m = location.hash.match(/^#project-([a-z0-9-]+)$/); if (m && d.getElementById('project-' + m[1])) show(m[1]); };
    addEventListener('hashchange', fromHash); fromHash();

    // phones: drag the grab bar down to dismiss
    const grab = ps.querySelector('.ps-grab'); let g = null;
    grab.addEventListener('pointerdown', e => { g = { y: e.clientY }; grab.setPointerCapture(e.pointerId); ps.classList.add('drag'); });
    grab.addEventListener('pointermove', e => { if (g) panel.style.setProperty('--dy', Math.max(0, e.clientY - g.y) + 'px'); });
    const gEnd = e => { if (!g) return; const dy = e.clientY - g.y; g = null; ps.classList.remove('drag'); if (dy > 120) hide(); else panel.style.removeProperty('--dy'); };
    grab.addEventListener('pointerup', gEnd); grab.addEventListener('pointercancel', gEnd);

    // flows: tap to spread the stacked screens side by side, tap again to stack them
    ps.querySelectorAll('.flow-stage').forEach(st => {
      const toggle = () => {
        const open = st.getAttribute('aria-expanded') !== 'true';
        if (!open) st.scrollTo({ left: 0, behavior: rm.matches ? 'auto' : 'smooth' });
        st.setAttribute('aria-expanded', String(open));
      };
      st.addEventListener('click', toggle);
      st.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    });
  }
})();

// hero: green "Neural Noise" glow around the mouse cursor (WebGL, behind content).
// Built lazily on the first mouse move over the hero and only animates while the glow is visible.
(() => {
  const d = document, hero = d.querySelector('#hero-1');
  if (!hero || matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const P = { x: .5, y: .45, tx: .5, ty: .45, on: false };
  let kick = null, dead = false;
  const start = () => {
    const c = d.createElement('canvas'); c.className = 'nfx'; c.setAttribute('aria-hidden', 'true');
    const gl = c.getContext('webgl', { antialias: false, failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (dbg && /swiftshader|llvmpipe|software/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))) return false;
    const vs = 'precision mediump float;attribute vec2 a;varying vec2 v;void main(){v=.5*(a+1.);gl_Position=vec4(a,0.,1.);}';
    const fs = 'precision mediump float;varying vec2 v;uniform float T,R,H;uniform vec2 P;' +
      'vec2 rot(vec2 u,float t){return mat2(cos(t),sin(t),-sin(t),cos(t))*u;}' +
      'float nz(vec2 u,float t,float p){vec2 c=vec2(0.),r=vec2(0.);float s=8.;for(int j=0;j<15;j++){u=rot(u,1.);c=rot(c,1.);vec2 l=u*s+float(j)+c-t;c+=sin(l)+2.4*p;r+=(.5+.5*cos(l))/s;s*=1.2;}return r.x+r.y;}' +
      'void main(){vec2 u=.5*v;u.x*=R;vec2 q=v-P;q.x*=R;float dd=clamp(length(q),0.,1.);float p=.5*pow(1.-dd,2.)*H;' +
      'float n=nz(u,.001*T,p);n=1.2*pow(n,3.);n+=pow(n,10.);n=max(0.,n-.5);n*=(1.-.55*length(v-.5));' +
      'float al=clamp(n*1.7,0.,.95)*smoothstep(.7,0.,dd)*H;vec3 col=mix(vec3(.01,.62,.31),vec3(.02,.89,.45),clamp(n,0.,1.));gl_FragColor=vec4(col*al,al);}';
    const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = n => gl.getUniformLocation(pr, n), uT = U('T'), uR = U('R'), uH = U('H'), uP = U('P');
    d.body.prepend(c);
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const size = () => { c.width = innerWidth * dpr; c.height = innerHeight * dpr; gl.viewport(0, 0, c.width, c.height); };
    addEventListener('resize', size); size();
    let hv = 0, id = 0;
    const f = t => {
      id = 0;
      P.x += (P.tx - P.x) * .2; P.y += (P.ty - P.y) * .2;
      hv += ((P.on && !d.hidden ? 1 : 0) - hv) * .06;
      gl.uniform1f(uT, t); gl.uniform1f(uR, c.width / c.height); gl.uniform1f(uH, hv); gl.uniform2f(uP, P.x, 1 - P.y);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (hv > .003 || P.on) id = requestAnimationFrame(f);   // idle: stop the loop entirely
    };
    kick = () => { if (!id) id = requestAnimationFrame(f); };
    c.classList.add('on');
    return true;
  };
  // full-viewport canvas: glow follows the mouse anywhere on screen while the hero is in view
  let inHero = false, heroVis = true, mx = -1, my = -1;
  new IntersectionObserver(e => { heroVis = e[0].isIntersecting; upd(); }).observe(hero);
  const upd = () => { P.on = inHero || (heroVis && mx >= 0 && my < hero.getBoundingClientRect().bottom + innerHeight * .25); if (P.on && kick) kick(); };
  hero.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') inHero = true; });
  hero.addEventListener('pointerleave', () => { inHero = false; });
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || dead) return;
    mx = e.clientX; my = e.clientY; P.tx = mx / innerWidth; P.ty = my / innerHeight;
    if (!kick) { if (!inHero) return; P.x = P.tx; P.y = P.ty; if (!start()) { dead = true; return; } }
    upd();
  }, { passive: true });
  addEventListener('scroll', () => { if (kick) upd(); }, { passive: true });
  d.documentElement.addEventListener('pointerleave', () => { mx = my = -1; inHero = false; upd(); });
})();
