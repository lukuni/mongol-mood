// Сошиал: нэвтрэх, профайл, найз, чат (2 хүн + бүлэг), пост, story, хэрэглээний жагсаалт
import { pwHide } from './password.js';
import {
  $, $$, esc, pick, st, toast, copy, canShare, share, timeAgo, clock, avatar, BG, BG_KEYS, mobile,
  intentOf, phrasesFor, replyHint, stickersFor, stickersForText, wordAltsFor, STICKERS, stickerSvg, trayHtml, norm,
  openModal, closeModal, pickPhrase, pickSticker, confirmBox, MASCOT,
} from './core.js';
import { EMOJI, emojiImg, emojify, onlyEmoji } from './emoji.js';
import { scoreUsage } from './score.js';
import { BATTLE_RE } from './battle.js';
import { track, metricsLogin, metricsLogout, drawStats, copyStats } from './metrics.js';
import { wordPanel, wordPanelAsync, drawSaved, setWordSender, refreshWod } from './words.js';
import { cardHtml, cardEditor, downloadGif } from './card.js';
import { trendPanel, proverbPanel, bgPanel, chatThemeOf, applyChatTheme, chatBgName, nicePanel } from './chatx.js';
import { pickFile, shrink, safeImg } from './media.js';
import { loadTalk, talkFor, talkReplyFor, talkCats, talkCat, talkItems, talkChip, talkCatChip } from './talk.js';
import * as settings from './settings.js';

const S = {
  api: null, mode: 'demo', errText: (e) => String(e), go: null, onLoginCb: null,
  session: null, me: null, fd: { friends: [], incoming: [], outgoing: [], blocked: [] }, blockedIds: new Set(),
  convs: [], cur: null, msgs: [], seen: new Set(), prof: {}, unsub: null, pack: 'baga',
  draft: { phrase: null, sticker: null, bg: null, image: null }, stories: [], refreshT: null, sending: false,
};
const remember = (ps) => (ps || []).forEach((p) => { if (p) S.prof[p.id] = p; });
// найзад өгсөн хоч (зөвхөн өөрт харагдана, Тохиргоотой хамт хадгалагдана)
const nickOf = (id) => (settings.get().nick || {})[id] || '';
const dname = (p) => (p ? nickOf(p.id) || p.display_name || p.username || 'Хэрэглэгч' : 'Хэрэглэгч');
const nameOf = (id) => (id === S.me?.id ? 'Би' : nickOf(id) || S.prof[id]?.display_name || S.prof[id]?.username || 'Хэрэглэгч');
const fail = (e) => toast(S.errText(e));
const REL = ['Найз', 'Гэр бүл', 'Ахмад', 'Дүү', 'Хамт олон', 'Хайртай хүн'];
const relOf = (id) => (settings.get().rel || {})[id] || '';
const curPartner = () => { const c = S.convs.find((x) => x.id === S.cur); return c && !c.is_group ? c.members.find((m) => m.id !== S.me?.id) : null; };
const STOP = new Set('би чи та бид тэд энэ тэр гэж юу яаж бол байна байгаа байсан байх байдаг болно биш бас мөн шүү уу үү вэ бэ дээ даа минь чинь нь ч гэхдээ тэгээд одоо маш их за тийм үгүй ямар хэн хаана хэзээ гэх гэсэн гээд надад чамд танд манай танай миний чиний ок ok haha хаха ш дэ юм'.split(' '));

/* =================== НЭВТРЭХ =================== */
let authMode = 'in';
function setAuthMode(m) {
  authMode = m;
  $$('#authForm .seg button').forEach((b) => b.setAttribute('aria-selected', b.dataset.am === m));
  $$('#authForm .up').forEach((e) => { e.hidden = m !== 'up'; });
  $$('#authForm .in').forEach((e) => { e.hidden = m !== 'in'; });
  pwHide($('#authForm'));
  $('#authBtn').textContent = m === 'up' ? 'Бүртгүүлэх' : 'Нэвтрэх';
  $('#authForm [name=password]').autocomplete = m === 'up' ? 'new-password' : 'current-password';
  $('#authErr').textContent = '';
}
function initAuth() {
  $('#authForm .seg').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setAuthMode(b.dataset.am); });
  $('#authForm').addEventListener('submit', async (e) => {
    e.preventDefault(); const f = new FormData(e.target), err = $('#authErr'); err.textContent = '';
    const email = String(f.get('email') || '').trim(), password = String(f.get('password') || '');
    if (!email || !password) { err.textContent = 'Имэйл, нууц үгээ бичнэ үү.'; return; }
    const btn = $('#authBtn'); btn.disabled = true;
    try {
      if (authMode === 'up') {
        const username = String(f.get('username') || '').trim().toLowerCase();
        if (username && !/^[a-z0-9_]{3,20}$/.test(username)) throw new Error('username_invalid');
        if (!f.get('agree')) { err.textContent = 'Нууцлалын бодлогыг зөвшөөрнө үү.'; return; }
        const r = await S.api.signUp({ email, password, username, display_name: String(f.get('display_name') || '').trim() });
        if (r.needsConfirm) { err.textContent = 'Бүртгэл үүслээ. Имэйлээ шалгаж баталгаажуулсны дараа нэвтэрнэ үү.'; setAuthMode('in'); }
      } else await S.api.signIn({ email, password });
      e.target.password.value = ''; setAuthMode('in');
    } catch (x) { err.textContent = S.errText(x); } finally { btn.disabled = false; }
  });
  if (S.mode === 'demo') {
    const t = 'Демо горим: Supabase түлхүүр оруулаагүй тул бүх мэдээлэл зөвхөн энэ браузерт хадгалагдана. Хоёр таб нээж өөр өөр имэйлээр бүртгүүлбэл бие бие рүүгээ чатлаж туршиж болно.';
    $('#demoNote').textContent = t; $('#demoNote').hidden = false; $('#meDemo').textContent = t; $('#meDemo').hidden = false;
  }
}

