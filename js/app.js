// Mongol Mood — апп
import { STICKERS, PACKS, stickerSvg, gerSvg } from './stickers.js';
import { norm, makeMatcher } from './text.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const dayNo = Math.floor((Date.now() + 8 * 36e5) / 864e5); // Улаанбаатарын цагаар өдөр солигдоно

// улирал
const M = new Date().getMonth() + 1;
const SEASON = M >= 3 && M <= 5 ? 'spring' : M >= 6 && M <= 8 ? 'summer' : M >= 9 && M <= 11 ? 'autumn' : 'winter';
const SEASON_VERB = { spring: 'хаваржиж', summer: 'зусаж', autumn: 'намаржиж', winter: 'өвөлжиж' }[SEASON];

const st = { P: [], byId: {}, cats: [], catLabel: {}, src: {}, intents: [], fallback: null, chars: [], match: null,
  fav: new Set(), mode: 'sug', chr: null, pack: 'mongol', sugOffset: 0, lastIntent: 'none', cat: 'all', dayI: 0, pool: [] };

/* ---------- туслах ---------- */
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 1700); }
async function copy(t) {
  try { await navigator.clipboard.writeText(t); toast('Хуулагдлаа'); }
  catch { const a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select();
    try { document.execCommand('copy'); toast('Хуулагдлаа'); } catch { toast('Хуулж чадсангүй'); } a.remove(); }
}
const canShare = typeof navigator.share === 'function';
async function share(ph) { try { await navigator.share({ text: ph.mn + (ph.en ? `\n(${ph.en})` : '') + '\n— Mongol Mood' }); } catch {} }
function loadFav() { try { st.fav = new Set(JSON.parse(localStorage.getItem('mm-fav-v2') || '[]')); } catch { st.fav = new Set(); } }
function saveFav() { try { localStorage.setItem('mm-fav-v2', JSON.stringify([...st.fav])); } catch {} }

