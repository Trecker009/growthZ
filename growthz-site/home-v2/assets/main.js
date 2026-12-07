/* ==========================================================================
   growthZ.ai — Home v2 motion
   GSAP 3.13 (ScrollTrigger, SplitText, CustomEase, MotionPath) + Lenis
   Motion language: slow, smooth, ease-out entrances; ease-in-out for on-screen
   moves; linear only for constant motion. Transform/opacity first.
   ========================================================================== */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const params = new URLSearchParams(location.search);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || params.has('static');
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const mobile = () => innerWidth <= 760;
  const compact = () => innerWidth <= 1024;
  const mobileStatic = mobile();
  if (params.get('tbc') === '1') document.documentElement.classList.add('show-tbc');

  const hasGSAP = typeof window.gsap !== 'undefined';
  if (!hasGSAP) { document.body.classList.remove('is-loading'); $('.loader')?.remove(); return; }

  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, MotionPathPlugin);
  // Brief §5 curves
  CustomEase.create('gz', '0.23,1,0.32,1');        // strong ease-out (entrances)
  CustomEase.create('gzio', '0.77,0,0.175,1');     // strong ease-in-out (on-screen moves)
  CustomEase.create('drawer', '0.32,0.72,0,1');    // drawer / panels
  gsap.defaults({ ease: 'gz', duration: 1.2 });

  /* ---------- number formatting + count-ups ---------- */
  const fmt = (v, el) => {
    const d = +(el.dataset.decimals || 0);
    let s = v.toFixed(d);
    if (el.hasAttribute('data-sep')) s = Number(s).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
    return s;
  };
  const countUp = (el, dur = 1.8, delay = 0) => {
    const target = parseFloat(el.dataset.count);
    if (reduced || mobileStatic) { el.textContent = fmt(target, el); return; }
    const o = { v: 0 };
    return gsap.to(o, { v: target, duration: dur, delay, ease: 'power3.out', onUpdate: () => (el.textContent = fmt(o.v, el)) });
  };

  /* ---------- reduced motion & mobile static mode ---------- */
  if (reduced || mobileStatic) {
    document.documentElement.classList.add(reduced ? 'reduced' : 'mobile-static');
    document.body.classList.remove('is-loading');
    $('.loader')?.remove();
    $$('[data-count]').forEach(el => countUp(el));
    $$('[data-type],[data-prompt]').forEach(el => (el.textContent = el.dataset.type || el.dataset.prompt));
    $$('.caret').forEach(c => c.remove());
    $$('.ring__fg').forEach(r => (r.style.strokeDashoffset = 14));
    $$('.rf1').forEach(r => (r.style.opacity = 1));
    const tlEl = $('[data-timeline]');
    if (tlEl) { tlEl.style.setProperty('--p', '1'); $$('li', tlEl).forEach(li => li.classList.add('is-lit')); }
    const rot = $('.rotator'), firstWord = $('.rotator__word');
    if (rot && firstWord) {
      const sizeRot = () => { rot.style.width = `${Math.ceil(firstWord.getBoundingClientRect().width) + 8}px`; };
      (document.fonts ? document.fonts.ready : Promise.resolve()).then(sizeRot);
      addEventListener('resize', sizeRot);
    }
    initNav(); initMega(); initExplorer(true); initSolutions(true); initStories(true); initAccordion(true); initFooterGlobe(true);
    if (reduced) $$('.belt__track').forEach(t => (t.parentElement.style.overflowX = 'auto'));
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id.length > 1 && $(id)) { e.preventDefault(); $(id).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); }
    }));
    return;
  }

  /* ---------- Lenis smooth scroll (desktop/laptop only; native touch scroll on tablet) ---------- */
  const lenis = (fine && !compact()) ? new Lenis({ lerp: 0.075, wheelMultiplier: 0.9, smoothWheel: true }) : null;
  if (lenis) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length > 1 && $(id)) {
      e.preventDefault();
      if (lenis) lenis.scrollTo(id, { offset: -40, duration: 1.6, easing: t => 1 - Math.pow(1 - t, 4) });
      else $(id).scrollIntoView({ behavior: 'smooth' });
    }
  }));

  /* ---------- boot: wait for fonts so SplitText measures real lines ---------- */
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  fontsReady.then(() => {
    initNav(); initMega(); initMagnetic();
    prepareSplits();
    runLoader().then(() => { heroIntro(); lenis?.start(); });
    initHeroScroll(); initReveals(); initKinetic(); initFlow(); initExplorer();
    initCreative(); initWeek(); initSolutions(); initStories(); initBelts(); initAccordion();
    initCTA(); initFooter();
    ScrollTrigger.refresh();
  });

  /* ======================= LOADER ======================= */
  function runLoader() {
    return new Promise(resolve => {
      const L = $('.loader'); if (!L) return resolve();
      // play the intro once per session; ?intro=1 forces it for review
      let seen = false;
      try { seen = sessionStorage.getItem('gz-intro') === '1'; sessionStorage.setItem('gz-intro', '1'); } catch (e) {}
      if (seen && !params.has('intro')) {
        gsap.to(L, { opacity: 0, duration: 0.5, ease: 'gz', onComplete: () => { L.remove(); document.body.classList.remove('is-loading'); } });
        return gsap.delayedCall(0.15, resolve);
      }
      const num = $('.loader__num'), logo = $('.loader__logo'), o = { v: 0 };
      const tl = gsap.timeline({ onComplete: () => { L.remove(); document.body.classList.remove('is-loading'); } });
      tl.fromTo(logo, { scale: 0.72, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.1, ease: 'gz' }, 0)
        .to(o, { v: 100, duration: 1.3, ease: 'power2.inOut', onUpdate: () => (num.textContent = Math.round(o.v)) }, 0)
        .to('.loader__inner', { opacity: 0, y: -16, duration: 0.6, ease: 'gz' }, 1.45)
        .to('.loader__panel', { scaleY: 0, duration: 1.1, ease: 'gzio' }, 1.55)
        .add(resolve, 1.85);
    });
  }

  /* ======================= SPLITS ======================= */
  let heroSplits = [];
  function measureRotatorWord(el) {
    return Math.ceil(el.getBoundingClientRect().width) + 8;
  }
  function prepareSplits() {
    heroSplits = $$('[data-split]').map(el => {
      const s = SplitText.create(el, { type: 'words', mask: 'words', wordsClass: 'sw' });
      s.masks?.forEach(m => m.classList.add('split-mask'));
      return s;
    });
    gsap.set(heroSplits.flatMap(s => s.words), { yPercent: 115 });
    gsap.set('[data-hero-in]', { opacity: 0, y: 24 });
    gsap.set('.rotator', { opacity: 0, width: measureRotatorWord($('.rotator__word')) });
    gsap.set('[data-window]', { opacity: 0, y: compact() ? 64 : 140, rotateX: compact() ? 10 : 26, scale: compact() ? 0.97 : 0.94 });
    if (!compact()) gsap.set('.float', { opacity: 0, y: 60, scale: 0.96 });
    gsap.set('.bars__plot span', { scaleY: 0 });
    gsap.set('.channels em i', { scaleX: 0 });
  }

  /* ======================= HERO ======================= */
  function heroIntro() {
    const unmaskHero = idx => () => heroSplits[idx]?.masks?.forEach(m => (m.style.overflow = 'visible'));
    const tl = gsap.timeline({ defaults: { ease: 'gz' } });
    tl.from('.hero__horizon', { y: compact() ? 80 : 160, opacity: 0, duration: 2.2 }, 0)
      .to('.hero__chip', { opacity: 1, y: 0, duration: 1 }, 0.1)
      .to(heroSplits[0].words, { yPercent: 0, duration: 1.3, stagger: 0.06, onComplete: unmaskHero(0) }, 0.2)
      .to(heroSplits[1].words, { yPercent: 0, duration: 1.3, stagger: 0.06, onComplete: unmaskHero(1) }, 0.42)
      .fromTo('.rotator', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1.2 }, 0.6)
      .to('.hero__sub', { opacity: 1, y: 0, duration: 1.1 }, 0.75)
      .to('.hero__actions', { opacity: 1, y: 0, duration: 1.1 }, 0.85)
      .to('.hero__trust', { opacity: 1, y: 0, duration: 1.1 }, 0.95)
      .to('[data-window]', { opacity: 1, y: 0, rotateX: compact() ? 4 : 12, scale: 1, duration: 1.6, ease: 'gz' }, 0.7)
      .to('.bars__plot span', { scaleY: (i, el) => +getComputedStyle(el).getPropertyValue('--h'), duration: 1.4, stagger: 0.06 }, 1.3)
      .to('.channels em i', { scaleX: (i, el) => +getComputedStyle(el).getPropertyValue('--w'), duration: 1.4, stagger: 0.08 }, 1.4);
    if (!compact()) tl.to('.float', { opacity: 1, y: 0, scale: 1, duration: 1.3, stagger: 0.12 }, 1.35);
    tl.add(() => { $$('.kpi [data-count]').forEach((el, i) => countUp(el, 2, i * 0.1)); }, 1.3)
      .add(typeGenius, 2.1)
      .add(startRotator, 2.4)
      .add(initHeroPointer, 2.9); // y/x are free once the cards have landed

    // light streaks drift slowly
    $$('.streak').forEach((s, i) => gsap.to(s, { y: '+=120', x: '+=40', opacity: 0.15, duration: 7 + i * 1.6, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: i * 0.8 }));
    gsap.to('.horizon__glow', { opacity: 0.6, scale: 1.06, duration: 5, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  }

  function typeGenius() {
    const el = $('[data-type]'); if (!el) return;
    const text = el.dataset.type, o = { n: 0 };
    gsap.to(o, { n: text.length, duration: text.length * 0.045, ease: 'none', onUpdate: () => (el.textContent = text.slice(0, Math.round(o.n))) });
  }

  // One word at a time: the old word lifts and blurs out, the next rises in sharp,
  // its logo tile settles from a slight turn, and the slot width eases to fit.
  function startRotator() {
    const rot = $('.rotator'), words = $$('.rotator__word', rot);
    let i = 0;
    gsap.set(words, { opacity: 0 }); gsap.set(words[0], { opacity: 1 });
    const step = () => {
      const out = words[i]; i = (i + 1) % words.length; const inn = words[i];
      gsap.timeline()
        .to(out, { yPercent: -60, opacity: 0, filter: 'blur(8px)', duration: 0.8, ease: 'gzio' }, 0)
        .fromTo(inn, { yPercent: 60, opacity: 0, filter: 'blur(8px)' }, { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 1.1, ease: 'gz' }, 0.2)
        .fromTo($('.bl-tile', inn), { scale: 0.7, rotate: -12 }, { scale: 1, rotate: 0, duration: 1.2, ease: 'gz' }, 0.24)
        .to(rot, { width: measureRotatorWord(inn), duration: 1.1, ease: 'gzio' }, 0);
    };
    let timer = setInterval(step, 3000);
    document.addEventListener('visibilitychange', () => { clearInterval(timer); if (!document.hidden) timer = setInterval(step, 3000); });
    addEventListener('resize', () => gsap.set(rot, { width: measureRotatorWord(words[i]) }));
  }

  // Depth on the hero: cards drift against the pointer at different distances,
  // the product window turns a few degrees. Fine pointers only.
  function initHeroPointer() {
    if (!fine || compact()) return;
    const hero = $('.hero'), win = $('[data-window]');
    const rY = gsap.quickTo(win, 'rotateY', { duration: 1.4, ease: 'power3.out' });
    const cards = $$('.float').map((f, k) => ({
      x: gsap.quickTo(f, 'x', { duration: 1.6, ease: 'power3.out' }),
      y: gsap.quickTo(f, 'y', { duration: 1.6, ease: 'power3.out' }),
      d: [22, 34, 14][k] || 18
    }));
    hero.addEventListener('pointermove', e => {
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      rY(nx * 5);
      cards.forEach(c => { c.x(nx * c.d * 2); c.y(ny * c.d * 2); });
    });
    hero.addEventListener('pointerleave', () => { rY(0); cards.forEach(c => { c.x(0); c.y(0); }); });
  }

  function initHeroScroll() {
    // the product window settles flat as you scroll into it
    // fromTo + immediateRender:false so the scrub starts from the angle the intro
    // lands on, not the pre-intro state (was snapping on first scroll)
    gsap.fromTo('[data-window]', { rotateX: compact() ? 4 : 12 }, {
      rotateX: 0, ease: 'none', immediateRender: false,
      scrollTrigger: { trigger: '.hero__stage', start: 'top 85%', end: 'top 25%', scrub: 1.2 }
    });
    // floating cards drift at different depths (desktop/laptop only)
    if (!compact()) {
      $$('[data-float]').forEach(f => gsap.to(f, {
        yPercent: +f.dataset.float, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1.4 }
      }));
    }
    gsap.to('.hero__copy', { y: compact() ? -36 : -80, opacity: compact() ? 0.45 : 0.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '45% top', scrub: 1 } });
    // parallax the arc's children so it never fights the intro's y on .hero__horizon
    gsap.to('.horizon__arc, .horizon__glow', { y: compact() ? -60 : -120, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1.2 } });
  }

  /* ======================= NAV ======================= */
  function initNav() {
    const nav = $('[data-nav]');
    const darks = $$('[data-dark]');
    const setSolid = () => {
      const menu = nav.classList.contains('menu-open');
      nav.classList.toggle('is-solid', scrollY > 40 || menu);
      // dark glass over night / navy / gradient / ink bands, white glass elsewhere
      const onDark = !menu && darks.some(d => { const r = d.getBoundingClientRect(); return r.top <= 30 && r.bottom >= 30; });
      nav.classList.toggle('on-dark', onDark);
    };
    let last = scrollY;
    addEventListener('scroll', () => {
      setSolid();
      const y = scrollY;
      if (!nav.classList.contains('menu-open')) nav.classList.toggle('is-hidden', y > last && y > innerHeight);
      last = y;
    }, { passive: true });
    if (params.get('nav') === 'solid') nav.classList.add('is-solid');
    setSolid();
  }

  function initMega() {
    const nav = $('[data-nav]'), triggers = $$('.nav__trigger'), panels = $$('.mega__panel');
    let openKey = null, openT, closeT;
    const open = key => {
      clearTimeout(closeT);
      openKey = key;
      nav.classList.add('menu-open', 'is-solid'); nav.classList.remove('is-hidden', 'on-dark');
      triggers.forEach(t => t.setAttribute('aria-expanded', t.dataset.menu === key));
      panels.forEach(p => p.classList.toggle('is-open', p.dataset.panel === key));
    };
    const close = () => {
      openKey = null;
      nav.classList.remove('menu-open');
      triggers.forEach(t => t.setAttribute('aria-expanded', 'false'));
      panels.forEach(p => p.classList.remove('is-open'));
      dispatchEvent(new Event('scroll'));
    };
    triggers.forEach(t => {
      t.addEventListener('mouseenter', () => { clearTimeout(openT); clearTimeout(closeT); openT = setTimeout(() => open(t.dataset.menu), openKey ? 0 : 90); });
      t.addEventListener('mouseleave', () => { clearTimeout(openT); closeT = setTimeout(close, 200); });
      t.addEventListener('click', () => (openKey === t.dataset.menu ? close() : open(t.dataset.menu)));
      t.addEventListener('keydown', e => {
        const i = triggers.indexOf(t);
        if (e.key === 'ArrowRight') triggers[(i + 1) % triggers.length].focus();
        if (e.key === 'ArrowLeft') triggers[(i - 1 + triggers.length) % triggers.length].focus();
        if (e.key === 'ArrowDown') { open(t.dataset.menu); $('.mega__panel.is-open a')?.focus(); e.preventDefault(); }
      });
    });
    panels.forEach(p => { p.addEventListener('mouseenter', () => clearTimeout(closeT)); p.addEventListener('mouseleave', () => (closeT = setTimeout(close, 200))); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && openKey) { const k = openKey; close(); $(`.nav__trigger[data-menu="${k}"]`)?.focus(); } });
    document.addEventListener('click', e => { if (openKey && !nav.contains(e.target)) close(); });
    if (params.get('open')) open(params.get('open'));
  }

  /* ======================= MAGNETIC BUTTONS ======================= */
  function initMagnetic() {
    if (!fine) return;
    $$('[data-magnetic]').forEach(btn => {
      const xTo = gsap.quickTo(btn, 'x', { duration: 0.8, ease: 'power3.out' });
      const yTo = gsap.quickTo(btn, 'y', { duration: 0.8, ease: 'power3.out' });
      btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.22);
        yTo((e.clientY - r.top - r.height / 2) * 0.32);
      });
      btn.addEventListener('pointerleave', () => { xTo(0); yTo(0); gsap.to(btn, { scale: 1, duration: 0.3 }); });
      btn.addEventListener('pointerdown', () => gsap.to(btn, { scale: 0.97, duration: 0.14, ease: 'power2.out' }));
      btn.addEventListener('pointerup', () => gsap.to(btn, { scale: 1, duration: 0.3, ease: 'gz' }));
    });
  }

  /* ======================= REVEALS ======================= */
  function initReveals() {
    // headings: masked line reveal
    $$('[data-split-lines]').forEach(el => {
      SplitText.create(el, { type: 'lines', mask: 'lines', autoSplit: true,
        onSplit: self => {
          self.masks?.forEach(m => m.classList.add('split-mask'));
          return gsap.from(self.lines, { yPercent: 110, rotate: 2.5, transformOrigin: '0% 100%', duration: 1.4, stagger: 0.1, ease: 'gz',
            onComplete: () => self.masks?.forEach(m => (m.style.overflow = 'visible')),
            scrollTrigger: { trigger: el, start: 'top 86%', once: true } });
        } });
    });
    // blocks: soft rise
    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 88%', once: true,
      onEnter: els => gsap.fromTo(els, { opacity: 0, y: 48 }, { opacity: 1, y: 0, duration: 1.3, stagger: 0.1, ease: 'gz', overwrite: true })
    });
    gsap.set('[data-reveal]', { opacity: 0 });
    // stat count-ups (proof, week, connectors)
    $$('.stat [data-count], .wcol [data-count], .live-strip [data-count], .counter [data-count]').forEach(el =>
      ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => countUp(el, 2) }));
    // proof clients: gentle stagger
    gsap.fromTo('.client', { opacity: 0, y: 20 }, { opacity: 0.82, y: 0, duration: 1.1, stagger: 0.08, scrollTrigger: { trigger: '.clients', start: 'top 88%', once: true } });
  }

  /* ======================= KINETIC STATEMENT ======================= */
  function initKinetic() {
    const p = $('[data-kinetic]'); if (!p) return;
    const nodes = [...p.childNodes]; p.textContent = '';
    nodes.forEach(n => {
      if (n.nodeType === 3) n.textContent.split(/(\s+)/).forEach(t => {
        if (!t.trim()) { p.appendChild(document.createTextNode(t)); return; }
        const s = document.createElement('span'); s.className = 'w'; s.textContent = t; p.appendChild(s);
      });
      else { n.classList.add('w'); p.appendChild(n); }
    });
    const ws = $$('.w', p);
    gsap.to(ws, { opacity: 1, ease: 'none', stagger: 0.1,
      scrollTrigger: { trigger: p, start: 'top 78%', end: 'bottom 40%', scrub: 1 } });
    gsap.from($$('.kchip', p), { scale: 0.9, rotate: -3, ease: 'none', stagger: 0.25,
      scrollTrigger: { trigger: p, start: 'top 70%', end: 'bottom 45%', scrub: 1 } });
  }

  /* ======================= PLATFORM FLOW ======================= */
  function initFlow() {
    const map = $('[data-flowmap]'); if (!map || innerWidth <= 860) {
      if (map) gsap.from($$('.fsrc, .fdst, .fjct, .bcard', map), { opacity: 0, y: 24, stagger: 0.05, duration: 1, scrollTrigger: { trigger: map, start: 'top 85%', once: true } });
      return;
    }
    const inPaths = $$('.flow-in path', map), outPaths = $$('.flow-out path', map), trunks = $$('.flow-trunk path', map);
    [...inPaths, ...outPaths, ...trunks].forEach(p => { const l = p.getTotalLength(); gsap.set(p, { strokeDasharray: l, strokeDashoffset: l }); });
    const L = $$('.fsrc', map), R = $$('.fdst', map), jcts = $$('.fjct', map), card = $('.bcard', map);
    const jIn = jcts[0], jOut = jcts[1];
    gsap.set(L, { opacity: 0, y: -12, scale: 0.8 });
    gsap.set(R, { opacity: 0, y: 12, scale: 0.8 });
    gsap.set(jcts, { opacity: 0, scale: 0.85 });
    gsap.set(card, { opacity: 0, scale: 0.85 });

    const section = map.closest('.flow') || map;
    section.classList.add('flow--pinned');

    // travelling pulses: products → connect → brain → launch → channels (built once, run while pinned)
    const g = $('.flow-pulses', map), NS = 'http://www.w3.org/2000/svg';
    const pulses = gsap.timeline({ paused: true, repeat: -1 });
    const fade = { keyframes: { '0%': { opacity: 0 }, '14%': { opacity: 1 }, '84%': { opacity: 1 }, '100%': { opacity: 0 } } };
    const addPulse = (p, fill, dur, delay, r) => {
      const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', r || 3.5); c.setAttribute('fill', fill); c.setAttribute('opacity', 0); g.appendChild(c);
      pulses.to(c, { motionPath: { path: p, align: p, alignOrigin: [0.5, 0.5] }, duration: dur, ease: 'none', repeat: -1, delay }, 0)
            .to(c, { ...fade, duration: dur, ease: 'none', repeat: -1, delay }, 0);
    };
    inPaths.forEach((p, i) => addPulse(p, '#2F6BFF', 2.6, i * 0.42, 3));
    addPulse(trunks[0], '#4B57E6', 0.6, 2.6, 3.5);
    addPulse(trunks[1], '#7C4DEF', 0.6, 0.2, 4);
    outPaths.forEach((p, i) => addPulse(p, '#8B5CF6', 2.4, 1.3 + i * 0.34, 3));
    gsap.set(g, { opacity: 0 });

    // travelling pulses run only once the whole chain is built
    let pulsesOn = false;
    const setPulses = p => {
      if (p > 0.82 && !pulsesOn) { pulsesOn = true; gsap.to(g, { opacity: 1, duration: 0.3 }); pulses.play(); }
      else if (p <= 0.82 && pulsesOn) { pulsesOn = false; pulses.pause(); gsap.to(g, { opacity: 0, duration: 0.25 }); }
    };

    const stage = map.closest('.flow__stage') || section;

    // ── PHASE 1 reveals AS THE SECTION ENTERS (not pinned) — the build begins the
    //    moment the graph appears, so there is no blank wait before it pins. ──
    gsap.timeline({ scrollTrigger: {
      trigger: stage, start: 'top 82%', end: 'top top', scrub: 0.6, invalidateOnRefresh: true
    } })
      .to(L,       { opacity: 1, y: 0, scale: 1, stagger: 0.08, duration: 0.5, ease: 'back.out(1.5)' }, 0)
      .to(inPaths, { strokeDashoffset: 0, stagger: 0.07, duration: 0.55, ease: 'power2.inOut' }, 0.35)
      .to(jIn,     { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2)' }, '>-0.12');

    // PIN the section once it reaches the top: brain + launch build while locked, then release.
    const pinDist = () => '+=' + Math.round(Math.min(1500, Math.max(900, innerHeight * 1.2)));
    const tl = gsap.timeline({ scrollTrigger: {
      trigger: stage, start: 'top top', end: pinDist, scrub: 0.6,
      pin: true, anticipatePin: 1, invalidateOnRefresh: true,
      onUpdate: self => setPulses(self.progress),
      onLeaveBack: () => { pulsesOn = false; pulses.pause(); gsap.set(g, { opacity: 0 }); }
    } });
    // ── PHASE 2 · Connect flows down into the growthZ brain ──
    tl.addLabel('p2')
      .to(trunks[0], { strokeDashoffset: 0, duration: 0.5, ease: 'power2.inOut' }, 'p2')
      .to(card,      { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.4)' }, '>-0.1')
    // ── PHASE 3 · brain launches into every ad platform ──
      .addLabel('p3', '>+0.15')
      .to(trunks[1], { strokeDashoffset: 0, duration: 0.5, ease: 'power2.inOut' }, 'p3')
      .to(jOut,      { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2)' }, '>-0.1')
      .to(outPaths,  { strokeDashoffset: 0, stagger: 0.08, duration: 0.6, ease: 'power2.inOut' }, '>-0.05')
      .to(R,         { opacity: 1, y: 0, scale: 1, stagger: 0.1, duration: 0.5, ease: 'back.out(1.5)' }, '<0.2')
      .to({}, { duration: 0.4 }); // brief hold fully-built before unpinning
    gsap.to('.bcard__orb', { boxShadow: '0 0 0 12px rgba(91,69,255,.08), 0 0 80px 14px rgba(91,69,255,.55)', duration: 3, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  }

  /* ======================= PRODUCT EXPLORER ======================= */
  function initExplorer(staticMode = false) {
    const items = $$('.xitem'), demos = $$('.demo');
    if (!items.length) return;
    let current = 'genius', demoTl, playheadTw, isAnimating = false, queuedKey = null;

    const playDemo = key => {
      demoTl?.kill();
      playheadTw?.kill();
      const d = $(`.demo[data-demo="${key}"]`);
      if (staticMode) {
        $$('[data-count]', d).forEach(el => countUp(el));
        if (key === 'hawkeye') $('.ring__fg', d).style.strokeDashoffset = 14;
        return;
      }
      isAnimating = true;
      const tl = gsap.timeline({
        defaults: { ease: 'gz' },
        onComplete: () => {
          isAnimating = false;
          if (queuedKey && queuedKey !== current) {
            const nextKey = queuedKey;
            queuedKey = null;
            performSelect(nextKey);
          } else {
            queuedKey = null;
            runProg();
          }
        }
      });
      // Vertical faded page-turn entrance on the sticky right stage (explicit fromTo so re-runs always land at opacity: 1)
      tl.fromTo(d,
        { opacity: 0, y: 28, rotateX: -12, transformOrigin: '50% 0%', filter: 'blur(4px)' },
        { opacity: 1, y: 0, rotateX: 0, filter: 'blur(0px)', duration: 0.72 }, 0);
      tl.fromTo($$('.demo__head, .brief, .brief__chips', d), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.65, stagger: 0.05 }, 0.08);
      if (key === 'genius') {
        tl.fromTo($$('.scored li', d), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.65, stagger: 0.07 }, 0.22)
          .fromTo($$('.scored em i', d), { scaleX: 0 }, { scaleX: (i, el) => +getComputedStyle(el).getPropertyValue('--w') || 1, duration: 0.9, stagger: 0.07 }, 0.38);
      }
      if (key === 'rainbow') {
        tl.fromTo($$('.ad', d), { clipPath: 'inset(100% 0% 0% 0% round 14px)', y: 18 }, { clipPath: 'inset(0% 0% 0% 0% round 14px)', y: 0, duration: 0.95, stagger: 0.1, ease: 'gzio' }, 0.15)
          .fromTo($$('.ad b, .ad__cta', d), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.65, stagger: 0.05 }, 0.55);
      }
      if (key === 'opus') {
        const ph = $('.playhead', d), wave = $('.timeline__wave', d), pvid = $('.phone__video', d);
        pvid?.play().catch(() => {});
        tl.fromTo($$('.phone', d), { opacity: 0, y: 26, rotate: -3 }, { opacity: 1, y: 0, rotate: 0, duration: 0.85 }, 0.1)
          .fromTo($$('.seg', d), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.07 }, 0.22)
          .fromTo($$('.opus__list li', d), { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.6, stagger: 0.07 }, 0.35)
          .add(() => {
            playheadTw = gsap.fromTo(ph, { x: 0 }, { x: () => wave.clientWidth - 2, duration: 6, ease: 'none', repeat: -1 });
          }, 0.55);
      }
      if (key === 'wildcard') {
        const n = $('[data-count]', d);
        tl.fromTo($$('.split i', d), { scaleX: 0 }, { scaleX: 1, duration: 0.9, stagger: 0.07, ease: 'gzio' }, 0.18)
          .fromTo($$('.plan__rows li', d), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.06 }, 0.28)
          .add(() => countUp(n, 1.2), 0.15);
      }
      if (key === 'thrive') {
        tl.fromTo($$('.rules li', d), { opacity: 0, x: 20 }, { opacity: 1, x: 0, duration: 0.75, stagger: 0.09 }, 0.15)
          .fromTo($$('.log', d), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.75 }, 0.45);
      }
      if (key === 'hawkeye') {
        const fg = $('.ring__fg', d);
        tl.fromTo(fg, { strokeDashoffset: 100 }, { strokeDashoffset: 14, duration: 1.3, ease: 'gzio' }, 0.15)
          .add(() => countUp($('.ring__num [data-count]', d), 1.3), 0.15)
          .fromTo($$('.inputs li', d), { opacity: 0, x: 14 }, { opacity: 1, x: 0, duration: 0.65, stagger: 0.07 }, 0.28)
          .fromTo($$('.inputs em i', d), { scaleX: 0 }, { scaleX: (i, el) => +getComputedStyle(el).getPropertyValue('--w') || 1, duration: 0.9, stagger: 0.07 }, 0.4);
      }
      demoTl = tl;
    };

    let pending;
    const performSelect = (key, focus = false) => {
      if (key === current && !focus) return;
      const prev = $(`.demo[data-demo="${current}"]`);
      current = key;
      items.forEach(it => { const on = it.dataset.ex === key; it.classList.toggle('is-active', on); it.setAttribute('aria-selected', on); });
      if (staticMode) { demos.forEach(d => d.classList.toggle('is-active', d.dataset.demo === key)); playDemo(key); return; }
      progTw?.kill();
      pending?.kill();
      if (prev && prev.dataset.demo !== key) {
        gsap.to(prev, {
          opacity: 0, y: -24, rotateX: 12, transformOrigin: '50% 100%', filter: 'blur(4px)',
          duration: 0.42, ease: 'gzio', overwrite: true,
          onComplete: () => {
            if (prev.dataset.demo === current) return; // user came back mid-fade
            prev.classList.remove('is-active');
            gsap.set(prev, { clearProps: 'filter,transform,opacity' });
          }
        });
      }
      const next = $(`.demo[data-demo="${key}"]`);
      next.classList.add('is-active');
      gsap.set(next, { opacity: 0 });
      isAnimating = true;
      pending = gsap.delayedCall(0.18, () => playDemo(key));
    };

    // Gate transitions: never cut off the active service animation mid-flight
    const select = (key, focus = false) => {
      if (key === current && !focus) return;
      if (!staticMode && isAnimating && !focus) {
        queuedKey = key;
        return;
      }
      queuedKey = null;
      performSelect(key, focus);
    };

    // Auto-advance: 7 s per product after the on-state animation finishes.
    const progs = items.map(it => { const p = document.createElement('i'); p.className = 'xitem__prog'; it.appendChild(p); return p; });
    let auto = !staticMode && !compact(), inView = false, hovering = false, progTw;
    function runProg() {
      if (staticMode) return;
      progTw?.kill();
      const k = items.findIndex(it => it.dataset.ex === current);
      progs.forEach((p, j) => gsap.set(p, { scaleY: !auto && j === k ? 1 : 0 }));
      if (!auto || isAnimating) return;
      progTw = gsap.fromTo(progs[k], { scaleY: 0 }, {
        scaleY: 1, duration: 7, ease: 'none', paused: !inView || hovering,
        onComplete: () => select(items[(k + 1) % items.length].dataset.ex)
      });
    }
    const syncProg = () => progTw && (inView && !hovering ? progTw.resume() : progTw.pause());
    const stopAuto = () => { if (!auto) return; auto = false; runProg(); };

    items.forEach((it, i) => {
      it.addEventListener('click', () => { stopAuto(); select(it.dataset.ex); });
      it.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault(); stopAuto();
          const n = items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length];
          n.focus(); select(n.dataset.ex);
        }
      });
    });
    const pre = params.get('ex');
    let hasPlayedInitial = false;
    if (pre && $(`.demo[data-demo="${pre}"]`)) { auto = false; hasPlayedInitial = true; performSelect(pre, true); }
    if (staticMode) { playDemo(current); return; }

    const grid = $('.explorer__grid');
    grid.addEventListener('mouseenter', () => { hovering = true; syncProg(); });
    grid.addEventListener('mouseleave', () => { hovering = false; syncProg(); });
    grid.addEventListener('focusin', () => { hovering = true; syncProg(); });
    grid.addEventListener('focusout', () => { hovering = false; syncProg(); });
    ScrollTrigger.create({ trigger: '.explorer__grid', start: 'top 65%', end: 'bottom 35%', onToggle: s => { inView = s.isActive; syncProg(); } });
    ScrollTrigger.create({ trigger: '.explorer__stage', start: 'top 78%', once: true, onEnter: () => { if (!hasPlayedInitial) { hasPlayedInitial = true; playDemo(current); } } });

    // Desktop scroll-driven left column: vertical faded page-turn on product tabs
    // while right stage stays sticky and switches only once active animation completes.
    if (!compact()) {
      const updatePageTurn = () => {
        const focalY = innerHeight * 0.45;
        const span = innerHeight * 0.44;
        items.forEach(it => {
          const r = it.getBoundingClientRect();
          const centerY = r.top + r.height * 0.5;
          const d = Math.max(-1, Math.min(1, (centerY - focalY) / span));
          const absD = Math.abs(d);
          const active = it.classList.contains('is-active');
          const rot = active ? -d * 5 : -d * 18;
          const op = active ? Math.max(0.92, 1 - absD * 0.12) : Math.max(0.32, 1 - absD * 0.65);
          const sc = active ? 1 : 1 - absD * 0.045;
          gsap.set(it, {
            rotateX: rot,
            opacity: op,
            scale: sc,
            y: d * 10,
            transformOrigin: d >= 0 ? '50% 0%' : '50% 100%'
          });
        });
      };

      ScrollTrigger.create({
        trigger: '.explorer__list',
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: updatePageTurn
      });

      items.forEach(it => {
        ScrollTrigger.create({
          trigger: it,
          start: 'top 52%',
          end: 'bottom 42%',
          onEnter: () => select(it.dataset.ex),
          onEnterBack: () => select(it.dataset.ex)
        });
      });

      updatePageTurn();
    } else {
      gsap.from('.xitem', { opacity: 0, y: 20, duration: 0.9, stagger: 0.06, scrollTrigger: { trigger: '.explorer__list', start: 'top 84%', once: true } });
    }
    gsap.from('.stage', { opacity: 0, y: 40, scale: 0.98, duration: 1.1, scrollTrigger: { trigger: '.explorer__stage', start: 'top 85%', once: true } });
  }

  /* ======================= RAINBOW + OPUS ======================= */
  function initCreative() {
    const typePrompt = el => {
      const text = el.dataset.prompt, o = { n: 0 };
      return gsap.to(o, { n: text.length, duration: text.length * 0.035, ease: 'none', onUpdate: () => (el.textContent = text.slice(0, Math.round(o.n))) });
    };
    // Rainbow: prompt types, then every size reveals
    const img = $('.gen--image');
    if (img) {
      const ads = $$('.gen__out--img .ad', img);
      gsap.set(ads, { clipPath: 'inset(100% 0% 0% 0% round 14px)' });
      ScrollTrigger.create({ trigger: img, start: 'top 70%', once: true, onEnter: () => {
        const tl = gsap.timeline({ delay: 0.4 });
        tl.add(typePrompt($('.prompt__text', img)))
          .to($('.prompt__go', img), { scale: 0.9, duration: 0.15, yoyo: true, repeat: 1, ease: 'power2.out' })
          .to(ads, { clipPath: 'inset(0% 0% 0% 0% round 14px)', duration: 1.3, stagger: 0.14, ease: 'gzio' }, '+=0.1')
          .from($$('.ad b', img), { opacity: 0, y: 14, duration: 0.8, stagger: 0.08 }, '-=0.9');
      } });
    }
    // Opus: prompt types, then a looping video reel with captions
    const vid = $('.gen--video');
    if (vid) {
      const frames = $$('.rf', vid), bar = $('.reel__bar i', vid), videoEl = $('.reel__video', vid);
      const reel = gsap.timeline({ paused: true, repeat: -1, defaults: { ease: 'gz' } });
      reel.set(bar, { scaleX: 0 })
        .to(bar, { scaleX: 1, duration: 8, ease: 'none' }, 0)
        .fromTo(frames[0], { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.9 }, 0.1).to(frames[0], { opacity: 0, y: -12, duration: 0.6 }, 2.4)
        .fromTo(frames[1], { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.9 }, 2.7).to(frames[1], { opacity: 0, y: -12, duration: 0.6 }, 5.0)
        .fromTo(frames[2], { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.9 }, 5.3).to(frames[2], { opacity: 0, duration: 0.5 }, 7.5);
      ScrollTrigger.create({ trigger: vid, start: 'top 70%', end: 'bottom top',
        onEnter: () => { videoEl?.play().catch(() => {}); gsap.timeline({ delay: 0.6 }).add(typePrompt($('.prompt__text', vid))).add(() => reel.play(), '+=0.2'); },
        onLeave: () => { reel.pause(); videoEl?.pause(); },
        onEnterBack: () => { videoEl?.play().catch(() => {}); if (reel.progress() > 0) reel.play(); },
        onLeaveBack: () => { reel.pause(); videoEl?.pause(); } });
      gsap.from($$('.reel-chip', vid), { opacity: 0, y: 10, duration: 0.9, stagger: 0.08, scrollTrigger: { trigger: vid, start: 'top 65%', once: true } });
    }
  }

  /* ======================= BEFORE / AFTER ======================= */
  function initWeek() {
    const tl = $('[data-timeline]'); if (!tl) return;
    const lis = $$('li', tl);
    gsap.fromTo(tl, { '--p': 0 }, { '--p': 1, ease: 'none', scrollTrigger: { trigger: tl, start: 'top 75%', end: 'bottom 55%', scrub: 1,
      onUpdate: s => lis.forEach((li, i) => li.classList.toggle('is-lit', s.progress >= i / (lis.length - 1) - 0.02)) } });
    gsap.from(lis, { opacity: 0, x: 20, duration: 1, stagger: 0.1, scrollTrigger: { trigger: tl, start: 'top 82%', once: true } });
    gsap.from('.tasks li', { opacity: 0, x: -20, duration: 1, stagger: 0.08, scrollTrigger: { trigger: '.tasks', start: 'top 82%', once: true } });
  }

  /* ======================= SOLUTIONS ======================= */
  function initSolutions(staticMode = false) {
    const wrap = $('[data-segtabs]'); if (!wrap) return;
    const btns = $$('button', wrap), ind = $('.seg-tabs__ind', wrap);
    const place = (b, animate) => {
      const props = { x: b.offsetLeft, width: b.offsetWidth };
      animate && !staticMode ? gsap.to(ind, { ...props, duration: 0.55, ease: 'gzio' }) : gsap.set(ind, props);
    };
    let cur = 'industry';
    const show = (key, animate = true) => {
      if (key === cur && animate) return;
      const btn = btns.find(b => b.dataset.sol === key);
      btns.forEach(b => { const on = b === btn; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on); });
      place(btn, animate);
      const prev = $(`[data-solset="${cur}"]`), next = $(`[data-solset="${key}"]`);
      cur = key;
      if (staticMode || !animate) { $$('.sol-set').forEach(s => s.classList.toggle('is-on', s === next)); return; }
      // cards have a CSS transform transition for hover; switch it off while GSAP moves them
      gsap.killTweensOf($$('.sol'));
      gsap.to($$('.sol', prev), { opacity: 0, y: -12, duration: 0.3, stagger: 0.03, ease: 'gz', transition: 'none', onComplete: () => {
        prev.classList.remove('is-on'); gsap.set($$('.sol', prev), { clearProps: 'opacity,transform,transition' });
        next.classList.add('is-on');
        gsap.fromTo($$('.sol', next), { opacity: 0, y: 30, transition: 'none' }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.07, ease: 'gz', clearProps: 'opacity,transform,transition' });
      } });
    };
    btns.forEach(b => b.addEventListener('click', () => show(b.dataset.sol)));
    requestAnimationFrame(() => place(btns[0], false));
    addEventListener('resize', () => place(btns.find(b => b.classList.contains('is-on')), false));
    if (params.get('sol')) show(params.get('sol'), false);
    // spotlight that trails the pointer inside each card (decorative, fine pointers only)
    if (fine && !staticMode) $$('.sol').forEach(card => {
      const glow = document.createElement('i'); glow.className = 'sol__glow'; card.prepend(glow);
      const gx = gsap.quickTo(glow, 'x', { duration: 0.7, ease: 'power3.out' }), gy = gsap.quickTo(glow, 'y', { duration: 0.7, ease: 'power3.out' });
      card.addEventListener('pointerenter', e => { const r = card.getBoundingClientRect(); gsap.set(glow, { x: e.clientX - r.left, y: e.clientY - r.top }); });
      card.addEventListener('pointermove', e => { const r = card.getBoundingClientRect(); gx(e.clientX - r.left); gy(e.clientY - r.top); });
    });
    if (!staticMode) gsap.fromTo('[data-solset="industry"] .sol', { opacity: 0, y: 50, transition: 'none' }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.09, clearProps: 'opacity,transform,transition', scrollTrigger: { trigger: '.sol-viewport', start: 'top 85%', once: true } });
  }

  /* ======================= RESULTS (6 s auto-rotate) ======================= */
  function initStories(staticMode = false) {
    const tabs = $$('[data-story]'), panels = $$('[data-storypanel]');
    if (!tabs.length) return;
    let cur = 0, prog, inView = false, paused = false;
    const go = (i, animate = true) => {
      const prev = panels[cur]; cur = i;
      tabs.forEach((t, k) => { t.classList.toggle('is-on', k === i); t.setAttribute('aria-selected', k === i); });
      $$('.story-tabs__bar i').forEach(b => gsap.set(b, { scaleX: 0 }));
      const next = panels[i];
      if (staticMode || !animate) { panels.forEach(p => p.classList.toggle('is-on', p === next)); }
      else {
        if (prev !== next) gsap.to(prev, { opacity: 0, duration: 0.45, ease: 'gz', onComplete: () => { prev.classList.remove('is-on'); gsap.set(prev, { clearProps: 'opacity' }); } });
        next.classList.add('is-on');
        const tl = gsap.timeline({ defaults: { ease: 'gz' } });
        tl.fromTo(next, { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0.15)
          .from($('.story__metric', next), { yPercent: 40, opacity: 0, duration: 1.1 }, 0.2)
          .from($$('.story__mlabel, blockquote, .story__who', next), { y: 18, opacity: 0, duration: 0.9, stagger: 0.07 }, 0.3)
          .from($$('.mtile', next), { y: 30, opacity: 0, duration: 1, stagger: 0.08 }, 0.3);
      }
      runProgress();
    };
    const runProgress = () => {
      prog?.kill();
      if (staticMode || compact()) return;
      const bar = $('.story-tabs__bar i', tabs[cur]);
      prog = gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 6, ease: 'none', paused: !inView || paused, onComplete: () => go((cur + 1) % tabs.length) });
    };
    tabs.forEach((t, i) => t.addEventListener('click', () => go(i)));
    const sec = $('.results');
    const pause = v => { paused = v; if (!prog) return; v || !inView ? prog.pause() : prog.resume(); };
    sec.addEventListener('mouseenter', () => pause(true)); sec.addEventListener('mouseleave', () => pause(false));
    sec.addEventListener('focusin', () => pause(true)); sec.addEventListener('focusout', () => pause(false));
    if (!staticMode) ScrollTrigger.create({ trigger: sec, start: 'top 60%', end: 'bottom 30%', onToggle: s => { inView = s.isActive; pause(paused); } });
    const r = params.get('r');
    go(r ? +r : 0, false);
  }

  /* ======================= CONNECTOR BELTS ======================= */
  function initBelts() {
    // One smoothed speed for both belts, updated per frame instead of a new tween
    // per scroll event: scroll speed adds up to 4×, scroll direction steers them
    // (they glide through zero when you reverse), hover eases a belt to a stop.
    const belts = $$('.belt').map(belt => {
      const track = $('.belt__track', belt), dir = +belt.dataset.belt;
      [...track.children].forEach(c => track.appendChild(c.cloneNode(true)));
      const half = track.scrollWidth / 2;
      const tw = gsap.fromTo(track, { x: dir > 0 ? 0 : -half }, { x: dir > 0 ? -half : 0, duration: 40, ease: 'none', repeat: -1 });
      tw.totalTime(tw.duration() * 500); // headroom so reversing never hits time 0
      const b = { tw, hover: 1 };
      if (fine) {
        belt.addEventListener('mouseenter', () => gsap.to(b, { hover: 0, duration: 0.9, ease: 'gz', overwrite: true }));
        belt.addEventListener('mouseleave', () => gsap.to(b, { hover: 1, duration: 0.9, ease: 'gz', overwrite: true }));
      }
      return b;
    });
    let vel = 0, sign = 1, speed = 1;
    if (lenis) lenis.on('scroll', e => { vel = e.velocity; if (e.direction) sign = e.direction; });
    gsap.ticker.add(() => {
      const target = lenis ? sign * (1 + Math.min(Math.abs(vel) * 0.06, 3)) : 1;
      speed += (target - speed) * 0.05;
      vel *= 0.92;
      belts.forEach(b => b.tw.timeScale(speed * b.hover));
    });
  }

  /* ======================= FAQ ======================= */
  function initAccordion(staticMode = false) {
    $$('[data-acc] .acc__item').forEach(item => {
      const q = $('.acc__q', item), a = $('.acc__a', item);
      if (!item.classList.contains('is-open')) gsap.set(a, { height: 0 });
      q.addEventListener('click', () => {
        const open = !item.classList.contains('is-open');
        item.classList.toggle('is-open', open); q.setAttribute('aria-expanded', open);
        if (staticMode) { gsap.set(a, { height: open ? 'auto' : 0 }); return; }
        open
          ? gsap.fromTo(a, { height: 0 }, { height: 'auto', duration: 0.7, ease: 'gz', onComplete: () => ScrollTrigger.refresh() })
          : gsap.to(a, { height: 0, duration: 0.5, ease: 'gzio', onComplete: () => ScrollTrigger.refresh() });
        if (open) gsap.fromTo($('p', a), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.7, delay: 0.1 });
      });
    });
  }

  /* ======================= CTA + FOOTER ======================= */
  function initCTA() {
    gsap.utils.toArray('.orb').forEach((o, i) => {
      gsap.to(o, { y: (i % 2 ? -1 : 1) * 30, x: (i % 2 ? 1 : -1) * 20, duration: 6 + i * 1.5, repeat: -1, yoyo: true, ease: 'sine.inOut' });
      gsap.fromTo(o, { yPercent: 30 * (i + 1) }, { yPercent: -30 * (i + 1), ease: 'none', scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'bottom top', scrub: 1.4 } });
    });
    gsap.from('.cta__form, .cta__ticks', { opacity: 0, y: 30, duration: 1.2, stagger: 0.1, scrollTrigger: { trigger: '.cta__inner', start: 'top 75%', once: true } });
  }
  function initFooter() {
    initFooterGlobe(false);
    gsap.from('.footer__cols > div', { opacity: 0, y: 30, duration: 1.1, stagger: 0.07, scrollTrigger: { trigger: '.footer__cols', start: 'top 88%', once: true } });
  }

  /* ======================= FOOTER PIXELATED DEPLOYMENT GLOBE ======================= */
  function initFooterGlobe(staticMode = false) {
    const wrap = $('[data-globe]'); if (!wrap) return;
    const canvas = $('.globe__canvas', wrap), nodesWrap = $('.globe__nodes', wrap);
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !nodesWrap) return;

    // Approximate world continent landmass mask (lat, lon in degrees) for pixelated globe
    const LAND = [
      // North America
      [50, -108, 22, 34], [38, -96, 14, 24], [60, -142, 10, 18], [22, -102, 10, 11],
      // Greenland
      [72, -42, 10, 16],
      // South America
      [-8, -60, 18, 16], [-26, -60, 18, 11], [-44, -69, 12, 6],
      // Europe & UK
      [50, 14, 13, 22], [62, 16, 10, 14], [54, -2, 6, 5], [42, -3, 6, 7],
      // Africa
      [18, 12, 16, 26], [-8, 24, 18, 15], [-26, 24, 10, 10],
      // Middle East & Russia / Asia
      [26, 46, 11, 14], [58, 72, 16, 42], [64, 124, 13, 34], [38, 96, 16, 28],
      [21, 79, 13, 10], [16, 103, 10, 10], [36, 138, 8, 6],
      // SE Asia & Australia
      [-2, 114, 6, 14], [-25, 134, 13, 20]
    ];
    const isLand = (lat, lon) => {
      for (let i = 0; i < LAND.length; i++) {
        const [clat, clon, rlat, rlon] = LAND[i];
        const dy = (lat - clat) / rlat, dx = (lon - clon) / rlon;
        if (dx * dx + dy * dy <= 1) return true;
      }
      return false;
    };

    // Precompute pixelated sphere grid (even spacing across latitudes)
    const pts = [];
    for (let lat = -68; lat <= 78; lat += 4.5) {
      const cosLat = Math.max(0.22, Math.cos(lat * Math.PI / 180));
      const step = 4.6 / cosLat;
      for (let lon = -180; lon < 180; lon += step) {
        const land = isLand(lat, lon);
        pts.push({
          lat: lat * Math.PI / 180,
          lon: lon * Math.PI / 180,
          land,
          phase: ((lat * 7 + lon * 3) % 360) * Math.PI / 180
        });
      }
    }

    // 42 country-coded ad creatives evenly distributed across 3 latitude bands
    // so 12–16+ tiles are continuously visible across the dome at every instant
    const MEDIA_POOL = [
      { type: 'img', src: 'assets/creatives/ad-sneaker.jpg' },
      { type: 'img', src: 'assets/creatives/ad-tech.jpg' },
      { type: 'video', src: 'assets/creatives/lume-reel.mp4', poster: 'assets/creatives/lume-1x1.jpg' },
      { type: 'img', src: 'assets/creatives/ad-beverage.jpg' },
      { type: 'img', src: 'assets/creatives/ad-travel.jpg' },
      { type: 'img', src: 'assets/creatives/lume-1x1.jpg' }
    ];
    const CODES = ['US','CA','UK','DE','FR','IN','AE','SG','JP','KR','AU','BR','NL','ES','IT','SE','MX','NZ','CH','ID','PL','IE','SA','TH','NO','DK','AT','BE','PT','FI','CZ','TR','VN','PH','MY','CL','CO','ZA','EG','QA','HK','TW'];
    const HUBS = [];
    const BANDS = [
      { lat: 50, count: 22, lonOffset: 0 },
      { lat: 41, count: 22, lonOffset: 8 },
      { lat: 32, count: 22, lonOffset: 4 }
    ];
    let hubIdx = 0;
    BANDS.forEach((b, bi) => {
      for (let k = 0; k < b.count; k++) {
        const lon = -180 + (k * 360 / b.count) + b.lonOffset;
        const latJitter = ((k % 3) - 1) * 2.2;
        const m = MEDIA_POOL[(hubIdx + bi) % MEDIA_POOL.length];
        HUBS.push({
          code: CODES[hubIdx % CODES.length],
          lat: b.lat + latJitter,
          lon,
          ...m
        });
        hubIdx++;
      }
    });

    nodesWrap.innerHTML = '';
    const videos = [];
    const hubNodes = HUBS.map((h, idx) => {
      const el = document.createElement('div');
      el.className = 'gnode' + (h.type === 'video' ? ' gnode--video' : '');
      const media = document.createElement('div');
      media.className = 'gnode__media';
      if (h.type === 'video' && !staticMode) {
        const v = document.createElement('video');
        v.src = h.src; v.poster = h.poster;
        v.autoplay = true; v.loop = true; v.muted = true; v.playsInline = true;
        media.appendChild(v);
        videos.push(v);
        const live = document.createElement('i'); live.className = 'gnode__live';
        media.appendChild(live);
      } else {
        const img = document.createElement('img');
        img.src = h.type === 'video' ? h.poster : h.src;
        img.alt = '';
        img.loading = 'lazy';
        media.appendChild(img);
      }
      const tag = document.createElement('span');
      tag.className = 'gnode__tag';
      tag.textContent = h.code;
      el.appendChild(media);
      el.appendChild(tag);
      nodesWrap.appendChild(el);
      return {
        ...h,
        latR: h.lat * Math.PI / 180,
        lonR: h.lon * Math.PI / 180,
        pulseOffset: idx * 0.55,
        el
      };
    });

    let W = 0, H = 0, dpr = 1, R = 980, cx = 0, cy = 0;
    const tiltX = -0.45;
    const cosT = Math.cos(tiltX), sinT = Math.sin(tiltX);

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      W = Math.max(320, r.width);
      H = Math.max(190, r.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Wide, sweeping horizon dome matching the reference screenshot proportions
      R = Math.max(W * 0.86, H * 3.1);
      cx = W * 0.5;
      cy = H + R - H * 0.86;
    };
    resize();
    addEventListener('resize', resize);

    const project = (latR, lonR, rotY) => {
      const lon = lonR + rotY;
      const cosLat = Math.cos(latR);
      const x0 = cosLat * Math.sin(lon);
      const y0 = Math.sin(latR);
      const z0 = cosLat * Math.cos(lon);
      const y = y0 * cosT - z0 * sinT;
      const z = y0 * sinT + z0 * cosT;
      return { x: cx + x0 * R, y: cy - y * R, z, nx: x0, ny: y };
    };

    let rotY = 0.35, lastT = 0, rafId = 0, visible = false;

    const draw = now => {
      const dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0.016;
      lastT = now;
      if (!staticMode) rotY += dt * 0.14; // smooth, calm rotation pace
      const tSec = now * 0.001;

      ctx.clearRect(0, 0, W, H);

      // Subtle horizon rim arc of the globe dome
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, Math.PI, Math.PI * 2);
      const rim = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy - R);
      rim.addColorStop(0, 'rgba(91,69,255,0)');
      rim.addColorStop(0.25, 'rgba(91,135,255,0.22)');
      rim.addColorStop(0.5, 'rgba(161,94,255,0.34)');
      rim.addColorStop(0.75, 'rgba(91,135,255,0.22)');
      rim.addColorStop(1, 'rgba(91,69,255,0)');
      ctx.strokeStyle = rim;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();

      // Pixelated globe surface (crisp square pixels for ocean grid & landmasses)
      for (let i = 0; i < pts.length; i++) {
        const pt = pts[i];
        const p = project(pt.lat, pt.lon, rotY);
        if (p.z <= 0.02 || p.y < -8 || p.y > H + 8 || p.x < -8 || p.x > W + 8) continue;
        const depth = Math.pow(p.z, 0.7);
        if (pt.land) {
          const sz = Math.round(2.6 + depth * 2.1);
          const shimmer = 0.78 + 0.22 * Math.sin(tSec * 1.4 + pt.phase);
          const a = Math.min(0.9, (0.28 + depth * 0.58) * shimmer);
          // Alternate subtle cool-blue & brand-violet pixels
          ctx.fillStyle = ((i & 3) === 0)
            ? `rgba(176,144,255,${a.toFixed(3)})`
            : `rgba(142,182,255,${a.toFixed(3)})`;
          ctx.fillRect(Math.round(p.x - sz * 0.5), Math.round(p.y - sz * 0.5), sz, sz);
        } else {
          const sz = 2;
          const a = 0.06 + depth * 0.14;
          ctx.fillStyle = `rgba(120,145,215,${a.toFixed(3)})`;
          ctx.fillRect(Math.round(p.x - 1), Math.round(p.y - 1), sz, sz);
        }
      }

      // Project country creative hubs
      const projectedHubs = [];
      const logoClearX = Math.min(W * 0.16, 130);
      const logoClearY = 104;

      for (let i = 0; i < hubNodes.length; i++) {
        const h = hubNodes[i];
        const p = project(h.latR, h.lonR, rotY);
        const onDome = p.z > 0.1 && p.y > 26 && p.y < H + 6 && p.x > 20 && p.x < W - 20;
        if (!onDome) {
          h.el.style.opacity = '0';
          h.el.style.visibility = 'hidden';
          continue;
        }
        projectedHubs.push({ h, p });

        // Pixelated deployment ping ring radiating from country coordinate
        if (!staticMode) {
          const cycle = (tSec * 0.45 + h.pulseOffset) % 1;
          const pr = 10 + cycle * 26;
          const pa = (1 - cycle) * 0.48 * p.z;
          ctx.strokeStyle = h.type === 'video'
            ? `rgba(180,126,255,${pa.toFixed(3)})`
            : `rgba(115,170,255,${pa.toFixed(3)})`;
          ctx.lineWidth = 1.25;
          ctx.strokeRect(Math.round(p.x - pr * 0.5), Math.round(p.y - pr * 0.5), Math.round(pr), Math.round(pr));
        }

        const edgeFade = Math.min(1, (p.z - 0.1) / 0.22);
        const bottomFade = Math.min(1, Math.max(0.35, (H - p.y + 12) / 30));
        let op = Math.min(edgeFade, bottomFade);
        // Gently soften only if passing right behind the top-inner growthZ logo
        if (Math.abs(p.x - cx) < logoClearX && p.y < logoClearY) op *= 0.25;
        const sc = 0.78 + p.z * 0.26;

        h.el.style.visibility = 'visible';
        h.el.style.opacity = op.toFixed(3);
        h.el.style.zIndex = String(Math.round(10 + p.z * 20));
        h.el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${sc.toFixed(3)})`;
      }

      // Faint deployment network arcs connecting nearby visible countries
      ctx.save();
      ctx.lineWidth = 1;
      for (let i = 0; i < projectedHubs.length; i++) {
        for (let j = i + 1; j < projectedHubs.length; j++) {
          const a = projectedHubs[i].p, b = projectedHubs[j].p;
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist > 70 && dist < 340) {
            const alpha = (1 - dist / 340) * 0.26 * Math.min(a.z, b.z);
            const mx = (a.x + b.x) * 0.5;
            const my = (a.y + b.y) * 0.5 - dist * 0.16;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.quadraticCurveTo(mx, my, b.x, b.y);
            ctx.strokeStyle = `rgba(145,175,255,${alpha.toFixed(3)})`;
            ctx.stroke();
          }
        }
      }
      ctx.restore();

      if (!staticMode && visible) rafId = requestAnimationFrame(draw);
    };

    if (staticMode) {
      draw(0);
      addEventListener('resize', () => draw(0));
      return;
    }

    const start = () => {
      if (visible) return;
      visible = true;
      lastT = 0;
      videos.forEach(v => v.play().catch(() => {}));
      rafId = requestAnimationFrame(draw);
    };
    const stop = () => {
      visible = false;
      cancelAnimationFrame(rafId);
      videos.forEach(v => v.pause());
    };

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => {
        entries[0].isIntersecting ? start() : stop();
      }, { rootMargin: '120px 0px' }).observe(wrap);
    } else {
      start();
    }
  }
})();