/* =================== ТУСЛАХ: ойролцоо үг + хэлэх санаа =================== */
// input/textarea дээр бичих үед: ойролцоо үг, ховор үг, хэлц үг (зүйр үг, ерөөлийг түр хасав) + Бяцхан Монгол стикер
// Эхний ээлжинд чатад зөвхөн ойролцоо, ижил төстэй үг санал болгоно (ховор үг, хэлц үг, зүйр үг, стикерийг түр хасав).
// Буцааж нээхдээ ASSIST_TYPES-д 'rare', 'idiom', 'zuir' нэмж, ASSIST_STICKERS = true болгоно.
const ASSIST_TYPES = new Set(['syn', 'hon', 'loan']);
const ASSIST_STICKERS = false;
const ALT_LAB = { syn: 'Ойролцоо үг', hon: 'Хүндэтгэлийн үг', loan: 'Монголоор', rare: 'Ховор үг', idiom: 'Хэлц үг', zuir: 'Зүйр үг' };
// хоосон үед: найзын мессежид хариулах хэлбэр, эсвэл ангиллууд → сонгосон ангиллын хэлбэрүүд
function talkEmpty(replyCtx, polite) {
  const box = $('#tAssist'); const open = box._tcat && talkCat(box._tcat);
  if (open) return `<div class="talk" role="list"><span class="a-lab"><button type="button" class="tcat back" data-tcat="" aria-label="Буцах">‹ Буцах</button> ${open.ic} ${esc(open.name)}:</span>${talkItems(open, { polite, n: 8 }).map((x) => talkChip(open, x)).join('')}</div>`;
  const cats = `<div class="talk cats" role="list"><span class="a-lab">💬 Юу хэлэх вэ?</span>${talkCats().map(talkCatChip).join('')}</div>`;
  if (box._tcat === '__all') return cats;
  const m = replyCtx?.(); const text = m ? (m.kind === 'sticker' ? STICKERS[m.sticker_id]?.label : (st.byId[m.phrase_id]?.mn || m.body)) : '';
  const rc = text ? talkReplyFor(text) : null;
  if (rc) return `<div class="talk" role="list"><span class="a-lab">💬 Хариулах:</span>${talkItems(rc, { polite, n: 4 }).map((x) => talkChip(rc, x)).join('')}<button type="button" class="tcat" data-tcat="__all">Бусад ›</button></div>`;
  return cats;
}
function assist(input, box, { onPhrase, replyCtx }) {
  const draw = () => {
    const v = input.value;
    const inChat = box.id === 'tAssist';
    const polite = inChat && ['Ахмад', 'Гэр бүл'].includes(relOf(curPartner()?.id));
    if (!v.trim()) {
      const r = ASSIST_STICKERS ? replyCtx?.() : null; const sk = r ? replyStickers(r) : [];
      let h = sk.length ? `<span class="a-lab">Стикерээр хариулах:</span>` + sk.map((x) => `<button type="button" class="s" data-s="${x.id}" aria-label="Стикер: ${esc(x.label)}">${stickerSvg(x.id, false)}</button>`).join('') : '';
      if (inChat && talkCats().length) h += talkEmpty(replyCtx, polite);
      box.innerHTML = h; box.dataset.mode = h ? 'reply' : ''; box._lw = ''; return;
    }
    box._tcat = null;
    let alt = wordAltsFor(v); const sk = ASSIST_STICKERS ? stickersForText(v).slice(0, 4) : [];
    if (alt) { alt = { ...alt, items: alt.items.filter((a) => ASSIST_TYPES.has(a.type)) }; if (!alt.items.length) alt = null; }
    if (alt && box.id === 'tAssist' && ['Ахмад', 'Гэр бүл'].includes(relOf(curPartner()?.id))) alt.items.sort((a, b) => (b.type === 'hon') - (a.type === 'hon'));
    let h = '';
    if (alt) {
      const t0 = alt.items[0].type, chipT = ['syn', 'hon', 'loan'], one = inChat && talkFor(v) ? ' one' : '';
      h += alt.items.every((a) => chipT.includes(a.type))
        // ойролцоо үг: жижиг товчнууд (7–8 үг нэг дор харагдана)
        ? `<div class="alts chips${one}" role="list" aria-label="«${esc(alt.word)}» гэдгийн оронд"><span class="a-lab">«${esc(alt.word)}» → ${ALT_LAB[t0] || 'Санал'}:</span>` + alt.items.slice(0, 8).map((a, i) => `<button type="button" class="wchip ${a.type}" data-alt="${i}" role="listitem"${a.g ? ` title="${esc(a.g)}"` : ''}>${esc(a.t)}${a.g && a.type === 'hon' ? `<small>${esc(a.g.split(' — ')[0])}</small>` : ''}</button>`).join('') + '</div>'
        : `<div class="alts" role="list" aria-label="«${esc(alt.word)}» гэдгийн оронд">` + alt.items.map((a, i) => `<button type="button" class="wcard alt ${a.type}" data-alt="${i}" role="listitem"><small>${ALT_LAB[a.type] || 'Санал'}${a.type === 'rare' || a.type === 'idiom' || a.type === 'zuir' ? ' · «' + esc(alt.word) + '»' : ''}</small><b>${esc(a.t)}</b>${a.g ? `<span>${esc(a.g)}</span>` : ''}</button>`).join('') + '</div>';
      const w = alt.word.toLowerCase(); clearTimeout(box._st);
      if (box._lw !== w) box._st = setTimeout(() => { if (box._alt && box._alt.word.toLowerCase() === w && box._lw !== w) { box._lw = w; track.shown(); } }, 900);
    }
    // харилцааны түгээмэл хэлбэр (мэндчилгээ, баяр хүргэх, уучлал, хүсэлт…)
    const tc = inChat ? talkFor(v) : null;
    if (tc && !(box._picked && norm(box._picked) === norm(v))) h += `<div class="talk" role="list"><span class="a-lab">${tc.ic} ${esc(tc.name)} — ингэж хэлж болно:</span>${talkItems(tc, { polite, n: alt ? 4 : 6 }).map((x) => talkChip(tc, x)).join('')}</div>`;
    if (sk.length) h += `<div class="sks">` + sk.map((x) => `<button type="button" class="s" data-s="${x.id}" title="${esc(x.label)}" aria-label="Стикер: ${esc(x.label)}">${stickerSvg(x.id, false)}</button>`).join('') + '</div>';
    box.innerHTML = h; box.dataset.mode = h ? 'type' : ''; box._alt = alt;
  };
  input.addEventListener('input', draw);
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.tp) { // бэлэн хэлбэрийг оруулна (илгээхийн өмнө засаж болно)
      const [cid, i] = b.dataset.tp.split(':'); const x = talkCat(cid)?.items[+i]; if (!x) return;
      input.value = x.t; box._picked = x.t; box._tcat = null; track.picked(); S.api.bump('word', 'talk:' + cid);
      input.focus(); input.setSelectionRange?.(x.t.length, x.t.length); draw(); return;
    }
    if (b.dataset.tcat !== undefined) { box._tcat = b.dataset.tcat || null; draw(); return; }
    if (b.dataset.alt !== undefined) {
      const al = box._alt, a = al.items[+b.dataset.alt];
      let pos;
      if (a.type === 'zuir') { // зүйр үгийг өгүүлбэрийн төгсгөлд нэмнэ (эсвэл жишээ өгүүлбэрийг бүтнээр нь солино)
        const ex = a.item?.ex2; const same = ex && norm(input.value) === norm(ex[0]);
        input.value = same ? ex[1] : (input.value.trim().replace(/[.!?…]*$/, '') + (input.value.trim() ? '. ' : '') + a.t + '.');
        pos = input.value.length;
      } else { input.value = input.value.slice(0, al.start) + a.t + input.value.slice(al.end); pos = al.start + a.t.length; }
      track.picked(); S.api.bump('word', a.t); st.use.word[a.t] = (st.use.word[a.t] || 0) + 1;
      if (a.g && (a.type === 'rare' || a.type === 'idiom' || a.type === 'zuir' || a.type === 'hon')) toast(`${a.t} — ${a.g}`);
      input.focus(); input.setSelectionRange?.(pos, pos); box._lw = a.t.toLowerCase(); draw();
    } else if (b.dataset.s) onPhrase({ sticker: b.dataset.s });
    else if (b.dataset.rw !== undefined) { input.value = box._ai.rewrites[+b.dataset.rw].text; input.focus(); track.picked(); S.api.bump('word', 'ai-rewrite'); draw(); }
    else if (b.dataset.as !== undefined) {
      const [i, j] = b.dataset.as.split(':').map(Number), sy = box._ai.synonyms[i], alt = sy.alts[j];
      // яг таарвал, эсвэл латинаар бичсэн ижил үгийг (saihan ≈ сайхан) олж солино
      let at = input.value.indexOf(sy.word), len = sy.word.length;
      if (at < 0) { const want = norm(sy.word); for (const m of input.value.matchAll(/[\p{L}\p{N}_']+/gu)) if (norm(m[0]) === want) { at = m.index; len = m[0].length; break; } }
      if (at >= 0) input.value = input.value.slice(0, at) + alt + input.value.slice(at + len); else input.value = (input.value + ' ' + alt).trim();
      track.picked(); S.api.bump('word', alt); st.use.word[alt] = (st.use.word[alt] || 0) + 1; input.focus(); b.remove();
    }
  });
  return draw;
}
// найзын сүүлийн мессежид стикерээр хариулах санал
function replyStickers(msg) {
  const text = msg.kind === 'sticker' ? (STICKERS[msg.sticker_id]?.label || '') : msg.body;
  const id = msg.kind === 'sticker' ? STICKERS[msg.sticker_id]?.intents[0] : intentOf(text)?.id;
  const REPLY = { thanks: ['mn-zugeer', 'mn-heart'], sorry: ['mn-zugeer', 'mn-hug'], greet: ['mn-cheer', 'mn-hello'], love: ['mn-heart', 'mn-wink', 'mn-hug'], miss: ['mn-hug', 'mn-heart'],
    sad: ['mn-hug', 'mn-warrior'], exam: ['mn-grandpa', 'mn-warrior', 'mn-cool'], newjob: ['mn-grandpa', 'mn-cool'], congrats: ['mn-sheep', 'mn-cheer'], birthday: ['mn-grandma', 'mn-grandpa'],
    sick: ['mn-grandma', 'mn-hug'], cold: ['mn-grandma'], travel: ['mn-camel', 'mn-horse'], bye: ['mn-camel', 'mn-horse'], sleep: ['mn-sleep', 'mn-cat'], food: ['mn-buuz', 'mn-airag'], home: ['mn-ger'], back: ['mn-ger'] };
  const ids = REPLY[id] || [];
  return [...ids.map((x) => STICKERS[x]).filter(Boolean), ...stickersFor(id || 'none').filter((x) => x.img && !ids.includes(x.id))].slice(0, 4);
}

/* ---------- ✨ AI туслах (Gemini, Vercel Function-ээр) ---------- */
async function runAI(input, box, ctx = []) {
  if (S.mode !== 'cloud') return toast(S.errText('ai_demo'));
  if (!settings.get().ai) {
    if (!await confirmBox('✨ AI туслахыг асаах уу? Товч дарахад таны бичиж буй мессеж болон чатын сүүлийн 6 мессеж Google Gemini руу илгээгдэж, илүү сайхан монгол хувилбар санал болгоно. Тохиргооноос хүссэн үедээ унтрааж болно.', 'Асаах')) return;
    settings.set({ ai: true });
  }
  const text = input.value.trim(), mode = !text && ctx.length ? 'reply' : 'compose';
  if (!text && !ctx.length) { toast('Эхлээд юу хэлэхээ бичээрэй'); return input.focus(); }
  box.dataset.mode = 'ai'; box.innerHTML = '<span class="a-lab ai-load">✨ Бяцхан Монгол бодож байна…</span>';
  try {
    const r = await S.api.ai({ mode, text, context: ctx }); box._ai = r;
    let h = `<span class="a-lab">✨ ${mode === 'reply' ? 'Хариу' : 'Ингэж бичвэл'}:</span>` + r.rewrites.map((w, i) => `<button type="button" class="ai" data-rw="${i}" title="${esc(w.note || '')}">${esc(w.text)}</button>`).join('');
    if (r.synonyms.length) h += '<span class="a-lab">Ойролцоо:</span>' + r.synonyms.map((sy, i) => sy.alts.map((a, j) => `<button type="button" class="syn" data-as="${i}:${j}" title="«${esc(sy.word)}»-ын оронд">${esc(sy.word)} → ${esc(a)}</button>`).join('')).join('');
    if (r.tip) h += `<span class="a-tip">💡 ${esc(r.tip)}</span>`;
    box.innerHTML = h || '<span class="a-lab">Санал олдсонгүй</span>';
    if (typeof r.remaining === 'number' && r.remaining <= 5) toast(`Өнөөдөр AI-аас дахиад ${r.remaining} удаа асууж болно`);
  } catch (e) { box.innerHTML = ''; fail(e); }
}
const threadCtx = () => S.msgs.slice(-6).filter((m) => m.sender_id && !S.blockedIds.has(m.sender_id)).map((m) => ({ me: m.sender_id === S.me.id, t: m.kind === 'sticker' ? `[стикер: ${STICKERS[m.sticker_id]?.label || ''}]` : (st.byId[m.phrase_id]?.mn || m.body) }));
/* =================== ЧАТ =================== */
const convTitle = (c) => c.is_group ? c.title : (dname(c.members.find((m) => m.id !== S.me.id)) || 'Чат');
const convAv = (c) => c.is_group ? `<span class="grp">${c.members.slice(0, 3).map((m) => avatar(m.avatar)).join('')}</span>` : avatar(c.members.find((m) => m.id !== S.me.id)?.avatar);
function preview(c) {
  if (!c.last_kind) return 'Шинэ чат';
  const who = c.last_sender === S.me.id ? 'Та: ' : c.is_group ? nameOf(c.last_sender) + ': ' : '';
  return who + (c.last_kind === 'sticker' ? 'Стикер илгээлээ' : c.last_kind === 'card' ? '🎞 Карт: ' + c.last_body : c.last_body);
}
async function loadConvs() {
  try { S.convs = await S.api.conversations(); } catch (e) { fail(e); return; }
  S.convs.forEach((c) => remember(c.members));
  const cc = S.cur && S.convs.find((x) => x.id === S.cur); if (cc) applyChatTheme($('#tMsgs'), chatThemeOf(cc));
  drawConvs(); badges();
}
function drawConvs() {
  $('#convs').innerHTML = S.convs.map((c) => `<a class="citem${c.id === S.cur ? ' on' : ''}" href="#chat/${c.id}"><span class="av">${convAv(c)}</span>
<span class="cinfo"><b>${esc(convTitle(c))}</b><small>${emojify(esc(String(preview(c)).replace(BATTLE_RE, '').trim()))}</small></span><span class="cmeta"><small>${c.last_kind ? timeAgo(c.last_message_at) : ''}</small>${c.unread ? `<i class="badge">${c.unread}</i>` : ''}</span></a>`).join('');
  $('#convEmpty').hidden = S.convs.length > 0;
}
function refreshConvsSoon() { clearTimeout(S.refreshT); S.refreshT = setTimeout(loadConvs, 250); }

function msgHtml(m, prev) {
  const mine = m.sender_id === S.me.id, c = S.convs.find((x) => x.id === S.cur);
  if (!mine && S.blockedIds.has(m.sender_id)) return `<div class="m o hid" data-id="${m.id}"><div class="bb">Хаасан хэрэглэгчийн мессеж</div></div>`;
  const showName = c?.is_group && !mine && prev?.sender_id !== m.sender_id;
  let body;
  if (m.kind === 'sticker') body = `<div class="bst">${stickerSvg(m.sticker_id, true)}</div>`;
  else if (m.kind === 'card') body = `<div class="bcard">${cardHtml(m.body, m.sticker_id)}</div>`;
  else if (m.kind === 'phrase' && st.byId[m.phrase_id]) { const p = st.byId[m.phrase_id]; body = `<div class="bb phr">${esc(p.mn)}<button class="inf" data-inf="${p.id}" aria-label="Утгыг харах">ⓘ</button></div>`; }
  else if (BATTLE_RE.test(m.body)) { const id = m.body.match(BATTLE_RE)[1]; body = `<div class="bb bt-msg">${emojify(esc(m.body.replace(BATTLE_RE, '').trim()))}<a class="pill hot" href="#game/battle/${esc(id)}">⚔️ Тулаанд орох</a></div>`; }
  else body = onlyEmoji(m.body) ? `<div class="bb big-emj">${emojify(esc(m.body))}</div>` : `<div class="bb">${emojify(esc(m.body))}</div>`;
  return `<div class="m ${mine ? 'r' : 'o'}" data-id="${m.id}" data-s="${m.sender_id || ''}">${!mine && c?.is_group ? `<span class="mav">${prev?.sender_id === m.sender_id ? '' : avatar(S.prof[m.sender_id]?.avatar)}</span>` : ''}
<div class="mw">${showName ? `<small class="mn">${esc(nameOf(m.sender_id))}</small>` : ''}${body}<small class="mt">${clock(m.created_at)}</small></div></div>`;
}
function drawMsgs() {
  $('#tMsgs').innerHTML = S.msgs.length ? S.msgs.map((m, i) => msgHtml(m, S.msgs[i - 1])).join('') : '<p class="t-hint">Анхны мессежээ бичээрэй. Бичих явцад Бяцхан Монгол ойролцоо утгатай үг санал болгоно ✨</p>';
  $('#tMsgs').scrollTop = $('#tMsgs').scrollHeight;
}
function appendMsg(m) {
  if (S.seen.has(m.id)) return; S.seen.add(m.id);
  const prev = S.msgs[S.msgs.length - 1]; S.msgs.push(m);
  const hint = $('#tMsgs .t-hint'); if (hint) hint.remove();
  $('#tMsgs').insertAdjacentHTML('beforeend', msgHtml(m, prev));
  $('#tMsgs').scrollTop = $('#tMsgs').scrollHeight;
}
const lastIncoming = () => { for (let i = S.msgs.length - 1; i >= 0; i--) { const m = S.msgs[i]; if (m.sender_id === S.me.id) return null; if (m.sender_id && !S.blockedIds.has(m.sender_id)) return m; } return null; };
let tAssistDraw = null;
async function openConv(id) {
  S.cur = id; $('.chat2').classList.toggle('has-cur', !!id);
  if (!id) { $('#tIn').hidden = true; $('#tEmpty').hidden = false; drawConvs(); return; }
  let c = S.convs.find((x) => x.id === id);
  if (!c) { await loadConvs(); c = S.convs.find((x) => x.id === id); }
  if (!c) { toast('Чат олдсонгүй'); S.go('chat'); return; }
  $('#tEmpty').hidden = true; $('#tIn').hidden = false;
  $('#tAv').innerHTML = convAv(c); $('#tName').textContent = convTitle(c);
  const oth = !c.is_group && c.members.find((m) => m.id !== S.me.id);
  $('#tSub').textContent = c.is_group ? `${c.members.length} гишүүн` : '@' + (oth?.username || '') + (relOf(oth?.id) ? ' · ' + relOf(oth.id) : '');
  applyChatTheme($('#tMsgs'), chatThemeOf(c));
  $('#tMsgs').innerHTML = '<p class="t-hint">Ачаалж байна…</p>';
  try { S.msgs = await S.api.messages(id); } catch (e) { fail(e); S.msgs = []; }
  S.seen = new Set(S.msgs.map((m) => m.id)); drawMsgs();
  S.api.markRead(id).then(() => { c.unread = 0; drawConvs(); badges(); });
  tAssistDraw?.();
  if (!mobile()) $('#tQ').focus();
}
async function sendIn(conv, m) {
  if (S.sending) return; S.sending = true;
  try {
    const row = await S.api.send(conv, m); if (conv === S.cur) appendMsg(row);
    track.sent(m.kind);
    if (!m.notice && m.kind !== 'sticker' && m.body && !BATTLE_RE.test(m.body)) scoreUsage(m.body, 'chat', m.kind === 'phrase' ? m.phrase_id : null);
    if (m.kind === 'phrase') { S.api.bump('phrase', m.phrase_id); st.use.phrase[m.phrase_id] = (st.use.phrase[m.phrase_id] || 0) + 1; }
    if (m.kind === 'sticker') { S.api.bump('sticker', m.sticker_id); st.use.sticker[m.sticker_id] = (st.use.sticker[m.sticker_id] || 0) + 1; }
    refreshConvsSoon();
  } catch (e) { fail(e); } finally { S.sending = false; }
}
function sendFromThread({ text, phrase, sticker, card }) {
  if (!S.cur) return;
  if (card) sendIn(S.cur, { kind: 'card', body: card.text, sticker_id: card.st });
  else if (sticker) sendIn(S.cur, { kind: 'sticker', sticker_id: sticker });
  else if (phrase) sendIn(S.cur, { kind: 'phrase', phrase_id: phrase.id, body: phrase.mn });
  else if (text?.trim()) {
    const p = /\p{Extended_Pictographic}/u.test(text) ? null : st.P.find((x) => x._n === norm(text)); // дата сан дахь хэллэгтэй яг таарвал тайлбартай илгээнэ (эможитой бол үгүй)
    sendIn(S.cur, p ? { kind: 'phrase', phrase_id: p.id, body: p.mn } : { kind: 'text', body: text.trim() });
  }
  $('#tQ').value = ''; tAssistDraw?.(); $('#tTrayWrap').hidden = true; $('#tStk').setAttribute('aria-expanded', 'false');
}
// чатын загвар: серверт хадгалж (бүх гишүүнд), чадахгүй бол зөвхөн энэ төхөөрөмж дээр
function themeModal(c) {
  bgPanel(c, async (id) => {
    const prev = chatThemeOf(c);
    applyChatTheme($('#tMsgs'), id);
    try {
      await S.api.setConvTheme(c.id, id || null); c.theme = id || null;
      if (prev !== id) sendIn(c.id, { kind: 'text', body: `🎨 Чатын загварыг «${chatBgName(id)}» болголоо`, notice: true });
    } catch { toast('Загвар зөвхөн таны дэлгэц дээр солигдлоо'); }
  }, { shared: !!S.api.setConvTheme });
}
// найзад хоч өгөх (зөвхөн өөрт харагдана)
function nickModal(p) {
  if (!p) return;
  const cur = nickOf(p.id);
  const m = openModal(`<div class="m-h"><b>✏️ Хоч өгөх</b><button class="x" data-close aria-label="Хаах">✕</button></div>
<form><div class="urow"><span class="av-sm">${avatar(p.avatar)}</span><span class="ui"><b>${esc(p.display_name || p.username)}</b><small>@${esc(p.username)}</small></span></div>
<label class="fld"><span>Хоч</span><input name="n" maxlength="30" value="${esc(cur)}" placeholder="Жишээ: Хонгор, Ахаа, Бяцхан дүү"></label>
<p class="mute">Хоч зөвхөн танд харагдана — чат, найзын жагсаалт, пост дээр жинхэнэ нэрийн оронд гарна.</p>
<div class="row end">${cur ? '<button type="button" class="pill" data-clear>Арилгах</button>' : ''}<button class="pill hot">Хадгалах</button></div></form>`, { cls: 'small' });
  const save = (v) => {
    const map = { ...(settings.get().nick || {}) }; v = String(v || '').trim().slice(0, 30);
    if (v) map[p.id] = v; else delete map[p.id];
    settings.set({ nick: map }); closeModal(); toast(v ? `Хоч: ${v}` : 'Хоч арилгалаа'); refreshNames();
  };
  m.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); save(e.target.n.value); });
  m.querySelector('[data-clear]')?.addEventListener('click', () => save(''));
  if (!mobile()) m.querySelector('input').focus();
}
// хоч солигдсоны дараа нэр гардаг газруудыг дахин зурна
function refreshNames() {
  drawConvs();
  const c = S.cur && S.convs.find((x) => x.id === S.cur);
  if (c) { $('#tName').textContent = convTitle(c); drawMsgs(); }
  if (S.fd) loadFriends();
}
// бүлгийн нэр солих (бүлгийн гишүүн бүр)
function renameModal(c) {
  const m = openModal(`<div class="m-h"><b>✏️ Бүлгийн нэр солих</b><button class="x" data-close aria-label="Хаах">✕</button></div>
<form><label class="fld"><span>Шинэ нэр</span><input name="t" maxlength="50" required value="${esc(c.title || '')}"></label><p class="ferr" role="alert"></p><div class="row end"><button class="pill hot">Хадгалах</button></div></form>`, { cls: 'small' });
  m.querySelector('form').addEventListener('submit', async (e) => {
    e.preventDefault(); const t = e.target.t.value.trim(); if (!t) return;
    if (t === c.title) return closeModal();
    try {
      await S.api.renameGroup(c.id, t); c.title = t; closeModal();
      $('#tName').textContent = t; drawConvs();
      sendIn(c.id, { kind: 'text', body: `✏️ Бүлгийн нэрийг «${t}» болголоо`, notice: true });
    } catch (x) { m.querySelector('.ferr').textContent = S.errText(x); }
  });
  if (!mobile()) { const i = m.querySelector('input'); i.focus(); i.select(); }
}
function threadMenu() {
  const c = S.convs.find((x) => x.id === S.cur); if (!c) return;
  const other = !c.is_group && c.members.find((m) => m.id !== S.me.id);
  const m = openModal(`<div class="m-h"><b>${esc(convTitle(c))}</b><button class="x" data-close aria-label="Хаах">✕</button></div>
<div class="ulist">${c.members.map((p) => userRow(p, p.id === S.me.id ? '<small>Та</small>' : `<button class="pill sm" data-nick="${p.id}" aria-label="${esc(dname(p))} — хоч өгөх">✏️ Хоч</button>`)).join('')}</div>
<div class="m-acts"><button class="pill" data-a="theme">🎨 Чатын загвар</button>${c.is_group ? '<button class="pill" data-a="rename">✏️ Нэр солих</button><button class="pill" data-a="add">+ Гишүүн нэмэх</button><button class="pill danger" data-a="leave">Бүлгээс гарах</button>'
    : '<button class="pill" data-a="nick">✏️ Хоч өгөх</button><button class="pill" data-a="report">Гомдол мэдэгдэх</button><button class="pill" data-a="unfriend">Найзаас хасах</button><button class="pill danger" data-a="block">Хаах</button>'}</div>`);
  m.addEventListener('click', async (e) => {
    const nk = e.target.closest('[data-nick]'); if (nk) { const p = c.members.find((x) => x.id === nk.dataset.nick); closeModal(); return nickModal(p); }
    const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
    if (a === 'theme') { closeModal(); themeModal(c); }
    if (a === 'rename') { closeModal(); renameModal(c); }
    if (a === 'nick') { closeModal(); nickModal(other); }
    if (a === 'add') { closeModal(); addMembersModal(c); }
    if (a === 'leave' && await confirmBox(`«${c.title}» бүлгээс гарах уу?`, 'Гарах', true)) { closeModal(); try { await S.api.leave(c.id); S.go('chat'); loadConvs(); } catch (x) { fail(x); } }
    if (a === 'report') { closeModal(); reportModal({ target_user: other.id, target_kind: 'user', target_id: other.id }); }
    if (a === 'unfriend' && await confirmBox(`${dname(other)}-г найзаасаа хасах уу?`, 'Хасах', true)) { closeModal(); try { await S.api.removeFriend(other.id); toast('Найзаас хасагдлаа'); loadFriends(); } catch (x) { fail(x); } }
    if (a === 'block' && await confirmBox(`${dname(other)}-г хаах уу? Тэр танд бичих, таны пост харах боломжгүй болно.`, 'Хаах', true)) { closeModal(); try { await S.api.block(other.id); toast('Хаагдлаа'); await loadFriends(); S.go('chat'); } catch (x) { fail(x); } }
  });
}
function friendChecks(exclude = []) {
  const list = S.fd.friends.filter((f) => !exclude.includes(f.id));
  return list.length ? `<div class="ulist checks">${list.map((f) => `<label class="urow"><input type="checkbox" value="${f.id}"><span class="av-sm">${avatar(f.avatar)}</span><span class="ui"><b>${esc(dname(f))}</b><small>@${esc(f.username)}</small></span></label>`).join('')}</div>` : '<p class="empty">Нэмэх найз алга. Эхлээд найз нэмээрэй.</p>';
}
function groupModal() {
  const m = openModal(`<div class="m-h"><b>Бүлгийн чат үүсгэх</b><button class="x" data-close aria-label="Хаах">✕</button></div>
<form id="gForm"><label class="fld"><span>Бүлгийн нэр</span><input name="title" maxlength="50" placeholder="Гэр бүл, Анги, Найзууд…" required></label>${friendChecks()}<p class="ferr" role="alert"></p><div class="row end"><button class="pill hot">Үүсгэх</button></div></form>`);
  m.querySelector('form').addEventListener('submit', async (e) => {
    e.preventDefault(); const ids = $$('input[type=checkbox]:checked', m).map((x) => x.value);
    try { const id = await S.api.createGroup(e.target.title.value, ids); closeModal(); await loadConvs(); S.go('chat/' + id); } catch (x) { m.querySelector('.ferr').textContent = S.errText(x); }
  });
}
function addMembersModal(c) {
  const m = openModal(`<div class="m-h"><b>Гишүүн нэмэх</b><button class="x" data-close aria-label="Хаах">✕</button></div><form>${friendChecks(c.members.map((x) => x.id))}<div class="row end"><button class="pill hot">Нэмэх</button></div></form>`);
  m.querySelector('form').addEventListener('submit', async (e) => {
    e.preventDefault(); const ids = $$('input[type=checkbox]:checked', m).map((x) => x.value); if (!ids.length) return closeModal();
    try { await S.api.addMembers(c.id, ids); closeModal(); await loadConvs(); openConv(c.id); toast('Нэмэгдлээ'); } catch (x) { fail(x); }
  });
}
function reportModal(target) {
  const m = openModal(`<div class="m-h"><b>Гомдол мэдэгдэх</b><button class="x" data-close aria-label="Хаах">✕</button></div>
<form><div class="radios">${['Доромжилсон, дээрэлхсэн', 'Спам', 'Насанд хүрээгүй хүнд тохиромжгүй', 'Бусад'].map((r, i) => `<label><input type="radio" name="r" value="${r}" ${i ? '' : 'checked'}> ${r}</label>`).join('')}</div>
<label class="fld"><span>Нэмэлт тайлбар (заавал биш)</span><input name="t" maxlength="300"></label><div class="row end"><button class="pill hot">Илгээх</button></div></form>`, { cls: 'small' });
  m.querySelector('form').addEventListener('submit', async (e) => {
    e.preventDefault(); const f = new FormData(e.target);
    try { await S.api.report({ ...target, target_id: String(target.target_id ?? ''), reason: (f.get('r') + (f.get('t') ? ': ' + f.get('t') : '')).slice(0, 500) }); closeModal(); toast('Гомдол илгээгдлээ. Баярлалаа.'); } catch (x) { fail(x); }
  });
}
function initChat() {
  $('#tForm').addEventListener('submit', (e) => { e.preventDefault(); sendFromThread({ text: $('#tQ').value }); });
  tAssistDraw = assist($('#tQ'), $('#tAssist'), { onPhrase: (x) => sendFromThread(x.hint ? { text: x.text } : x), replyCtx: lastIncoming });
  loadTalk().then(() => tAssistDraw?.());
  $('#tStk').addEventListener('click', () => { const w = $('#tTrayWrap'), open = w.hidden; w.hidden = !open; $('#tStk').setAttribute('aria-expanded', open); if (open) drawTTray(); });
  $('#tTrayTabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { S.pack = b.dataset.pk; drawTTray(); } });
  $('#tTray').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.s) return sendFromThread({ sticker: b.dataset.s });
    if (b.dataset.e) { insertAtCursor($('#tQ'), b.dataset.e); track.emoji(); return; }
    if (b.dataset.ins) { insertAtCursor($('#tQ'), b.dataset.ins, true); track.picked(); S.api.bump('word', b.dataset.ins); }
  });
  $('#tTray').addEventListener('input', async (e) => { if (e.target.id !== 'wq') return; const q = e.target.value; const h = await wordPanelAsync(q); if ($('#wq')?.value === q) $('#wlist').innerHTML = h; });
  $('#tMenu').addEventListener('click', threadMenu);
  $('#tTheme').addEventListener('click', () => { const c = S.convs.find((x) => x.id === S.cur); if (c) themeModal(c); });
  $('#tChips').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tc]'); if (!b || !S.cur) return; const k = b.dataset.tc;
    if (k === 'trend') trendPanel(S.api, { insert: (w) => { insertAtCursor($('#tQ'), w, true); track.picked(); S.api.bump('word', w); }, sendSticker: (sid) => sendFromThread({ sticker: sid }) });
    if (k === 'prov') proverbPanel({ send: (p) => sendFromThread({ phrase: p }) });
    if (k === 'nice') nicePanel({ text: $('#tQ').value.trim(), onSend: (c) => { sendFromThread({ card: c }); } });
    if (k === 'bg') { const c = S.convs.find((x) => x.id === S.cur); if (c) themeModal(c); }
  });
  $('#tAi').addEventListener('click', () => runAI($('#tQ'), $('#tAssist'), threadCtx()));
  $('#newGroup').addEventListener('click', groupModal);
  $('#tMsgs').addEventListener('click', (e) => {
    const inf = e.target.closest('[data-inf]');
    if (inf) { const p = st.byId[inf.dataset.inf]; const box = inf.closest('.mw'); const ex = box.querySelector('.minf'); if (ex) ex.remove(); else box.insertAdjacentHTML('beforeend', `<div class="minf"><b>${esc(p.en)}</b>${p.origin ? '<br>' + esc(p.origin) : '<br>' + esc(p.use)}</div>`); return; }
    const ma = e.target.closest('[data-ma]');
    if (ma) {
      const msg = S.msgs.find((x) => String(x.id) === ma.dataset.id); if (!msg) return;
      const text = msg.kind === 'sticker' ? (STICKERS[msg.sticker_id]?.label || '') : msg.kind === 'phrase' ? (st.byId[msg.phrase_id]?.mn || msg.body) : msg.body;
      if (ma.dataset.ma === 'gif') cardEditor(text, { st: msg.kind === 'sticker' || msg.kind === 'card' ? msg.sticker_id : (stickersForText(text)[0]?.id || 'mn-hello'), sticks: stickersForText(text).filter((x) => x.img).map((x) => x.id), onSend: (c) => sendFromThread({ card: c }) });
      if (ma.dataset.ma === 'dl') downloadGif(msg.body, msg.sticker_id);
      if (ma.dataset.ma === 'share') { track.share(); if (canShare) share(text); else copy(text); }
      if (ma.dataset.ma === 'fwd') { track.share(); shareToChat(msg.kind === 'sticker' ? { sticker: msg.sticker_id } : msg.kind === 'card' ? { card: { text: msg.body, st: msg.sticker_id } } : { text }); }
      return;
    }
    const o = e.target.closest('.m:not(.hid)');
    if (o && !e.target.closest('button')) {
      const ex = o.querySelector('.macts'); if (ex) { ex.remove(); return; }
      $$('#tMsgs .macts').forEach((x) => x.remove());
      const msg = S.msgs.find((x) => String(x.id) === o.dataset.id); const isCard = msg?.kind === 'card';
      o.querySelector('.mw').insertAdjacentHTML('beforeend', `<div class="macts">${isCard ? `<button data-ma="dl" data-id="${o.dataset.id}">GIF татах</button>` : `<button data-ma="gif" data-id="${o.dataset.id}">GIF болгох</button>`}<button data-ma="share" data-id="${o.dataset.id}">Хуваалцах</button><button data-ma="fwd" data-id="${o.dataset.id}">Найздаа</button>${o.classList.contains('o') ? `<button data-rep="${o.dataset.id}" data-u="${o.dataset.s}">Гомдол</button>` : ''}</div>`);
    }
    const r = e.target.closest('[data-rep]'); if (r) reportModal({ target_user: r.dataset.u, target_kind: 'message', target_id: r.dataset.rep });
  });
}
// чатын самбар: стикер багцууд + эможи + үг
function drawTTray() {
  const t = trayHtml(S.pack);
  const extra = [['emoji', 'Эможи'], ['words', 'Үг']].map(([id, n]) => `<button role="tab" data-pk="${id}" aria-selected="${S.pack === id}">${n}</button>`).join('');
  $('#tTrayTabs').innerHTML = t.tabs + extra;
  const tray = $('#tTray'); tray.dataset.k = S.pack === 'emoji' ? 'emoji' : S.pack === 'words' ? 'words' : 'st';
  if (S.pack === 'emoji') tray.innerHTML = EMOJI.map((e) => `<button type="button" data-e="${e}" aria-label="${e}">${emojiImg(e, 'emj-t')}</button>`).join('');
  else if (S.pack === 'words') tray.innerHTML = `<input id="wq" type="search" placeholder="Үг хайх: том, удаан, баярлах…" aria-label="Үг хайх" autocomplete="off"><div class="wlist" id="wlist">${wordPanel('')}</div>`;
  else tray.innerHTML = t.items;
}
function insertAtCursor(input, text, word = false) {
  const a = input.selectionStart ?? input.value.length, b = input.selectionEnd ?? a, v = input.value;
  const pre = v.slice(0, a), post = v.slice(b);
  const ins = word ? (pre && !/\s$/.test(pre) ? ' ' : '') + text + (post && !/^\s/.test(post) ? ' ' : '') : text;
  input.value = pre + ins + post; const pos = (pre + ins).length; input.focus(); input.setSelectionRange?.(pos, pos); input.dispatchEvent(new Event('input'));
}

