(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Header border on scroll
  const header = document.querySelector('[data-header]');
  const onScroll = () => header && header.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Mobile menu
  const burger = document.querySelector('[data-burger]');
  const nav = document.querySelector('.nav');
  if (burger && nav) {
    const set = (open) => { burger.setAttribute('aria-expanded', String(open)); nav.classList.toggle('is-open', open); };
    burger.addEventListener('click', () => set(burger.getAttribute('aria-expanded') !== 'true'));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
  }

  // Reveal on scroll
  const items = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) items.forEach((el) => el.classList.add('is-in'));
  else {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    }), { threshold: 0.15 });
    items.forEach((el) => io.observe(el));
  }

  // Experience accordion
  document.querySelectorAll('.job__head').forEach((btn) => {
    btn.addEventListener('click', () => {
      const job = btn.closest('.job');
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      job.classList.toggle('is-open', open);
      job.querySelector('.job__body').hidden = !open;
      btn.querySelector('use').setAttribute('href', open ? '#i-minus' : '#i-plus');
    });
  });

  // Work: cover preview follows the cursor (desktop only)
  const preview = document.querySelector('[data-cover-preview]');
  if (preview && fine && !reduce) {
    document.querySelectorAll('.work-row').forEach((row) => {
      row.addEventListener('mouseenter', () => { preview.src = row.dataset.cover; preview.classList.add('is-visible'); });
      row.addEventListener('mouseleave', () => preview.classList.remove('is-visible'));
      row.addEventListener('mousemove', (e) => { preview.style.left = e.clientX + 'px'; preview.style.top = e.clientY + 'px'; });
    });
  }

  // Living portrait: slight tilt toward the cursor
  const portrait = document.querySelector('[data-portrait]');
  if (portrait && fine && !reduce) {
    const img = portrait.querySelector('.portrait__img');
    portrait.addEventListener('mousemove', (e) => {
      const r = portrait.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      img.style.setProperty('--ry', (x * 6) + 'deg'); img.style.setProperty('--rx', (-y * 6) + 'deg');
    });
    portrait.addEventListener('mouseleave', () => { img.style.setProperty('--ry', '0deg'); img.style.setProperty('--rx', '0deg'); });
  }

  // Design-system demo: brand toggle
  const ds = document.querySelector('[data-demo-ds]');
  const dsBtn = document.querySelector('[data-ds-toggle]');
  if (ds && dsBtn) dsBtn.addEventListener('click', () => {
    const on = ds.classList.toggle('is-brand-b');
    dsBtn.setAttribute('aria-pressed', String(on));
    ds.querySelector('[data-token]').textContent = '--bg-accent: ' + (on ? '#7A4FD6' : '#2E6DB9');
  });

  // Polaroids straighten when in view (desktop)
  const pol = document.querySelector('[data-polaroids]');
  if (pol && 'IntersectionObserver' in window && !reduce) {
    const io2 = new IntersectionObserver(([en]) => { if (en.isIntersecting) { setTimeout(() => pol.classList.add('is-straight'), 400); io2.disconnect(); } }, { threshold: 0.6 });
    io2.observe(pol);
  }
})();

