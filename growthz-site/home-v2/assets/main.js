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
    if (reduced) { el.textContent = fmt(target, el); return; }
    const o = { v: 0 };
    return gsap.to(o, { v: target, duration: dur, delay, ease: 'power3.out', onUpdate: () => (el.textContent = fmt(o.v, el)) });
  };

  /* ---------- reduced motion: final states, fades only ---------- */
  if (reduced) {
    document.documentElement.classList.add('reduced');
    document.body.classList.remove('is-loading');
    $('.loader')?.remove();
    $$('[data-count]').forEach(el => countUp(el));
    $$('[data-type],[data-prompt]').forEach(el => (el.textContent = el.dataset.type || el.dataset.prompt));
    $$('.caret').forEach(c => c.remove());
    $$('.ring__fg').forEach(r => (r.style.strokeDashoffset = 14));
    $$('.rf1').forEach(r => (r.style.opacity = 1));
    initNav(); initMega(); initExplorer(true); initSolutions(true); initStories(true); initAccordion(true);
    $$('.belt__track').forEach(t => t.parentElement.style.overflowX = 'auto');
    return;
  }

  /* ---------- Lenis smooth scroll, driven by GSAP's ticker ---------- */
  const lenis = new Lenis({ lerp: 0.075, wheelMultiplier: 0.9, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length > 1 && $(id)) { e.preventDefault(); lenis.scrollTo(id, { offset: -40, duration: 1.6, easing: t => 1 - Math.pow(1 - t, 4) }); }
  }));

  /* ---------- boot: wait for fonts so SplitText measures real lines ---------- */
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  fontsReady.then(() => {
    initNav(); initMega(); initMagnetic();
    prepareSplits();
    runLoader().then(() => { heroIntro(); lenis.start(); });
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
      const num = $('.loader__num'), path = $('.loader__z path'), o = { v: 0 };
      const tl = gsap.timeline({ onComplete: () => { L.remove(); document.body.classList.remove('is-loading'); } });
      tl.to(path, { strokeDashoffset: 0, duration: 1.3, ease: 'gzio' }, 0)
        .to(o, { v: 100, duration: 1.3, ease: 'power2.inOut', onUpdate: () => (num.textContent = Math.round(o.v)) }, 0)
        .to('.loader__inner', { opacity: 0, y: -16, duration: 0.6, ease: 'gz' }, 1.45)
        .to('.loader__panel', { scaleY: 0, duration: 1.1, ease: 'gzio' }, 1.55)
        .add(resolve, 1.85);
    });
  }

  /* ======================= SPLITS ======================= */
  let heroSplits = [];
  function prepareSplits() {
    heroSplits = $$('[data-split]').map(el => SplitText.create(el, { type: 'words', mask: 'words', wordsClass: 'sw' }));
    gsap.set(heroSplits.flatMap(s => s.words), { yPercent: 115 });
    gsap.set('[data-hero-in]', { opacity: 0, y: 24 });
    gsap.set('.rotator', { opacity: 0, width: $('.rotator__word').offsetWidth });
    gsap.set('[data-window]', { opacity: 0, y: 140, rotateX: 26, scale: 0.94 });
    gsap.set('.float', { opacity: 0, y: 60, scale: 0.96 });
    gsap.set('.bars__plot span', { scaleY: 0 });
    gsap.set('.channels em i', { scaleX: 0 });
  }

  /* ======================= HERO ======================= */
  function heroIntro() {
    const tl = gsap.timeline({ defaults: { ease: 'gz' } });
    tl.from('.hero__horizon', { y: 160, opacity: 0, duration: 2.4 }, 0)
      .to('.hero__chip', { opacity: 1, y: 0, duration: 1 }, 0.1)
      .to(heroSplits[0].words, { yPercent: 0, duration: 1.3, stagger: 0.06 }, 0.2)
      .to(heroSplits[1].words, { yPercent: 0, duration: 1.3, stagger: 0.06 }, 0.42)
      .fromTo('.rotator', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1.2 }, 0.6)
      .to('.hero__sub', { opacity: 1, y: 0, duration: 1.1 }, 0.75)
      .to('.hero__actions', { opacity: 1, y: 0, duration: 1.1 }, 0.85)
      .to('.hero__trust', { opacity: 1, y: 0, duration: 1.1 }, 0.95)
      .to('[data-window]', { opacity: 1, y: 0, rotateX: 12, scale: 1, duration: 1.8, ease: 'gz' }, 0.7)
      .to('.bars__plot span', { scaleY: (i, el) => +getComputedStyle(el).getPropertyValue('--h'), duration: 1.4, stagger: 0.06 }, 1.3)
      .to('.channels em i', { scaleX: (i, el) => +getComputedStyle(el).getPropertyValue('--w'), duration: 1.4, stagger: 0.08 }, 1.4)
      .to('.float', { opacity: 1, y: 0, scale: 1, duration: 1.3, stagger: 0.12 }, 1.35)
      .add(() => { $$('.kpi [data-count]').forEach((el, i) => countUp(el, 2, i * 0.1)); }, 1.3)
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
        .to(rot, { width: inn.offsetWidth, duration: 1.1, ease: 'gzio' }, 0);
    };
    let timer = setInterval(step, 3000);
    document.addEventListener('visibilitychange', () => { clearInterval(timer); if (!document.hidden) timer = setInterval(step, 3000); });
    addEventListener('resize', () => gsap.set(rot, { width: words[i].offsetWidth }));
  }

  // Depth on the hero: cards drift against the pointer at different distances,
  // the product window turns a few degrees. Fine pointers only.
  function initHeroPointer() {
    if (!fine) return;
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
    // fromTo + immediateRender:false so the scrub starts from the 12° the intro
    // lands on, not the 26° pre-intro state (was snapping on first scroll)
    gsap.fromTo('[data-window]', { rotateX: 12 }, {
      rotateX: 0, ease: 'none', immediateRender: false,
      scrollTrigger: { trigger: '.hero__stage', start: 'top 85%', end: 'top 25%', scrub: 1.2 }
    });
    // floating cards drift at different depths
    $$('[data-float]').forEach(f => gsap.to(f, {
      yPercent: +f.dataset.float, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1.4 }
    }));
    gsap.to('.hero__copy', { y: -80, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '45% top', scrub: 1 } });
    // parallax the arc's children so it never fights the intro's y on .hero__horizon
    gsap.to('.horizon__arc, .horizon__glow', { y: -120, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1.2 } });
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
      nav.classList.add('menu-open', 'is-solid'); nav.classList.remove('is-hidden');
      triggers.forEach(t => t.setAttribute('aria-expanded', t.dataset.menu === key));
      panels.forEach(p => p.classList.toggle('is-open', p.dataset.panel === key));
    };
    const close = () => {
      openKey = null;
      nav.classList.remove('menu-open');
      triggers.forEach(t => t.setAttribute('aria-expanded', 'false'));
      panels.forEach(p => p.classList.remove('is-open'));
      nav.classList.toggle('is-solid', scrollY > 40);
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
      const s = SplitText.create(el, { type: 'lines', mask: 'lines', autoSplit: true,
        onSplit: self => gsap.from(self.lines, { yPercent: 110, rotate: 2.5, transformOrigin: '0% 100%', duration: 1.4, stagger: 0.1, ease: 'gz',
          scrollTrigger: { trigger: el, start: 'top 86%', once: true } }) });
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
    const map = $('[data-flowmap]'); if (!map || mobile()) {
      if (map) gsap.from($$('.fnode, .core', map), { opacity: 0, y: 24, stagger: 0.06, duration: 1, scrollTrigger: { trigger: map, start: 'top 85%', once: true } });
      return;
    }
    const inPaths = $$('.flow-in path', map), outPaths = $$('.flow-out path', map);
    [...inPaths, ...outPaths].forEach(p => { const l = p.getTotalLength(); gsap.set(p, { strokeDasharray: l, strokeDashoffset: l }); });
    const L = $$('.fnode--l', map), R = $$('.fnode--r', map), core = $('.core', map);
    gsap.set([...L, ...R], { opacity: 0.25 });
    gsap.set(core, { opacity: 0.3, scale: 0.86 });

    const tl = gsap.timeline({ scrollTrigger: { trigger: map, start: 'top 72%', end: 'center 42%', scrub: 1.4 } });
    tl.to(L, { opacity: 1, x: 0, stagger: 0.08, duration: 0.4, ease: 'none' }, 0)
      .to(inPaths, { strokeDashoffset: 0, stagger: 0.08, duration: 0.6, ease: 'none' }, 0.1)
      .to(core, { opacity: 1, scale: 1, duration: 0.5, ease: 'none' }, 0.6)
      .to(outPaths, { strokeDashoffset: 0, stagger: 0.08, duration: 0.6, ease: 'none' }, 0.95)
      .to(R, { opacity: 1, stagger: 0.08, duration: 0.4, ease: 'none' }, 1.2);

    // node glow follows scroll progress
    ScrollTrigger.create({ trigger: map, start: 'top 72%', end: 'center 42%', onUpdate: s => {
      L.forEach((n, i) => n.classList.toggle('is-lit', s.progress > 0.05 + i * 0.06));
      R.forEach((n, i) => n.classList.toggle('is-lit', s.progress > 0.72 + i * 0.05));
    } });

    // travelling pulses: products → brain → channels (constant motion = linear)
    const g = $('.flow-pulses', map), NS = 'http://www.w3.org/2000/svg';
    const pulses = gsap.timeline({ paused: true, repeat: -1 });
    // each pulse fades in after leaving its node and out before arriving, so nothing pops
    const fade = { keyframes: { '0%': { opacity: 0 }, '14%': { opacity: 1 }, '84%': { opacity: 1 }, '100%': { opacity: 0 } } };
    const addPulse = (p, fill, dur, delay) => {
      const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', 3.5); c.setAttribute('fill', fill); c.setAttribute('opacity', 0); g.appendChild(c);
      pulses.to(c, { motionPath: { path: p, align: p, alignOrigin: [0.5, 0.5] }, duration: dur, ease: 'none', repeat: -1, delay }, 0)
            .to(c, { ...fade, duration: dur, ease: 'none', repeat: -1, delay }, 0);
    };
    inPaths.forEach((p, i) => addPulse(p, '#C9D4FF', 2.6, i * 0.42));
    outPaths.forEach((p, i) => addPulse(p, '#E2C9FF', 2.4, 1.3 + i * 0.5));
    gsap.set(g, { opacity: 0 });
    ScrollTrigger.create({ trigger: map, start: 'center 60%', end: 'bottom top',
      onEnter: () => { gsap.to(g, { opacity: 1, duration: 1 }); pulses.play(); }, onLeave: () => pulses.pause(),
      onEnterBack: () => pulses.play(), onLeaveBack: () => { pulses.pause(); gsap.to(g, { opacity: 0, duration: 0.4 }); } });
    gsap.to('.core-ring.r1', { scale: 1.06, opacity: 0.5, duration: 3, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    gsap.to('.core-ring.r2', { scale: 1.08, duration: 4, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: 0.6 });
    gsap.to('.core__orb', { boxShadow: '0 0 0 16px rgba(91,69,255,.08), 0 0 110px 20px rgba(91,69,255,.55)', duration: 3, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  }

  /* ======================= PRODUCT EXPLORER ======================= */
  function initExplorer(staticMode = false) {
    const items = $$('.xitem'), demos = $$('.demo');
    if (!items.length) return;
    let current = 'genius', demoTl;

    const playDemo = key => {
      demoTl?.kill();
      const d = $(`.demo[data-demo="${key}"]`);
      if (staticMode) {
        $$('[data-count]', d).forEach(el => countUp(el));
        if (key === 'hawkeye') $('.ring__fg', d).style.strokeDashoffset = 14;
        return;
      }
      const tl = gsap.timeline({ defaults: { ease: 'gz' } });
      tl.fromTo(d, { opacity: 0, y: 18, filter: 'blur(6px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.8 }, 0);
      tl.from($$('.demo__head, .brief, .brief__chips', d), { opacity: 0, y: 14, duration: 0.8, stagger: 0.06 }, 0.05);
      if (key === 'genius') {
        tl.from($$('.scored li', d), { opacity: 0, y: 18, duration: 0.8, stagger: 0.08 }, 0.25)
          .from($$('.scored em i', d), { scaleX: 0, duration: 1.2, stagger: 0.08 }, 0.45);
      }
      if (key === 'rainbow') {
        tl.fromTo($$('.ad', d), { clipPath: 'inset(100% 0% 0% 0% round 14px)', y: 20 }, { clipPath: 'inset(0% 0% 0% 0% round 14px)', y: 0, duration: 1.2, stagger: 0.12, ease: 'gzio' }, 0.15)
          .from($$('.ad b, .ad__cta', d), { opacity: 0, y: 12, duration: 0.8, stagger: 0.05 }, 0.7);
      }
      if (key === 'opus') {
        const ph = $('.playhead', d), wave = $('.timeline__wave', d);
        tl.from($$('.phone', d), { opacity: 0, y: 30, rotate: -3, duration: 1 }, 0.1)
          .from($$('.seg', d), { opacity: 0, y: 12, duration: 0.7, stagger: 0.08 }, 0.25)
          .from($$('.opus__list li', d), { opacity: 0, x: -10, duration: 0.7, stagger: 0.08 }, 0.4)
          .fromTo(ph, { x: 0 }, { x: () => wave.clientWidth - 2, duration: 6, ease: 'none', repeat: -1 }, 0.6);
      }
      if (key === 'wildcard') {
        const n = $('[data-count]', d);
        tl.from($$('.split i', d), { scaleX: 0, duration: 1.1, stagger: 0.08, ease: 'gzio' }, 0.2)
          .from($$('.plan__rows li', d), { opacity: 0, y: 12, duration: 0.7, stagger: 0.07 }, 0.3)
          .add(() => countUp(n, 1.6), 0.15);
      }
      if (key === 'thrive') {
        tl.from($$('.rules li', d), { opacity: 0, x: 24, duration: 0.9, stagger: 0.1 }, 0.15)
          .from($$('.log', d), { opacity: 0, y: 20, duration: 0.9 }, 0.5);
      }
      if (key === 'hawkeye') {
        const fg = $('.ring__fg', d);
        tl.fromTo(fg, { strokeDashoffset: 100 }, { strokeDashoffset: 14, duration: 1.8, ease: 'gzio' }, 0.15)
          .add(() => countUp($('.ring__num [data-count]', d), 1.8), 0.15)
          .from($$('.inputs li', d), { opacity: 0, x: 16, duration: 0.8, stagger: 0.08 }, 0.3)
          .from($$('.inputs em i', d), { scaleX: 0, duration: 1.2, stagger: 0.08 }, 0.45);
      }
      demoTl = tl;
    };

    let pending;
    const select = (key, focus) => {
      if (key === current && !focus) return;
      const prev = $(`.demo[data-demo="${current}"]`);
      current = key;
      items.forEach(it => { const on = it.dataset.ex === key; it.classList.toggle('is-active', on); it.setAttribute('aria-selected', on); });
      if (staticMode) { demos.forEach(d => d.classList.toggle('is-active', d.dataset.demo === key)); playDemo(key); return; }
      pending?.kill();
      if (prev.dataset.demo !== key) gsap.to(prev, { opacity: 0, y: -10, filter: 'blur(4px)', duration: 0.4, ease: 'gz', overwrite: true, onComplete: () => {
        if (prev.dataset.demo === current) return; // user came back mid-fade
        prev.classList.remove('is-active'); gsap.set(prev, { clearProps: 'filter,y' });
      } });
      const next = $(`.demo[data-demo="${key}"]`); next.classList.add('is-active'); gsap.set(next, { opacity: 0 });
      pending = gsap.delayedCall(0.18, () => playDemo(key));
      runProg();
    };

    // Auto-advance (Hawky pattern): 7 s per product with a progress fill on the
    // active item. Runs only in view, pauses on hover, stops for good on first click.
    const progs = items.map(it => { const p = document.createElement('i'); p.className = 'xitem__prog'; it.appendChild(p); return p; });
    let auto = !staticMode && !mobile(), inView = false, hovering = false, progTw;
    function runProg() {
      if (staticMode) return;
      progTw?.kill();
      const k = items.findIndex(it => it.dataset.ex === current);
      progs.forEach((p, j) => gsap.set(p, { scaleY: !auto && j === k ? 1 : 0 }));
      if (!auto) return;
      progTw = gsap.fromTo(progs[k], { scaleY: 0 }, { scaleY: 1, duration: 7, ease: 'none', paused: !inView || hovering,
        onComplete: () => select(items[(k + 1) % items.length].dataset.ex) });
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
    if (pre && $(`.demo[data-demo="${pre}"]`)) { auto = false; select(pre, true); }
    if (staticMode) { playDemo(current); return; }
    const grid = $('.explorer__grid');
    grid.addEventListener('mouseenter', () => { hovering = true; syncProg(); });
    grid.addEventListener('mouseleave', () => { hovering = false; syncProg(); });
    grid.addEventListener('focusin', () => { hovering = true; syncProg(); });
    grid.addEventListener('focusout', () => { hovering = false; syncProg(); });
    ScrollTrigger.create({ trigger: '.explorer__grid', start: 'top 65%', end: 'bottom 35%', onToggle: s => { inView = s.isActive; syncProg(); } });
    runProg();
    ScrollTrigger.create({ trigger: '.explorer__stage', start: 'top 75%', once: true, onEnter: () => playDemo(current) });
    gsap.from('.xitem', { opacity: 0, x: -24, duration: 1.1, stagger: 0.07, scrollTrigger: { trigger: '.explorer__list', start: 'top 82%', once: true } });
    gsap.from('.stage', { opacity: 0, y: 60, scale: 0.98, duration: 1.4, scrollTrigger: { trigger: '.explorer__stage', start: 'top 85%', once: true } });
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
    // Opus: prompt types, then a looping 15 s-style reel
    const vid = $('.gen--video');
    if (vid) {
      const frames = $$('.rf', vid), bar = $('.reel__bar i', vid);
      const reel = gsap.timeline({ paused: true, repeat: -1, defaults: { ease: 'gz' } });
      reel.set(bar, { scaleX: 0 })
        .to(bar, { scaleX: 1, duration: 7.5, ease: 'none' }, 0)
        .fromTo(frames[0], { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.9 }, 0.1).to(frames[0], { opacity: 0, y: -14, duration: 0.6 }, 2.2)
        .fromTo(frames[1], { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.9 }, 2.5).to(frames[1], { opacity: 0, y: -14, duration: 0.6 }, 4.6)
        .fromTo(frames[2], { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.9 }, 4.9).to(frames[2], { opacity: 0, duration: 0.5 }, 7)
        .fromTo($('.reel__orb', vid), { scale: 0.8 }, { scale: 1.15, duration: 7.5, ease: 'sine.inOut' }, 0);
      ScrollTrigger.create({ trigger: vid, start: 'top 70%', end: 'bottom top',
        onEnter: () => { gsap.timeline({ delay: 0.6 }).add(typePrompt($('.prompt__text', vid))).add(() => reel.play(), '+=0.2'); },
        onLeave: () => reel.pause(), onEnterBack: () => reel.progress() > 0 && reel.play(), onLeaveBack: () => reel.pause() });
      gsap.from($$('.reel-chip', vid), { opacity: 0, x: 20, duration: 1, stagger: 0.08, scrollTrigger: { trigger: vid, start: 'top 65%', once: true } });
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
      if (staticMode || mobile()) return;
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
    lenis.on('scroll', e => { vel = e.velocity; if (e.direction) sign = e.direction; });
    gsap.ticker.add(() => {
      const target = sign * (1 + Math.min(Math.abs(vel) * 0.06, 3));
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
    // wordmark rises letter by letter as the page bottoms out
    const word = $('.footer__word');
    const split = SplitText.create(word, { type: 'chars', charsClass: 'fc' });
    $$('b .fc', word).forEach(c => c.classList.add('zc'));
    gsap.fromTo(split.chars, { yPercent: 100 }, { yPercent: 0, ease: 'none', stagger: 0.05,
      scrollTrigger: { trigger: '.footer__mark', start: 'top bottom', end: 'bottom bottom', scrub: 1.2 } });
    gsap.from('.footer__cols > div', { opacity: 0, y: 30, duration: 1.1, stagger: 0.07, scrollTrigger: { trigger: '.footer__cols', start: 'top 88%', once: true } });
  }
})();