/* =================== НҮҮР: story + пост =================== */
function phraseCard(p) { return p ? `<div class="p-phr"><b>${esc(p.mn)}</b><small>${esc(p.en)}</small></div>` : ''; }
function postHtml(p) {
  const mine = p.author_id === S.me.id, ph = st.byId[p.phrase_id], big = p.bg && BG[p.bg];
  return `<article class="post card" data-id="${p.id}" data-a="${p.author_id}">
<header><span class="av-sm">${avatar(p.author?.avatar)}</span><div class="pi"><b>${esc(p.author ? dname(p.author) : '')}</b><small>@${esc(p.author?.username || '')} · ${timeAgo(p.created_at)}</small></div><button class="p-menu" aria-label="Цэс">⋯</button></header>
${big ? `<div class="p-big" style="background:${BG[p.bg]}">${p.body ? `<p>${emojify(esc(p.body))}</p>` : ''}${ph ? `<b class="bp">${esc(ph.mn)}</b><small>${esc(ph.en)}</small>` : ''}${p.sticker_id ? stickerSvg(p.sticker_id, true) : ''}</div>`
    : `${p.body ? `<p class="p-txt">${emojify(esc(p.body))}</p>` : ''}${phraseCard(ph)}${p.sticker_id ? `<div class="p-st">${stickerSvg(p.sticker_id, true)}</div>` : ''}`}
${p.image && safeImg(p.image) ? `<div class="p-img"><img src="${esc(p.image)}" alt="" loading="lazy"></div>` : ''}
<footer><button class="like" aria-pressed="${p.liked}" aria-label="Таалагдлаа">♥ <span>${p.likes || ''}</span></button>${ph ? `<button class="p-use" data-p="${ph.id}">Чатад ашиглах</button>` : ''}${p.sticker_id ? `<button class="p-use" data-s="${p.sticker_id}">Стикер илгээх</button>` : ''}</footer></article>`;
}
async function loadFeed() {
  // пост, story-г тусад нь ачаална — нэг нь алдаа өгсөн ч нөгөө нь харагдана
  const [pr, sr] = await Promise.allSettled([S.api.feed(), S.api.stories()]);
  S.posts = pr.status === 'fulfilled' ? pr.value : []; S.stories = sr.status === 'fulfilled' ? sr.value : [];
  S.posts.forEach((p) => remember([p.author])); S.stories.forEach((s) => remember([s.author]));
  drawStories(); drawPosts();
  const bad = [pr, sr].find((r) => r.status === 'rejected'); if (bad) { console.error(bad.reason); fail(bad.reason); }
}
function drawPosts() {
  $('#posts').innerHTML = S.posts.length ? S.posts.map(postHtml).join('') : `<div class="card empty-feed"><img src="/stickers/bm/wink.webp" alt="" width="120" height="120"><p>Энд таны болон найзуудын пост харагдана. <a href="#me">Найз нэмээд</a> эхний постоо нийтлээрэй!</p></div>`;
}
function storyGroups() {
  const g = new Map(); S.stories.forEach((s) => { if (!g.has(s.author_id)) g.set(s.author_id, []); g.get(s.author_id).push(s); });
  const arr = [...g.entries()]; arr.sort((a, b) => (a[0] === S.me.id ? -1 : b[0] === S.me.id ? 1 : 0)); return arr;
}
function drawStories() {
  const gs = storyGroups(), mine = gs.find(([a]) => a === S.me.id);
  $('#stories').innerHTML = `<button class="sty add" data-new="1"><span class="ring">${avatar(S.me.avatar)}<i>+</i></span><small>Миний story</small></button>` +
    gs.filter(([a]) => a !== S.me.id || mine).map(([a, list]) => `<button class="sty" data-a="${a}"><span class="ring on">${avatar(list[0].author?.avatar)}</span><small>${esc(a === S.me.id ? 'Та' : list[0].author ? dname(list[0].author) : '')}</small></button>`).join('');
}
function storyBody(s) {
  const ph = st.byId[s.phrase_id];
  return `<div class="sv-c${s.image && safeImg(s.image) ? ' has-img' : ''}" style="background:${BG[s.bg] || BG.deep}${s.image && safeImg(s.image) ? `;background-image:url('${esc(s.image)}')` : ''}">${s.body ? `<p>${emojify(esc(s.body))}</p>` : ''}${ph ? `<b>${esc(ph.mn)}</b><small>${esc(ph.en)}</small>` : ''}${s.sticker_id ? stickerSvg(s.sticker_id, true) : ''}</div>`;
}
function viewStories(authorId) {
  const gs = storyGroups(); let gi = gs.findIndex(([a]) => a === authorId), si = 0, timer = null;
  if (gi < 0) return;
  const m = openModal('<div class="sv"></div>', { cls: 'story', onClose: () => clearTimeout(timer) });
  const render = () => {
    clearTimeout(timer);
    const [a, list] = gs[gi], s = list[si], mine = a === S.me.id;
    m.querySelector('.sv').innerHTML = `<div class="sv-bars">${list.map((_, i) => `<i class="${i < si ? 'done' : i === si ? 'run' : ''}"></i>`).join('')}</div>
<div class="sv-h"><span class="av-sm">${avatar(s.author?.avatar)}</span><b>${esc(s.author ? dname(s.author) : '')}</b><small>${timeAgo(s.created_at)}</small>
<span class="sp"></span>${mine ? '<button class="sv-del">Устгах</button>' : '<button class="sv-rep">Гомдол</button>'}<button class="x" data-close aria-label="Хаах">✕</button></div>
${storyBody(s)}<button class="sv-prev" aria-label="Өмнөх"></button><button class="sv-next" aria-label="Дараах"></button>`;
    timer = setTimeout(next, 5000);
  };
  const next = () => { const list = gs[gi][1]; if (si < list.length - 1) si++; else if (gi < gs.length - 1) { gi++; si = 0; } else return closeModal(); render(); };
  const prev = () => { if (si > 0) si--; else if (gi > 0) { gi--; si = 0; } render(); };
  m.addEventListener('click', async (e) => {
    if (e.target.closest('.sv-next')) next(); else if (e.target.closest('.sv-prev')) prev();
    else if (e.target.closest('.sv-del')) { const s = gs[gi][1][si]; clearTimeout(timer); if (await confirmBox('Энэ story-г устгах уу?', 'Устгах', true)) { closeModal(); await S.api.deleteStory(s.id).catch(fail); loadFeed(); } else timer = setTimeout(next, 5000); }
    else if (e.target.closest('.sv-rep')) { const s = gs[gi][1][si]; clearTimeout(timer); closeModal(); reportModal({ target_user: s.author_id, target_kind: 'story', target_id: s.id }); }
  });
  render();
}
function storyComposer() {
  const d = { body: '', phrase: null, sticker: null, bg: 'teal', image: null };
  const m = openModal(`<div class="m-h"><b>Story нэмэх</b><button class="x" data-close aria-label="Хаах">✕</button></div>
<div class="sc-prev"></div><div class="bgs">${Object.keys(BG).map((k) => `<button type="button" data-bg="${k}" style="background:${BG[k]}" aria-label="${k}"></button>`).join('')}</div>
<textarea maxlength="300" rows="2" placeholder="Юу хуваалцах вэ?"></textarea><div class="assist"></div>
<div class="row"><button type="button" class="pill" data-st>+ Стикер</button><button type="button" class="pill" data-im>📷 Зураг</button><span class="sp"></span><button class="pill hot" data-go>Нийтлэх</button></div>`, { cls: 'wide' });
  const ta = m.querySelector('textarea');
  const draw = () => { m.querySelector('.sc-prev').innerHTML = storyBody({ body: ta.value, phrase_id: d.phrase?.id, sticker_id: d.sticker, bg: d.bg, image: d.image }); $$('.bgs button', m).forEach((b) => b.classList.toggle('on', b.dataset.bg === d.bg)); };
  assist(ta, m.querySelector('.assist'), { onPhrase: (x) => { if (x.phrase) d.phrase = x.phrase; if (x.sticker) d.sticker = x.sticker; draw(); } });
  ta.addEventListener('input', draw); draw();
  m.addEventListener('click', async (e) => {
    const bg = e.target.closest('[data-bg]'); if (bg) { d.bg = bg.dataset.bg; draw(); }
    if (e.target.closest('[data-ph]')) { const p = await pickPhrase(); if (p) { d.phrase = p; draw(); } }
    if (e.target.closest('[data-st]')) { const s = await pickSticker(); if (s) { d.sticker = s; draw(); } }
    if (e.target.closest('[data-im]')) { const f = await pickFile(); if (f) { try { toast('Зураг хуулж байна…'); d.image = await S.api.uploadImage(await shrink(f, 1080), 'story'); draw(); } catch (x) { fail(x); } } }
    if (e.target.closest('[data-go]')) {
      if (!ta.value.trim() && !d.phrase && !d.sticker && !d.image) return toast('Текст, зураг эсвэл стикер нэмнэ үү');
      try { const sb_ = ta.value.trim(); await S.api.createStory({ body: sb_, phrase_id: d.phrase?.id, sticker_id: d.sticker, bg: d.bg, image: d.image }); if (sb_ || d.phrase) scoreUsage([sb_, d.phrase?.mn].filter(Boolean).join(' '), 'story', d.phrase?.id); closeModal(); toast('Story нийтлэгдлээ (24 цаг харагдана)'); loadFeed(); } catch (x) { fail(x); }
    }
  });
}
function drawPostAttach() {
  const d = S.draft, ph = d.phrase;
  $('#postAttach').innerHTML = (ph ? `<span class="chip">${esc(ph.mn)}<button type="button" data-x="phrase" aria-label="Хасах">✕</button></span>` : '') +
    (d.sticker ? `<span class="chip st">${stickerSvg(d.sticker, false)}<button type="button" data-x="sticker" aria-label="Хасах">✕</button></span>` : '') +
    (d.image ? `<span class="chip st img"><img src="${esc(d.image)}" alt=""><button type="button" data-x="image" aria-label="Хасах">✕</button></span>` : '');
  const b = $('#postBg i'); b.style.background = d.bg ? BG[d.bg] : 'transparent'; $('#postBg').classList.toggle('none', !d.bg);
}
function initFeed() {
  const ta = $('#postText');
  assist(ta, $('#postAssist'), { onPhrase: (x) => { if (x.phrase) S.draft.phrase = x.phrase; if (x.sticker) S.draft.sticker = x.sticker; drawPostAttach(); } });
  $('#postAi').addEventListener('click', () => runAI(ta, $('#postAssist')));
  $('#postSticker').addEventListener('click', async () => { const s = await pickSticker(); if (s) { S.draft.sticker = s; drawPostAttach(); } });
  $('#postImg').addEventListener('click', async () => { const f = await pickFile(); if (!f) return; try { toast('Зураг хуулж байна…'); S.draft.image = await S.api.uploadImage(await shrink(f, 1280), 'post'); drawPostAttach(); } catch (x) { fail(x); } });
  $('#niceHome').addEventListener('click', () => nicePanel({ onSend: (c) => shareToChat({ card: c }) }));
  $('#postBg').addEventListener('click', () => { const i = BG_KEYS.indexOf(S.draft.bg); S.draft.bg = BG_KEYS[(i + 1) % BG_KEYS.length]; drawPostAttach(); });
  $('#postAttach').addEventListener('click', (e) => { const x = e.target.closest('[data-x]'); if (x) { S.draft[x.dataset.x] = null; drawPostAttach(); } });
  $('#postForm').addEventListener('submit', async (e) => {
    e.preventDefault(); const body = ta.value.trim(), d = S.draft;
    if (!body && !d.phrase && !d.sticker && !d.image) return toast('Юу нийтлэхээ бичнэ үү');
    $('#postBtn').disabled = true;
    try {
      await S.api.createPost({ body, phrase_id: d.phrase?.id, sticker_id: d.sticker, bg: d.bg, image: d.image });
      if (d.phrase) S.api.bump('phrase', d.phrase.id); if (d.sticker) S.api.bump('sticker', d.sticker);
      if (body || d.phrase) scoreUsage([body, d.phrase?.mn].filter(Boolean).join(' '), 'post', d.phrase?.id);
      ta.value = ''; S.draft = { phrase: null, sticker: null, bg: null, image: null }; drawPostAttach(); $('#postAssist').innerHTML = ''; toast('Нийтлэгдлээ'); loadFeed();
    } catch (x) { fail(x); } finally { $('#postBtn').disabled = false; }
  });
  $('#stories').addEventListener('click', (e) => { const b = e.target.closest('.sty'); if (!b) return; if (b.dataset.new) storyComposer(); else viewStories(b.dataset.a); });
  $('#posts').addEventListener('click', async (e) => {
    const art = e.target.closest('.post'); if (!art) return; const id = +art.dataset.id || art.dataset.id, p = S.posts.find((x) => String(x.id) === String(id));
    const like = e.target.closest('.like');
    if (like) { const on = !p.liked; p.liked = on; p.likes += on ? 1 : -1; like.setAttribute('aria-pressed', on); like.querySelector('span').textContent = p.likes || ''; S.api.like(p.id, on).catch((x) => { fail(x); }); return; }
    const use = e.target.closest('.p-use'); if (use) { shareToChat(use.dataset.p ? { phrase: st.byId[use.dataset.p] } : { sticker: use.dataset.s }); return; }
    if (e.target.closest('.p-menu')) {
      const mine = p.author_id === S.me.id;
      const m = openModal(`<div class="m-acts col">${mine ? '<button class="pill danger" data-a="del">Постыг устгах</button>' : '<button class="pill" data-a="rep">Гомдол мэдэгдэх</button><button class="pill danger" data-a="block">Хэрэглэгчийг хаах</button>'}<button class="pill" data-close>Болих</button></div>`, { cls: 'small' });
      m.addEventListener('click', async (ev) => {
        const a = ev.target.closest('[data-a]')?.dataset.a; if (!a) return;
        if (a === 'del') { closeModal(); if (await confirmBox('Энэ постыг устгах уу?', 'Устгах', true)) { await S.api.deletePost(p.id).catch(fail); loadFeed(); } }
        if (a === 'rep') { closeModal(); reportModal({ target_user: p.author_id, target_kind: 'post', target_id: p.id }); }
        if (a === 'block') { closeModal(); if (await confirmBox(`${dname(p.author)}-г хаах уу?`, 'Хаах', true)) { await S.api.block(p.author_id).catch(fail); await loadFriends(); loadFeed(); toast('Хаагдлаа'); } }
      });
    }
  });
}

