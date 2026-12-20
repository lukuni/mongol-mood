// Бөмбөгөр туслах: найзын мессежид монгол хариу санал болгох, дүртэй чатлах
import { gerSvg as gerSvgFn } from './stickers.js';
import { $, esc, pick, dayNo, st, copy, intentOf, phrasesFor, replyHint, stickersFor, STICKERS, stickerSvg, trayHtml, norm, SEASON_VERB } from './core.js';

const msgs = $('#msgs'), sugs = $('#sugs');
const B = { mode: 'sug', pack: 'mongol', sugOffset: 0, lastIntent: 'none', hint: null, dayI: 0, pool: [], started: false };
const EMO = { calm: 'тайван байна', happy: 'баярлаж байна', love: 'сэтгэл нь хөдөлж байна', sad: 'санаа зовж байна', sleepy: 'нойр хүрч байна', wink: 'адал явдалд бэлэн', wow: 'баяр хөөрөөр дүүрэн' };
export function mood(e) {
  const m = $('#mascot'); m.innerHTML = gerSvgFn(e); m.classList.remove('hop'); void m.offsetWidth; m.classList.add('hop');
  if (B.mode === 'sug') { $('#whoIco').innerHTML = gerSvgFn(e); $('#whoS').textContent = 'Бөмбөгөр ' + EMO[e]; }
}
function add(html, cls) { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; return d; }
function originCard(text, en) { if (text || en) add((text ? '<b>Энэ үгийн цаана:</b> ' + esc(text) : '') + (en ? `<em>EN: ${esc(en)}</em>` : ''), 'orig'); }
function typing(ms, fn) { const d = add('<i></i><i></i><i></i>', 'typing'); setTimeout(() => { d.remove(); fn(); }, ms); }

function showSug(id, hint = B.hint) {
  B.lastIntent = id; B.hint = hint;
  const rv = hint ? hint.reply.split(' / ') : [], rvn = rv.map(norm);
  const ph = phrasesFor(id).filter((p) => (!hint || p.id !== hint.id) && !rvn.includes(p._n)), sk = stickersFor(id);
  const rp = hint && B.sugOffset === 0 ? rv.map((t, i) => `<button class="rp" data-r="${i}" title="${esc(t)}">${esc(t)}</button>`).join('') : '';
  const n = 3, o = B.sugOffset;
  const shownP = Array.from({ length: Math.min(n, ph.length) }, (_, i) => ph[(o * n + i) % ph.length]);
  const shownS = sk.length ? Array.from({ length: Math.min(2, sk.length) }, (_, i) => sk[(o * 2 + i) % sk.length]) : [];
  sugs.innerHTML = rp + shownP.map((p) => `<button data-p="${p.id}" title="${esc(p.mn)}">${esc(p.mn)}</button>`).join('') +
    shownS.map((s) => `<button class="s" data-s="${s.id}" title="${esc(s.label)}" aria-label="Стикер: ${esc(s.label)}">${stickerSvg(s.id, false)}</button>`).join('') +
    (ph.length > n || sk.length > 2 ? '<button class="more" data-more="1">Өөр санал ↻</button>' : '');
}
function send(text) {
  text = text.trim(); if (!text) return;
  const it = intentOf(text); sugs.innerHTML = ''; B.sugOffset = 0;
  if (B.mode === 'sug') {
    add('<small>Найз</small>' + esc(text), 'b l');
    const hint = replyHint(text);
    typing(550, () => { add('Өнгө аяс: ' + esc(it.label), 'tone'); mood(it.emo); showSug(it.id, hint); });
  } else { add(esc(text), 'b r'); mood(it.emo); charReply(it.id); }
}
export function botSendPhrase(ph) {
  add(esc(ph.mn), 'b r'); originCard(ph.origin, ph.en); sugs.innerHTML = '';
  if (B.mode === 'chr') charReply(ph.intents[0] || intentOf(ph.mn).id); else mood('love');
}
export function botSendSticker(id) {
  const s = STICKERS[id]; if (!s) return;
  add(stickerSvg(id), 'b r st'); add(esc(s.label), 'tone'); sugs.innerHTML = '';
  if (s.who) originCard(s.who + ' — ' + s.story);
  if (B.mode === 'chr') charReply(s.intents[0]); else mood('happy');
}
function charReply(id) {
  const c = st.chr, r = c.replies[id] || c.replies.none;
  const t = r.t.replace('{season}', SEASON_VERB);
  typing(800, () => { add(stickerSvg(c.avatar, false) + `<div><small>${esc(c.name)}</small>${esc(t)}</div>`, 'b bav'); if (r.note) originCard(r.note); });
}
function reset() {
  msgs.innerHTML = ''; sugs.innerHTML = '';
  const q = $('#q');
  if (B.mode === 'sug') {
    $('#whoN').textContent = 'Бөмбөгөр туслах'; q.placeholder = 'Найз чинь юу гэж бичсэн бэ?';
    mood('calm');
    add('Найзынхаа мессежийг бичээрэй — би монгол хариу санал болгоно.', 'tone');
    send('Баярлалаа, надад их тус боллоо');
  } else {
    const c = st.chr;
    $('#whoN').textContent = c.name; $('#whoS').textContent = c.status; $('#whoIco').innerHTML = stickerSvg(c.avatar, false);
    q.placeholder = c.name + 'д бичих…';
    add(`${esc(c.about)}`, 'tone'); mood('happy');
    add(stickerSvg(c.avatar, false) + `<div><small>${esc(c.name)}</small>${esc(c.hi)}</div>`, 'b bav');
  }
}
function drawChars() { $('#chars').innerHTML = st.chars.map((c) => `<button data-c="${c.id}" aria-pressed="${c === st.chr}">${stickerSvg(c.avatar, false)}${esc(c.name)}</button>`).join(''); }
function drawTray() { const t = trayHtml(B.pack); $('#trayTabs').innerHTML = t.tabs; $('#tray').innerHTML = t.items; }

