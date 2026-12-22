/* Clickable wireframes. Each demo keeps a small state object and redraws its phone from it. */
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const P = {
    x: 'M6 6l12 12M18 6L6 18', back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', down: 'M6 9l6 6 6-6', dots: 'M12 5v.01M12 12v.01M12 19v.01', gift: 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-2-5-7-4-5 0M12 7c2-5 7-4 5 0',
    user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-5 15-5 16 0', cup: 'M7 4h10v6a5 5 0 01-10 0zM7 6H4c0 4 2 5 3 5M17 6h3c0 4-2 5-3 5M12 15v5M8 20h8', news: 'M4 5h13v14H6a2 2 0 01-2-2zM17 9h3v8a2 2 0 01-2 2M7 9h7M7 13h7', gear: 'M12 15a3 3 0 100-6 3 3 0 000 6zM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1',
    box: 'M4 9l8-4 8 4-8 4zM4 9v8l8 4 8-4V9M12 13v8', no: 'M12 21a9 9 0 100-18 9 9 0 000 18zM5.6 5.6l12.8 12.8', wheel: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 3v18M3 12h18', ticket: 'M4 8h16v3a2 2 0 000 4v3H4v-3a2 2 0 000-4z', lock: 'M6 11h12v9H6zM8 11V8a4 4 0 018 0v3', bell: 'M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4' };
  const ic = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
  const press = (box, key, val) => $$(`[data-${key}]`, box).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset[key] === val)));
  /* redraw without losing keyboard focus */
  const draw = (el, html) => { const a = document.activeElement, id = el.contains(a) && a.dataset.a; el.innerHTML = html; if (id) { const t = $(`[data-a="${id}"]`, el); t && t.focus({ preventScroll: true }); } };
  const note = (el, [t, p, r]) => { el.innerHTML = `<h4>${t}</h4><p>${p}</p>${r ? `<p class="ig-rule">${r}</p>` : ''}`; };

  /* ---------- 1. Bonus choice in the deposit form ---------- */
  const cash = $('#demo-cash');
  if (cash) {
    const ph = $('.wf', cash), nt = $('.ig-note', cash);
    const B = { dep: ['gift', 'Deposit bonus', 'Added to this deposit'], wheel: ['wheel', 'Wheel spin', 'One spin after the deposit'], lot: ['ticket', 'Lottery ticket', 'Entry to the draw'], none: ['no', 'No bonus', 'Choose one later'] };
    const N = {
      first: ['First deposit', 'The bonus for a first deposit is already selected, so a new player does not have to search for it. It can be changed or refused in the same list.', 'Open the list and pick another option. It closes by itself and shows only the choice.'],
      again: ['Returning player', 'Nothing is selected in advance. The counter shows how many bonuses are waiting.', '“No bonus” counts for this deposit only. Next time the choice is back.'],
      code: ['Player with a promo code', 'The code field is hidden behind a link, so the form stays short. While a code is active, the list is locked: one deposit takes one bonus.', 'Type DEMO to apply a code. Type anything else to see the error.'],
      page: ['Coming from a bonus page', 'The player pressed “Get bonus” on a promotion page. The code is already in the field and applied, so there is nothing to copy.', 'Remove the code, and the list opens for choice again.'],
      empty: ['No bonuses right now', 'The counter disappears, and the list says so directly instead of staying silent.', 'The code link stays: a player may still have a code from a message.'],
      off: ['No bonuses at all', 'One switch turns off every bonus, cashback and loyalty. A window first lists what will be lost.', 'The switch stays off for the next deposits too, until the player turns it back on.'] };
    let s, tm; const say = (t) => { s.toast = t; clearTimeout(tm); tm = setTimeout(() => { s.toast = ''; render(); }, 2600); };
    const set = (k) => { s = { k, off: false, ask: false, open: false, sel: k === 'first' ? 'dep' : '', code: k === 'code' ? 'open' : k === 'page' ? 'on' : '', val: k === 'page' ? 'DEMO' : '', toast: '' }; if (k === 'page') say('Code applied to this deposit'); press(cash, 'sc', k); note(nt, N[k]); render(); };
    const render = () => {
      const lock = s.code === 'on', c = B[s.sel], list = s.k === 'empty' ? [] : ['dep', 'wheel', 'lot', 'none'];
      const head = c ? `${ic(c[0])}<span><b>${c[1]}</b><small>${c[2]}</small></span>` : `${ic('gift')}<span><b>Choose your bonus</b></span>${list.length ? '<span class="cnt">3</span>' : ''}`;
      const block = s.off ? '<p class="warn">Bonuses are off. Use the switch above to get deposit bonuses, cashback and loyalty rewards again.</p>' : `
        <div class="dd ${s.open ? 'is-open' : ''} ${lock ? 'is-off' : ''}"><button type="button" data-a="dd" aria-expanded="${s.open}" ${lock ? 'disabled' : ''}>${head}${ic('down')}</button>
        ${s.open ? (list.length ? `<ul role="radiogroup" aria-label="Bonuses">${list.map((b) => `<li><button type="button" role="radio" data-a="pick-${b}" aria-checked="${s.sel === b}">${ic(B[b][0])}<span><b>${B[b][1]}</b><small>${B[b][2]}</small></span><i class="dd__r"></i></button></li>`).join('')}</ul>` : `<div class="dd__empty"><b>No bonuses available</b><small>New offers are on the way</small></div>`) : ''}</div>
        ${s.code ? `<div class="code ${s.code === 'err' ? 'is-err' : ''}"><input id="cash-code" data-a="inp" aria-label="Promo code" placeholder="Paste a code" autocomplete="off" value="${s.val.replace(/[^\w-]/g, '')}" ${lock ? 'readonly' : ''}><button type="button" data-a="${lock ? 'rm' : 'apply'}">${lock ? 'Remove' : 'Apply'}</button></div>${s.code === 'err' ? '<p class="err" role="alert">This code does not work. Check it and try again.</p>' : ''}` : '<button type="button" class="lnk" data-a="link">I have a promo code</button>'}`;
      draw(ph, `<div class="wf__top"><b>Deposit</b>${ic('x')}</div><div class="wf__row"><i class="g"></i><i class="g"></i><i class="g"></i></div><p class="wf__lab">Amount</p><i class="g"></i><hr>
        <div class="wf__lab">Bonuses<button type="button" class="tgl" role="switch" data-a="tgl" aria-checked="${s.off}">Turn all off<i></i></button></div>${block}<hr><p class="wf__lab">Card details</p><i class="g"></i><button type="button" class="wf__cta" data-a="pay">Pay</button>
        ${s.toast ? `<p class="toast" role="status">${s.toast}</p>` : ''}${s.ask ? `<div class="pop"><div class="pop__box" role="dialog" aria-label="Turn off bonuses"><b>If you turn this off, you lose:</b><ul><li>Deposit bonuses</li><li>Cashback and loyalty rewards</li><li>Promotions you have joined</li></ul><p>You can turn them on again at any time.</p><div class="pop__two"><button type="button" class="wf__cta wf__cta--g" data-a="no">Back</button><button type="button" class="wf__cta" data-a="yes">Turn off</button></div></div></div>` : ''}`);
    };
    cash.addEventListener('input', (e) => { if (e.target.dataset.a === 'inp') s.val = e.target.value; });
    const apply = () => { if (s.val.trim().toUpperCase() === 'DEMO') { s.code = 'on'; s.val = 'DEMO'; s.open = false; s.sel = ''; say('Code applied to this deposit'); } else s.code = 'err'; };
    cash.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.dataset.a === 'inp' && s.code !== 'on') { apply(); render(); } });
    cash.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return; if (b.dataset.sc) return set(b.dataset.sc);
      const a = b.dataset.a; if (!a) return;
      if (a === 'dd') s.open = !s.open; else if (a.startsWith('pick-')) { s.sel = a.slice(5); s.open = false; } else if (a === 'link') { s.code = 'open'; s.val = ''; } else if (a === 'apply') apply();
      else if (a === 'rm') { s.code = 'open'; s.val = ''; say('Code removed'); } else if (a === 'tgl') { if (s.off) { s.off = false; say('Bonuses are on again, with cashback and loyalty'); } else s.ask = true; } else if (a === 'no') s.ask = false; else if (a === 'yes') { s.ask = false; s.off = true; s.open = false; }
      else if (a === 'pay') say('The demo ends here');
      render();
    });
    set('first');
  }

  /* ---------- 2. Inbox ---------- */
  const inb = $('#demo-inbox');
  if (inb) {
    const ph = $('.wf', inb), nt = $('.ig-note', inb);
    const start = () => [{ t: 'you', i: 'user', h: 'Personal bonus', d: 'Today', a: 'Get bonus', n: 1 }, { t: 'you', i: 'gear', h: 'New payment method', d: 'Yesterday', a: 'Verify documents', n: 1, sys: 1 }, { t: 'you', i: 'user', h: 'Congratulations', d: '3 March', a: 'Get bonus', n: 0 }, { t: 'promo', i: 'cup', h: 'Tournament has started', d: 'Today', a: 'Take part', n: 1 }, { t: 'promo', i: 'gift', h: 'Seasonal calendar', d: '2 March', a: 'Open calendar', n: 0 }];
    let L = start(), s = { tab: 'you', un: false, menu: false, open: -1, dep: false };
    const N = { list: ['Three tabs, one unread filter', 'Personal messages come first. A dot marks a tab with something new, and the number by the title counts all unread messages.', 'Open the menu in the corner. “Show unread” and “Mark all as read” work across all tabs at once.'], msg: ['One message, one action', 'Each type has its own button: get a bonus, take part, browse, verify documents. The end date sits right above it.', 'Press the button, then close the window. You are back on the same message, not at the start.'], dep: ['The window opens on top', 'The deposit form covers the message but does not replace it.', 'Close it without paying, and the message is still there.'], empty: ['Nothing here yet', 'An empty tab says so, so it does not look broken.', ''] };
    const render = () => {
      const un = L.filter((m) => m.n).length, vis = L.map((m, i) => [m, i]).filter(([m]) => m.t === s.tab && (!s.un || m.n));
      if (s.open >= 0) { const m = L[s.open]; draw(ph, `<div class="slide"><div class="wf__top"><button type="button" class="wf__ico" data-a="back" aria-label="Back">${ic('back')}</button><b>${m.sys ? 'System' : m.t === 'you' ? 'For you' : 'Promo'}</b><span class="wf__ico"></span></div><b style="font:600 20px/1.25 var(--f-sans)">${m.h}</b><small>${m.d}</small><i class="g" style="height:120px"></i><i class="g g--t"></i><i class="g g--t"></i><i class="g g--t g--s"></i><p class="warn">${m.sys ? 'Upload a document so withdrawals stay fast' : 'Available until 3 April'}</p><button type="button" class="wf__cta wf__cta--b" data-a="act">${m.a}</button></div>${s.dep ? `<div class="pop"><div class="pop__box"><div class="wf__top"><b>${m.a === 'Get bonus' ? 'Deposit' : m.a}</b><button type="button" class="wf__ico" data-a="cl" aria-label="Close">${ic('x')}</button></div><i class="g"></i><i class="g"></i><i class="g"></i></div></div>` : ''}`); note(nt, N[s.dep ? 'dep' : 'msg']); return; }
      draw(ph, `<div class="wf__top"><span class="wf__ico">${ic('back')}</span><b>Inbox ${un ? `<span class="cnt">${un}</span>` : ''}</b><button type="button" class="wf__ico" data-a="menu" aria-label="Inbox menu" aria-expanded="${s.menu}">${ic('dots')}</button></div>${s.menu ? `<div class="menu"><button type="button" data-a="un">${s.un ? 'Show all' : 'Show unread'}</button><button type="button" data-a="read">Mark all as read</button></div>` : ''}
        <div class="tabs3" role="tablist">${[['you', 'For you'], ['promo', 'Promo'], ['news', 'News']].map(([k, t]) => `<button type="button" role="tab" data-a="t-${k}" aria-selected="${s.tab === k}">${t}${L.some((m) => m.t === k && m.n) ? '<i class="dot"></i>' : ''}</button>`).join('')}</div>
        ${vis.length ? `<div>${vis.map(([m, i]) => `<button type="button" class="msg ${m.n ? 'is-new' : ''}" data-a="m-${i}"><span class="msg__i">${ic(m.i)}${m.n ? '<i class="dot"></i>' : ''}</span><span><b>${m.h}</b><small>${m.d}</small></span>${ic('next')}</button>`).join('')}</div>` : `<div class="empty">${ic('box')}No messages for you at the moment</div>`}`);
      note(nt, vis.length ? N.list : N.empty);
    };
    inb.addEventListener('click', (e) => {
      const b = e.target.closest('[data-a]'); if (!b) { if (s.menu) { s.menu = false; render(); } return; } const a = b.dataset.a;
      if (a === 'reset') { L = start(); s = { tab: 'you', un: false, menu: false, open: -1, dep: false }; }
      else if (a === 'menu') s.menu = !s.menu; else if (a === 'un') { s.un = !s.un; s.menu = false; } else if (a === 'read') { L.forEach((m) => { m.n = 0; }); s.menu = false; } else if (a.startsWith('t-')) { s.tab = a.slice(2); s.menu = false; } else if (a.startsWith('m-')) { s.open = +a.slice(2); L[s.open].n = 0; s.menu = false; } else if (a === 'back') s.open = -1; else if (a === 'act') s.dep = true; else if (a === 'cl') s.dep = false;
      render();
    });
    render();
  }

  /* ---------- 3. Advent map ---------- */
  const adv = $('#demo-advent');
  if (adv) {
    const TODAY = 11, used = [1, 2, 4, 5, 6, 8, 10], map = $('.map', adv), sc = $('.map__scroll', adv), inn = $('.map__in', adv), popBox = $('.map__popbox', adv);
    let s = { view: innerWidth < 768 ? 'phone' : 'desk', who: 'in', when: 'on' }, last;
    const pos = (i) => { if (s.view === 'phone') return [i % 2 ? 218 : 118, 60 + i * 80]; const x = 60 + i * 80; return [x, 210 + Math.sin(i * 1.05) * 126]; };
    const kind = (d) => s.when === 'before' || d > TODAY ? 'later' : d === TODAY ? 'now' : s.who === 'in' && used.includes(d) ? 'done' : 'missed';
    const line = (a, b) => { let p = ''; for (let i = a; i <= b; i += .1) { const q = s.view === 'phone' ? [168 + 50 * -Math.cos(i * Math.PI), 60 + i * 80] : pos(i); p += (p ? 'L' : 'M') + q.map((v) => v.toFixed(1)).join(' '); } return p; };
    const centre = (smooth) => { const [x, y] = pos(TODAY - 1), o = { behavior: smooth && !reduce ? 'smooth' : 'instant' }; s.view === 'phone' ? sc.scrollTo({ top: y - sc.clientHeight / 2, ...o }) : sc.scrollTo({ left: x - sc.clientWidth / 2, ...o }); };
    const shut = () => { popBox.innerHTML = ''; last && last.focus({ preventScroll: true }); };
    const pop = (h) => { popBox.innerHTML = `<div class="map__pop"><div class="pop__box" role="dialog" aria-label="Day card">${h}</div></div>`; };
    const card = (d) => { const k = kind(d); pop(`<div class="wf__top"><span class="cnt">${d} Dec</span><button type="button" class="wf__ico" data-a="shut" aria-label="Close">${ic('x').replace('class="i"', 'class="i" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"')}</button></div><i class="g" style="height:70px"></i><b>${{ later: 'Gift of the day', now: 'Today’s gift', done: 'You used this gift', missed: 'This day has passed' }[k]}</b><i class="g g--t"></i>${{ later: '<button class="wf__cta" disabled>Coming soon</button>', now: '<button type="button" class="wf__cta wf__cta--b" data-a="shut">Get bonus</button>', done: '<button class="wf__cta" disabled>Completed ✓</button>', missed: '<button class="wf__cta" disabled>Expired</button>' }[k]}`); const f = $('[data-a="shut"]', popBox); f && f.focus({ preventScroll: true }); };
    const render = () => {
      map.classList.toggle('is-phone', s.view === 'phone'); press(adv, 'view', s.view); press(adv, 'who', s.who); press(adv, 'when', s.when);
      inn.innerHTML = `<svg aria-hidden="true"><path d="${line(0, TODAY - 1)}" fill="none" stroke="${s.when === 'before' ? '#AEB7C4' : '#2E6DB9'}" stroke-width="2.5" stroke-dasharray="7 7"/><path d="${line(TODAY - 1, 24)}" fill="none" stroke="#AEB7C4" stroke-width="2.5" stroke-dasharray="7 7"/></svg>` + Array.from({ length: 25 }, (_, i) => { const [x, y] = pos(i), k = kind(i + 1); return `<button type="button" class="day ${k}" data-d="${i + 1}" style="left:${x}px;top:${y}px" aria-label="${i + 1} December, ${{ later: 'coming soon', now: 'today', done: 'completed', missed: 'expired' }[k]}">${i + 1}${k === 'done' ? '<em>✓</em>' : k === 'missed' ? '<em>–</em>' : ''}</button>`; }).join('');
      popBox.innerHTML = ''; if (s.when === 'before') pop('<b>The calendar opens in</b><div class="timer"><span><b>03</b>days</span><span><b>14</b>hours</span><span><b>25</b>min</span><span><b data-sec>40</b>sec</span></div><button type="button" class="wf__cta wf__cta--g" data-a="on">Go to the home page</button>');
      centre();
    };
    adv.addEventListener('click', (e) => { const b = e.target.closest('button'); if (e.target.classList.contains('map__pop') && s.when === 'on') return shut(); if (!b) return; for (const k of ['view', 'who', 'when']) if (b.dataset[k]) { s[k] = b.dataset[k]; return render(); } if (b.dataset.d) { last = b; card(+b.dataset.d); } else if (b.dataset.a === 'shut') shut(); else if (b.dataset.a === 'on') { s.when = 'on'; render(); } else if (b.dataset.a === 'centre') centre(true); });
    adv.addEventListener('keydown', (e) => { if (e.key === 'Escape' && s.when === 'on') shut(); });
    render(); addEventListener('load', () => centre());
    let sec = 40; setInterval(() => { const t = $('[data-sec]', adv); if (t) t.textContent = String(sec = (sec + 59) % 60).padStart(2, '0'); }, 1000);
  }

  /* ---------- 4. Wheel ---------- */
  const wh = $('#demo-wheel');
  if (wh) {
    const ph = $('.wf', wh), nt = $('.ig-note', wh); let s = { who: 'reg', wheel: 'classic', step: 'dep', win: false, bell: false, toast: '' }, turn = 0, busy = false;
    const sect = (v) => Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4 - Math.PI / 8 - Math.PI / 2, b = a + Math.PI / 4, q = (t, r) => `${(100 + Math.cos(t) * r).toFixed(1)} ${(100 + Math.sin(t) * r).toFixed(1)}`; const m = a + Math.PI / 8; return `<path d="M100 100L${q(a, 92)}A92 92 0 0 1 ${q(b, 92)}Z" fill="${i % 2 ? '#fff' : v ? '#C9D8EC' : '#EEF1F6'}" stroke="${v ? '#2E6DB9' : '#AEB7C4'}" stroke-width="1.5"/><circle cx="${(100 + Math.cos(m) * 66).toFixed(1)}" cy="${(100 + Math.sin(m) * 66).toFixed(1)}" r="${i % 3 ? 7 : 11}" fill="${v ? '#2E6DB9' : '#AEB7C4'}"/>`; }).join('') + `<circle cx="100" cy="100" r="17" fill="#fff" stroke="${v ? '#2E6DB9' : '#AEB7C4'}" stroke-width="2"/>`;
    const T = { guest: ['Guest', 'A visitor can look at both wheels before signing up. The main button leads to registration, and right after it to the deposit form.', 'Both wheels stay open: the visitor sees what the status gives.'], ok: { dep: ['Before the deposit', 'The page explains three steps and offers one action. The deposit gives a spin.', 'The form opens from this button, not from a separate page.'], spin: ['One spin is waiting', 'The steps are gone, because the player has already done them. Only the wheel, the number of spins and the button are left.', 'Press “Spin now”.'], after: ['After the spin', 'The page does not go back to the start. It shows zero spins and the next possible step.', 'If the win window was closed without collecting, the bell keeps a reminder.'] }, regvip: ['A regular player on the VIP wheel', 'The main button is locked. A panel explains why and gives two ways on: learn about the status or go to the classic wheel.', 'Locked does not mean stuck: there is always a next step.'], vipcl: ['A VIP player on the classic wheel', 'VIP players only spin their own wheel. The panel says so and links to it.', 'The same panel, a different reason.'] };
    const render = () => {
      const g = s.who === 'guest', lock = !g && (s.who === 'vip') !== (s.wheel === 'vip'), v = s.wheel === 'vip'; press(wh, 'who', s.who); press(wh, 'wheel', s.wheel); press(wh, 'step', s.step); $$('[data-step]', wh).forEach((b) => { b.disabled = g; });
      const cta = g ? 'Start playing' : { dep: 'Deposit and spin', spin: 'Spin now', after: 'Deposit and try again' }[s.step];
      draw(ph, `<div class="wf__top"><b>Wheel of fortune</b><span class="wf__ico" style="position:relative">${ic('bell')}${s.bell ? '<i class="dot" style="position:absolute;top:6px;right:6px"></i>' : ''}</span></div><div class="seg2"><button type="button" data-a="w-classic" aria-pressed="${!v}">Classic wheel</button><button type="button" data-a="w-vip" aria-pressed="${v}">VIP wheel</button></div><div class="whl"><svg viewBox="0 0 200 200" aria-hidden="true" style="transform:rotate(${turn}deg)">${sect(v)}</svg></div>
        ${!g && s.step !== 'dep' ? `<p class="spins">You have <b>${s.step === 'spin' && !lock ? '1 spin' : '0 spins'}</b></p>` : ''}<button type="button" class="wf__cta" data-a="go" ${lock ? 'disabled' : ''}>${cta}</button>
        ${lock ? `<div class="lock">${v ? 'You need VIP status to spin this wheel<button type="button" class="wf__cta wf__cta--g" data-a="how">How to become VIP</button><button type="button" class="lnk" data-a="w-classic">Go to the classic wheel</button>' : 'VIP players have their own wheel<button type="button" class="wf__cta wf__cta--b" data-a="w-vip">Go to the VIP wheel</button>'}</div>` : s.step === 'dep' || g ? '<div class="wf__row"><i class="g" style="height:70px"></i><i class="g" style="height:70px"></i><i class="g" style="height:70px"></i></div>' : '<i class="g g--t"></i><i class="g g--t g--s"></i>'}
        ${s.toast ? `<p class="toast" role="status">${s.toast}</p>` : ''}${s.win ? `<div class="pop"><div class="pop__box" role="dialog" aria-label="Result"><div class="wf__top"><b>You win a prize</b><button type="button" class="wf__ico" data-a="cl" aria-label="Close">${ic('x')}</button></div><i class="g" style="height:90px"></i><button type="button" class="wf__cta wf__cta--b" data-a="col">Collect the prize</button><button type="button" class="wf__cta wf__cta--g" data-a="again">Deposit and try again</button></div></div>` : ''}`);
      note(nt, g ? T.guest : lock ? (v ? T.regvip : T.vipcl) : T.ok[s.step]);
    };
    let tm; const say = (t) => { s.toast = t; clearTimeout(tm); tm = setTimeout(() => { s.toast = ''; if (!busy) render(); }, 2600); };
    wh.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b || busy) return; const a = b.dataset.a;
      for (const k of ['who', 'wheel', 'step']) if (b.dataset[k]) { s[k] = b.dataset[k]; s.win = false; if (k === 'who' && s.who !== 'guest') s.wheel = s.who === 'vip' ? 'vip' : 'classic'; return render(); }
      if (!a) return;
      if (a.startsWith('w-')) s.wheel = a.slice(2);
      else if (a === 'go' && s.who === 'guest') { say('Registration, then the deposit form'); s.who = 'reg'; s.wheel = 'classic'; s.step = 'dep'; }
      else if (a === 'go' && s.step === 'spin') { busy = true; turn += 1440 + Math.floor(Math.random() * 8) * 45; $('.whl svg', ph).style.transform = `rotate(${turn}deg)`; b.disabled = true; setTimeout(() => { busy = false; s.step = 'after'; s.win = true; render(); }, reduce ? 200 : 3300); return; }
      else if (a === 'go' || a === 'again') { s.win = false; s.step = 'spin'; say('Deposit made. One spin added'); }
      else if (a === 'col') { s.win = false; s.bell = false; say('Opens the bonuses in the account'); } else if (a === 'cl') { s.win = false; s.bell = true; } else if (a === 'how') say('Opens the page about VIP status');
      render();
    });
    render();
  }
}