/* =================== БИ: профайл, найз =================== */
function userRow(p, actions = '') {
  return `<div class="urow" data-u="${p.id}"><span class="av-sm">${avatar(p.avatar)}</span><span class="ui"><b>${esc(dname(p))}</b><small>@${esc(p.username)}${nickOf(p.id) && p.id !== S.me?.id ? ' · ' + esc(p.display_name) : p.bio ? ' · ' + esc(p.bio) : ''}</small></span><span class="ua">${actions}</span></div>`;
}
async function loadFriends() {
  try { S.fd = await S.api.friendData(); } catch (e) { fail(e); return; }
  remember(S.fd.friends); remember(S.fd.incoming.map((x) => x.profile)); remember(S.fd.outgoing.map((x) => x.profile));
  S.blockedIds = new Set(S.fd.blocked.map((b) => b.id));
  drawFriends(); badges();
}
function drawFriends() {
  const fd = S.fd;
  $('#reqCard').hidden = !(fd.incoming.length || fd.outgoing.length);
  $('#reqs').innerHTML = fd.incoming.map((r) => userRow(r.profile, `<button class="pill hot" data-acc="${r.id}">Зөвшөөрөх</button><button class="pill" data-dec="${r.id}">Татгалзах</button>`)).join('') +
    fd.outgoing.map((r) => userRow(r.profile, `<small class="mute">Хүлээгдэж байна</small><button class="pill" data-dec="${r.id}">Цуцлах</button>`)).join('');
  $('#fCount').textContent = fd.friends.length ? `(${fd.friends.length})` : '';
  $('#friends').innerHTML = fd.friends.length ? fd.friends.map((f) => userRow(f, `<button class="pill hot" data-dm="${f.id}">Чатлах</button><button class="pill" data-fm="${f.id}" aria-label="Бусад">⋯</button>`)).join('')
    : '<p class="empty">Одоогоор найз алга. Урилгын холбоосоо илгээх эсвэл хэрэглэгчийн нэрээр хайгаарай.</p>';
  $('#blockCard').hidden = !fd.blocked.length;
  $('#blocked').innerHTML = fd.blocked.map((b) => userRow(b, `<button class="pill" data-unb="${b.id}">Тайлах</button>`)).join('');
  drawRel();
}
const LIKES = ['Морь', 'Бөх', 'Дуу хөгжим', 'Түүх', 'Хоол', 'Аялал', 'Ном', 'Спорт', 'Байгаль', 'Урлаг', 'Технологи', 'Хэл сурах'];
function drawLikes() {
  const on = settings.get().likes || [];
  $('#meLikes').innerHTML = LIKES.map((l) => `<button type="button" class="cat" data-like="${l}" aria-pressed="${on.includes(l)}">${l}</button>`).join('');
}
function drawRel() {
  const r = settings.get().rel || {};
  $('#meRel').innerHTML = S.fd.friends.length ? S.fd.friends.map((f) => `<div class="urow"><span class="av-sm">${avatar(f.avatar)}</span><span class="ui"><b>${esc(dname(f))}</b><small>@${esc(f.username)}</small></span>
<button type="button" class="pill sm" data-nickf="${f.id}" aria-label="${esc(dname(f))} — хоч өгөх" title="Хоч өгөх">✏️</button><select class="rel-sel" data-rel="${f.id}" aria-label="${esc(f.display_name)} — хэн бэ"><option value="">—</option>${REL.map((x) => `<option ${r[f.id] === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>`).join('') : '<p class="empty">Найз нэмсний дараа энд харилцааг тэмдэглэнэ.</p>';
}
function drawMe() {
  const me = S.me; if (!me) return;
  $('#meAv').innerHTML = avatar(me.avatar); $('#h-me').textContent = me.display_name || me.username; $('#meUn').textContent = '@' + me.username;
  $('#meBio').textContent = me.bio || ''; $('#postAv').innerHTML = avatar(me.avatar);
  $('#meCode').textContent = me.invite_code; $('#shareLink').hidden = !canShare;
  drawLikes();
  const f = $('#editForm'); f.display_name.value = me.display_name; f.username.value = me.username; f.bio.value = me.bio || '';
}
async function drawTops() {
  let usage = [], texts = [];
  try { [usage, texts] = await Promise.all([S.api.myUsage(), S.api.myTexts()]); } catch {}
  st.use = { phrase: {}, sticker: {}, word: {} }; usage.forEach((u) => { if (st.use[u.kind]) st.use[u.kind][u.item_id] = u.uses; });
  const words = {};
  texts.forEach((t) => (String(t.body).toLowerCase().match(/[\p{L}]{3,}/gu) || []).forEach((w) => { if (!STOP.has(w)) words[w] = (words[w] || 0) + 1; }));
  Object.entries(st.use.word).forEach(([w, n]) => { const k = w.toLowerCase(); words[k] = (words[k] || 0) + n; });
  const topW = Object.entries(words).sort((a, b) => b[1] - a[1]).slice(0, 10);
  const topP = usage.filter((u) => u.kind === 'phrase' && st.byId[u.item_id]).slice(0, 8);
  const topS = usage.filter((u) => u.kind === 'sticker' && STICKERS[u.item_id]).slice(0, 8);
  const rank = (i) => `<i class="rk">${i + 1}</i>`;
  $('#tops').innerHTML = (!topW.length && !topP.length && !topS.length) ? '<p class="empty">Чатлах, пост бичих тусам таны хамгийн их хэрэглэдэг үг, ерөөл, стикер энд эрэмбэлэгдэнэ.</p>' :
    (topP.length ? `<h3>Ерөөл, хэллэг</h3><ol class="rank">${topP.map((u, i) => `<li>${rank(i)}<span>${esc(st.byId[u.item_id].mn)}</span><b>${u.uses}×</b></li>`).join('')}</ol>` : '') +
    (topW.length ? `<h3>Үгс</h3><div class="wcloud">${topW.map(([w, n], i) => `<span style="--s:${1 + (topW[0][1] ? n / topW[0][1] : 0) * .5}">${rank(i)}${esc(w)} <b>${n}</b></span>`).join('')}</div>` : '') +
    (topS.length ? `<h3>Стикер</h3><div class="srank">${topS.map((u) => `<span title="${esc(STICKERS[u.item_id].label)}">${stickerSvg(u.item_id, false)}<b>${u.uses}×</b></span>`).join('')}</div>` : '');
}
function initMe() {
  $('#statCopy').addEventListener('click', copyStats);
  $('#meLikes').addEventListener('click', (e) => { const b = e.target.closest('[data-like]'); if (!b) return; const l = settings.get().likes || [], v = b.dataset.like; settings.set({ likes: l.includes(v) ? l.filter((x) => x !== v) : [...l, v] }); drawLikes(); });
  $('#meRel').addEventListener('click', (e) => { const b = e.target.closest('[data-nickf]'); if (b) nickModal(S.fd.friends.find((x) => x.id === b.dataset.nickf)); });
  $('#meRel').addEventListener('change', (e) => { const sel = e.target.closest('[data-rel]'); if (!sel) return; const r = { ...(settings.get().rel || {}) }; if (sel.value) r[sel.dataset.rel] = sel.value; else delete r[sel.dataset.rel]; settings.set({ rel: r }); toast('Хадгаллаа'); });
  const setAv = async (val) => { try { S.me = await S.api.updateProfile({ avatar: val }); drawMe(); toast('Аватар солигдлоо'); } catch (x) { fail(x); } };
  $('#avPhoto').addEventListener('click', async () => { const f = await pickFile(); if (!f) return; try { toast('Зураг хуулж байна…'); const url = await S.api.uploadImage(await shrink(f, 400), 'avatar'); await setAv('img:' + url); } catch (x) { fail(x); } });
  $('#avSticker').addEventListener('click', async () => { const s = await pickSticker('Аватар сонгох'); if (s) setAv(s); });
  $('#meEdit').addEventListener('click', () => { $('#editForm').hidden = false; $('#editForm').display_name.focus(); });
  $('#editCancel').addEventListener('click', () => { $('#editForm').hidden = true; });
  $('#editForm').addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.target; $('#editErr').textContent = '';
    try { S.me = await S.api.updateProfile({ display_name: f.display_name.value.trim(), username: f.username.value.trim().toLowerCase(), bio: f.bio.value.trim() }); drawMe(); f.hidden = true; toast('Хадгалагдлаа'); } catch (x) { $('#editErr').textContent = S.errText(x); }
  });
  $('#meAv').addEventListener('click', async () => { const s = await pickSticker('Аватар сонгох'); if (s) { try { S.me = await S.api.updateProfile({ avatar: s }); drawMe(); toast('Аватар солигдлоо'); } catch (x) { fail(x); } } });
  const link = () => `${location.origin}/#add/${S.me.invite_code}`;
  $('#copyLink').addEventListener('click', () => copy(link(), 'Урилгын холбоос хуулагдлаа'));
  $('#shareLink').addEventListener('click', () => share(`Mongol Mood дээр надтай найз болоорой! ${link()}`));
  $('#newCode').addEventListener('click', async () => { if (!await confirmBox('Шинэ код үүсгэвэл хуучин холбоос ажиллахаа болино. Үргэлжлүүлэх үү?')) return; try { S.me.invite_code = await S.api.newInviteCode(); drawMe(); } catch (x) { fail(x); } });
  $('#codeForm').addEventListener('submit', async (e) => { e.preventDefault(); const c = $('#codeIn').value.trim(); if (!c) return; await acceptInvite(c); $('#codeIn').value = ''; });
  let t; $('#findUser').addEventListener('input', () => {
    clearTimeout(t); t = setTimeout(async () => {
      const q = $('#findUser').value.trim().replace(/^@/, ''); if (q.length < 2) { $('#userRes').innerHTML = ''; return; }
      try {
        const res = await S.api.searchUsers(q), fr = new Set(S.fd.friends.map((f) => f.id)), out = new Set(S.fd.outgoing.map((r) => r.profile.id));
        $('#userRes').innerHTML = res.length ? res.map((p) => userRow(p, fr.has(p.id) ? '<small class="mute">Найз</small>' : out.has(p.id) ? '<small class="mute">Хүсэлт илгээсэн</small>' : `<button class="pill hot" data-req="${p.id}">Нэмэх</button>`)).join('') : '<p class="empty">Олдсонгүй</p>';
      } catch (x) { fail(x); }
    }, 300);
  });
  $('#v-me').addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    try {
      if (d.req) { const r = await S.api.sendRequest(d.req); b.outerHTML = `<small class="mute">${r === 'friends' ? 'Найз боллоо' : 'Хүсэлт илгээсэн'}</small>`; loadFriends(); }
      if (d.acc) { await S.api.respond(+d.acc || d.acc, true); toast('Найз боллоо'); loadFriends(); }
      if (d.dec) { await S.api.respond(+d.dec || d.dec, false); loadFriends(); }
      if (d.dm) { const id = await S.api.dm(d.dm); await loadConvs(); S.go('chat/' + id); }
      if (d.unb) { await S.api.unblock(d.unb); toast('Хаалт тайлагдлаа'); loadFriends(); }
      if (d.fm) {
        const f = S.fd.friends.find((x) => x.id === d.fm);
        const m = openModal(`<div class="m-acts col"><button class="pill" data-a="nick">✏️ Хоч өгөх</button><button class="pill" data-a="un">Найзаас хасах</button><button class="pill" data-a="rep">Гомдол мэдэгдэх</button><button class="pill danger" data-a="bl">Хаах</button><button class="pill" data-close>Болих</button></div>`, { cls: 'small' });
        m.addEventListener('click', async (ev) => {
          const a = ev.target.closest('[data-a]')?.dataset.a; if (!a) return; closeModal();
          if (a === 'nick') return nickModal(f);
          if (a === 'un' && await confirmBox(`${dname(f)}-г найзаасаа хасах уу?`, 'Хасах', true)) { await S.api.removeFriend(f.id).catch(fail); loadFriends(); }
          if (a === 'rep') reportModal({ target_user: f.id, target_kind: 'user', target_id: f.id });
          if (a === 'bl' && await confirmBox(`${dname(f)}-г хаах уу?`, 'Хаах', true)) { await S.api.block(f.id).catch(fail); loadFriends(); loadConvs(); }
        });
      }
    } catch (x) { fail(x); }
  });
  $('#logout').addEventListener('click', () => S.api.signOut());
  $('#delAcc').addEventListener('click', async () => {
    if (!await confirmBox('Бүртгэл, мессеж, пост, найзын жагсаалт бүгд бүрмөсөн устна. Буцаах боломжгүй. Үнэхээр устгах уу?', 'Бүрмөсөн устгах', true)) return;
    try { await S.api.deleteAccount(); toast('Бүртгэл устгагдлаа'); } catch (x) { fail(x); }
  });
}
async function acceptInvite(code) {
  try { const p = await S.api.acceptInvite(code); remember([p]); toast(`${p.display_name}-тэй найз боллоо 🎉`); await loadFriends(); return p; } catch (x) { fail(x); }
}