/* ================= Motion layer ================= */
(() => {
  document.documentElement.classList.add('js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const inView = (el, cb, threshold = 0.35) => {
    if (!('IntersectionObserver' in window)) return cb();
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); cb(); } }, { threshold });
    io.observe(el);
  };
  const loopInView = (el, run) => { // run while visible, pause when not
    let visible = false, running = false;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !running) go(); }, { threshold: 0.3 });
    const go = async () => { running = true; while (visible) { await run(); } running = false; };
    io.observe(el);
  };

  /* 1. Hero: words start scattered and blurred, then snap into place */
  const h1 = document.querySelector('[data-scramble]');
  const bp = document.querySelector('.hero .blueprint');
  if (h1 && !reduce) {
    const wrap = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
            else { const s = document.createElement('span'); s.className = 'word'; s.textContent = part; frag.appendChild(s); }
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) wrap(n);
      });
    };
    wrap(h1);
    const words = h1.querySelectorAll('.word');
    words.forEach((w) => {
      w.style.setProperty('--dx', (Math.random() * 60 - 30) + 'px');
      w.style.setProperty('--dy', (Math.random() * 40 - 20) + 'px');
      w.style.setProperty('--dr', (Math.random() * 16 - 8) + 'deg');
    });
    h1.classList.add('is-scrambled');
    if (bp) bp.classList.add('is-pre');
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (bp) bp.classList.remove('is-pre');
      words.forEach((w, i) => {
        const late = w.closest('.accent') ? 500 : 0;
        w.style.transitionDelay = (300 + i * 70 + late) + 'ms';
      });
      h1.classList.remove('is-scrambled');
    }));
  }

  /* 2. Figma-style cursor "Anna" */
  const cur = document.querySelector('[data-fig-cursor]');
  const sel = document.querySelector('[data-fig-select]');
  const heroInner = document.querySelector('.hero__inner');
  if (cur && sel && heroInner && fine && !reduce) {
    let x = 40, y = 40;
    const place = (nx, ny, ms = 900) => new Promise((res) => {
      const sx = x, sy = y, t0 = performance.now();
      const step = (t) => {
        const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        x = sx + (nx - sx) * e + Math.sin(k * Math.PI) * 18; y = sy + (ny - sy) * e;
        cur.style.transform = `translate(${x}px, ${y}px)`;
        if (k < 1) requestAnimationFrame(step); else res();
      };
      requestAnimationFrame(step);
    });
    const rel = (el) => { const a = el.getBoundingClientRect(), b = heroInner.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height }; };
    const accent = heroInner.querySelector('.display .accent');
    const cta = heroInner.querySelector('.btn--primary');
    const portrait = heroInner.querySelector('.portrait');
    let userHere = false;
    heroInner.addEventListener('mouseenter', () => { userHere = true; cur.classList.remove('is-on'); sel.classList.remove('is-on'); });
    heroInner.addEventListener('mouseleave', () => { userHere = false; });
    const show = (r) => { sel.style.left = r.x - 4 + 'px'; sel.style.top = r.y - 2 + 'px'; sel.style.width = r.w + 8 + 'px'; sel.style.height = r.h + 4 + 'px'; sel.querySelector('span').textContent = Math.round(r.w) + ' × ' + Math.round(r.h); sel.classList.add('is-on'); };
    (async () => {
      await sleep(2600);
      while (true) {
        if (document.hidden || userHere || window.scrollY > 600) { await sleep(1000); continue; }
        cur.classList.add('is-on');
        if (accent) { const r = rel(accent); await place(r.x + r.w * .8, r.y + r.h * .7); show(r); await sleep(1600); sel.classList.remove('is-on'); }
        if (userHere) continue;
        if (cta) { const r = rel(cta); await place(r.x + r.w * .6, r.y + r.h * .55); cta.classList.add('is-fig-hover'); await sleep(1300); cta.classList.remove('is-fig-hover'); }
        if (userHere) continue;
        if (portrait) { const r = rel(portrait); await place(r.x + r.w * .3, r.y + r.h * .25, 1200); show(r); await sleep(1400); sel.classList.remove('is-on'); }
        await place(x - 60, y + 120, 1000);
        cur.classList.remove('is-on');
        await sleep(5000);
      }
    })();
  }

  /* 3a. Flow demo: research notes → problem steps flagged → simplified flow, a user dot walks it */
  const flow = document.querySelector('[data-demo="flow"]');
  if (flow) {
    const f2 = flow.querySelector('.f2'), demo = flow.querySelector('.demo');
    const cuts = flow.querySelectorAll('.f2__step--cut');
    const state = flow.querySelector('[data-flow-state]');
    const user = flow.querySelector('.f2__user');
    const walk = async () => {
      const steps = [...flow.querySelectorAll('.f2__step')].filter((s) => s.offsetWidth > 4);
      const base = f2.getBoundingClientRect();
      user.style.opacity = 1;
      for (const s of steps) {
        const r = s.getBoundingClientRect();
        user.animate([{ transform: getComputedStyle(user).transform === 'none' ? 'translate(0,0)' : getComputedStyle(user).transform }, { transform: `translate(${r.left - base.left + r.width / 2 - 5}px, ${r.top - base.top - (f2.offsetHeight - 18) + r.height / 2}px)` }], { duration: 420, fill: 'forwards', easing: 'ease-in-out' });
        await sleep(450);
      }
      await sleep(500); user.style.opacity = 0;
    };
    const run = async () => {
      f2.classList.remove('is-simple'); cuts.forEach((c) => c.classList.remove('is-flag')); demo.classList.remove('is-play');
      state.textContent = 'Before · 6 steps'; user.style.opacity = 0;
      await sleep(600); demo.classList.add('is-play');
      await sleep(1400); for (const c of cuts) { c.classList.add('is-flag'); await sleep(250); }
      state.textContent = 'Friction found';
      await sleep(1200); f2.classList.add('is-simple'); state.textContent = 'After · 3 steps';
      await sleep(800); await walk();
      await sleep(2200);
    };
    if (reduce) { demo.classList.add('is-play'); f2.classList.add('is-simple'); state.textContent = 'After · 3 steps'; }
    else loopInView(flow, run);
  }

  /* 3b. Design system demo: one component, three brands */
  const ds = document.querySelector('[data-demo="ds"] .demo');
  if (ds && !reduce) {
    const name = ds.querySelector('[data-brand-name]');
    const brands = [['a', 'Brand A'], ['b', 'Brand B'], ['c', 'Brand C']];
    let i = 0;
    loopInView(ds, async () => { await sleep(2200); i = (i + 1) % 3; ds.classList.add('is-swap'); await sleep(150); ds.dataset.brand = brands[i][0]; name.textContent = brands[i][1]; ds.classList.remove('is-swap'); });
  }

  /* 3c. Advent calendar: days flip open one by one; ★ gives confetti */
  const cal = document.querySelector('[data-demo="cal"]');
  if (cal) {
    const days = [...cal.querySelectorAll('.cal2__day[data-prize]')];
    const count = cal.querySelector('[data-cal-count]'), bar = cal.querySelector('[data-cal-progress]');
    const set = (n) => { count.textContent = 'Day ' + n; bar.style.width = (n / 12 * 100) + '%'; };
    const run = async () => {
      days.forEach((d) => d.classList.remove('is-open')); set(0); await sleep(700);
      for (let k = 0; k < days.length; k++) { days[k].classList.add('is-open'); set(k + 1); await sleep(550); }
      await sleep(3500);
    };
    if (reduce) { days.forEach((d) => d.classList.add('is-open')); set(4); } else loopInView(cal, run);
    const star = cal.querySelector('.cal2__star');
    star && star.addEventListener('click', (e) => { set(5); confetti(e.clientX, e.clientY); });
  }

  /* 3d. Handoff & QA: specs → build with a 2px offset → fixed, checks pass */
  const qa = document.querySelector('[data-demo="qa"] .demo');
  if (qa) {
    const mode = qa.querySelector('[data-qa-mode]'), st = qa.querySelector('[data-qa-state]');
    const run = async () => {
      qa.className = 'demo demo--qa'; mode.textContent = 'Design'; st.textContent = 'Specs';
      await sleep(700); qa.classList.add('s1'); await sleep(2000);
      qa.classList.remove('s1'); qa.classList.add('s2'); mode.textContent = 'Build'; st.textContent = 'QA review'; await sleep(1800);
      qa.classList.remove('s2'); qa.classList.add('s3'); st.textContent = 'Matches design'; await sleep(2600);
    };
    if (reduce) { qa.classList.add('s3'); st.textContent = 'Matches design'; } else loopInView(qa, run);
  }

  /* 4. Count-up numbers */
  document.querySelectorAll('[data-count]').forEach((el) => {
    const to = +el.dataset.count, suf = el.dataset.suffix || '';
    if (reduce) return;
    el.textContent = '0' + suf;
    inView(el, () => {
      const t0 = performance.now(), d = 1200;
      const tick = (t) => { const k = Math.min(1, (t - t0) / d); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))) + suf; if (k < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }, 0.8);
  });

  /* 7. Soft skill icons: play on hover (desktop) or once in view (touch) */
  document.querySelectorAll('.soft-card').forEach((card) => {
    if (reduce) return;
    const play = () => { card.classList.remove('is-play'); void card.offsetWidth; card.classList.add('is-play'); };
    if (fine) { card.addEventListener('mouseenter', play); card.addEventListener('mouseleave', () => card.classList.remove('is-play')); }
    else inView(card, play, 0.7);
  });

  /* 5. Draggable polaroids (desktop) */
  const pol = document.querySelector('[data-polaroids]');
  if (pol && fine) {
    pol.classList.add('is-draggable');
    let z = 10;
    pol.querySelectorAll('.polaroid').forEach((p) => {
      let sx, sy, ox = 0, oy = 0, lastX = 0, rot = 0;
      p.addEventListener('pointerdown', (e) => {
        p.setPointerCapture(e.pointerId); p.classList.add('is-dragging'); p.style.zIndex = ++z;
        sx = e.clientX - ox; sy = e.clientY - oy; lastX = e.clientX;
      });
      p.addEventListener('pointermove', (e) => {
        if (!p.classList.contains('is-dragging')) return;
        ox = e.clientX - sx; oy = e.clientY - sy;
        rot = Math.max(-12, Math.min(12, (e.clientX - lastX) * 0.6)); lastX = e.clientX;
        p.style.transform = `translate(${ox}px, ${oy}px) rotate(${rot}deg)`;
      });
      const end = () => { if (!p.classList.contains('is-dragging')) return; p.classList.remove('is-dragging'); rot = (Math.random() * 8 - 4); p.style.transform = `translate(${ox}px, ${oy}px) rotate(${rot}deg)`; };
      p.addEventListener('pointerup', end); p.addEventListener('pointercancel', end);
      p.addEventListener('dragstart', (e) => e.preventDefault());
    });
  }

  /* 6. Paw prints over Tiffany's photo */
  const pawSvg = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><ellipse cx="12" cy="16" rx="5" ry="4.2"/><circle cx="5.5" cy="10" r="2.2"/><circle cx="9.5" cy="6" r="2.2"/><circle cx="14.5" cy="6" r="2.2"/><circle cx="18.5" cy="10" r="2.2"/></svg>';
  document.querySelectorAll('[data-paws]').forEach((el) => {
    if (reduce || !fine) return;
    let lx = 0, ly = 0, side = 1;
    el.addEventListener('pointermove', (e) => {
      if (Math.hypot(e.clientX - lx, e.clientY - ly) < 38) return;
      const ang = Math.atan2(e.clientY - ly, e.clientX - lx) * 180 / Math.PI + 90;
      lx = e.clientX; ly = e.clientY; side *= -1;
      const p = document.createElement('span'); p.className = 'paw'; p.innerHTML = pawSvg;
      p.style.left = (e.clientX - 9 + side * 7) + 'px'; p.style.top = (e.clientY - 9) + 'px'; p.style.setProperty('--r', ang + 'deg');
      document.body.appendChild(p); setTimeout(() => p.remove(), 1300);
    });
  });

  /* 404: sticker says woof and peels */
  const sticker = document.querySelector('.collage__sticker'), woof = document.querySelector('.woof');
  if (sticker && woof) sticker.addEventListener('click', (e) => {
    sticker.classList.toggle('is-peel');
    woof.textContent = 'Woof!'; woof.classList.add('is-on');
    if (!reduce) confetti(e.clientX, e.clientY, 18);
    setTimeout(() => woof.classList.remove('is-on'), 1600);
  });

  /* 9. Confetti */
  function confetti(x, y, n = 36) {
    if (reduce) return;
    const colors = ['#2E6DB9', '#DCE7F5', '#15171C', '#9CC0EC', '#FFD84D'];
    for (let i = 0; i < n; i++) {
      const c = document.createElement('span'); c.className = 'confetti';
      c.style.left = x + 'px'; c.style.top = y + 'px'; c.style.background = colors[i % colors.length];
      document.body.appendChild(c);
      const a = Math.random() * Math.PI * 2, v = 80 + Math.random() * 140;
      const dx = Math.cos(a) * v, dy = Math.sin(a) * v - 120;
      c.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${dx}px, ${dy + 220}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }], { duration: 1100 + Math.random() * 500, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'forwards' }).onfinish = () => c.remove();
    }
  }

  /* 10. Paper plane on Telegram buttons (the link still opens normally) */
  const planeSvg = '<svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M22 2 2 10.5l7.2 2.6L19 6l-7.7 8.6.2 7.4 3.6-5 4.4 2.8z"/></svg>';
  document.querySelectorAll('[data-plane]').forEach((a) => {
    a.addEventListener('click', () => {
      if (reduce) return;
      const r = a.getBoundingClientRect();
      const p = document.createElement('span'); p.className = 'plane'; p.innerHTML = planeSvg;
      p.style.left = (r.right - 34) + 'px'; p.style.top = (r.top + r.height / 2 - 14) + 'px';
      if (a.classList.contains('btn--accent') || a.closest('.nda-strip')) p.style.color = '#fff';
      document.body.appendChild(p);
      p.animate([
        { transform: 'translate(0,0) rotate(0) scale(1)', opacity: 1 },
        { transform: 'translate(120px,-60px) rotate(-10deg) scale(1.1)', opacity: 1, offset: .4 },
        { transform: 'translate(420px,-320px) rotate(-25deg) scale(.6)', opacity: 0 }
      ], { duration: 1100, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'forwards' }).onfinish = () => p.remove();
    });
  });
})();
