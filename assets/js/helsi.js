/* Helsi experiment: the "Important for this visit" block. One state object, redrawn on every action. */
{
  const box = document.querySelector('#demo-helsi');
  if (box) {
    const uk = document.documentElement.lang === 'uk', t = (e, u) => (uk ? u : e);
    const el = box.querySelector('.hx'), nt = box.querySelector('.hx-note');
    const T = {
      over: ['o', t('Overdue', 'Прострочено')], undone: ['o', t('Not done', 'Не виконано')], ends: ['g', t('Expiring', 'Закінчується')], draft: ['d', t('Draft', 'Чернетка')],
      clash: ['r', t('Allergy conflict', 'Конфлікт з алергією')], none: ['o', t('Not recorded', 'Не вказано')], noload: ['g', t('Not loaded', 'Не завантажено')], noread: ['g', t('No readings', 'Вимірів немає')] };
    const renew = t('Renew', 'Продовжити'), rx = t('Prescription: ', 'Рецепт: ');
    const LIS = { id: 'lis', n: rx + t('Lisinopril 10 mg', 'Лізиноприл 10 мг'), s: 'over', b: renew, sec: 'rx', d: t('Lisinopril 10 mg, tablet', 'Лізиноприл 10 мг, таблетка'), x: t('1 tablet once a day, 30 days', 'По 1 шт 1 раз на добу, 30 днів') };
    const USD = { id: 'usd', n: t('Referral: kidney ultrasound', 'Направлення: УЗД нирок'), s: 'undone', b: t('Reissue', 'Перевидати'), sec: 'ref', d: t('Kidney ultrasound', 'УЗД нирок'), x: t('Referral', 'Направлення') };
    const TET = { id: 'tet', n: t('Vaccine: tetanus', 'Щеплення: правець'), s: 'over', b: t('Refer', 'Направити'), sec: 'ref', d: t('Tetanus vaccine', 'Щеплення: правець'), x: t('Referral', 'Направлення') };
    const MET = { id: 'met', n: rx + t('Metformin 1000 mg', 'Метформін 1000 мг'), s: 'ends', b: renew, sec: 'rx', d: t('Metformin 1000 mg, tablet', 'Метформін 1000 мг, таблетка'), x: t('Twice a day', '2 рази на добу') };
    const AMO = { id: 'amo', n: rx + t('Amoxicillin', 'Амоксицилін'), s: 'over', b: renew, sec: 'rx' };
    const N = {
      main: [t('A patient the doctor knows', 'Пацієнтка, яку лікар знає'), t('She came for blood pressure control and her pills have run out. The first row answers exactly that. Press Renew and follow the draft.', 'Прийшла на контроль тиску, і в неї закінчились ліки. Перший рядок відповідає саме на це. Натисніть «Продовжити» і простежте за чернеткою.')],
      draft: [t('The draft is in the form', 'Чернетка вже у формі'), t('The row now says Draft, and the counter at the top dropped by one. No other button turned blue, so a double click cannot start another action. The draft is signed after the visit is finished.', 'У рядку тепер «Чернетка», а лічильник угорі зменшився на одиницю. Жодна інша кнопка не стала синьою, тож подвійний клік не запустить іншу дію. Чернетка підписується після завершення прийому.')],
      fresh: [t('A patient with no history', 'Пацієнтка без історії'), t('The layout stays, only the content changes. “Not recorded” does not mean “no allergies”, so adding them is the main action here.', 'Структура та сама, змінюється лише вміст. «Не вказано» не означає «алергій немає», тому головна дія тут: додати їх.')],
      clash: [t('The drug conflicts with an allergy', 'Препарат конфліктує з алергією'), t('An invented example. Press Renew: the system checks the drug against allergies before it creates a draft. It is a safety check, not medical advice.', 'Вигаданий приклад. Натисніть «Продовжити»: перед створенням чернетки система звіряє препарат з алергіями. Це перевірка безпеки, а не клінічна порада.')],
      error: [t('Loading failed', 'Не вдалося завантажити'), t('Press Renew. The first attempt fails, the row keeps its status and its button, and the same click tries again.', 'Натисніть «Продовжити». Перша спроба не вдасться, рядок збереже статус і кнопку, а повторити можна тим самим кліком.')],
      empty: [t('Nothing to do', 'Немає дій'), t('The block stays. An empty state tells the doctor that the system checked the data and found nothing overdue.', 'Блок лишається. Порожній стан показує лікарю, що система перевірила дані й не знайшла нічого простроченого.')],
      done: [t('The visit is finished', 'Прийом завершено'), t('Now the drafts can be signed. That is how Helsi already works, so the doctor does not learn a new flow.', 'Тепер чернетки можна підписати. Так Helsi працює вже зараз, тож лікарю не треба вчити новий сценарій.')] };
    let s;
    const set = (k) => { s = { k, rows: (k === 'main' ? [LIS, USD, TET, MET] : k === 'clash' ? [AMO] : k === 'error' ? [LIS] : k === 'fresh' ? [] : []).map((r) => ({ ...r, was: r.s })), err: '', tries: 0, fresh: '', toast: '', ask: false, end: false, note: k }; box.querySelectorAll('[data-sc]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.sc === k))); draw(); };
    const tag = (k) => `<span class="tg tg--${T[k][0]}">${T[k][1]}</span>`;
    const open = () => s.rows.filter((r) => r.s !== 'draft');
    const draw = () => {
      const a = document.activeElement, id = el.contains(a) && a.dataset.a, f = s.k === 'fresh', dr = s.rows.filter((r) => r.s === 'draft'), n = open().length;
      const rows = f
        ? [[t('Allergies', 'Алергії'), 'none', t('Add', 'Додати'), 'is-p'], [t('National records', 'Історія з ЕСОЗ'), 'noload', t('Sync', 'Синхронізувати'), ''], [t('Blood pressure', 'Тиск'), 'noread', t('Enter', 'Внести'), '']].map(([x, y, z, c], i) => `<tr><td>${x}</td><td>${tag(y)}</td><td class="act"><button type="button" class="${c}" data-a="stub${i}">${z}</button></td></tr>`).join('')
        : s.rows.map((r, i) => `<tr><td>${r.n}</td><td>${tag(r.s)}</td><td class="act"><button type="button" data-a="${r.id}" class="${i === 0 && !dr.length && r.s !== 'clash' ? 'is-p' : ''}" ${r.s === 'clash' || (s.end && r.s !== 'draft') ? 'disabled' : ''}>${r.s === 'draft' ? t('View', 'Переглянути') : r.b}</button></td></tr>`).join('');
      const sec = (k, h) => { const l = dr.filter((r) => r.sec === k); return l.length ? `<div><h5>${h}</h5><table class="t-act"><tbody>${l.map((r) => `<tr class="${s.fresh === r.id ? 'is-new' : ''}"><td>${r.d}</td><td>${r.x}</td><td>${tag('draft')}</td><td class="act">${s.end ? '' : `<button type="button" data-a="del-${r.id}">${t('Delete', 'Видалити')}</button>`}</td></tr>`).join('')}</tbody></table></div>` : ''; };
      const by = (k) => s.rows.filter((r) => r.s === k).map((r) => r.n).join('; ');
      el.innerHTML = `<div class="hx__al"><b>${t('Allergies', 'Алергії')}</b>${f ? `<span>${t('Not recorded', 'Не вказано')}</span>` : `<span class="tg tg--r">${t('Penicillin — anaphylaxis', 'Пеніцилін — анафілаксія')}</span><span class="tg">${t('Latex', 'Латекс')}</span>`}${n && !f ? `<span class="tg tg--o hx-cnt">${t('Needs action', 'Потребує дії')}: ${n}</span>` : ''}</div>
        <p class="hx__who">${f ? t('<b>Olena Bondar</b>, 58, registered with the doctor today', '<b>Бондар Олена Петрівна</b>, 58 років, декларацію підписано сьогодні') : t('<b>Maria Kovalenko</b>, 67, this doctor’s patient since 2021', '<b>Коваленко Марія Іванівна</b>, 67 років, декларація з вами з 2021 р.')}</p>
        <div class="hx__b"><h4>${t('Important for this visit', 'Важливе для прийому')}</h4>
        <p class="hx__l"><b>${t('Reason for visit', 'Причина візиту')}</b> ${f ? t('First visit, out of blood pressure pills', 'Перший прийом, закінчились ліки від тиску') : t('Blood pressure control, out of pills', 'Контроль тиску, закінчились ліки')}</p>
        <div class="hx__l"><b>${t('Chronic conditions', 'Хронічні діагнози')}</b> ${f ? t('No data in this clinic', 'Немає даних у закладі') : [t('I10 Hypertension', 'I10 Есенціальна гіпертензія'), t('E11 Type 2 diabetes', 'E11 Цукровий діабет 2 типу'), t('M17 Knee osteoarthritis', 'M17 Гонартроз')].map((x) => `<span class="tg">${x}</span>`).join('')}</div>
        <div class="hx__g"><div><h5>${t('Needs action', 'Потребує дії')}</h5><table class="t-act"><thead><tr><th>${t('What to do', 'Що зробити')}</th><th>${t('Status', 'Статус')}</th><th class="act">${t('Action', 'Дії')}</th></tr></thead><tbody>${rows || `<tr><td colspan="3">${t('All up to date: no overdue prescriptions, referrals or vaccines', 'Усе актуально: прострочених рецептів, направлень і щеплень немає')}</td></tr>`}</tbody></table>${s.err ? `<p class="hx__e" role="alert" style="margin-top:12px">${s.err}</p>` : ''}</div>
        <div><h5>${t('Changes since last visit', 'Зміни з минулого візиту')}</h5><table class="t-num"><thead><tr><th>${t('Reading', 'Показник')}</th><th>${t('Before', 'Було')}</th><th>${t('Latest', 'Останнє')}</th><th>${t('Target', 'Ціль')}</th></tr></thead><tbody>${f ? `<tr><td colspan="4">${t('No earlier readings in this clinic', 'Попередніх вимірів у закладі немає')}</td></tr>` : [[t('Blood pressure', 'Тиск'), '138/85', '155/95 ↑', '< 140/90', '', t('2 weeks ago', '2 тиж. тому')], ['HbA1c', t('7.2%', '7,2 %'), t('8.1% ↑', '8,1 % ↑'), t('< 7%', '< 7 %'), t('6 months ago', '6 міс. тому'), t('1 month ago', '1 міс. тому')]].map(([a1, b, c, d, e, g]) => `<tr><td>${a1}</td><td data-l="${t('Before', 'Було')}">${b}${e ? `<small>${e}</small>` : ''}</td><td data-l="${t('Latest', 'Останнє')}"><span class="tg tg--o">${c}</span><small>${g}</small></td><td data-l="${t('Target', 'Ціль')}">${d.replace('<', '&lt;')}</td></tr>`).join('')}</tbody></table></div></div></div>
        <div class="hx__f">${dr.length ? sec('rx', t('e-Prescriptions', 'е-Рецепти ЕСОЗ')) + sec('ref', t('Referrals', 'Виписані направлення')) : `<p>${t('Below is the visit form that Helsi already has. Drafts will appear here.', 'Нижче йде форма прийому, яка вже є в Helsi. Чернетки з’являться тут.')}</p>`}
        <div class="hx__end"><button type="button" class="is-ok" data-a="finish" ${s.end ? 'disabled' : ''}>${s.end ? t('Visit finished', 'Прийом завершено') : t('Finish visit', 'Завершити')}</button>${s.end && dr.length ? `<p>${t('Drafts are ready to sign', 'Чернетки готові до підпису')}: ${dr.length}</p>` : ''}</div></div>
        ${s.toast ? `<p class="hx__t" role="status">${s.toast}</p>` : ''}
        ${s.ask ? `<div class="hx__m"><div role="dialog" aria-modal="true" aria-label="${t('Finish the visit?', 'Завершити прийом?')}"><h4>${t('Finish the visit?', 'Завершити прийом?')}</h4><ul>${['over', 'undone', 'ends'].filter(by).map((k) => `<li><b>${T[k][1]}:</b> ${by(k)}</li>`).join('')}</ul><div class="hx__end"><button type="button" data-a="anyway">${t('Finish anyway', 'Завершити все одно')}</button><button type="button" class="is-p" data-a="back">${t('Go back', 'Повернутися')}</button></div></div></div>` : ''}`;
      const [h, p] = N[s.note]; nt.innerHTML = `<h4>${h}</h4><p>${p}</p>`;
      if (s.ask) el.querySelector('[data-a="back"]').focus({ preventScroll: true });
      else if (id) { const b = el.querySelector(`[data-a="${id}"]`) || el.querySelector('[data-a="finish"]'); b && b.focus({ preventScroll: true }); }
    };
    let tm; const say = (x) => { s.toast = x; clearTimeout(tm); const me = s; tm = setTimeout(() => { if (me === s) { s.toast = ''; s.fresh = ''; draw(); } }, 4500); };
    const close = () => { s.ask = false; draw(); const b = el.querySelector('[data-a="finish"]'); b && b.focus({ preventScroll: true }); };
    const act = (a) => {
      const r = s.rows.find((x) => x.id === a);
      if (a.startsWith('stub')) { say(t('The demo stops here: this opens the form Helsi already has', 'Демо закінчується тут: далі відкривається форма, яка вже є в Helsi')); return draw(); }
      if (a === 'finish') { if (s.rows.some((x) => x.s === 'over' || x.s === 'undone')) { s.ask = true; return draw(); } s.end = true; s.note = 'done'; return draw(); }
      if (a === 'anyway') { s.ask = false; s.end = true; s.note = 'done'; return draw(); }
      if (a === 'back') return close();
      if (a.startsWith('del-')) { const d = s.rows.find((x) => x.id === a.slice(4)); d.s = d.was; s.toast = ''; s.note = s.k; return draw(); }
      if (!r) return;
      if (r.s === 'draft') { s.fresh = r.id; draw(); const m = el.querySelector('.is-new'); m && m.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); say(''); return; }
      if (s.k === 'clash') { r.s = 'clash'; s.err = t('<b>No draft created: allergy conflict</b>Amoxicillin is a penicillin. The patient had an anaphylactic reaction to penicillin in 2019. Choose a drug from another group.', '<b>Чернетку не створено: конфлікт з алергією</b>Амоксицилін належить до пеніцилінів. У пацієнтки анафілактична реакція на пеніцилін (2019). Оберіть препарат іншої групи.'); return draw(); }
      if (s.k === 'error' && !s.tries++) { s.err = t('<b>No draft created: the previous prescription did not load</b>Try again. The row still has the same action.', '<b>Чернетку не створено: не вдалося завантажити дані попереднього рецепта</b>Спробуйте ще раз. Рядок лишився з тією ж дією.'); return draw(); }
      s.err = ''; r.s = 'draft'; s.fresh = r.id; s.note = 'draft'; say(`${r.d}: ${t('draft created. It is signed after the visit', 'чернетку створено. Підпис після завершення прийому')}`); draw();
    };
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) act(b.dataset.a); });
    el.addEventListener('keydown', (e) => { if (!s.ask) return; if (e.key === 'Escape') close(); if (e.key === 'Tab') { e.preventDefault(); const b = [...el.querySelectorAll('.hx__m button')]; b[(b.indexOf(document.activeElement) + 1) % b.length].focus(); } });
    box.querySelectorAll('[data-sc]').forEach((b) => b.addEventListener('click', () => set(b.dataset.sc)));
    set('main');
  }
}