function day() { const x = B.pool[B.dayI]; $('#dayT').textContent = x.mn; $('#dayE').textContent = x.en; }
function nextDay() { B.dayI = (B.dayI + 1 + Math.floor(Math.random() * (B.pool.length - 1))) % B.pool.length; day(); mood(pick(['happy', 'love', 'wow', 'wink'])); }

export function initBot() {
  $('#f').addEventListener('submit', (e) => { e.preventDefault(); const q = $('#q'); send(q.value); q.value = ''; });
  sugs.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.more) { B.sugOffset++; showSug(B.lastIntent); return; }
    if (b.dataset.p) botSendPhrase(st.byId[b.dataset.p]);
    if (b.dataset.r) { const h = B.hint; add(esc(b.textContent), 'b r'); originCard(h.origin ? `«${h.mn}» гэсэнд ингэж хариулдаг. ` + h.origin : `«${h.mn}» гэсэнд ингэж хариулдаг.`); sugs.innerHTML = ''; mood('happy'); }
    if (b.dataset.s) botSendSticker(b.dataset.s);
  });
  msgs.addEventListener('click', (e) => {
    const b = e.target.closest('.b.l'); if (!b) return;
    const h = b.querySelector('.lv'); if (h) h.remove(); else { const s = document.createElement('span'); s.className = 'lv'; s.textContent = '♥'; b.appendChild(s); }
  });
  $('.mode').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.dataset.m === B.mode) return;
    B.mode = b.dataset.m; document.querySelectorAll('.mode button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    $('#chars').hidden = B.mode !== 'chr'; drawChars(); reset();
  });
  $('#chars').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; st.chr = st.chars.find((c) => c.id === b.dataset.c); drawChars(); reset(); });
  $('#trayTabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; B.pack = b.dataset.pk; drawTray(); });
  $('#tray').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) botSendSticker(b.dataset.s); });
  $('#stkBtn').addEventListener('click', () => { const w = $('#chatBox .tray-wrap'), open = w.hidden; w.hidden = !open; $('#stkBtn').setAttribute('aria-expanded', open); });
  const tries = ['Тусалсанд баярлалаа', 'Маргааш төрсөн өдөр минь', 'Шинэ гутал авлаа', 'Өнөөдөр их ядарлаа', 'Ханиад хүрчихлээ', 'Цагаан сараар уулзъя', 'Маргааш хөдөө явна', 'Шалгалтандаа тэнцлээ', 'sn bn uu', 'bayrlalaa', 'Апчхи!', 'Хуримаа хийлээ', 'Чамайг санаж байна', 'Наадамд явна'];
  $('#tries').innerHTML = tries.map((t) => `<button>${esc(t)}</button>`).join('');
  $('#tries').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; send(b.textContent); if (matchMedia('(max-width:959px)').matches) $('#chatBox').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  drawTray(); drawChars();
  if (matchMedia('(max-width:759px)').matches) { $('#chatBox .tray-wrap').hidden = true; $('#stkBtn').setAttribute('aria-expanded', 'false'); }
  // өдрийн ерөөл
  B.pool = st.P.filter((p) => (['wish', 'family', 'newb', 'travel', 'cheer', 'food'].includes(p.cat) && p.mn.includes('болтугай')) || (p.cat === 'thanks' && p.src === 'trad' && p.origin));
  B.dayI = dayNo % B.pool.length; day();
  $('#dayNew').addEventListener('click', nextDay); $('#mascot').addEventListener('click', nextDay);
  $('#dayCopy').addEventListener('click', () => copy(B.pool[B.dayI].mn));
  $('#daySend').addEventListener('click', () => { botSendPhrase(B.pool[B.dayI]); if (matchMedia('(max-width:959px)').matches) $('#chatBox').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
}
export function botShow() { if (!B.started) { B.started = true; reset(); } }
