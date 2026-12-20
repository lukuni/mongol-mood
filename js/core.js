// Нийтлэг: өгөгдөл, туслах функц, санал болгох хөдөлгүүр, цонх
import { STICKERS, PACKS, stickerSvg } from './stickers.js';
import { norm, skel, makeMatcher } from './text.js';
export { STICKERS, PACKS, stickerSvg, norm };

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const dayNo = Math.floor((Date.now() + 8 * 36e5) / 864e5); // Улаанбаатарын цагаар
export const mobile = () => matchMedia('(max-width:759px)').matches;
const M = new Date().getMonth() + 1;
export const SEASON = M >= 3 && M <= 5 ? 'spring' : M >= 6 && M <= 8 ? 'summer' : M >= 9 && M <= 11 ? 'autumn' : 'winter';
export const SEASON_VERB = { spring: 'хаваржиж', summer: 'зусаж', autumn: 'намаржиж', winter: 'өвөлжиж' }[SEASON];

export const st = {
  P: [], byId: {}, cats: [], catLabel: {}, src: {}, intents: [], fallback: null, chars: [], match: null, syn: [],
  fav: new Set(), use: { phrase: {}, sticker: {}, word: {} },
};

/* ---------- туслах ---------- */
export function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 1900); }
export async function copy(t, msg = 'Хуулагдлаа') {
  try { await navigator.clipboard.writeText(t); toast(msg); }
  catch { const a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select();
    try { document.execCommand('copy'); toast(msg); } catch { toast('Хуулж чадсангүй'); } a.remove(); }
}
export const canShare = typeof navigator.share === 'function';
export async function share(text) { try { await navigator.share({ text }); } catch {} }
export function timeAgo(iso) {
  const s = (Date.now() - new Date(iso)) / 1000;
  if (s < 60) return 'дөнгөж сая'; if (s < 3600) return Math.floor(s / 60) + ' мин'; if (s < 86400) return Math.floor(s / 3600) + ' цаг';
  if (s < 604800) return Math.floor(s / 86400) + ' өдөр';
  const d = new Date(iso); return `${d.getMonth() + 1}/${d.getDate()}`;
}
export const clock = (iso) => { const d = new Date(iso); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
export const avatar = (id) => stickerSvg(STICKERS[id] ? id : 'bm-happy', false);
export const BG = { teal: '#1f7f73', orange: '#d9582c', gold: '#c9921f', purple: '#6a3f95', blue: '#2b5fa8', deep: '#0f2a2e' };
export const BG_KEYS = [null, ...Object.keys(BG)];

/* ---------- өгөгдөл ачаалах ---------- */
export async function loadData() {
  const get = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u); return r.json(); });
  const [pd, idt, cd, sy] = await Promise.all([get('/data/phrases.json'), get('/data/intents.json'), get('/data/characters.json'), get('/data/synonyms.json')]);
  st.P = pd.phrases;
  st.cats = pd.categories; pd.categories.forEach((c) => { st.catLabel[c.id] = c.label; }); st.src = pd.sources;
  st.P.forEach((p) => { st.byId[p.id] = p; p._n = norm(p.mn); p._h = norm([p.mn, p.en, p.use, p.reply, st.catLabel[p.cat]].join(' ')); });
  st.intents = idt.intents; st.fallback = idt.fallback; st.match = makeMatcher(idt.intents);
  st.chars = cd.characters; st.chr = st.chars[0];
  st.syn = sy.groups.map((g) => ({
    ...g,
    alt: g.alt.map((a) => (typeof a === 'string' ? { t: a } : a)),
    keys: g.w.map((w) => { const whole = w.startsWith('='); const raw = whole ? w.slice(1) : w; const n = norm(raw); return { whole, n, words: n.split(' ').length }; }),
  }));
  try { st.fav = new Set(JSON.parse(localStorage.getItem('mm-fav-v2') || '[]')); } catch {}
}
export function saveFav() { try { localStorage.setItem('mm-fav-v2', JSON.stringify([...st.fav])); } catch {} }

/* ---------- санал болгох хөдөлгүүр ---------- */
export const intentOf = (t) => st.match(t) || st.fallback;
const seasonOk = (p) => !p.season || p.season === SEASON;
const byUse = (list, kind = 'phrase') => list.map((x, i) => [x, i]).sort((a, b) => (st.use[kind][b[0].id] || 0) - (st.use[kind][a[0].id] || 0) || a[1] - b[1]).map((x) => x[0]);
// найзын мессежид хариу болох хэллэгүүд (хамгийн их хэрэглэсэн нь эхэнд)
export function phrasesFor(id) {
  let list = st.P.filter((p) => p.intents.includes(id) && seasonOk(p));
  list = [...list.filter((p) => p.intents[0] === id), ...list.filter((p) => p.intents[0] !== id)];
  if (!list.length) list = ['greet-004', 'cheer-004', 'bye-002'].map((i) => st.byId[i]).filter(Boolean);
  return byUse(list);
}
// өөрөө ямар нэг санаа илэрхийлэх гэж байхад
export function sayFor(id) {
  if (!id || id === 'none') return [];
  return byUse(st.P.filter((p) => (p.say ?? p.intents).includes(id) && seasonOk(p)));
}
export function replyHint(text) {
  const n = norm(text); let best = null;
  for (const p of st.P) if (p.reply && p._n.length >= 5 && n.includes(p._n) && (!best || p._n.length > best._n.length)) best = p;
  return best;
}
export const stickersFor = (id) => byUse(Object.values(STICKERS).filter((s) => s.intents.includes(id)), 'sticker');

