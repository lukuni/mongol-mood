// Өнөөдрийн үг, хадгалсан үг, үгийн хайлт (чатын «Үг» самбар)
import { $, esc, st, norm, toast, copy, canShare, share, openModal, closeModal, wordOfDay } from './core.js';
import { track, isSaved, toggleSave, saved, toastSaved } from './metrics.js';

const W = { send: null };
const POS = { 'тэмдэг нэр': 'тэмдэг нэр', 'үйл үг': 'үйл үг', 'нэр үг': 'нэр үг', 'дайвар үг': 'дайвар үг' };
const findRare = (w) => st.words.rare.find((r) => r.w === w);
const findIdiom = (t) => st.words.idioms.find((r) => r.t === t);
// ойролцоо үг: ижил түлхүүр үгтэй бусад ховор үг + түлхүүр үгс
function nearOf(r) {
  const out = new Set(r.keys.slice(0, 3));
  return [...out].filter((x) => norm(x) !== norm(r.w)).slice(0, 3);
}
export function wordText(r) { return `${r.w} — ${r.g}${r.ex ? `\nЖишээ: ${r.ex}` : ''}\n(Mongol Mood · Өнөөдрийн үг)`; }

export function wodCard(r, { compact = false } = {}) {
  if (!r) return '';
  const on = isSaved(r.w);
  return `<article class="card wod${compact ? ' compact' : ''}" data-w="${esc(r.w)}">
<img class="wod-st" src="/stickers/bm/hello.webp" alt="" width="96" height="96">
<div class="wod-b"><small class="wod-k">Өнөөдрийн үг</small>
<h2 class="wod-w">${esc(r.w)} <i>${esc(POS[r.pos] || r.pos || '')}</i></h2>
<p class="wod-g">${esc(r.g)}</p>
${r.ex ? `<p class="wod-ex"><b>Жишээ:</b> ${esc(r.ex)}</p>` : ''}
${nearOf(r).length ? `<p class="wod-near"><b>Ойролцоо үг:</b> ${nearOf(r).map(esc).join(', ')}</p>` : ''}
<div class="row"><button class="pill ${on ? '' : 'hot'}" data-wa="save" aria-pressed="${on}">${on ? '⭐ Хадгалсан' : 'Үгийг хадгалах'}</button><button class="pill" data-wa="send">Найздаа илгээх</button><button class="pill" data-wa="next" aria-label="Өөр ховор үг үзэх">↻</button></div></div></article>`;
}
let off = 0;
function bindWod(box) {
  box.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-wa]'); if (!b) return;
    const card = b.closest('.wod'), r = findRare(card.dataset.w); if (!r) return;
    if (b.dataset.wa === 'save') { const on = toggleSave(r.w); toastSaved(on); refreshWod(); drawSaved(); }
    if (b.dataset.wa === 'send') {
      track.share();
      if (W.send) W.send(wordText(r));
      else if (canShare) share(wordText(r)); else copy(wordText(r), 'Хуулагдлаа — найздаа илгээгээрэй');
    }
    if (b.dataset.wa === 'next') { off++; refreshWod(); }
  });
}
export function refreshWod() {
  const r = wordOfDay(off);
  ['#feedWod', '#authWod'].forEach((s) => { const el = $(s); if (el) el.innerHTML = wodCard(r, { compact: s === '#authWod' }); });
  const k = $('#feedWod .wod-k'); if (k && off) k.textContent = 'Ховор үг';
  const k2 = $('#authWod .wod-k'); if (k2 && off) k2.textContent = 'Ховор үг';
}
// өдрийн анхны нээлтэд нэг удаа цонхоор харуулна
export function wodPopup() {
  const d = new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10);
  let last = null; try { last = localStorage.getItem('mm-wod-day'); } catch {}
  track.wod();
  if (last === d) return;
  try { localStorage.setItem('mm-wod-day', d); } catch {}
  const r = wordOfDay(0); if (!r) return;
  const m = openModal(`<div class="m-h"><b>☀️ Өдрийн мэнд!</b><button class="x" data-close aria-label="Хаах">✕</button></div>${wodCard(r)}
<p class="mute wod-note">Өдөр бүр хүн бүрийн мэддэггүй нэг монгол үг сурцгаая.</p>`, { cls: 'wide wodm' });
  bindWod(m);
  m.addEventListener('click', (e) => { if (e.target.closest('[data-wa="send"]')) closeModal(); });
}

