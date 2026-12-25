// 03 Үгийн тулаан: хоёр хэрэглэгч ижил даалгаврыг (ижил seed) хугацаатай гүйцэтгэнэ.
// 6 хурдан асуулт (асуулт бүрт 12 сек) + 1 бүтээлч өгүүлбэр (60 сек). Ялбал өрсөлдөөний оноо.
import { $, esc, toast, avatar, MASCOT } from './core.js';
import { game, saveGame, uidNow, today } from './metrics.js';
import { PTS, addPoints, sentenceHas, exprId, findExpressions, rng } from './score.js';
import { battleSet } from './qgen.js';
import { runRound } from './round.js';

const QSEC = 12, WSEC = 60;
const B = { ctx: {}, el: null, hero: () => '', poll: null, cur: null, cache: null };
const bm = (n) => `/stickers/bm/${n}.webp`;
const BOT = { id: 'mascot', display_name: 'Бяцхан Монгол', username: 'bm', avatar: 'bm-happy' };
const BOT_LINES = ['Ханцуй шамлан ажиллавал хийморь бадарна.', 'Найзтайгаа сэтгэл нийлэх сайхан.', 'Эрдэм сурахад ханцуй шамлах хэрэгтэй.'];

const nm = (p) => esc(p?.display_name || p?.username || 'Найз');
const mineOf = (b) => (b.creator === uidNow() ? 'c_' : 'o_');
const theirsOf = (b) => (b.creator === uidNow() ? 'o_' : 'c_');
const otherOf = (b) => (b.creator === uidNow() ? b.op : b.cp);
const expired = (b) => new Date(b.expires_at) < new Date();
const myTurn = (b) => b[mineOf(b) + 'score'] == null && !expired(b);

export async function battleBadge() {
  if (!uidNow() || !B.ctx.api?.battles) return 0;
  const list = await B.ctx.api.battles(); B.cache = list; awardAll(list);
  return list.filter((b) => myTurn(b)).length;
}
function verdict(b) {
  const a = b[mineOf(b) + 'score'], c = b[theirsOf(b) + 'score'];
  if (a == null || c == null) return null;
  return a > c ? 'win' : a < c ? 'lose' : 'draw';
}
function awardAll(list) {
  const g = game(); let sum = 0;
  for (const b of list) {
    const v = verdict(b); if (!v || g.bAw.includes(b.id)) continue;
    g.bAw.push(b.id); if (g.bAw.length > 200) g.bAw.shift();
    sum += addPoints('battle', PTS[v]);
  }
  if (sum) { saveGame(); toast(`⚔️ Тулааны үр дүн: +${sum} өрсөлдөөний оноо`); }
}

/* ---------- тулааны үндсэн хуудас ---------- */
async function home() {
  clearInterval(B.poll);
  const el = B.el;
  const friends = uidNow() ? (B.ctx.friends?.() || []) : [];
  el.innerHTML = `${B.hero()}<div class="gm-sec"><h2 class="gm-h">⚔️ 03 · Үгийн тулаан</h2>
<p class="mute">Хоёулаа ижил ${6} асуултад асуулт бүрт ${QSEC} секундэд хариулна. Төгсгөлд нь өгөгдсөн үгээр ${WSEC} секундэд өгүүлбэр зохионо — зөв, бүтээлч хэрэглэвэл нэмэлт оноо. Хурдан, зөв, бүтээлч нь ялна!</p>
<button type="button" class="bt-bot" data-b="bot"><img src="${MASCOT}" alt="" width="48" height="48"><span><b>Бяцхан Монголтой дасгал</b><small>Ганцаараа бэлдэх — ялбал +${PTS.botWin} (өдөрт ${PTS.botDay} удаа)</small></span><i>›</i></button>
${uidNow() ? `<h3 class="gm-h">Найзаа тулаанд урих</h3>
${friends.length ? `<div class="bt-fr">${friends.map((f) => `<button type="button" class="bt-f" data-b="new" data-f="${esc(f.id)}"><span class="av-sm">${avatar(f.avatar)}</span><b>${nm(f)}</b><small>⚔️ Урих</small></button>`).join('')}</div>` : '<p class="empty">Найз алга байна. <a href="#me">Найз нэмээд</a> тулаанд уриарай.</p>'}
<div id="btList"><p class="t-hint">Тулаанууд ачаалж байна…</p></div>` : '<p class="gm-note">Найзтайгаа тулалдахын тулд <a href="#me">нэвтэрнэ үү</a>. Дасгалыг нэвтрэлгүй тоглож болно.</p>'}</div>`;
  if (!uidNow()) return;
  let list = [];
  try { list = await B.ctx.api.battles(); } catch { $('#btList').innerHTML = '<p class="t-hint">Тулаан ачаалж чадсангүй. Supabase дээр schema.sql-ийг дахин ажиллуулсан эсэхээ шалгана уу.</p>'; return; }
  B.cache = list; awardAll(list);
  const row = (b) => {
    const o = otherOf(b); const v = verdict(b); const mine = b[mineOf(b) + 'score'], th = b[theirsOf(b) + 'score'];
    const st = v ? { win: '🏆 Ялсан', lose: '💪 Ялагдсан', draw: '🤝 Тэнцсэн' }[v] : myTurn(b) ? '▶ Таны ээлж' : expired(b) ? '⌛️ Хугацаа дууссан' : '⏳️ Хүлээж байна';
    return `<a class="bt-row ${v || (myTurn(b) ? 'turn' : '')}" href="#game/battle/${b.id}"><span class="av-sm">${avatar(o?.avatar)}</span><span class="bt-n"><b>${nm(o)}</b><small>${st}</small></span><span class="bt-s">${mine ?? '–'} : ${th ?? '–'}</span></a>`;
  };
  const turn = list.filter(myTurn), wait = list.filter((b) => !myTurn(b) && !verdict(b) && !expired(b)), done = list.filter((b) => verdict(b) || (expired(b) && !myTurn(b) && !verdict(b)));
  $('#btList').innerHTML = (turn.length ? `<h3 class="gm-h">Таны ээлж (${turn.length})</h3>${turn.map(row).join('')}` : '') +
    (wait.length ? `<h3 class="gm-h">Хариу хүлээж буй</h3>${wait.map(row).join('')}` : '') +
    (done.length ? `<h3 class="gm-h">Өмнөх тулаанууд</h3>${done.slice(0, 15).map(row).join('')}` : '') ||
    '<p class="mute">Одоогоор тулаан алга. Найзаа уриад эхлээрэй!</p>';
}

