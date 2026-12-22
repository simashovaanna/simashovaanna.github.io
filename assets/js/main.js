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

  // Experience accordion (height is animated in motion.css, closed content is inert)
  document.querySelectorAll('.job__body').forEach((b) => { b.inert = b.hidden; b.hidden = false; });
  document.querySelectorAll('.job__head').forEach((btn) => {
    btn.addEventListener('click', () => {
      const job = btn.closest('.job');
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      job.classList.toggle('is-open', open);
      job.querySelector('.job__body').inert = !open;
      btn.querySelector('use').setAttribute('href', open ? '#i-minus' : '#i-plus');
    });
  });

  // Work: the drawing sheet on the right follows the row under the pointer or the keyboard
  const list = document.querySelector('[data-work-list]'), sheet = document.querySelector('[data-sheet]');
  if (list && sheet) {
    const rows = [...list.querySelectorAll('.work-row')], pics = [...sheet.querySelectorAll('img')];
    const show = (row) => {
      const next = pics.find((p) => p.dataset.for === row.getAttribute('href')), cur = pics.find((p) => p.classList.contains('is-on'));
      if (!next || next === cur) return;
      pics.forEach((p) => p.classList.toggle('was-on', p === cur));
      cur.classList.remove('is-on'); next.loading = 'eager'; next.classList.add('is-on');
      const [type, year] = row.querySelectorAll('.work-row__meta .label');
      sheet.querySelector('[data-sheet-type]').textContent = type.textContent; sheet.querySelector('[data-sheet-year]').textContent = year.textContent;
      sheet.querySelector('[data-sheet-name]').textContent = row.querySelector('.work-row__name').textContent; sheet.setAttribute('href', row.getAttribute('href'));
      rows.forEach((r) => r.classList.toggle('is-current', r === row));
    };
    rows[0].classList.add('is-current');
    rows.forEach((r) => { r.addEventListener('mouseenter', () => show(r)); r.addEventListener('focus', () => show(r)); });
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

})();