/* =================== НИЙТЛЭГ =================== */
function badges() {
  const un = S.convs.reduce((a, c) => a + (+c.unread || 0), 0), rq = S.fd.incoming.length;
  $$('[data-badge=chat]').forEach((b) => { b.hidden = !un; b.textContent = un > 99 ? '99+' : un; });
  $$('[data-badge=me]').forEach((b) => { b.hidden = !rq; b.textContent = rq; });
}
function onMessage(m) {
  if (S.cur === m.conversation_id && st.view === 'chat') { appendMsg(m); if (m.sender_id !== S.me.id) { S.api.markRead(m.conversation_id); tAssistDraw?.(); } }
  else if (m.sender_id !== S.me.id && !S.blockedIds.has(m.sender_id)) toast(`💬 ${nameOf(m.sender_id)}: ${m.kind === 'sticker' ? 'стикер' : String(m.body).slice(0, 40)}`);
  refreshConvsSoon();
}
// хэллэг/стикерийг аль нэг чат руу илгээх
export async function shareToChat({ phrase, sticker, text, card }) {
  if (!S.me) { toast('Найздаа илгээхийн тулд нэвтэрнэ үү'); S.go('feed'); return; }
  if (!S.convs.length) await loadConvs();
  const others = S.fd.friends.filter((f) => !S.convs.some((c) => !c.is_group && c.members.some((x) => x.id === f.id)));
  const m = openModal(`<div class="m-h"><b>Хэнд илгээх вэ?</b><button class="x" data-close aria-label="Хаах">✕</button></div>
<div class="m-prev">${phrase ? `<b>${esc(phrase.mn)}</b>` : card ? cardHtml(card.text, card.st) : text ? `<p class="pre">${esc(text)}</p>` : stickerSvg(sticker, false)}</div>
<div class="ulist">${S.convs.map((c) => `<button class="urow pick" data-c="${c.id}"><span class="av-sm">${convAv(c)}</span><span class="ui"><b>${esc(convTitle(c))}</b><small>${c.is_group ? c.members.length + ' гишүүн' : 'Чат'}</small></span></button>`).join('')}
${others.map((f) => `<button class="urow pick" data-f="${f.id}"><span class="av-sm">${avatar(f.avatar)}</span><span class="ui"><b>${esc(dname(f))}</b><small>Шинэ чат</small></span></button>`).join('')}
${!S.convs.length && !others.length ? '<p class="empty">Одоогоор найз алга. <a href="#me">Найз нэмээрэй.</a></p>' : ''}</div>`, { cls: 'wide' });
  m.addEventListener('click', async (e) => {
    const b = e.target.closest('.pick'); if (!b) return; closeModal();
    let id = b.dataset.c; if (b.dataset.f) { try { id = await S.api.dm(b.dataset.f); } catch (x) { return fail(x); } }
    S.go('chat/' + id); await openConv(id);
    sendIn(id, phrase ? { kind: 'phrase', phrase_id: phrase.id, body: phrase.mn } : card ? { kind: 'card', body: card.text, sticker_id: card.st } : text ? { kind: 'text', body: text } : { kind: 'sticker', sticker_id: sticker });
  });
}
// демо горимд найз-ботууд хариулах
function demoBrain(text) {
  const it = intentOf(text), hint = replyHint(text);
  if (hint && Math.random() < .7) return { kind: 'text', body: hint.reply.split(' / ')[0] };
  if (Math.random() < .3) { const s = stickersFor(it.id); if (s.length) return { kind: 'sticker', sticker_id: pick(s.slice(0, 3)).id }; }
  const ps = phrasesFor(it.id).slice(0, 4); const p = pick(ps);
  return p ? { kind: 'phrase', phrase_id: p.id, body: p.mn } : { kind: 'text', body: 'Ойлголоо 😊' };
}