/* ---------- таб ---------- */
const TABS = ['chat', 'san', 'stiker', 'tukhai'];
function show(tab, scroll = true) {
  if (!TABS.includes(tab)) tab = 'chat';
  document.querySelectorAll('[data-view]').forEach((v) => { v.hidden = v.dataset.view !== tab; });
  document.querySelectorAll('[data-tab]').forEach((a) => { if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (scroll) window.scrollTo({ top: 0 });
  st.tab = tab;
}
function go(tab) { if (location.hash !== '#' + tab) history.pushState(null, '', '#' + tab); show(tab); }
window.addEventListener('hashchange', () => show(location.hash.slice(1)));
window.addEventListener('popstate', () => show(location.hash.slice(1)));

/* ---------- чат ---------- */
const msgs = $('#msgs'), sugs = $('#sugs');
const EMO = { calm: 'тайван байна', happy: 'баярлаж байна', love: 'сэтгэл нь хөдөлж байна', sad: 'санаа зовж байна', sleepy: 'нойр хүрч байна', wink: 'адал явдалд бэлэн', wow: 'баяр хөөрөөр дүүрэн' };
function mood(e) {
  const m = $('#mascot'); m.innerHTML = gerSvg(e); m.classList.remove('hop'); void m.offsetWidth; m.classList.add('hop');
  if (st.mode === 'sug') { $('#whoIco').innerHTML = gerSvg(e); $('#whoS').textContent = 'Бөмбөгөр ' + EMO[e]; }
}
function add(html, cls) { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; return d; }
function originCard(text, en) { if (text || en) add((text ? '<b>Энэ үгийн цаана:</b> ' + esc(text) : '') + (en ? `<em>EN: ${esc(en)}</em>` : ''), 'orig'); }
function typing(ms, fn) { const d = add('<i></i><i></i><i></i>', 'typing'); setTimeout(() => { d.remove(); fn(); }, ms); }
const intentOf = (t) => st.match(t) || st.fallback;
const seasonOk = (p) => !p.season || p.season === SEASON;

function phrasesFor(id) {
  let list = st.P.filter((p) => p.intents.includes(id) && seasonOk(p));
  list = [...list.filter((p) => p.intents[0] === id), ...list.filter((p) => p.intents[0] !== id)]; // гол утгатай нь эхэнд
  if (!list.length) list = ['greet-004', 'cheer-004', 'bye-002'].map((i) => st.byId[i]).filter(Boolean);
  return list;
}
// найзын мессеж дата сан дахь хэллэгтэй таарвал түүний уламжлалт хариуг эхэнд санал болгоно
function replyHint(text) {
  const n = norm(text); let best = null;
  for (const p of st.P) if (p.reply && p._n.length >= 5 && n.includes(p._n) && (!best || p._n.length > best._n.length)) best = p;
  return best;
}
const stickersFor = (id) => Object.values(STICKERS).filter((s) => s.intents.includes(id));

function showSug(id, hint = st.hint) {
  st.lastIntent = id; st.hint = hint;
  const rv = hint ? hint.reply.split(' / ') : [], rvn = rv.map(norm);
  const ph = phrasesFor(id).filter((p) => (!hint || p.id !== hint.id) && !rvn.includes(p._n)), sk = stickersFor(id);
  const rp = hint && st.sugOffset === 0 ? rv.map((t, i) => `<button class="rp" data-r="${i}" title="${esc(t)}">${esc(t)}</button>`).join('') : '';
  const n = 3, o = st.sugOffset;
  const shownP = Array.from({ length: Math.min(n, ph.length) }, (_, i) => ph[(o * n + i) % ph.length]);
  const shownS = sk.length ? Array.from({ length: Math.min(2, sk.length) }, (_, i) => sk[(o * 2 + i) % sk.length]) : [];
  sugs.innerHTML = rp + shownP.map((p) => `<button data-p="${p.id}" title="${esc(p.mn)}">${esc(p.mn)}</button>`).join('') +
    shownS.map((s) => `<button class="s" data-s="${s.id}" title="${esc(s.label)}" aria-label="Стикер: ${esc(s.label)}">${stickerSvg(s.id, false)}</button>`).join('') +
    (ph.length > n || sk.length > 2 ? '<button class="more" data-more="1">Өөр санал ↻</button>' : '');
}

function send(text) {
  text = text.trim(); if (!text) return;
  const it = intentOf(text); sugs.innerHTML = ''; st.sugOffset = 0;
  if (st.mode === 'sug') {
    add('<small>Найз</small>' + esc(text), 'b l');
    const hint = replyHint(text);
    typing(550, () => { add('Өнгө аяс: ' + esc(it.label), 'tone'); mood(it.emo); showSug(it.id, hint); });
  } else { add(esc(text), 'b r'); mood(it.emo); charReply(it.id); }
}
function sendPhrase(ph) {
  add(esc(ph.mn), 'b r'); originCard(ph.origin, ph.en); sugs.innerHTML = '';
  if (st.mode === 'chr') charReply(ph.intents[0] || intentOf(ph.mn).id);
}
function sendSticker(id) {
  const s = STICKERS[id]; if (!s) return;
  add(stickerSvg(id), 'b r st'); add(esc(s.label), 'tone'); sugs.innerHTML = '';
  if (s.who) originCard(s.who + ' — ' + s.story);
  if (st.mode === 'chr') charReply(s.intents[0]); else mood('happy');
}
function charReply(id) {
  const c = st.chr, r = c.replies[id] || c.replies.none;
  const t = r.t.replace('{season}', SEASON_VERB);
  typing(800, () => { add(stickerSvg(c.avatar, false) + `<div><small>${esc(c.name)}</small>${esc(t)}</div>`, 'b bav'); if (r.note) originCard(r.note); });
}
function reset() {
  msgs.innerHTML = ''; sugs.innerHTML = '';
  const q = $('#q');
  if (st.mode === 'sug') {
    $('#whoN').textContent = 'Mongol Mood'; q.placeholder = 'Найз чинь юу гэж бичсэн бэ?';
    mood('calm');
    add('Найзынхаа мессежийг бичээрэй — би монгол хариу санал болгоно.', 'tone');
    send('Баярлалаа, надад их тус боллоо');
  } else {
    const c = st.chr;
    $('#whoN').textContent = c.name; $('#whoS').textContent = c.status; $('#whoIco').innerHTML = stickerSvg(c.avatar, false);
    q.placeholder = c.name + 'д бичих…';
    add(`${esc(c.about)}`, 'tone');
    mood('happy');
    add(stickerSvg(c.avatar, false) + `<div><small>${esc(c.name)}</small>${esc(c.hi)}</div>`, 'b bav');
  }
}
function drawChars() {
  $('#chars').innerHTML = st.chars.map((c) => `<button data-c="${c.id}" aria-pressed="${c === st.chr}">${stickerSvg(c.avatar, false)}${esc(c.name)}</button>`).join('');
}
function drawTray() {
  $('#trayTabs').innerHTML = PACKS.map((p) => `<button role="tab" data-pk="${p.id}" aria-selected="${p.id === st.pack}">${esc(p.name)}</button>`).join('');
  $('#tray').innerHTML = Object.values(STICKERS).filter((s) => s.pack === st.pack).map((s) => `<button data-s="${s.id}" title="${esc(s.label)}" aria-label="Стикер: ${esc(s.label)}">${stickerSvg(s.id, false)}</button>`).join('');
}

function initChat() {
  $('#brandIco').innerHTML = gerSvg('happy');
  $('#f').addEventListener('submit', (e) => { e.preventDefault(); const q = $('#q'); send(q.value); q.value = ''; });
  sugs.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.more) { st.sugOffset++; showSug(st.lastIntent); return; }
    if (b.dataset.p) { sendPhrase(st.byId[b.dataset.p]); mood('happy'); }
    if (b.dataset.r) { const h = st.hint; add(esc(b.textContent), 'b r'); originCard(h.origin ? `«${h.mn}» гэсэнд ингэж хариулдаг. ` + h.origin : `«${h.mn}» гэсэнд ингэж хариулдаг.`); sugs.innerHTML = ''; mood('happy'); }
    if (b.dataset.s) sendSticker(b.dataset.s);
  });
  msgs.addEventListener('click', (e) => {
    const b = e.target.closest('.b.l'); if (!b) return;
    const h = b.querySelector('.lv'); if (h) h.remove(); else { const s = document.createElement('span'); s.className = 'lv'; s.textContent = '♥'; b.appendChild(s); }
  });
  $('.mode').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.dataset.m === st.mode) return;
    st.mode = b.dataset.m; document.querySelectorAll('.mode button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    $('#chars').hidden = st.mode !== 'chr'; drawChars(); reset();
  });
  $('#chars').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    st.chr = st.chars.find((c) => c.id === b.dataset.c); drawChars(); reset();
  });
  $('#trayTabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; st.pack = b.dataset.pk; drawTray(); });
  $('#tray').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) sendSticker(b.dataset.s); });
  $('#stkBtn').addEventListener('click', () => {
    const w = $('.tray-wrap'), open = w.hidden; w.hidden = !open; $('#stkBtn').setAttribute('aria-expanded', open);
  });
  const tries = ['Тусалсанд баярлалаа', 'Маргааш төрсөн өдөр минь', 'Шинэ гутал авлаа', 'Өнөөдөр их ядарлаа', 'Ханиад хүрчихлээ', 'Цагаан сараар уулзъя', 'Маргааш хөдөө явна', 'Шалгалтандаа тэнцлээ', 'sn bn uu', 'bayrlalaa', 'Апчхи!', 'Хуримаа хийлээ', 'Чамайг санаж байна', 'Наадамд явна'];
  $('#tries').innerHTML = tries.map((t) => `<button>${esc(t)}</button>`).join('');
  $('#tries').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; send(b.textContent);
    if (matchMedia('(max-width:959px)').matches) $('#chatBox').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  drawTray(); drawChars();
  if (matchMedia('(max-width:759px)').matches) { $('.tray-wrap').hidden = true; $('#stkBtn').setAttribute('aria-expanded', 'false'); }
}

