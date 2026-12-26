// Чатын нэмэлт: Трэнд үг, Зүйр үг, чатын Өнгө, «Юу хэлмээр байна? → Гоё болгох»
import { $, esc, st, toast, norm, STICKERS, stickerSvg, openModal, closeModal, intentOf, sayFor, wordOfDay } from './core.js';
import * as settings from './settings.js';
import { cardEditor, cardHtml } from './card.js';

let FUN = null;
const getFun = async () => FUN || (FUN = await fetch('/data/fun.json').then((r) => r.json()));

/* ---------- Трэнд үг ---------- */
export async function trendPanel(api, { insert, sendSticker }) {
  const m = openModal(`<div class="m-h"><b>🔥 Трэнд үг</b><button class="x" data-close aria-label="Хаах">✕</button></div><div class="tr-body"><p class="mute">Ачаалж байна…</p></div>`, { cls: 'wide', layer: 2 });
  let rows = []; try { rows = await api.trending(); } catch {}
  const words = rows.filter((r) => r.kind === 'word' && r.item_id !== 'ai-rewrite').slice(0, 12);
  const sts = rows.filter((r) => r.kind === 'sticker' && STICKERS[r.item_id]).slice(0, 8);
  const wod = wordOfDay(0), more = st.words.rare.slice(0, 40).filter((_, i) => i % 5 === 0).slice(0, 6);
  m.querySelector('.tr-body').innerHTML = `
<h3 class="m-pk">Энэ долоо хоногт хамгийн их сонгосон үг</h3>
${words.length ? `<div class="wchips">${words.map((r) => `<button class="wchip" data-ins="${esc(r.item_id)}">${esc(r.item_id)} <small>${r.total}</small></button>`).join('')}</div>` : '<p class="mute">Одоохондоо хоосон — чатад санал болгосон үгийг сонгох тусам энд эрэмбэлэгдэнэ.</p>'}
<h3 class="m-pk">Өнөөдрийн үг ба ховор үг</h3>
<div class="wlist">${[wod, ...more.filter((r) => r !== wod)].map((r) => `<button class="wcard" data-ins="${esc(r.w)}"><small>Ховор үг</small><b>${esc(r.w)}</b><span>${esc(r.g)}</span></button>`).join('')}</div>
${sts.length ? `<h3 class="m-pk">Трэнд стикер</h3><div class="m-st">${sts.map((r) => `<button data-s="${r.item_id}">${stickerSvg(r.item_id, false)}</button>`).join('')}</div>` : ''}`;
  m.addEventListener('click', (e) => {
    const i = e.target.closest('[data-ins]'); if (i) { closeModal(2); insert(i.dataset.ins); }
    const s = e.target.closest('[data-s]'); if (s) { closeModal(2); sendSticker(s.dataset.s); }
  });
}