/* ================= Motion layer ================= */
(() => {
  const UK = document.documentElement.lang === 'uk';
  const T = UK ? { before: 'До · 6 кроків', friction: 'Знайдено перешкоди', after: 'Після · 3 кроки', brand: 'Бренд', day: 'День', design: 'Дизайн', build: 'Збірка', specs: 'Специфікації', qa: 'QA-перевірка', ok: 'Відповідає дизайну', woof: 'Гав!' }
                 : { before: 'Before · 6 steps', friction: 'Friction found', after: 'After · 3 steps', brand: 'Brand', day: 'Day', design: 'Design', build: 'Build', specs: 'Specs', qa: 'QA review', ok: 'Matches design', woof: 'Woof!' };
  document.documentElement.classList.add('js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const inView = (el, cb, threshold = 0.35) => {
    if (!('IntersectionObserver' in window)) return cb();
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); cb(); } }, { threshold });
    io.observe(el);
  };
  const playOnce = (el, run) => { // plays once when it comes into view, then rests on the last frame; hovering plays it again
    let busy = false;
    const go = async () => { if (busy) return; busy = true; await run(); busy = false; };
    inView(el, () => { go(); if (fine) el.addEventListener('mouseenter', go); }, 0.4);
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
    /* the selection frame hugs the accent words, or the whole headline when they wrap onto two lines */
    const box = (el) => { if (!el.matches('.accent')) return el.getBoundingClientRect(); const h = el.closest('.display'), one = parseFloat(getComputedStyle(h).lineHeight), a = el.getBoundingClientRect(); if (a.height < one * 1.5) return a; const g = document.createRange(); g.selectNodeContents(h); return g.getBoundingClientRect(); };
    const rel = (el) => { const a = box(el), b = heroInner.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height }; };
    const accent = heroInner.querySelector('.display .accent');
    const cta = heroInner.querySelector('.btn--primary');
    const portrait = heroInner.querySelector('.portrait');
    let userHere = false;
        const show = (r) => { sel.style.left = r.x - 4 + 'px'; sel.style.top = r.y - 2 + 'px'; sel.style.width = r.w + 8 + 'px'; sel.style.height = r.h + 4 + 'px'; sel.querySelector('span').textContent = Math.round(r.w) + ' × ' + Math.round(r.h); sel.classList.add('is-on'); };
    (async () => {
      await document.fonts.ready; await sleep(2500); // measure the headline only when it has landed
      let first = true;
      while (true) {
        if (document.hidden || userHere || window.scrollY > 600) { await sleep(1000); continue; }
        cur.classList.add('is-on');
        if (first) { const r0 = accent ? rel(accent) : { x: 40, y: 40, w: 0, h: 0 }; x = r0.x + r0.w * .3; y = r0.y + r0.h + 60; cur.style.transform = `translate(${x}px, ${y}px)`; first = false; }
        if (accent) { const r = rel(accent); await place(r.x + r.w * .8, r.y + r.h * .7); show(r); await sleep(1600); sel.classList.remove('is-on'); }
        if (userHere) continue;
        if (cta) { const r = rel(cta); await place(r.x + r.w * .6, r.y + r.h * .55); cta.classList.add('is-fig-hover'); await sleep(1300); cta.classList.remove('is-fig-hover'); }
        if (userHere) continue;
        if (portrait) { const r = rel(portrait); await place(r.x + r.w * .3, r.y + r.h * .25, 1200); show(r); await sleep(1400); sel.classList.remove('is-on'); }
        await place(x - 60, y + 120, 800);
        cur.classList.remove('is-on');
        break; // one tour is enough
      }
    })();
  }

  /* Living portrait: an AI video loop plays over the photo when data-video is set */
  const lp = document.querySelector('[data-portrait][data-video]');
  if (lp && !reduce) {
    const v = document.createElement('video');
    Object.assign(v, { muted: true, loop: true, autoplay: true, playsInline: true, preload: 'auto' });
    v.className = 'portrait__video'; v.setAttribute('aria-hidden', 'true'); v.src = lp.dataset.video;
    v.addEventListener('canplay', () => lp.querySelector('.portrait__img').appendChild(v), { once: true });
    v.load();
  }

  /* About: the path draws from engineer to product designer, the last stop becomes a star */
  const path = document.querySelector('[data-path]');
  if (path) {
    const steps = [...path.querySelectorAll('li')];
    if (reduce) { path.style.setProperty('--path', 1); steps.forEach((s) => s.classList.add('is-reached')); path.classList.add('is-done'); }
    else {
      path.classList.add('is-pre'); path.style.setProperty('--path', 0);
      inView(path, async () => {
        for (let k = 0; k < steps.length; k++) {
          path.style.setProperty('--path', k / (steps.length - 1));
          await sleep(k === 0 ? 100 : 650);
          steps[k].classList.add('is-reached');
        }
        await sleep(200); path.classList.add('is-done');
      }, 0.5);
    }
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
      state.textContent = T.before; user.style.opacity = 0;
      await sleep(600); demo.classList.add('is-play');
      await sleep(1400); for (const c of cuts) { c.classList.add('is-flag'); await sleep(250); }
      state.textContent = T.friction;
      await sleep(1200); f2.classList.add('is-simple'); state.textContent = T.after;
      await sleep(800); await walk();
      await sleep(2200);
    };
    if (reduce) { demo.classList.add('is-play'); f2.classList.add('is-simple'); state.textContent = T.after; }
    else playOnce(flow, run);
  }

  /* 3b. Design system demo: one component, three brands */
  const ds = document.querySelector('[data-demo="ds"] .demo');
  if (ds && !reduce) {
    const name = ds.querySelector('[data-brand-name]');
    const brands = [['a', T.brand + ' A'], ['b', T.brand + ' B'], ['c', T.brand + ' C']];
    let i = 0;
    playOnce(ds, async () => { for (let k = 0; k < 3; k++) { await sleep(k ? 2000 : 900); i = (i + 1) % 3; ds.classList.add('is-swap'); await sleep(150); ds.dataset.brand = brands[i][0]; name.textContent = brands[i][1]; ds.classList.remove('is-swap'); } });
  }

  /* 3c. Advent calendar: days flip open one by one; ★ gives confetti */
  const cal = document.querySelector('[data-demo="cal"]');
  if (cal) {
    const days = [...cal.querySelectorAll('.cal2__day[data-prize]')];
    const count = cal.querySelector('[data-cal-count]'), bar = cal.querySelector('[data-cal-progress]');
    const set = (n) => { count.textContent = T.day + ' ' + n; bar.style.width = (n / 12 * 100) + '%'; };
    const run = async () => {
      days.forEach((d) => d.classList.remove('is-open')); set(0); await sleep(700);
      for (let k = 0; k < days.length; k++) { days[k].classList.add('is-open'); set(k + 1); await sleep(550); }
      await sleep(3500);
    };
    if (reduce) { days.forEach((d) => d.classList.add('is-open')); set(4); } else playOnce(cal, run);
    const star = cal.querySelector('.cal2__star');
    star && star.addEventListener('click', (e) => { set(5); confetti(e.clientX, e.clientY); });
  }

  /* 3d. Handoff & QA: specs → build with a 2px offset → fixed, checks pass */
  const qa = document.querySelector('[data-demo="qa"] .demo');
  if (qa) {
    const mode = qa.querySelector('[data-qa-mode]'), st = qa.querySelector('[data-qa-state]');
    const run = async () => {
      qa.className = 'demo demo--qa'; mode.textContent = T.design; st.textContent = T.specs;
      await sleep(700); qa.classList.add('s1'); await sleep(2000);
      qa.classList.remove('s1'); qa.classList.add('s2'); mode.textContent = T.build; st.textContent = T.qa; await sleep(1800);
      qa.classList.remove('s2'); qa.classList.add('s3'); st.textContent = T.ok; await sleep(2600);
    };
    if (reduce) { qa.classList.add('s3'); st.textContent = T.ok; } else playOnce(qa, run);
  }

  /* 7. Soft skill icons: play in turn while the cards are on screen, and on hover */
  const softCards = [...document.querySelectorAll('.soft-card')];
  if (softCards.length && !reduce) {
    const play = (card) => { card.classList.remove('is-play'); void card.offsetWidth; card.classList.add('is-play'); };
    softCards.forEach((c) => fine && c.addEventListener('mouseenter', () => play(c)));
    inView(softCards[0].parentElement, async () => { await sleep(500); for (const c of softCards) { play(c); await sleep(450); } }, 0.4);
  }

  /* 5. Polaroids: drop onto the table one by one and develop; hovered photo lifts, neighbours make room */
  const pol = document.querySelector('[data-polaroids]');
  if (pol) {
    const items = [...pol.querySelectorAll('.polaroid')];
    const rots = [-5, 4, -3, 5, -4, 3];
    items.forEach((p, i) => { p.style.setProperty('--rot', rots[i % rots.length] + 'deg'); });
    if (reduce) items.forEach((p) => p.classList.add('is-dropped', 'is-developed'));
    else {
      pol.classList.add('is-pre');
      const desktop = window.matchMedia('(min-width: 768px)').matches;
      if (desktop) {
        inView(pol, () => {
          pol.classList.remove('is-pre');
          items.forEach((p, i) => setTimeout(() => { p.classList.add('is-dropped'); setTimeout(() => p.classList.add('is-developed'), 350); }, i * 220));
        }, 0.4);
      } else {
        pol.classList.remove('is-pre');
        items.forEach((p) => { p.classList.add('is-dropped'); inView(p, () => p.classList.add('is-developed'), 0.6); });
      }
      if (fine) {
        items.forEach((p, i) => {
          p.addEventListener('mouseenter', () => {
            items.forEach((q, j) => q.style.setProperty('--sx', j < i ? '-30px' : j > i ? '30px' : '0px'));
            p.classList.remove('is-shake'); void p.offsetWidth; p.classList.add('is-shake');
          });
        });
        pol.addEventListener('mouseleave', () => items.forEach((q) => q.style.setProperty('--sx', '0px')));
      }
    }
  }

  /* 404: sticker says woof and peels */
  const sticker = document.querySelector('.collage__sticker'), woof = document.querySelector('.woof');
  if (sticker && woof) sticker.addEventListener('click', (e) => {
    sticker.classList.toggle('is-peel');
    woof.textContent = T.woof; woof.classList.add('is-on');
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

/* ===== Case pages: reading progress, TOC, tabs, lightbox ===== */
(() => {
  if (!document.body.classList.contains('case-page')) return;
  const bar = document.querySelector('[data-progress]');
  const article = document.querySelector('.case');
  let ticking = false;
  const upd = () => {
    ticking = false;
    if (!bar || !article) return;
    const r = article.getBoundingClientRect();
    const total = r.height - innerHeight;
    const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
    bar.style.transform = `scaleX(${p})`;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
  upd();

  const links = [...document.querySelectorAll('[data-toc] a')];
  const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
  const secs = [...document.querySelectorAll('.case-sec')];
  if ('IntersectionObserver' in window && secs.length) {
    const vis = new Set();
    const io = new IntersectionObserver(es => {
      es.forEach(e => e.isIntersecting ? vis.add(e.target) : vis.delete(e.target));
      const cur = secs.find(s => vis.has(s));
      if (!cur) return;
      links.forEach(a => { a.classList.remove('is-active'); a.removeAttribute('aria-current'); });
      const a = map.get(cur.id);
      if (a) { a.classList.add('is-active'); a.setAttribute('aria-current', 'true'); }
    }, { rootMargin: '-30% 0px -60% 0px' });
    secs.forEach(s => io.observe(s));
  }

  document.querySelectorAll('[data-tabs]').forEach(g => {
    const tabs = [...g.querySelectorAll('[role="tab"]')];
    const sel = t => tabs.forEach(b => {
      const on = b === t;
      b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
      document.getElementById(b.getAttribute('aria-controls')).hidden = !on;
      if (on) b.focus({ preventScroll: true });
    });
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => sel(t));
      t.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          sel(tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]);
        }
      });
    });
  });

  const dlg = document.querySelector('[data-lightbox]');
  if (dlg && dlg.showModal) {
    const big = dlg.querySelector('img'), phone = matchMedia('(max-width: 767px)');
    /* On a phone the picture opens enlarged and can be dragged around; a tap switches between "whole" and "enlarged" */
    const zoom = (on, fx = .5, fy = .3) => {
      dlg.classList.toggle('is-zoom', on);
      if (on) { dlg.scrollLeft = (dlg.scrollWidth - dlg.clientWidth) * fx; dlg.scrollTop = (dlg.scrollHeight - dlg.clientHeight) * fy; }
    };
    document.querySelectorAll('.case-fig img').forEach(img => {
      const open = () => {
        big.src = img.src; big.alt = img.alt; // the full desktop picture, not the small phone version
        dlg.showModal();
        if (phone.matches) { zoom(true, 0, 0); if (!big.complete) big.addEventListener('load', () => zoom(true, 0, 0), { once: true }); } else zoom(false);
      };
      img.addEventListener('click', open);
      /* the same for the keyboard: a real button on every picture */
      const f = img.closest('.case-fig__frame'); if (!f) return;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'fig-zoom';
      b.setAttribute('aria-label', (document.documentElement.lang === 'uk' ? 'Збільшити: ' : 'Enlarge: ') + img.alt);
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4h5v5M20 4l-6 6M9 20H4v-5M4 20l6-6"/></svg>';
      if (/\/work\/(nokee|spenfi)\//.test(location.pathname)) b.classList.add('fig-zoom--on');
      b.addEventListener('click', open); f.appendChild(b);
    });
    dlg.addEventListener('click', e => {
      if (e.target === big && phone.matches) { const r = big.getBoundingClientRect(); return zoom(!dlg.classList.contains('is-zoom'), (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); }
      if (e.target === dlg || e.target === big || e.target.closest('[data-lightbox-close]')) dlg.close();
    });
  }
})();

