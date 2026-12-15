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
      row.addEventListener('mouseenter', () => { preview.textContent = row.dataset.cover + ' cover'; preview.classList.add('is-visible'); });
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