/* ---------- өдрийн ерөөл ---------- */
function day() { const x = st.pool[st.dayI]; $('#dayT').textContent = x.mn; $('#dayE').textContent = x.en; }
function nextDay() { st.dayI = (st.dayI + 1 + Math.floor(Math.random() * (st.pool.length - 1))) % st.pool.length; day(); mood(pick(['happy', 'love', 'wow', 'wink'])); }
function initDay() {
  st.pool = st.P.filter((p) => ['wish', 'family', 'newb', 'travel', 'cheer', 'food'].includes(p.cat) && p.mn.includes('болтугай') || (p.cat === 'thanks' && p.src === 'trad' && p.origin));
  st.dayI = dayNo % st.pool.length; day();
  $('#dayNew').addEventListener('click', nextDay); $('#mascot').addEventListener('click', nextDay);
  $('#dayCopy').addEventListener('click', () => copy(st.pool[st.dayI].mn));
  $('#daySend').addEventListener('click', () => { sendPhrase(st.pool[st.dayI]); mood('love'); if (matchMedia('(max-width:959px)').matches) $('#chatBox').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
}

/* ---------- үгсийн сан ---------- */
function card(p) {
  const fav = st.fav.has(p.id);
  return `<article class="bl" id="p-${p.id}"><div class="k"><span>${esc(st.catLabel[p.cat])}</span><em class="${p.src}">${esc(st.src[p.src])}</em></div>
<b>${esc(p.mn)}</b><span class="en">${esc(p.en)}</span><span class="w">${esc(p.use)}</span>
${p.reply ? `<span class="rp"><i>Хариу:</i> ${esc(p.reply)}</span>` : ''}
${p.origin ? `<details><summary>Гарал үүсэл</summary>${esc(p.origin)}</details>` : ''}
<div class="act"><button data-a="copy" data-id="${p.id}">Хуулах</button>${canShare ? `<button data-a="share" data-id="${p.id}">Хуваалцах</button>` : ''}<button data-a="send" data-id="${p.id}">Чатад</button>
<button class="fav" data-a="fav" data-id="${p.id}" aria-pressed="${fav}" aria-label="${fav ? 'Дуртайгаас хасах' : 'Дуртайд нэмэх'}">♥</button></div></article>`;
}
function drawCats() {
  const cnt = {}; st.P.forEach((p) => { cnt[p.cat] = (cnt[p.cat] || 0) + 1; });
  $('#cats').innerHTML = [['all', 'Бүгд', st.P.length], ['fav', '♥ Дуртай', st.fav.size], ...st.cats.map((c) => [c.id, c.label, cnt[c.id] || 0])]
    .map(([k, n, c]) => `<button data-c="${k}" aria-pressed="${k === st.cat}">${esc(n)}<i>${c}</i></button>`).join('');
}
function drawCards() {
  const q = norm($('#find').value);
  const list = st.P.filter((p) => (st.cat === 'all' || (st.cat === 'fav' ? st.fav.has(p.id) : p.cat === st.cat)) && (!q || p._h.includes(q)));
  $('#count').textContent = list.length ? `${list.length} хэллэг` : '';
  $('#cards').innerHTML = list.length ? list.map(card).join('') :
    `<p class="empty">${st.cat === 'fav' && !q ? 'Дуртай хэллэг алга байна. Картан дээрх ♥ товчийг дарж нэмээрэй.' : 'Олдсонгүй. Өөр үгээр хайгаад үзээрэй — латин үсгээр ч болно.'}</p>`;
}
function drawDayProv() {
  const prov = st.P.filter((p) => p.cat === 'prov'); const p = prov[dayNo % prov.length];
  $('#dayProv').innerHTML = `<svg class="pat" viewBox="-60 -60 120 120" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="5"><rect x="-30" y="-30" width="60" height="60" rx="6" transform="rotate(45)"/><path d="M-10 -30V30M10 -30V30M-30 -10H30M-30 10H30" transform="rotate(45)"/></g></svg>
<div><small>Өнөөдрийн зүйр үг</small><b>${esc(p.mn)}</b><span>${esc(p.en)}</span><p>${esc(p.use)}</p></div>
<div class="row"><button class="pill" data-a="copy" data-id="${p.id}">Хуулах</button><button class="pill" data-a="send" data-id="${p.id}">Чатад илгээх</button></div>`;
}
function libAction(e) {
  const b = e.target.closest('button[data-a]'); if (!b) return;
  const p = st.byId[b.dataset.id];
  if (b.dataset.a === 'copy') copy(p.mn);
  else if (b.dataset.a === 'share') share(p);
  else if (b.dataset.a === 'send') { go('chat'); sendPhrase(p); mood('love'); }
  else if (b.dataset.a === 'fav') {
    st.fav.has(p.id) ? st.fav.delete(p.id) : st.fav.add(p.id); saveFav();
    const on = st.fav.has(p.id); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Дуртайгаас хасах' : 'Дуртайд нэмэх');
    toast(on ? 'Дуртайд нэмэгдлээ' : 'Дуртайгаас хасагдлаа'); drawCats(); if (st.cat === 'fav') drawCards();
  }
}
function initLib() {
  st.P.forEach((p) => { p._h = norm([p.mn, p.en, p.use, p.reply, st.catLabel[p.cat]].join(' ')); p._n = norm(p.mn); });
  $('#sanLead').textContent = `${st.P.length} монгол ерөөл, мэндчилгээ, зүйр үг — хэзээ хэлэх, англиар ямар утгатай, хаанаас гаралтай.`;
  drawCats(); drawCards(); drawDayProv();
  $('#cats').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; st.cat = b.dataset.c; drawCats(); drawCards(); });
  $('#find').addEventListener('input', () => { if (st.cat !== 'all' && $('#find').value) { st.cat = 'all'; drawCats(); } drawCards(); });
  $('#cards').addEventListener('click', libAction); $('#dayProv').addEventListener('click', libAction);
  $('#rand').addEventListener('click', () => {
    st.cat = 'all'; $('#find').value = ''; drawCats(); drawCards();
    const p = pick(st.P), el = document.getElementById('p-' + p.id);
    el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  });
}

