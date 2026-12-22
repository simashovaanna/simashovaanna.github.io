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
  $$('.section-head, .exp__intro, #about-title').forEach((e) => add(e, 'head'));
  $$('.work-card__stage').forEach((e) => add(e, 'mask'));
  $$('.work-card__name, .work-card__meta, .work-card__text').forEach((e) => add(e, 'soft'));
  $$('.work-item--nda, .job, .skill-card, .tools, .certs, .soft-card, .case-next .case-stage').forEach((e) => add(e, 'rise'));
  $$('.about__text, .sub-title, .case-next__text, .case-end-nav, .contact__sub, .contact .btn-row, .contact__links').forEach((e) => add(e, 'soft'));

  /* Anything already on screen (or above it, after a reload mid-page) stays put */
  const fold = innerHeight * .92;
  const todo = picked.map(([el, k]) => [el, k, el.getBoundingClientRect().top]).filter((x) => x[2] > fold);
  todo.forEach(([el, k]) => el.classList.add('rv', 'rv--' + k));

  /* A wave, not a queue: gaps shrink, and the last item never waits more than ~0.3 s */
  const wave = (i) => Math.round(300 * (1 - Math.pow(.78, i)));
  const io = new IntersectionObserver((es) => {
    es.filter((e) => e.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
      .forEach((e, i) => {
        const el = e.target, d = reduce ? 0 : wave(i);
        io.unobserve(el);
        el.style.setProperty('--d', d + 'ms');
        el.classList.add('rv-in');
        setTimeout(() => { el.classList.remove('rv', 'rv-in', 'rv--rise', 'rv--soft', 'rv--head', 'rv--mask', 'rv--fade'); el.style.removeProperty('--d'); }, d + 1000);
      });
  }, { rootMargin: '0px 0px -7% 0px' });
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
