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
    const B = { dep: ['gift', 'Бонус на депозит', 'Додається до цього депозиту'], wheel: ['wheel', 'Обертання колеса', 'Одне обертання після депозиту'], lot: ['ticket', 'Лотерейний квиток', 'Участь у розіграші'], none: ['no', 'Без бонусу', 'Оберете пізніше'] };
    const N = {
      first: ['Перший депозит', 'Бонус на перший депозит уже обрано, тож новому гравцеві не треба його шукати. Змінити його чи відмовитися можна в тому самому списку.', 'Відкрийте список і оберіть інший варіант. Він сам закриється й покаже лише вибір.'],
      again: ['Гравець, який повертається', 'Заздалегідь нічого не обрано. Лічильник показує, скільки бонусів чекає.', '«Без бонусу» діє лише на цей депозит. Наступного разу вибір з’явиться знову.'],
      code: ['Гравець із промокодом', 'Поле коду сховане за посиланням, тому форма лишається короткою. Поки код активний, список заблоковано: один депозит, один бонус.', 'Введіть DEMO, щоб застосувати код. Введіть щось інше, щоб побачити помилку.'],
      page: ['Перехід зі сторінки бонусу', 'Гравець натиснув «Отримати бонус» на сторінці акції. Код уже в полі та застосований, копіювати нічого не треба.', 'Приберіть код, і список знову стане доступним.'],
      empty: ['Бонусів зараз немає', 'Лічильник зникає, а список прямо про це каже, а не мовчить.', 'Посилання на код лишається: гравець може мати код із повідомлення.'],
      off: ['Без жодних бонусів', 'Один перемикач вимикає всі бонуси, кешбек і лояльність. Спершу вікно показує, що гравець втратить.', 'Бонуси лишаються вимкненими й для наступних депозитів, доки гравець не ввімкне їх знову.'] };
    let s, tm; const say = (t) => { s.toast = t; clearTimeout(tm); tm = setTimeout(() => { s.toast = ''; render(); }, 2600); };
    const set = (k) => { s = { k, off: false, ask: false, open: false, sel: k === 'first' ? 'dep' : '', code: k === 'code' ? 'open' : k === 'page' ? 'on' : '', val: k === 'page' ? 'DEMO' : '', toast: '' }; if (k === 'page') say('Код застосовано до цього депозиту'); press(cash, 'sc', k); note(nt, N[k]); render(); };
    const render = () => {
      const lock = s.code === 'on', c = B[s.sel], list = s.k === 'empty' ? [] : ['dep', 'wheel', 'lot', 'none'];
      const head = c ? `${ic(c[0])}<span><b>${c[1]}</b><small>${c[2]}</small></span>` : `${ic('gift')}<span><b>Оберіть бонус</b></span>${list.length ? '<span class="cnt">3</span>' : ''}`;
      const block = s.off ? '<p class="warn">Бонуси вимкнено. Скористайтеся перемикачем вище, щоб знову отримувати бонуси на депозит, кешбек і винагороди за лояльність.</p>' : `
        <div class="dd ${s.open ? 'is-open' : ''} ${lock ? 'is-off' : ''}"><button type="button" data-a="dd" aria-expanded="${s.open}" ${lock ? 'disabled' : ''}>${head}${ic('down')}</button>
        ${s.open ? (list.length ? `<ul role="radiogroup" aria-label="Бонуси">${list.map((b) => `<li><button type="button" role="radio" data-a="pick-${b}" aria-checked="${s.sel === b}">${ic(B[b][0])}<span><b>${B[b][1]}</b><small>${B[b][2]}</small></span><i class="dd__r"></i></button></li>`).join('')}</ul>` : `<div class="dd__empty"><b>Немає доступних бонусів</b><small>Скоро з’являться нові пропозиції</small></div>`) : ''}</div>
        ${s.code ? `<div class="code ${s.code === 'err' ? 'is-err' : ''}"><input id="cash-code" data-a="inp" aria-label="Промокод" placeholder="Вставте код" autocomplete="off" value="${s.val.replace(/[^\w-]/g, '')}" ${lock ? 'readonly' : ''}><button type="button" data-a="${lock ? 'rm' : 'apply'}">${lock ? 'Прибрати' : 'Застосувати'}</button></div>${s.code === 'err' ? '<p class="err" role="alert">Цей код не працює. Перевірте його та спробуйте ще раз.</p>' : ''}` : '<button type="button" class="lnk" data-a="link">У мене є промокод</button>'}`;
      draw(ph, `<div class="wf__top"><b>Депозит</b>${ic('x')}</div><div class="wf__row"><i class="g"></i><i class="g"></i><i class="g"></i></div><p class="wf__lab">Сума</p><i class="g"></i><hr>
        <div class="wf__lab">Бонуси<button type="button" class="tgl" role="switch" data-a="tgl" aria-checked="${s.off}">Вимкнути все<i></i></button></div>${block}<hr><p class="wf__lab">Дані картки</p><i class="g"></i><button type="button" class="wf__cta" data-a="pay">Оплатити</button>
        ${s.toast ? `<p class="toast" role="status">${s.toast}</p>` : ''}${s.ask ? `<div class="pop"><div class="pop__box" role="dialog" aria-label="Вимкнути бонуси"><b>Якщо вимкнути, ви втратите:</b><ul><li>Бонуси на депозит</li><li>Кешбек і винагороди за лояльність</li><li>Акції, у яких ви берете участь</li></ul><p>Увімкнути їх знову можна будь-коли.</p><div class="pop__two"><button type="button" class="wf__cta wf__cta--g" data-a="no">Назад</button><button type="button" class="wf__cta" data-a="yes">Вимкнути</button></div></div></div>` : ''}`);
    };
    cash.addEventListener('input', (e) => { if (e.target.dataset.a === 'inp') s.val = e.target.value; });
    const apply = () => { if (s.val.trim().toUpperCase() === 'DEMO') { s.code = 'on'; s.val = 'DEMO'; s.open = false; s.sel = ''; say('Код застосовано до цього депозиту'); } else s.code = 'err'; };
    cash.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.dataset.a === 'inp' && s.code !== 'on') { apply(); render(); } });
    cash.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return; if (b.dataset.sc) return set(b.dataset.sc);
      const a = b.dataset.a; if (!a) return;
      if (a === 'dd') s.open = !s.open; else if (a.startsWith('pick-')) { s.sel = a.slice(5); s.open = false; } else if (a === 'link') { s.code = 'open'; s.val = ''; } else if (a === 'apply') apply();
      else if (a === 'rm') { s.code = 'open'; s.val = ''; say('Код прибрано'); } else if (a === 'tgl') { if (s.off) { s.off = false; say('Бонуси знову ввімкнено разом із кешбеком і лояльністю'); } else s.ask = true; } else if (a === 'no') s.ask = false; else if (a === 'yes') { s.ask = false; s.off = true; s.open = false; }
      else if (a === 'pay') say('На цьому демо закінчується');
      render();
    });
    set('first');
  }

  /* ---------- 2. Inbox ---------- */
  const inb = $('#demo-inbox');
  if (inb) {
    const ph = $('.wf', inb), nt = $('.ig-note', inb);
    const start = () => [{ t: 'you', i: 'user', h: 'Особистий бонус', d: 'Сьогодні', a: 'Отримати бонус', n: 1 }, { t: 'you', i: 'gear', h: 'Новий спосіб оплати', d: 'Учора', a: 'Підтвердити документи', n: 1, sys: 1 }, { t: 'you', i: 'user', h: 'Вітаємо', d: '3 березня', a: 'Отримати бонус', n: 0 }, { t: 'promo', i: 'cup', h: 'Турнір почався', d: 'Сьогодні', a: 'Взяти участь', n: 1 }, { t: 'promo', i: 'gift', h: 'Сезонний календар', d: '2 березня', a: 'Відкрити календар', n: 0 }];
    let L = start(), s = { tab: 'you', un: false, menu: false, open: -1, dep: false };
    const N = { list: ['Три вкладки, один фільтр непрочитаних', 'Особисті повідомлення йдуть першими. Крапка позначає вкладку з чимось новим, а число біля заголовка рахує всі непрочитані.', 'Відкрийте меню в кутку. «Показати непрочитані» та «Позначити все прочитаним» діють одразу на всі вкладки.'], msg: ['Одне повідомлення, одна дія', 'Кожен тип має свою кнопку: отримати бонус, взяти участь, переглянути, підтвердити документи. Кінцева дата стоїть просто над нею.', 'Натисніть кнопку, а потім закрийте вікно. Ви знову в тому самому повідомленні, а не на початку.'], dep: ['Вікно відкривається поверх', 'Форма депозиту перекриває повідомлення, але не замінює його.', 'Закрийте її без оплати, і повідомлення лишиться на місці.'], empty: ['Тут поки порожньо', 'Порожня вкладка прямо про це каже, тож не здається зламаною.', ''] };
    const render = () => {
      const un = L.filter((m) => m.n).length, vis = L.map((m, i) => [m, i]).filter(([m]) => m.t === s.tab && (!s.un || m.n));
      if (s.open >= 0) { const m = L[s.open]; draw(ph, `<div class="slide"><div class="wf__top"><button type="button" class="wf__ico" data-a="back" aria-label="Назад">${ic('back')}</button><b>${m.sys ? 'Системні' : m.t === 'you' ? 'Для вас' : 'Акції'}</b><span class="wf__ico"></span></div><b style="font:600 20px/1.25 var(--f-sans)">${m.h}</b><small>${m.d}</small><i class="g" style="height:120px"></i><i class="g g--t"></i><i class="g g--t"></i><i class="g g--t g--s"></i><p class="warn">${m.sys ? 'Завантажте документ, щоб виведення коштів лишалося швидким' : 'Доступно до 3 квітня'}</p><button type="button" class="wf__cta wf__cta--b" data-a="act">${m.a}</button></div>${s.dep ? `<div class="pop"><div class="pop__box"><div class="wf__top"><b>${m.a === 'Отримати бонус' ? 'Депозит' : m.a}</b><button type="button" class="wf__ico" data-a="cl" aria-label="Закрити">${ic('x')}</button></div><i class="g"></i><i class="g"></i><i class="g"></i></div></div>` : ''}`); note(nt, N[s.dep ? 'dep' : 'msg']); return; }
      draw(ph, `<div class="wf__top"><span class="wf__ico">${ic('back')}</span><b>Сповіщення ${un ? `<span class="cnt">${un}</span>` : ''}</b><button type="button" class="wf__ico" data-a="menu" aria-label="Меню сповіщень" aria-expanded="${s.menu}">${ic('dots')}</button></div>${s.menu ? `<div class="menu"><button type="button" data-a="un">${s.un ? 'Показати всі' : 'Показати непрочитані'}</button><button type="button" data-a="read">Позначити все прочитаним</button></div>` : ''}
        <div class="tabs3" role="tablist">${[['you', 'Для вас'], ['promo', 'Акції'], ['news', 'Новини']].map(([k, t]) => `<button type="button" role="tab" data-a="t-${k}" aria-selected="${s.tab === k}">${t}${L.some((m) => m.t === k && m.n) ? '<i class="dot"></i>' : ''}</button>`).join('')}</div>
        ${vis.length ? `<div>${vis.map(([m, i]) => `<button type="button" class="msg ${m.n ? 'is-new' : ''}" data-a="m-${i}"><span class="msg__i">${ic(m.i)}${m.n ? '<i class="dot"></i>' : ''}</span><span><b>${m.h}</b><small>${m.d}</small></span>${ic('next')}</button>`).join('')}</div>` : `<div class="empty">${ic('box')}Зараз для вас немає повідомлень</div>`}`);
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
    const pop = (h) => { popBox.innerHTML = `<div class="map__pop"><div class="pop__box" role="dialog" aria-label="Картка дня">${h}</div></div>`; };
    const card = (d) => { const k = kind(d); pop(`<div class="wf__top"><span class="cnt">${d} груд.</span><button type="button" class="wf__ico" data-a="shut" aria-label="Закрити">${ic('x').replace('class="i"', 'class="i" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"')}</button></div><i class="g" style="height:70px"></i><b>${{ later: 'Подарунок дня', now: 'Сьогоднішній подарунок', done: 'Ви вже використали цей подарунок', missed: 'Цей день минув' }[k]}</b><i class="g g--t"></i>${{ later: '<button class="wf__cta" disabled>Незабаром</button>', now: '<button type="button" class="wf__cta wf__cta--b" data-a="shut">Отримати бонус</button>', done: '<button class="wf__cta" disabled>Використано ✓</button>', missed: '<button class="wf__cta" disabled>Прострочено</button>' }[k]}`); const f = $('[data-a="shut"]', popBox); f && f.focus({ preventScroll: true }); };
    const render = () => {
      map.classList.toggle('is-phone', s.view === 'phone'); press(adv, 'view', s.view); press(adv, 'who', s.who); press(adv, 'when', s.when);
      inn.innerHTML = `<svg aria-hidden="true"><path d="${line(0, TODAY - 1)}" fill="none" stroke="${s.when === 'before' ? '#AEB7C4' : '#2E6DB9'}" stroke-width="2.5" stroke-dasharray="7 7"/><path d="${line(TODAY - 1, 24)}" fill="none" stroke="#AEB7C4" stroke-width="2.5" stroke-dasharray="7 7"/></svg>` + Array.from({ length: 25 }, (_, i) => { const [x, y] = pos(i), k = kind(i + 1); return `<button type="button" class="day ${k}" data-d="${i + 1}" style="left:${x}px;top:${y}px" aria-label="${i + 1} грудня, ${{ later: 'незабаром', now: 'сьогодні', done: 'використано', missed: 'прострочено' }[k]}">${i + 1}${k === 'done' ? '<em>✓</em>' : k === 'missed' ? '<em>–</em>' : ''}</button>`; }).join('');
      popBox.innerHTML = ''; if (s.when === 'before') pop('<b>Календар відкриється через</b><div class="timer"><span><b>03</b>дні</span><span><b>14</b>годин</span><span><b>25</b>хв</span><span><b data-sec>40</b>с</span></div><button type="button" class="wf__cta wf__cta--g" data-a="on">Перейти на головну</button>');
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
    const T = { guest: ['Гість', 'Відвідувач може подивитися обидва колеса до реєстрації. Головна кнопка веде до реєстрації, а одразу після неї до форми депозиту.', 'Обидва колеса відкриті: відвідувач бачить, що дає статус.'], ok: { dep: ['До депозиту', 'Сторінка пояснює три кроки та пропонує одну дію. Депозит дає обертання.', 'Форма відкривається із цієї кнопки, а не з окремої сторінки.'], spin: ['Одне обертання чекає', 'Кроків уже немає, бо гравець їх пройшов. Лишилися тільки колесо, кількість обертань і кнопка.', 'Натисніть «Крутити».'], after: ['Після обертання', 'Сторінка не повертається на початок. Вона показує нуль обертань і наступний можливий крок.', 'Якщо вікно виграшу закрили, не забравши приз, дзвіночок зберігає нагадування.'] }, regvip: ['Звичайний гравець на VIP-колесі', 'Головну кнопку заблоковано. Панель пояснює чому й дає два шляхи далі: дізнатися про статус або перейти до класичного колеса.', 'Заблоковано не означає глухий кут: наступний крок є завжди.'], vipcl: ['VIP-гравець на класичному колесі', 'VIP-гравці крутять лише своє колесо. Панель про це каже й веде до нього.', 'Та сама панель, інша причина.'] };
    const render = () => {
      const g = s.who === 'guest', lock = !g && (s.who === 'vip') !== (s.wheel === 'vip'), v = s.wheel === 'vip'; press(wh, 'who', s.who); press(wh, 'wheel', s.wheel); press(wh, 'step', s.step); $$('[data-step]', wh).forEach((b) => { b.disabled = g; });
      const cta = g ? 'Почати гру' : { dep: 'Поповнити й крутити', spin: 'Крутити', after: 'Поповнити та спробувати ще' }[s.step];
      draw(ph, `<div class="wf__top"><b>Колесо фортуни</b><span class="wf__ico" style="position:relative">${ic('bell')}${s.bell ? '<i class="dot" style="position:absolute;top:6px;right:6px"></i>' : ''}</span></div><div class="seg2"><button type="button" data-a="w-classic" aria-pressed="${!v}">Класичне</button><button type="button" data-a="w-vip" aria-pressed="${v}">VIP-колесо</button></div><div class="whl"><svg viewBox="0 0 200 200" aria-hidden="true" style="transform:rotate(${turn}deg)">${sect(v)}</svg></div>
        ${!g && s.step !== 'dep' ? `<p class="spins">У вас <b>${s.step === 'spin' && !lock ? '1 обертання' : '0 обертань'}</b></p>` : ''}<button type="button" class="wf__cta" data-a="go" ${lock ? 'disabled' : ''}>${cta}</button>
        ${lock ? `<div class="lock">${v ? 'Щоб крутити це колесо, потрібен VIP-статус<button type="button" class="wf__cta wf__cta--g" data-a="how">Як отримати VIP</button><button type="button" class="lnk" data-a="w-classic">До класичного колеса</button>' : 'VIP-гравці мають власне колесо<button type="button" class="wf__cta wf__cta--b" data-a="w-vip">До VIP-колеса</button>'}</div>` : s.step === 'dep' || g ? '<div class="wf__row"><i class="g" style="height:70px"></i><i class="g" style="height:70px"></i><i class="g" style="height:70px"></i></div>' : '<i class="g g--t"></i><i class="g g--t g--s"></i>'}
        ${s.toast ? `<p class="toast" role="status">${s.toast}</p>` : ''}${s.win ? `<div class="pop"><div class="pop__box" role="dialog" aria-label="Результат"><div class="wf__top"><b>Ви виграли приз</b><button type="button" class="wf__ico" data-a="cl" aria-label="Закрити">${ic('x')}</button></div><i class="g" style="height:90px"></i><button type="button" class="wf__cta wf__cta--b" data-a="col">Забрати приз</button><button type="button" class="wf__cta wf__cta--g" data-a="again">Поповнити та спробувати ще</button></div></div>` : ''}`);
      note(nt, g ? T.guest : lock ? (v ? T.regvip : T.vipcl) : T.ok[s.step]);
    };
    let tm; const say = (t) => { s.toast = t; clearTimeout(tm); tm = setTimeout(() => { s.toast = ''; if (!busy) render(); }, 2600); };
    wh.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b || busy) return; const a = b.dataset.a;
      for (const k of ['who', 'wheel', 'step']) if (b.dataset[k]) { s[k] = b.dataset[k]; s.win = false; if (k === 'who' && s.who !== 'guest') s.wheel = s.who === 'vip' ? 'vip' : 'classic'; return render(); }
      if (!a) return;
      if (a.startsWith('w-')) s.wheel = a.slice(2);
      else if (a === 'go' && s.who === 'guest') { say('Реєстрація, а потім форма депозиту'); s.who = 'reg'; s.wheel = 'classic'; s.step = 'dep'; }
      else if (a === 'go' && s.step === 'spin') { busy = true; turn += 1440 + Math.floor(Math.random() * 8) * 45; $('.whl svg', ph).style.transform = `rotate(${turn}deg)`; b.disabled = true; setTimeout(() => { busy = false; s.step = 'after'; s.win = true; render(); }, reduce ? 200 : 3300); return; }
      else if (a === 'go' || a === 'again') { s.win = false; s.step = 'spin'; say('Депозит зроблено. Додано одне обертання'); }
      else if (a === 'col') { s.win = false; s.bell = false; say('Відкриває бонуси в акаунті'); } else if (a === 'cl') { s.win = false; s.bell = true; } else if (a === 'how') say('Відкриває сторінку про VIP-статус');
      render();
    });
    render();
  }
}