/* ---------- нэг тулаан ---------- */
async function detail(id) {
  clearInterval(B.poll);
  let b; try { b = await B.ctx.api.battle(id); } catch { b = null; }
  if (!b) { B.el.innerHTML = `${B.hero()}<div class="gm-sec"><p class="t-hint">Тулаан олдсонгүй эсвэл танд харагдахгүй байна.</p><a class="pill" href="#game/battle">← Тулаан</a></div>`; return; }
  B.cur = b; awardAll([b]);
  const o = otherOf(b);
  if (myTurn(b)) {
    const th = b[theirsOf(b) + 'score'];
    B.el.innerHTML = `${B.hero()}<div class="gm-sec bt-intro"><div class="bt-vs"><span>${avatar(o?.avatar)}<b>${nm(o)}</b>${th != null ? `<em>${th} оноо</em>` : '<em>тоглоогүй</em>'}</span><i>VS</i><span>${avatar(B.ctx.me?.()?.avatar)}<b>Та</b><em>?</em></span></div>
<p>${th != null ? `${nm(o)} ${th} оноо авчээ. Давж чадах уу?` : 'Эхлээд та тоглоод, дараа нь найздаа урилга очно.'}</p>
<ul class="bt-rules"><li>⏱️ 6 асуулт, асуулт бүрт ${QSEC} секунд — хурдан хариулбал нэмэлт оноо</li><li>✍️ Төгсгөлд нь өгөгдсөн үгээр ${WSEC} секундэд өгүүлбэр</li><li>Нэг л удаа тоглоно</li></ul>
<button type="button" class="btn" data-b="play" data-id="${b.id}">⚔️ Тулаан эхлүүлэх</button></div>`;
    return;
  }
  result(b);
  if (!verdict(b) && !expired(b)) B.poll = setInterval(async () => { if (!B.el.isConnected || !location.hash.includes(b.id)) return clearInterval(B.poll); try { const x = await B.ctx.api.battle(b.id); if (verdict(x)) { clearInterval(B.poll); awardAll([x]); result(x); } } catch {} }, 8000);
}
function result(b, bot = null) {
  const me = bot ? bot.me : { score: b[mineOf(b) + 'score'], right: b[mineOf(b) + 'right'], ms: b[mineOf(b) + 'ms'], text: b[mineOf(b) + 'text'] };
  const th = bot ? bot.them : { score: b[theirsOf(b) + 'score'], right: b[theirsOf(b) + 'right'], ms: b[theirsOf(b) + 'ms'], text: b[theirsOf(b) + 'text'] };
  const o = bot ? BOT : otherOf(b);
  const v = me.score == null || th.score == null ? null : me.score > th.score ? 'win' : me.score < th.score ? 'lose' : 'draw';
  const head = !v ? (expired(b || {}) ? '⌛️ Хугацаа дууссан' : `⏳️ ${nm(o)}-ийн хариуг хүлээж байна`) : { win: '🏆 Та ялалаа!', lose: '💪 Энэ удаа ялагдлаа', draw: '🤝 Тэнцлээ!' }[v];
  const pts = !v ? '' : bot ? (bot.award ? `+${bot.award} өрсөлдөөний оноо` : v === 'win' ? 'Өнөөдрийн дасгалын оноо дууссан' : '') : `+${PTS[v]} өрсөлдөөний оноо`;
  const side = (who, s, p) => `<div class="bt-side"><span class="bt-av">${who === 'me' ? avatar(B.ctx.me?.()?.avatar) : p?.id === 'mascot' ? `<img class="stimg av-img" src="${MASCOT}" alt="">` : avatar(p?.avatar)}</span><b>${who === 'me' ? 'Та' : nm(p)}</b>
<span class="bt-score">${s.score ?? '–'}</span><small>${s.right != null ? `${s.right}/6 зөв · ${Math.round((s.ms || 0) / 1000)} сек` : 'тоглоогүй'}</small>${s.text ? `<blockquote>${esc(s.text)}</blockquote>` : ''}</div>`;
  B.el.innerHTML = `${B.hero()}<div class="gm-sec bt-res ${v || 'wait'}">
<img class="gm-end-img" src="${bm(v === 'win' ? 'cheer' : v === 'lose' ? 'hug' : v === 'draw' ? 'evtei' : 'sleep')}" alt="" width="100" height="100">
<h2>${head}</h2>${pts ? `<p class="gm-chips"><span>⚔️ ${pts}</span></p>` : ''}
<div class="bt-sides">${side('me', me)}${side('them', th, o)}</div>
<div class="gm-acts">${bot ? '<button type="button" class="btn" data-b="bot">Дахин дасгал</button>' : o ? `<button type="button" class="btn" data-b="new" data-f="${esc(o.id)}">⚔️ Дахин урих</button>` : ''}<a class="pill" href="#game/battle">Бүх тулаан</a><a class="pill" href="#game/board">🏆 Тэргүүлэгчид</a></div></div>`;
  window.scrollTo({ top: 0 });
}