/* Case figures whose image is not uploaded yet stay hidden instead of showing a broken image */
(() => {
  const hide = img => { const f = img.closest('.case-fig'); if (f) f.classList.add('is-missing'); };
  document.querySelectorAll('.case-fig img').forEach(img => {
    if (img.complete && img.naturalWidth === 0 && img.currentSrc) hide(img);
    img.addEventListener('error', () => hide(img));
  });
})();

/* Back to top: floating button after one screen of scroll + button at the end of a case */
(() => {
  const fab = document.querySelector('[data-to-top]');
  const btns = [fab, ...document.querySelectorAll('[data-to-top-btn]')].filter(Boolean);
  if (!btns.length) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  btns.forEach(b => b.addEventListener('click', () => {
    scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    const t = document.querySelector('.case-back'); if (t) t.focus({ preventScroll: true });
  }));
  if (!fab) return;
  fab.hidden = false;
  let on = false;
  const upd = () => {
    const v = scrollY > innerHeight;
    if (v !== on) { on = v; fab.classList.toggle('is-visible', v); fab.tabIndex = v ? 0 : -1; fab.setAttribute('aria-hidden', String(!v)); }
  };
  upd(); addEventListener('scroll', upd, { passive: true });
})();

/* CJM carousel: update counter and dots while swiping */
(function () {
  document.querySelectorAll('[data-cjm]').forEach(function (root) {
    var track = root.querySelector('.cjm__track');
    var cards = root.querySelectorAll('.cjm-card');
    var dots = root.querySelectorAll('.cjm-dot');
    var cur = root.querySelector('[data-cjm-cur]');
    var sec = root.closest('.case-sec');
    var strip = sec && sec.querySelector('[data-cjm-strip]');
    var cols = strip ? [].slice.call(strip.querySelectorAll('.cjm-strip__col')) : [];
    if (!track || !cards.length) return;
    var raf = 0;
    function update() {
      raf = 0;
      var left = track.scrollLeft, best = 0, bestD = Infinity;
      cards.forEach(function (c, i) {
        var d = Math.abs(c.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft) - left);
        if (d < bestD) { bestD = d; best = i; }
      });
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 2) best = cards.length - 1;
      dots.forEach(function (d, i) { d.classList.toggle('is-on', i === best); });
      if (cur) cur.textContent = best + 1;
      cols.forEach(function (c, i) { c.classList.toggle('is-on', i === best); c.setAttribute('aria-current', i === best ? 'true' : 'false'); });
    }
    track.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
    cols.forEach(function (c, i) {
      c.addEventListener('click', function () {
        var pl = parseFloat(getComputedStyle(track).paddingLeft) || 0;
        track.scrollTo({ left: cards[i].offsetLeft - pl, behavior: 'smooth' });
      });
    });
  });
})();