export function initSocial({ api, MODE, errText, go }) {
  Object.assign(S, { api, mode: MODE, errText, go });
  api.setBrain?.(demoBrain);
  initAuth(); initChat(); initFeed(); initMe();
}
export const friendsList = () => S.fd?.friends || [];
export const meProfile = () => S.me;
// найз руу шууд мессеж илгээх (тулааны урилга г.м.)
export async function sendTo(friendId, text) {
  const id = await S.api.dm(friendId);
  const row = await S.api.send(id, { kind: 'text', body: text }); if (id === S.cur) appendMsg(row);
  track.sent('text'); refreshConvsSoon(); return row;
}
// текстийг пост болгох (Өдрийн үгийн өгүүлбэр)
export async function postText(text) {
  try { await S.api.createPost({ body: text }); scoreUsage(text, 'post'); toast('Нийтлэгдлээ'); return true; } catch (e) { fail(e); return false; }
}
export const social = {
  get loggedIn() { return !!S.me; },
  async login() {
    try { S.me = await S.api.me(); } catch (e) { fail(e); return false; }
    remember([S.me]); drawMe(); drawPostAttach();
    settings.fromProfile(S.me, async (v) => { try { await S.api.updateProfile({ settings: v }); $('#setSync').textContent = '✓ Таны бүртгэлд хадгалагдсан — өөр төхөөрөмжөөс нэвтэрсэн ч ижил харагдана.'; } catch (e) { $('#setSync').textContent = 'Хадгалж чадсангүй: ' + S.errText(e); } });
    $('#setSync').textContent = 'Тохиргоо таны бүртгэлд хадгалагдана.';
    S.unsub?.(); S.unsub = S.api.subscribe({ onMessage, onSocial: () => { loadFriends(); refreshConvsSoon(); } });
    await metricsLogin(S.me.id); drawStats($('#meStats')); drawSaved(); refreshWod();
    await Promise.all([loadFriends(), loadConvs()]); drawTops();
    const inv = sessionStorage.getItem('mm-invite'); if (inv) { sessionStorage.removeItem('mm-invite'); await acceptInvite(inv); }
    return true;
  },
  logout() { metricsLogout(); settings.detach(); setAuthMode('in'); S.unsub?.(); S.unsub = null; S.me = null; S.convs = []; S.cur = null; S.fd = { friends: [], incoming: [], outgoing: [], blocked: [] }; badges(); },
  async show(view, arg) {
    if (!S.me) return;
    if (view === 'feed') loadFeed();
    if (view === 'chat') { if (!arg) loadConvs(); await openConv(arg || null); }
    if (view === 'me') { drawMe(); loadFriends(); drawTops(); drawStats($('#meStats')); drawSaved(); }
  },
  acceptInvite,
};