/* ---------- тоглох ---------- */
function play(seed, done) {
  const { qs, word } = battleSet(seed);
  let total = 0, msSum = 0;
  runRound({ el: B.el, title: '⚔️ Үгийн тулаан', qs, timer: QSEC,
    onAnswer: (q, ok, ms) => { msSum += ms; if (!ok) return 0; const p = 20 + Math.max(0, Math.round(QSEC - ms / 1000)); total += p; return p; },
    onEnd: (r) => writeStep(word, r.right, total, msSum, done),
    onQuit: (r) => done({ score: total, right: r.right, ms: msSum, text: '' }),
    endLabel: 'Бүтээлч даалгавар ›' });
}
function writeStep(word, right, total, msSum, done) {
  const t0 = performance.now(); let fin = false;
  B.el.innerHTML = `<div class="gm-round timed"><div class="gm-live"><span class="gm-tag">✍️ Бүтээлч даалгавар</span><span class="gm-clock" id="bwClock">⏱️ ${WSEC}</span><span class="gm-pts">⭐ ${total}</span></div>
<div class="gm-tbar"><i id="bwBar"></i></div>
<div class="gm-q"><small class="gm-k">${word.type === 'rare' ? 'Ховор үг' : 'Хэлц үг'}</small><p class="gm-ask">Энэ үгийг хэрэглэж өгүүлбэр зохио</p><p class="gm-prompt">${esc(word.t)}</p><p class="mute">${esc(word.m)}</p></div>
<textarea id="bwT" rows="3" maxlength="240" placeholder="Өгүүлбэрээ энд бичнэ үү…" aria-label="Өгүүлбэр"></textarea>
<p class="mute">Дор хаяж 4 үгтэй, «${esc(word.t)}» орсон өгүүлбэр +25 · өөр зүйр үг, хэлц үг, ховор үг нэмж хэрэглэвэл +10 · урт, баялаг бол +5</p>
<button type="button" class="btn" id="bwGo">Илгээх</button></div>`;
  const bar = $('#bwBar'); requestAnimationFrame(() => { bar.style.transition = `width ${WSEC}s linear`; bar.style.width = '0%'; });
  $('#bwT').focus();
  const finish = () => {
    if (fin) return; fin = true; clearInterval(tick);
    const text = $('#bwT')?.value.trim() || '';
    const words = text.split(/\s+/).filter(Boolean).length;
    let c = 0; const ok = words >= 4 && sentenceHas(text, word.t);
    if (ok) { c += 25; const id = exprId(word.t); if (findExpressions(text).some((f) => f.id !== id)) c += 10; if (words >= 8) c += 5; }
    toast(ok ? `Бүтээлч даалгавар +${c}` : 'Өгүүлбэрт өгөгдсөн үг ороогүй тул бүтээлч оноо авсангүй');
    done({ score: Math.min(300, total + c), right, ms: msSum + Math.round(performance.now() - t0), text });
  };
  const tick = setInterval(() => { const left = Math.max(0, WSEC - (performance.now() - t0) / 1000); const c = $('#bwClock'); if (!c) { clearInterval(tick); return; } c.textContent = '⏱️ ' + Math.ceil(left); c.classList.toggle('low', left < 10); if (left <= 0) finish(); }, 250);
  $('#bwGo').onclick = finish;
}