// профайл: хадгалсан үг, 10 үгийн тэмдэг
export function drawSaved() {
  const box = $('#meWords'); if (!box) return;
  const list = saved(), n = list.length, goal = n < 10 ? 10 : n < 30 ? 30 : n < 100 ? 100 : Math.ceil((n + 1) / 100) * 100;
  const badges = [[10, '🥉 Үгийн анчин'], [30, '🥈 Үгийн мэргэн'], [100, '🥇 Үгийн баатар']].filter(([k]) => n >= k).map(([, t]) => `<span class="badge-w">${t}</span>`).join('');
  box.innerHTML = `<p class="mute">${n} үг хадгалсан. ${goal - n > 0 ? `Дараагийн тэмдэг хүртэл <b>${goal - n}</b> үлдлээ.` : ''}</p>
<div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="${goal}" aria-valuenow="${n}"><i style="width:${Math.min(100, (n / goal) * 100)}%"></i></div>
${badges ? `<div class="badges">${badges}</div>` : ''}
${n ? `<div class="wchips">${list.map((w) => { const r = findRare(w) || findIdiom(w); return `<button class="wchip" data-w="${esc(w)}" title="${esc(r ? (r.g || r.m) : '')}">${esc(w)}</button>`; }).join('')}</div>` : '<p class="empty">Өнөөдрийн үг эсвэл чатын «Үг» самбараас үгээ ⭐ хадгалаарай.</p>'}`;
}
export function wordInfo(w) {
  const r = findRare(w), i = findIdiom(w); if (!r && !i) return;
  const on = isSaved(w);
  const m = openModal(`<div class="m-h"><b>${esc(w)}</b><button class="x" data-close aria-label="Хаах">✕</button></div>
<p><i class="mute">${r ? esc(r.pos || 'ховор үг') : 'хэлц үг'}</i></p><p class="wod-g">${esc(r ? r.g : i.m)}</p>${r?.ex ? `<p class="wod-ex"><b>Жишээ:</b> ${esc(r.ex)}</p>` : ''}
<div class="row end"><button class="pill" data-a="save">${on ? 'Хадгалснаас хасах' : '⭐ Хадгалах'}</button><button class="pill hot" data-close>Ойлголоо</button></div>`, { cls: 'small', layer: 2 });
  m.querySelector('[data-a=save]').addEventListener('click', () => { toastSaved(toggleSave(w)); drawSaved(); refreshWod(); closeModal(2); });
}

// чатын «Үг» самбар: өнөөдрийн үг, хадгалсан үг, хайлт
export function wordPanel(q = '') {
  const n = norm(q);
  const rare = st.words.rare, idi = st.words.idioms;
  let items;
  if (n) {
    items = [...rare.filter((r) => r._n.includes(n) || r.keys.some((k) => norm(k).includes(n))).map((r) => ({ t: r.w, g: r.g, k: 'Ховор үг' })),
      ...idi.filter((r) => r._n.includes(n)).map((r) => ({ t: r.t, g: r.m, k: 'Хэлц үг' }))].slice(0, 40);
  } else {
    const wod = wordOfDay(0), sv = saved();
    items = [{ t: wod.w, g: wod.g, k: 'Өнөөдрийн үг' }, ...sv.filter((w) => w !== wod.w).map((w) => { const r = findRare(w) || findIdiom(w); return r && { t: w, g: r.g || r.m, k: '⭐ Хадгалсан' }; }).filter(Boolean),
      ...rare.filter((r) => r.w !== wod.w && !sv.includes(r.w)).slice(0, 12).map((r) => ({ t: r.w, g: r.g, k: 'Ховор үг' }))];
  }
  return items.length ? items.map((x) => `<button type="button" class="wcard" data-ins="${esc(x.t)}"><small>${esc(x.k)}</small><b>${esc(x.t)}</b><span>${esc(x.g)}</span></button>`).join('') : '<p class="empty">Олдсонгүй</p>';
}

export function initWords({ sendText } = {}) {
  W.send = sendText || null;
  ['#feedWod', '#authWod'].forEach((s) => { const el = $(s); if (el) bindWod(el); });
  $('#meWords')?.addEventListener('click', (e) => { const b = e.target.closest('.wchip'); if (b) wordInfo(b.dataset.w); });
  refreshWod(); drawSaved();
}
export function setWordSender(fn) { W.send = fn; }

// бүрэн толь (2814 ховор үг) — хайлт хийх үед л ачаална
let DICT = null;
export async function wordPanelAsync(q = '') {
  const n = norm(q); const base = wordPanel(q);
  if (n.length < 2) return base;
  try { DICT = DICT || (await fetch('/data/dict.json').then((r) => r.json())).w.map((x) => ({ w: x[0], pos: x[1], g: x[2], _n: norm(x[0] + ' ' + x[2]) })); } catch { return base; }
  const known = new Set([...st.words.rare.map((r) => r.w), ...st.words.idioms.map((r) => r.t)]);
  const hits = DICT.filter((d) => !known.has(d.w) && (norm(d.w).startsWith(n) || d._n.includes(' ' + n))).slice(0, 30);
  const extra = hits.map((x) => `<button type="button" class="wcard" data-ins="${esc(x.w)}"><small>Толь${x.pos ? ' · ' + esc(x.pos) : ''}</small><b>${esc(x.w)}</b><span>${esc(x.g)}</span></button>`).join('');
  return base.includes('class="empty"') ? (extra || base) : base + extra;
}
