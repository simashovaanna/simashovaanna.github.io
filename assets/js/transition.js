/* Page-to-page: give the clicked project's screen the shared name just before leaving, and on the way back.
   Loaded in <head> without defer because these events fire before the first paint. */
(() => {
  const slug = (u) => { const m = /\/work\/([^/]+)\//.exec(u || ''); return m && m[1]; };
  const uk = (u) => /\/uk\//.test(u || '');
  /* on a phone the cover is in the list; on desktop it is the sheet beside it */
  const card = (s) => { if (!s) return null; const a = document.querySelector(`.work-row[href$="/work/${s}/"] .work-row__cover`), f = document.querySelector(`.sheet__img img.is-on[data-for$="/work/${s}/"]`); return a && a.getClientRects().length ? a : f; };
  const name = (el, vt) => { if (!el) return; el.style.viewTransitionName = 'project'; vt.finished.finally(() => { el.style.viewTransitionName = ''; }); };
  addEventListener('pageswap', (e) => {
    if (!e.viewTransition || !e.activation) return;
    const to = e.activation.entry.url, s = slug(to), hero = document.querySelector('.case-cover img');
    if (uk(to) !== uk(location.href)) return;
    if (!hero) return name(card(s), e.viewTransition);
    const next = document.querySelector('.case-next__card');
    if (s && next && slug(next.href) === s) { hero.style.viewTransitionName = 'none'; name(next.querySelector('.case-next__img'), e.viewTransition); e.viewTransition.finished.finally(() => { hero.style.viewTransitionName = ''; }); }
  });
  addEventListener('pagereveal', (e) => {
    if (!e.viewTransition || document.querySelector('.case-hero')) return;
    const from = window.navigation && navigation.activation && navigation.activation.from;
    name(card(slug(from && from.url)), e.viewTransition);
  });
})();
