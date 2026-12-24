/* Scroll motion: blocks float in once, diagrams play in reading order. No library. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  if (!('IntersectionObserver' in window)) return;

  /* ---------- what moves, and how ---------- */
  const picked = [];
  /* a diagram that plays its own steps only fades as a container: one entrance per block */
  const add = (el, kind) => { if (el && el.getClientRects().length) picked.push([el, el.matches('.dg-fl, .ufx, .uf, .dg-cj') ? 'fade' : kind]); };
  const LEAF = 'p,h1,h2,h3,h4,ul,ol,dl,details,blockquote,.cjm,.cjm-strip,.ui-phones,.case-tabs,.fig-code';
  const walk = (el, depth) => {
    if (!el.getClientRects().length) return;
    if (el.matches('h2')) return add(el, 'head');
    if (el.matches('.case-fig')) return add(el, 'mask');
    if (el.matches('p,.legend')) return add(el, 'soft');
    const cs = getComputedStyle(el), bare = cs.backgroundColor === 'rgba(0, 0, 0, 0)' && cs.backgroundImage === 'none' && parseFloat(cs.borderTopWidth) === 0;
    if (depth < 5 && bare && el.children.length && !el.matches(LEAF)) [...el.children].forEach((c) => walk(c, depth + 1));
    else add(el, 'rise');
  };
  $$('.case-sec').forEach((s) => [...s.children].forEach((c) => walk(c, 0)));
  $$('.section-head, .exp__intro, #about .kicker, #about-title').forEach((e) => add(e, 'head'));
  $$('.nda-strip, .work-row, .sheet, .lab-card, .job, .skill-card, .tools, .certs, .soft-card, .case-next__img').forEach((e) => add(e, 'rise'));
  $$('.about__text, .sub-title, .case-next__text, .case-end-nav, .contact .kicker, .contact__sub, .contact .btn-row, .contact__links').forEach((e) => add(e, 'soft'));

  /* headings: each word starts a little off its place and out of focus */
  const words = (h) => {
    if (!h || h.children.length) return;
    const list = h.textContent.trim().split(/[ \n]+/), n = list.length; h.dataset.plain = '1'; h.textContent = '';
    list.forEach((w, i) => {
      const s = document.createElement('span'); s.className = 'hw'; s.textContent = w;
      s.style.cssText = `--dx:${rnd(-22, 22).toFixed(1)}px;--dy:${rnd(8, 30).toFixed(1)}px;--dr:${rnd(-5, 5).toFixed(1)}deg;--wd:${Math.round(60 + 420 * (1 - Math.pow(.84, i)))}ms`;
      h.append(s, i < n - 1 ? ' ' : '');
    });
  };

  /* Anything already on screen (or above it, after a reload mid-page) stays put */
  const fold = innerHeight * .92;
  const todo = picked.map(([el, k]) => [el, k, el.getBoundingClientRect().top]).filter((x) => x[2] > fold);
  const W = innerWidth, wide = W > 767, rnd = (a, b) => a + Math.random() * (b - a);
  todo.forEach(([el, k]) => {
    if (k === 'rise' && wide && !reduce) {
      const r = el.getBoundingClientRect(), side = (r.left + r.width / 2 - W / 2) / (W / 2);
      if (r.width < W * .55) { el.style.setProperty('--x', Math.round(side * 48) + 'px'); el.style.setProperty('--r', (side * 1.6).toFixed(2) + 'deg'); }
    }
    el.classList.add('rv', 'rv--' + k);
    if (k === 'head' && !reduce) words(el.matches('h2') ? el : el.querySelector('h2'));
  });

  /* A wave, not a queue: gaps shrink, and the last item never waits more than ~0.5 s */
  const wave = (i) => Math.round(480 * (1 - Math.pow(.8, i)));
  const show = (es) => es.length && es
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
      .forEach((e, i) => {
        const el = e.target; if (el.classList.contains('rv-in') || !el.classList.contains('rv')) return;
        const d = reduce ? 0 : wave(i);
        io.unobserve(el);
        el.style.setProperty('--d', d + 'ms');
        el.classList.add('rv-in');
        setTimeout(() => { el.classList.remove('rv', 'rv-in', 'rv--rise', 'rv--soft', 'rv--head', 'rv--mask', 'rv--fade'); ['--d', '--x', '--r'].forEach((v) => el.style.removeProperty(v)); (el.matches('[data-plain]') ? [el] : $$('[data-plain]', el)).forEach((h) => { h.textContent = h.textContent; delete h.dataset.plain; }); }, d + 1800);
      });
  const io = new IntersectionObserver((es) => show(es.filter((e) => e.isIntersecting)), { rootMargin: '0px 0px -9% 0px' });
  /* the very bottom of the page: nothing may stay hidden below the trigger line */
  addEventListener('scroll', () => {
    if (scrollY + innerHeight < document.documentElement.scrollHeight - 8) return;
    show($$('.rv:not(.rv-in)').map((target) => ({ target, boundingClientRect: target.getBoundingClientRect() })).filter((e) => e.boundingClientRect.top < innerHeight));
  }, { passive: true });
  requestAnimationFrame(() => requestAnimationFrame(() => todo.forEach(([el]) => io.observe(el))));

  /* ---------- tabs: sliding pill ---------- */
  $$('.case-tabs__list').forEach((l) => {
    const tabs = $$('[role="tab"]', l);
    if (tabs.length < 2) return;
    const pill = document.createElement('div'); pill.className = 'case-tabs__pill'; pill.setAttribute('aria-hidden', 'true');
    tabs.forEach((t) => { const s = document.createElement('span'); s.textContent = t.textContent; pill.appendChild(s); });
    const move = () => { const i = tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true'), n = tabs.length; pill.style.clipPath = `inset(0 ${(n - 1 - i) / n * 100}% 0 ${i / n * 100}% round 999px)`; };
    l.appendChild(pill); l.classList.add('has-pill'); move();
    new MutationObserver(move).observe(l, { subtree: true, attributeFilter: ['aria-selected'] });
  });

  if (reduce) return;

  /* ---------- diagrams ---------- */
  const scene = (el, prep) => {
    if (!el.getClientRects().length || el.getBoundingClientRect().top < fold) return;
    prep(el); el.classList.add('scene');
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); el.classList.add('is-on'); } }, { rootMargin: '0px 0px -22% 0px' });
    o.observe(el);
  };
  const steps = (sel, gap) => (el) => $$(sel, el).forEach((n, i) => { n.dataset.step = ''; n.style.setProperty('--d', 120 + i * gap + 'ms'); });
  $$('.dg-cj__cv').forEach((cv) => scene(cv.parentElement, () => { const p = $$('li', cv); p.forEach((n, i) => n.style.setProperty('--t', p.length > 1 ? i / (p.length - 1) : 0)); }));
  $$('.dg-fl__r').forEach((e) => scene(e, steps('li', 80)));
  $$('.ufx__rows').forEach((e) => scene(e, steps('.uf__item', 60)));
  $$('.uf').forEach((e) => scene(e, steps('.uf__item', 45)));
  $$('.dg-pers').forEach((e) => scene(e, () => {}));
  $$('.dg-fo__sw, .fd__sws').forEach((e) => scene(e, (el) => $$('li > i, .sw2 > :first-child', el).forEach((n, i) => { n.dataset.sw = ''; n.style.setProperty('--d', i * 45 + 'ms'); })));

  /* ---------- closing line rises word by word ---------- */
  const t = document.querySelector('.contact__title');
  if (t && t.getBoundingClientRect().top > fold) {
    const words = t.textContent.trim().split(/ +/); t.textContent = '';
    words.forEach((w, i) => { const a = document.createElement('span'), b = document.createElement('span'); a.className = 'wm'; b.textContent = w; b.style.setProperty('--i', i); a.appendChild(b); t.append(a, i < words.length - 1 ? ' ' : ''); });
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); t.classList.add('is-said'); } }, { rootMargin: '0px 0px -12% 0px' });
    o.observe(t);
  }
})();
