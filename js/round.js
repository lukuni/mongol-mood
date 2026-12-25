// Асуулт-хариултын нийтлэг цонх: дэвшлийн мөр, 4 хариулт, тайлбар, хугацаатай горим (тулаанд)
import { $, esc } from './core.js';

const bm = (n) => `/stickers/bm/${n}.webp`;
let R = null; // идэвхтэй тойрог

function draw() {
  const q = R.qs[R.i];
  R.el.innerHTML = `<div class="gm-round${R.timer ? ' timed' : ''}">
<div class="gm-top"><button type="button" class="x" data-rq="quit" aria-label="Гарах">✕</button>
  <div class="gm-prog" role="progressbar" aria-valuenow="${R.i + 1}" aria-valuemin="1" aria-valuemax="${R.qs.length}"><i style="width:${(R.i / R.qs.length) * 100}%"></i></div>
  <span class="gm-n">${R.i + 1}/${R.qs.length}</span></div>
<div class="gm-live"><span class="gm-tag">${esc(R.title)}</span>${R.timer ? `<span class="gm-clock" id="rqClock">⏱️ ${R.timer}</span>` : ''}<span class="gm-streak${R.streak > 1 ? ' on' : ''}">🔥 ${R.streak}</span><span class="gm-pts">⭐ ${R.pts}</span></div>
${R.timer ? '<div class="gm-tbar"><i id="rqBar"></i></div>' : ''}
<div class="gm-q"><small class="gm-k">${esc(q.k)}</small>
  <p class="gm-ask">${esc(q.ask)}</p>
  <p class="gm-prompt${q.small ? ' small' : ''}">${esc(q.prompt)}</p></div>
<div class="gm-opts" role="group" aria-label="Хариултууд">${q.opts.map((o, i) => `<button type="button" class="gm-o${q.long ? ' long' : ''}" data-i="${i}"><i>${i + 1}</i><span>${esc(o)}</span></button>`).join('')}</div>
<div class="gm-fb" id="rqFb" aria-live="polite"></div></div>`;
  R.locked = false; R.t0 = performance.now();
  if (R.timer) {
    clearInterval(R.tick); const bar = $('#rqBar'); bar.style.transition = 'none'; bar.style.width = '100%';
    requestAnimationFrame(() => { bar.style.transition = `width ${R.timer}s linear`; bar.style.width = '0%'; });
    R.tick = setInterval(() => {
      const left = Math.max(0, R.timer - (performance.now() - R.t0) / 1000);
      const c = $('#rqClock'); if (c) { c.textContent = '⏱️ ' + Math.ceil(left); c.classList.toggle('low', left < 4); }
      if (left <= 0) { clearInterval(R.tick); answer(-1); }
    }, 200);
  }
}
function answer(i) {
  if (!R || R.locked) return; R.locked = true; clearInterval(R.tick);
  const q = R.qs[R.i]; const ms = Math.round(performance.now() - R.t0); const ok = i >= 0 && q.opts[i] === q.ok;
  const btns = [...R.el.querySelectorAll('.gm-o')];
  btns.forEach((b, k) => { b.disabled = true; if (q.opts[k] === q.ok) b.classList.add('right'); });
  if (i >= 0 && !ok) btns[i].classList.add('wrong');
  if (ok) R.streak++; else R.streak = 0;
  const add = R.onAnswer?.(q, ok, ms, R.streak) || 0;
  if (ok) { R.right++; R.pts += add; } else R.miss.push(q);
  R.log.push({ ok, ms });
  const img = ok ? (R.streak >= 3 ? 'cheer' : 'cool') : 'hug';
  const head = ok ? `Зөв!${add ? ` <span class="gm-plus">+${add}</span>` : ''}${R.streak > 1 ? ` · 🔥 ${R.streak} дараалан` : ''}` : i < 0 ? 'Хугацаа дууслаа ⏱️' : 'Өө, буруу байна.';
  $('#rqFb').innerHTML = `<div class="gm-res ${ok ? 'ok' : 'no'}"><img src="${bm(img)}" alt="" width="54" height="54"><div><p class="gm-v">${head}</p>${q.ex ? `<p class="gm-ex">${q.ex.replace(/<(?!\/?(b|br|small)>)/g, '&lt;')}</p>` : ''}</div></div>
<button type="button" class="btn" data-rq="next">${R.i + 1 < R.qs.length ? 'Дараах ›' : R.endLabel || 'Дүнг харах ›'}</button>`;
  R.el.querySelector('.gm-streak').outerHTML = `<span class="gm-streak${R.streak > 1 ? ' on' : ''}">🔥 ${R.streak}</span>`;
  R.el.querySelector('.gm-pts').textContent = '⭐ ' + R.pts;
  R.el.querySelector('[data-rq="next"]').focus({ preventScroll: true });
  $('#rqFb').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
function next() {
  R.i++;
  if (R.i < R.qs.length) { draw(); window.scrollTo({ top: 0 }); return; }
  const done = R; R = null; done.onEnd?.({ right: done.right, n: done.qs.length, pts: done.pts, miss: done.miss, log: done.log });
}
export const roundActive = () => !!R;
export function stopRound() { if (R) { clearInterval(R.tick); R = null; } }

// questions: [{k, ask, prompt, opts, ok, ex, small, long, id}]
export function runRound({ el, title, qs, timer = 0, onAnswer, onEnd, onQuit, endLabel }) {
  stopRound();
  R = { el, title, qs, timer, onAnswer, onEnd, onQuit, endLabel, i: 0, right: 0, pts: 0, streak: 0, miss: [], log: [], locked: false };
  draw(); window.scrollTo({ top: 0 });
}
export function initRound() {
  document.addEventListener('click', (e) => {
    if (!R || !R.el.contains(e.target)) return;
    const o = e.target.closest('.gm-o'); if (o) { answer(+o.dataset.i); return; }
    const a = e.target.closest('[data-rq]')?.dataset.rq;
    if (a === 'next') next();
    if (a === 'quit') { const cur = R; if (cur.i === 0 && !cur.locked || confirm(cur.timer ? 'Тулаанаас гарах уу? Одоогийн дүнгээр бүртгэгдэнэ.' : 'Гарах уу? Авсан оноо тань хадгалагдсан.')) { clearInterval(cur.tick); R = null; cur.onQuit?.({ right: cur.right, n: cur.qs.length, pts: cur.pts, miss: cur.miss, log: cur.log, quit: true }); } }
  });
  document.addEventListener('keydown', (e) => {
    if (!R || R.el.closest('[hidden]') || document.querySelector('dialog[open]') || /INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return;
    if (/^[1-4]$/.test(e.key) && !R.locked) answer(+e.key - 1);
    else if (e.key === 'Enter' && R.locked && !document.activeElement?.matches('[data-rq="next"]')) next();
  });
}