/* "On this page" dropdown (mobile/tablet) */
(function () {
  var root = document.querySelector('[data-jump]');
  if (!root) return;
  var btn = root.querySelector('.case-jump__btn');
  var list = root.querySelector('.case-jump__list');
  var cur = root.querySelector('[data-jump-cur]');
  var links = [].slice.call(list.querySelectorAll('a'));
  var secs = [].slice.call(document.querySelectorAll('.case-sec'));
  function setCur(id) {
    links.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('is-active', on);
      if (on) { a.setAttribute('aria-current', 'true'); cur.textContent = a.textContent; } else a.removeAttribute('aria-current');
    });
  }
  function open(v) { btn.setAttribute('aria-expanded', v); list.hidden = !v; }
  btn.addEventListener('click', function () { open(btn.getAttribute('aria-expanded') !== 'true'); });
  links.forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(1), el = document.getElementById(id);
      open(false);
      if (!el) return;
      e.preventDefault();
      setCur(id);
      // lazy images above the target change the layout while we scroll: jump, then re-check twice
      var go = function () { el.scrollIntoView({ behavior: 'auto', block: 'start' }); };
      go(); setTimeout(go, 350); setTimeout(go, 900);
      if (history.replaceState) history.replaceState(null, '', '#' + id);
    });
  });
  document.addEventListener('click', function (e) { if (!root.contains(e.target)) open(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !list.hidden) { open(false); btn.focus(); } });
  cur.textContent = links.length ? links[0].textContent : '';
  if (links.length) links[0].classList.add('is-active');
  function onScroll() {
    var y = 175, best = null;
    secs.forEach(function (s) { if (s.getBoundingClientRect().top <= y) best = s; });
    if (best) setCur(best.id);
  }
  var t = 0;
  window.addEventListener('scroll', function () { if (!t) t = requestAnimationFrame(function () { t = 0; onScroll(); }); }, { passive: true });
  onScroll();
})();

/* In-case links (problem cards -> flows, UI blocks): scroll again after lazy images settle */
(function () {
  document.querySelectorAll('a.tx-link[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var t = document.getElementById(a.getAttribute('href').slice(1));
      if (!t) return;
      e.preventDefault();
      t.scrollIntoView({ behavior: 'auto', block: 'start' });
      setTimeout(function () { t.scrollIntoView({ behavior: 'auto', block: 'start' }); }, 350);
      setTimeout(function () { t.scrollIntoView({ behavior: 'auto', block: 'start' }); history.replaceState(null, '', a.getAttribute('href')); }, 900);
    });
  });
})();