/* ---------- стикер ---------- */
let dlgId = null;
function initStickers() {
  $('#packs').innerHTML = PACKS.map((pk) => {
    const list = Object.values(STICKERS).filter((s) => s.pack === pk.id);
    return `<section class="pack"><h2>${esc(pk.name)} <small>${list.length} стикер</small></h2><p>${esc(pk.desc)}</p>
<div class="sgrid">${list.map((s) => `<button class="stile" data-s="${s.id}">${stickerSvg(s.id, false)}<b>${esc(s.label)}</b>${s.who ? `<small>${esc(s.who)}</small>` : ''}</button>`).join('')}</div></section>`;
  }).join('');
  const dlg = $('#stkDlg');
  $('#packs').addEventListener('click', (e) => {
    const b = e.target.closest('.stile'); if (!b) return; const s = STICKERS[b.dataset.s]; dlgId = s.id;
    $('#dlgSt').innerHTML = stickerSvg(s.id); $('#dlgT').textContent = s.label; $('#dlgW').textContent = s.who || PACKS.find((p) => p.id === s.pack).name;
    $('#dlgS').textContent = s.story || 'Чатад илгээж, найзыгаа инээлгээрэй. PNG хувилбар нь 512×512 хэмжээтэй тул Telegram стикер багцад шууд тохирно.';
    const a = $('#dlgPng'); a.href = `/stickers/png/${s.id}.png`; a.setAttribute('download', `mongol-mood-${s.id}.png`);
    dlg.showModal();
  });
  $('#dlgSend').addEventListener('click', () => { dlg.close(); go('chat'); sendSticker(dlgId); });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  $('#abSt').innerHTML = gerSvg('love');
}

/* ---------- эхлэл ---------- */
async function main() {
  const get = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u); return r.json(); });
  const [pd, idt, cd] = await Promise.all([get('/data/phrases.json'), get('/data/intents.json'), get('/data/characters.json')]);
  st.P = pd.phrases; st.P.forEach((p) => { st.byId[p.id] = p; });
  st.cats = pd.categories; pd.categories.forEach((c) => { st.catLabel[c.id] = c.label; }); st.src = pd.sources;
  st.intents = idt.intents; st.fallback = idt.fallback; st.match = makeMatcher(idt.intents);
  st.chars = cd.characters; st.chr = st.chars[0];
  loadFav();
  initChat(); initDay(); initLib(); initStickers();
  show(location.hash.slice(1) || 'chat', false);
  reset();
}
main().catch((err) => { console.error(err); document.querySelector('#main').insertAdjacentHTML('afterbegin', '<p style="padding:20px">Өгөгдөл ачаалж чадсангүй. Хуудсаа дахин ачаална уу.</p>'); });