/* ---------- Зүйр үг ---------- */
const PC = ['Урам зориг', 'Нөхөрлөл', 'Эрдэм', 'Ажил', 'Гэр бүл', 'Ухаан'];
export function proverbPanel({ send }) {
  let cat = PC[0];
  const m = openModal(`<div class="m-h"><b>🦉 Зүйр үг</b><button class="x" data-close aria-label="Хаах">✕</button></div>
<div class="sr-topics pv-cats">${PC.map((c) => `<button type="button" class="cat" data-c="${c}">${c}</button>`).join('')}</div><div class="pv-list"></div>
<p class="mute pv-note">⚠️ тэмдэгтэй зүйр үгийн тайлбарыг мэргэжилтнээр хянуулж байна.</p>`, { cls: 'wide', layer: 2 });
  const draw = () => {
    m.querySelectorAll('[data-c]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.c === cat));
    const list = st.P.filter((p) => p.cat === 'prov' && (p.pc || 'Ухаан') === cat);
    m.querySelector('.pv-list').innerHTML = list.map((p) => `<button class="pv" data-p="${p.id}"><b>${esc(p.mn)}${p.review ? ' <i title="Тайлбарыг хянах">⚠️</i>' : ''}</b><small>${esc(p.use)}</small></button>`).join('') || '<p class="empty">Алга</p>';
  };
  m.addEventListener('click', (e) => {
    const c = e.target.closest('[data-c]'); if (c) { cat = c.dataset.c; draw(); }
    const p = e.target.closest('[data-p]'); if (p) { closeModal(2); send(st.byId[p.dataset.p]); }
  });
  draw();
}

/* ---------- чатын загвар (theme) ---------- */
// байгалийн зураг (Тохиргооны дэвсгэртэй ижил, Wikimedia Commons) + хээ. me — миний мессежийн бөмбөлгийн өнгө
const PHOTO = Object.fromEntries(settings.THEMES.map((t) => [t.id, t]));
export const CHAT_BG = [
  { id: '', name: 'Энгийн' },
  { id: 'tenger', name: 'Мөнх тэнгэр', me: '#2b5fa8', photo: true },
  { id: 'khuvsgul', name: 'Хөвсгөл', me: '#2f7fc1', photo: true },
  { id: 'gobi', name: 'Говь', me: '#b8692d', photo: true },
  { id: 'khangai', name: 'Хангай', me: '#3a8f4e', photo: true },
  { id: 'tal', name: 'Тал нутаг', me: '#2a9384', photo: true },
  { id: 'tsetseg', name: 'Цэцэг', me: '#8a4fb8', photo: true },
  { id: 'night', name: 'Одтой шөнө', me: '#6b4fd8' }, { id: 'steppe', name: 'Нарлаг тал', me: '#4e9a3c' },
  { id: 'snow', name: 'Цасан өвөл', me: '#3f8fd2' }, { id: 'gold', name: 'Нар жаргах', me: '#d07a2a' }, { id: 'ger', name: 'Гэрийн хээ', me: '#b5543a' },
];
const BG = Object.fromEntries(CHAT_BG.map((b) => [b.id, b]));
export const chatBgName = (id) => BG[id]?.name || 'Энгийн';
// хуучин: зөвхөн энэ төхөөрөмж дээр хадгалсан
export const chatBg = (conv) => (settings.get().chatbg || {})[conv] || '';
// сервер theme баганатай бол түүнийг (бүх гишүүнд ижил), үгүй бол (schema шинэчлээгүй) төхөөрөмжийнхийг
export const chatThemeOf = (c) => { const t = c && c.theme !== undefined ? (c.theme || '') : chatBg(c?.id); return BG[t] ? t : ''; };
export function applyChatTheme(el, id) {
  const b = BG[id] || BG[''];
  el.dataset.bg = b.id;
  if (b.photo && PHOTO[b.id]) { el.style.setProperty('--ct-img', `url("${PHOTO[b.id].img}")`); el.dataset.ph = '1'; }
  else { el.style.removeProperty('--ct-img'); delete el.dataset.ph; }
  if (b.me) el.style.setProperty('--me-bb', b.me); else el.style.removeProperty('--me-bb');
}
export function bgPanel(conv, onChange, { shared = false } = {}) {
  const cur = typeof conv === 'object' ? chatThemeOf(conv) : chatBg(conv);
  const sw = (b) => b.photo && PHOTO[b.id] ? `<span class="bg-sw ph" style="background-image:url('${PHOTO[b.id].thumb}')"><i style="background:${b.me}"></i></span>` : `<span class="bg-sw" data-bgk="${b.id}">${b.me ? `<i style="background:${b.me}"></i>` : ''}</span>`;
  const m = openModal(`<div class="m-h"><b>🎨 Чатын загвар</b><button class="x" data-close aria-label="Хаах">✕</button></div>
<div class="bg-grid">${CHAT_BG.map((b) => `<button type="button" data-bg="${b.id}" aria-pressed="${cur === b.id}">${sw(b)}${b.name}</button>`).join('')}</div>
<p class="mute">${shared ? 'Загвар энэ чатын бүх гишүүнд солигдоно.' : 'Загвар зөвхөн таны дэлгэц дээр солигдоно.'} Зураг: Wikimedia Commons.</p>`, { cls: 'small', layer: 2 });
  m.addEventListener('click', (e) => {
    const b = e.target.closest('[data-bg]'); if (!b) return;
    const id = typeof conv === 'object' ? conv.id : conv;
    const map = { ...(settings.get().chatbg || {}) }; if (b.dataset.bg) map[id] = b.dataset.bg; else delete map[id];
    settings.set({ chatbg: map }); closeModal(2); onChange(b.dataset.bg);
  });
}

/* ---------- Юу хэлмээр байна? → Гоё болгох ---------- */
export async function nicePanel({ onSend, text = '' } = {}) {
  const F = await getFun();
  let intent = null;
  const m = openModal(`<div class="m-h"><b>✨ Юу хэлмээр байна?</b><button class="x" data-close aria-label="Хаах">✕</button></div>
<p class="mute">Өөрийнхөөрөө бичээрэй, эсвэл доороос сонго.</p>
<input class="nc-in" maxlength="120" placeholder="Жишээ: баярлалаа" value="${esc(text)}">
<div class="nc-q">${F.intents.slice(0, 6).map((x) => `<button type="button" class="pill" data-i="${x.id}">${esc(x.name)}</button>`).join('')}</div>
<button class="pill hot big nc-go" type="button">✨ Гоё болгох</button>
<div class="nc-res"></div>`, { cls: 'wide' });
  const inp = m.querySelector('.nc-in');
  const run = () => {
    const v = inp.value.trim(); if (!v && !intent) { toast('Юу хэлэхээ бичээрэй'); return inp.focus(); }
    const it = intent ? F.intents.find((x) => x.id === intent) : null;
    const id = it ? it.id : ({ thanks: 'thanks', sorry: 'sorry', miss: 'miss', love: 'love', congrats: 'congrats', exam: 'exam', newjob: 'exam', food: 'food', greet: 'greet', morning: 'greet', sad: 'sad', lonely: 'sad', bye: 'bye', travel: 'bye' }[intentOf(v)?.id] || null);
    const fi = F.intents.find((x) => x.id === id);
    const say = sayFor(id === 'exam' ? 'exam' : id || 'none').filter((p) => p.cat !== 'prov').slice(0, 2);
    const prov = st.P.filter((p) => p.cat === 'prov' && !p.review && p.intents.includes(id === 'miss' ? 'love' : id)).slice(0, 2);
    const opts = [
      ...say.map((p) => ({ k: 'Гоё хэллэг', t: p.mn })), ...prov.map((p) => ({ k: 'Зүйр үг', t: p.mn })),
      ...(fi ? fi.fun.map((t) => ({ k: 'Хөгжилтэй', t })) : []), ...(v ? [{ k: 'Өөрийн үгээр', t: v }] : []),
    ];
    const sticks = fi?.st || [];
    m.querySelector('.nc-res').innerHTML = `<p class="mute">Нэгийг сонгоорой.</p>` + opts.map((o, i) => `<button type="button" class="nc-o" data-o="${i}"><small>${o.k}</small><b>${esc(o.t)}</b></button>`).join('');
    m.querySelector('.nc-res').onclick = (e) => { const b = e.target.closest('[data-o]'); if (!b) return; const o = opts[+b.dataset.o]; closeModal(); cardEditor(o.t, { st: sticks[0] || 'mn-hello', sticks, onSend }); };
  };
  m.querySelector('.nc-q').addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (!b) return; intent = b.dataset.i; inp.value = F.intents.find((x) => x.id === intent).name; run(); });
  inp.addEventListener('input', () => { intent = null; });
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); run(); } });
  m.querySelector('.nc-go').addEventListener('click', run);
  if (text) run();
}
export { cardHtml };