// бичиж буй үгтэй ойролцоо утгатай үгс
const WORD = /[\p{L}\p{N}_']+/gu;
function wordMatch(key, t) {
  if (key.whole || key.n.length < 4) return t === key.n;
  const pre = key.n.slice(0, Math.max(4, key.n.length - 2));
  return t === key.n || t.startsWith(pre);
}
export function synonymsFor(text) {
  const raw = String(text || ''); if (!raw.trim()) return null;
  const words = [...raw.matchAll(WORD)]; if (!words.length) return null;
  // сүүлийн 3 үгээс (төгсгөлд хамгийн ойрыг нь) хайна
  for (let back = 0; back < Math.min(3, words.length); back++) {
    const end = words.length - 1 - back;
    for (const g of st.syn) {
      for (const key of g.keys) {
        if (end - key.words + 1 < 0) continue;
        const span = words.slice(end - key.words + 1, end + 1);
        const typed = norm(span.map((w) => w[0]).join(' '));
        const ok = key.words > 1 ? typed === key.n : wordMatch(key, typed);
        if (!ok) continue;
        const start = span[0].index, stop = span[span.length - 1].index + span[span.length - 1][0].length;
        const alts = g.alt.filter((x) => norm(x.t) !== typed);
        if (alts.length) return { start, end: stop, word: raw.slice(start, stop), type: g.type, note: g.note, alts };
      }
    }
  }
  return null;
}

/* ---------- цонх (modal): 1-р давхарга үндсэн, 2-р давхарга сонгох/батлах ---------- */
const layer = (n) => (n === 2 ? [$('#modal2'), $('#mdl2')] : [$('#modal'), $('#mdl')]);
export function openModal(html, { cls = '', onClose, layer: n = 1 } = {}) {
  const [d, box] = layer(n); box.className = 'mdl ' + cls; box.innerHTML = html;
  d.onclose = () => { box.innerHTML = ''; onClose?.(); };
  if (!d.open) d.showModal();
  return box;
}
export const closeModal = (n = 1) => { const [d] = layer(n); if (d.open) d.close(); };
document.addEventListener('click', (e) => {
  if (e.target.tagName === 'DIALOG' && e.target.classList.contains('mm-dlg')) e.target.close();
  const c = e.target.closest('[data-close]'); if (c) c.closest('dialog')?.close();
});

// хэллэг сонгох цонх
export function pickPhrase(title = 'Ерөөл, зүйр үг сонгох') {
  return new Promise((resolve) => {
    let picked = null;
    const m = openModal(`<div class="m-h"><b>${esc(title)}</b><button class="x" data-close aria-label="Хаах">✕</button></div>
<input class="m-q" type="search" placeholder="Хайх: буян, аялал, tursun udur…" aria-label="Хайх"><div class="m-list"></div>`, { cls: 'wide', layer: 2, onClose: () => resolve(picked) });
    const draw = () => {
      const q = norm(m.querySelector('.m-q').value);
      const list = (q ? st.P.filter((p) => p._h.includes(q)) : byUse(st.P)).slice(0, 80);
      m.querySelector('.m-list').innerHTML = list.map((p) => `<button class="m-it" data-id="${p.id}"><b>${esc(p.mn)}</b><small>${esc(p.en)}</small></button>`).join('') || '<p class="empty">Олдсонгүй</p>';
    };
    m.querySelector('.m-q').addEventListener('input', draw); draw();
    m.querySelector('.m-list').addEventListener('click', (e) => { const b = e.target.closest('.m-it'); if (b) { picked = st.byId[b.dataset.id]; closeModal(2); } });
    if (!mobile()) m.querySelector('.m-q').focus();
  });
}
// стикер сонгох цонх
export function pickSticker(title = 'Стикер сонгох') {
  return new Promise((resolve) => {
    let picked = null;
    const m = openModal(`<div class="m-h"><b>${esc(title)}</b><button class="x" data-close aria-label="Хаах">✕</button></div>` +
      PACKS.map((pk) => `<h3 class="m-pk">${esc(pk.name)}</h3><div class="m-st">${Object.values(STICKERS).filter((s) => s.pack === pk.id).map((s) => `<button data-s="${s.id}" title="${esc(s.label)}" aria-label="${esc(s.label)}">${stickerSvg(s.id, false)}</button>`).join('')}</div>`).join(''),
    { cls: 'wide', layer: 2, onClose: () => resolve(picked) });
    m.addEventListener('click', (e) => { const b = e.target.closest('[data-s]'); if (b) { picked = b.dataset.s; closeModal(2); } });
  });
}
export function confirmBox(text, yes = 'Тийм', danger = false) {
  return new Promise((resolve) => {
    let r = false;
    const m = openModal(`<p class="m-txt">${esc(text)}</p><div class="row end"><button class="pill" data-close>Болих</button><button class="pill ${danger ? 'danger' : 'hot'}" data-yes>${esc(yes)}</button></div>`, { cls: 'small', layer: 2, onClose: () => resolve(r) });
    m.querySelector('[data-yes]').addEventListener('click', () => { r = true; closeModal(2); });
  });
}

// стикерийн тавиур (чатад)
export function trayHtml(pack) {
  return {
    tabs: PACKS.map((p) => `<button role="tab" data-pk="${p.id}" aria-selected="${p.id === pack}">${esc(p.name)}</button>`).join(''),
    items: Object.values(STICKERS).filter((s) => s.pack === pack).map((s) => `<button data-s="${s.id}" title="${esc(s.label)}" aria-label="Стикер: ${esc(s.label)}">${stickerSvg(s.id, false)}</button>`).join(''),
  };
}
export { skel };