// найзтай: шинэ тулаан
async function create(friendId) {
  const seed = (Math.random() * 2 ** 31) >>> 0; let id;
  try { id = await B.ctx.api.createBattle(friendId, seed); } catch (e) { toast(B.ctx.errText?.(e) || 'Тулаан үүсгэж чадсангүй'); return; }
  history.replaceState(null, '', '#game/battle/' + id);
  play(seed, async (r) => {
    try { await B.ctx.api.submitBattle(id, r); } catch (e) { toast(B.ctx.errText?.(e) || 'Хадгалж чадсангүй'); }
    try { await B.ctx.sendTo(friendId, `⚔️ Үгийн тулаанд урьж байна! Би ${r.score} оноо авлаа — давж чадах уу? #battle:${id}`); toast('Урилга найз руу тань илгээгдлээ'); } catch { toast('Урилга илгээж чадсангүй — чатаар холбоосоо хуваалцаарай'); }
    detail(id);
  });
}
async function playExisting(id) {
  const b = B.cur?.id === id ? B.cur : await B.ctx.api.battle(id); if (!b || !myTurn(b)) return detail(id);
  play(b.seed, async (r) => {
    try { await B.ctx.api.submitBattle(id, r); } catch (e) { toast(B.ctx.errText?.(e) || 'Хадгалж чадсангүй'); }
    const x = await B.ctx.api.battle(id).catch(() => null);
    const o = x && otherOf(x);
    if (x && o) { const th = x[theirsOf(x) + 'score']; try { await B.ctx.sendTo(o.id, th != null ? `⚔️ Тулаан дууслаа: би ${r.score} — чи ${th}. #battle:${id}` : `⚔️ Би тулаанд ${r.score} оноо авлаа! #battle:${id}`); } catch {} }
    detail(id);
  });
}
// Бяцхан Монголтой дасгал (зөвхөн энэ төхөөрөмж дээр)
function botPractice() {
  const seed = (Math.random() * 2 ** 31) >>> 0; const r = rng(seed ^ 0x5bd1e995);
  play(seed, (me) => {
    const right = 2 + Math.floor(r() * 4);
    const them = { score: right * 20 + Math.floor(r() * right * 8) + (r() < 0.6 ? 25 : 0), right, ms: 35000 + Math.floor(r() * 30000), text: BOT_LINES[Math.floor(r() * BOT_LINES.length)] };
    const g = game(); if (g.bot?.d !== today()) g.bot = { d: today(), n: 0 };
    let award = 0; if (me.score > them.score && g.bot.n < PTS.botDay) { g.bot.n++; award = addPoints('battle', PTS.botWin); }
    saveGame(); result(null, { me, them, award });
  });
}

export async function battleShow(id, { el, hero }) {
  B.el = el; B.hero = hero;
  if (id && uidNow()) return detail(id);
  if (id && !uidNow()) { el.innerHTML = `${hero()}<div class="gm-sec"><div class="lb-empty"><img src="${bm('warrior')}" alt="" width="90" height="90"><p>Тулаанд орохын тулд нэвтэрнэ үү.</p><a class="btn" href="#me">Нэвтрэх</a></div></div>`; return; }
  return home();
}
export function initBattle(ctx) {
  B.ctx = ctx;
  document.addEventListener('click', (e) => {
    if (!B.el || !B.el.contains(e.target)) return;
    const a = e.target.closest('[data-b]'); if (!a) return;
    const k = a.dataset.b;
    if (k === 'bot') botPractice();
    if (k === 'new') create(a.dataset.f);
    if (k === 'play') playExisting(a.dataset.id);
  });
}
// чатад «#battle:ID» холбоосыг товч болгох
export const BATTLE_RE = /#battle:([0-9a-zA-Z-]{8,40})/;
