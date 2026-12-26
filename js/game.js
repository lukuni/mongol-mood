// Тоглоом: 4 төрөл — 01 Өдрийн үг · 02 Үгийн сорил · 03 Үгийн тулаан · 04 Үгийн хэрэглээ — ба тэргүүлэгчид
import { $, esc, toast, avatar, copy, canShare, share, MASCOT, dayNo } from './core.js';
import { game, saveGame, uidNow, today } from './metrics.js';
import { KINDS, PTS, TITLES, KIND_BADGE, titleOf, nextTitle, scoreAnswer, scoreRound, addPoints, onScore, serverScore, syncSoon, onUsage, sentenceHas, exprId, findExpressions, scoreUsage, rng, shuffleR } from './score.js';
import { D, loadGame, pools, catOf, QUIZ_MODES, quizQuestions, dailyWords, dailyQuestions } from './qgen.js';
import { runRound, roundActive, stopRound, initRound } from './round.js';
import { battleShow, battleBadge, initBattle } from './battle.js';
import { gerShow, gerState, gerTaskCheck } from './ger.js';

const G = { tab: 'hub', mode: 'mix', cat: 'all', scope: 'all', sort: 'week', ctx: {}, last: null };
const bm = (n) => `/stickers/bm/${n}.webp`;
const body = () => $('#gmBody');
const K = Object.fromEntries(KINDS.map((k) => [k.id, k]));

/* ---------- миний үзүүлэлт ---------- */
export function myStats() {
  const g = game(); const s = serverScore();
  const p = { learn: Math.max(g.p.learn, s?.learn || 0), know: Math.max(g.p.know, s?.know || 0), battle: Math.max(g.p.battle, s?.battle || 0), use: Math.max(g.p.use, s?.use_pts || 0) };
  const vocab = Math.max(g.vocab.length, s?.vocab || 0); const pts = p.learn + p.know + p.battle + p.use;
  const best = Object.entries(p).sort((a, b) => b[1] - a[1])[0];
  return { p, pts, vocab, t: titleOf(vocab), nx: nextTitle(vocab), best: best[1] > 0 ? best[0] : null };
}
function hero(back = false) {
  const m = myStats(); const lo = m.t.min; const prog = m.nx ? Math.round(((m.vocab - lo) / (m.nx.min - lo)) * 100) : 100;
  const max = Math.max(40, ...Object.values(m.p));
  return `<div class="gm-hero">
  ${back ? '<a class="back" href="#game">← Тоглоом</a>' : ''}
  <div class="gm-hrow"><img class="gm-masc" src="${MASCOT}" alt="" width="72" height="72">
  <div class="gm-hi"><h1 id="h-game">Үгийн тоглоом</h1>
    <p class="gm-title"><span class="gm-badge">${m.t.ic} ${esc(m.t.name)}</span>${m.nx ? `<small>${m.nx.ic} «${esc(m.nx.name)}» хүртэл ${m.nx.min - m.vocab} үг</small>` : '<small>Хамгийн дээд цол!</small>'}</p>
    <div class="gm-bar" role="progressbar" aria-label="Цолны явц" aria-valuenow="${prog}" aria-valuemin="0" aria-valuemax="100"><i style="width:${prog}%"></i></div></div>
  <div class="gm-tot"><b>${m.pts}</b><small>нийт оноо</small><b>${m.vocab}</b><small>үгийн сан</small></div></div>
  <div class="gm-power" aria-label="Оноо төрлөөр">${KINDS.map((k) => `<div class="pw pw-${k.id}${m.best === k.id ? ' top' : ''}"><span>${k.ic} ${k.name}</span><i><b style="width:${Math.round((m.p[k.id] / max) * 100)}%"></b></i><em>${m.p[k.id]}</em></div>`).join('')}</div>
  ${m.best ? `<p class="gm-best">Таны давуу тал: <b>${K[m.best].ic} ${K[m.best].name}</b></p>` : ''}
  </div>`;
}
const seg = () => `<div class="seg" role="tablist" aria-label="Тоглоомын хэсэг"><a role="tab" href="#game" aria-selected="${G.tab !== 'board'}">🎮 Тоглох</a><a role="tab" href="#game/board" aria-selected="${G.tab === 'board'}">🏆 Тэргүүлэгчид</a></div>`;

/* ---------- төв ---------- */
function dState() { const g = game(); return g.daily?.d === today() ? g.daily : null; }
function mState() { const g = game(); if (g.mis?.d !== today()) g.mis = { d: today(), ids: pickMissions(), done: [] }; return g.mis; }
async function hub() {
  G.tab = 'hub';
  const d = dState(); const ms = uidNow() ? mState() : null; const g = game();
  const dTxt = !d ? 'Өнөөдрийн 4 шинэ үг хүлээж байна' : d.fin ? '✓ Өнөөдөр биелсэн' : `${d.qDone ? 'Асуулт ✓ · ' : ''}${d.sent ? 'Өгүүлбэр ✓' : 'Үргэлжлүүлэх'}`;
  const card = (n, k, href, title, txt, img, extra = '') => `<a class="gm-card gc-${k}" href="${href}"><span class="gc-no">${n}</span><img src="${bm(img)}" alt="" width="64" height="64"><span class="gc-b"><b>${title}</b><small>${txt}</small>${extra}</span><span class="gc-p">${K[k].ic} ${myStats().p[k]}<small>${K[k].name} оноо</small></span></a>`;
  const dDone = !!d?.fin, mDone = ms ? ms.done.length : 0, mAll = ms ? ms.ids.length : 3;
  const S = gerState(); const gn = (S.built || []).length, gDone = S.used && gn >= 14;
  const dot = (ok, t) => `<span class="lv-dot${ok ? ' ok' : ''}">${ok ? '✓' : '○'} ${t}</span>`;
  body().innerHTML = `${hero()}${seg()}
<section class="lv-map" aria-label="Тоглоомын үеүүд">
<div class="lv lv1${dDone && mDone >= mAll ? ' done' : ''}">
  <div class="lv-node" aria-hidden="true"><b>1</b></div>
  <div class="lv-box">
    <header class="lv-h"><small>1-р үе</small><h2>📚 Үгийн тоглоом</h2><p>Өдөр бүр 4 тоглоомоор шинэ үг сурч, мэдлэгээ шалгаж, найзтайгаа өрсөлдөөрэй.</p>
    <div class="lv-today"><b>Өнөөдөр:</b>${dot(dDone, 'Өдрийн үг')}${dot(ms && mDone >= mAll, `Даалгавар ${mDone}/${mAll}`)}</div></header>
    <div class="gm-cards">
${card('01', 'learn', '#game/daily', 'Өдрийн үг', dTxt, 'scroll', g.dstreak > 1 ? `<em class="gc-tag">🔥 ${g.dstreak} өдөр дараалан</em>` : '')}
${card('02', 'know', '#game/quiz', 'Үгийн сорил', 'Утга, ижил ба эсрэг утга, зөв хэрэглээ, зүйр үг', 'grandpa', g.best ? `<em class="gc-tag">Шилдэг дүн ${g.best}/10</em>` : '')}
${card('03', 'battle', '#game/battle', 'Үгийн тулаан', 'Найзтайгаа ижил даалгавар хугацаатай гүйцэтгэ', 'warrior', '<em class="gc-tag" id="gcBattle" hidden></em>')}
${card('04', 'use', '#game/mission', 'Үгийн хэрэглээ', ms ? `Өнөөдрийн даалгавар ${ms.done.length}/${ms.ids.length}` : 'Сурсан үгээ чат, пост, story-доо хэрэглэ', 'phone')}
    </div>
  </div>
</div>
<div class="lv-step" aria-hidden="true"><span>🐎</span></div>
<div class="lv lv2${gDone ? ' done' : ''}">
  <div class="lv-node" aria-hidden="true"><b>2</b></div>
  <div class="lv-box">
    <header class="lv-h"><small>2-р үе</small><h2>🏠 Монгол гэр</h2><p>Сурсан үгээрээ морио уралдуулж зоос цуглуулаад, гэрээ барих дарааллаар нь өөрөө бариарай.</p></header>
    ${gerCard()}
  </div>
</div>
<div class="lv lv3 locked">
  <div class="lv-node" aria-hidden="true"><b>3</b></div>
  <div class="lv-box"><header class="lv-h"><small>3-р үе</small><h2>🔒 Тун удахгүй…</h2><p>Дараагийн адал явдал бэлтгэгдэж байна.</p></header></div>
</div>
</section>
<a class="gm-link" href="#soril"><img src="${bm('grandma')}" alt="" width="44" height="44"><span><b>Бяцхан Монголын сорил</b><small>Эмээ, өвөөгийн хэлсэн өгүүлбэрийг ойлгож, зөв хариулж чадах уу?</small></span><i>›</i></a>
<details class="gm-how"><summary>Оноо хэрхэн цуглуулах вэ?</summary>
<p>Хүн бүр өөр давуу талтай: зарим нь үгийн сан арвин, зарим нь өрсөлдөхдөө сайн, зарим нь өдөр тутамдаа үгээ сайн хэрэглэдэг. Тиймээс оноо 4 төрөлтэй, тэргүүлэгчдийг төрөл бүрээр харна.</p>
<ul>
  <li>📘 <b>Суралцах</b> — Өдрийн үг: зөв хариулт +${PTS.dRight}, өгүүлбэр зохиовол +${PTS.dSentence}, бүгдийг дуусгавал +${PTS.dDone}, өдөр дараалвал нэмэлт +${PTS.dStreak}…+${PTS.dStreakMax}</li>
  <li>🧠 <b>Мэдлэг</b> — Үгийн сорил: зөв хариулт +${PTS.right}, дараалан зөв бол +${PTS.streakStep}…+${PTS.streakMax}, 10/10 бол +${PTS.perfect}</li>
  <li>⚔️ <b>Өрсөлдөөн</b> — Үгийн тулаан: ялбал +${PTS.win}, тэнцвэл +${PTS.draw}, оролцсон +${PTS.lose}</li>
  <li>💬 <b>Хэрэглээ</b> — Чат, пост, story-д шинэ илэрхийлэл анх хэрэглэвэл +${PTS.first} ба үгийн сан +1, өдрийн даалгавар бүр +${PTS.mission}</li>
  <li>Цол үгийн сангаар: ${TITLES.slice().reverse().map((t) => `${t.ic} ${esc(t.name)}${t.min ? ` (${t.min}+)` : ''}`).join(' · ')}</li>
</ul>
<p class="mute">Утга, тайлбарыг bichig.mn тайлбар толиос багийнхан бэлтгэсэн.</p></details>`;
  battleBadge().then((n) => { const e = $('#gcBattle'); if (e && n) { e.hidden = false; e.textContent = `⚔️ ${n} тулаан таныг хүлээж байна`; } }).catch(() => {});
}

// 2-р үе: Монгол гэр (онцлох карт)
function gerCard() {
  const S = gerState(); const n = (S.built || []).length; const c = Math.max(0, (S.coin?.e || 0) - (S.coin?.s || 0));
  const mini = '<svg viewBox="0 0 120 90" aria-hidden="true"><rect width="120" height="90" rx="14" fill="#8ecdf2"/><path d="M0 62Q60 50 120 60v30H0Z" fill="#86b954"/><path d="M22 70V50l38-20 38 20v20Z" fill="#fff8e8" stroke="#6b4527" stroke-width="2.5"/><path d="M22 50l38-20 38 20q-38 10-76 0Z" fill="#eadbb8" stroke="#6b4527" stroke-width="2.5"/><path d="M22 58q38 8 76 0" stroke="#2458a6" stroke-width="3" fill="none"/><path d="M53 70V56h14v14Z" fill="#c4502f" stroke="#5a1f10" stroke-width="2"/><circle cx="60" cy="24" r="5" fill="#eee" class="smoke"/></svg>';
  const st = S.used && n >= 14 ? '✅ Бүрэн давсан' : n ? `🏠 ${n}/14 бэлэн · 🪙 ${c} зоос` : 'Шинэ';
  return `<a class="ger-card" href="#game/ger">${mini}<span class="gc-b"><span>🏇 Үгийн уралдаанд түрүүлж, зоосоороо хана, тооно, унь, эд хогшлоо аваарай.</span><em>${st}</em></span><span class="btn">${n ? 'Үргэлжлүүлэх' : 'Тоглох'} ›</span></a>`;
}

/* ---------- 01 Өдрийн үг ---------- */
function dailyIds() { try { return dailyWords().map((w) => exprId(w.t)).filter(Boolean); } catch { return []; } }
function daily() {
  G.tab = 'daily';
  const words = dailyWords(); const g = game(); let d = dState();
  if (!d) d = g.daily = { d: today(), qDone: false, right: 0, sent: false, text: '', word: words[0].t, fin: false };
  const typeLab = { rare: 'Ховор үг', helts: 'Хэлц үг', zuir: 'Зүйр үг' };
  const cards = words.map((w) => `<div class="dw dw-${w.type}"><small>${typeLab[w.type]}${w.cat ? ' · ' + catOf(w.cat).ic + ' ' + esc(catOf(w.cat).name) : ''}</small><b>${esc(w.t)}</b>${d.qDone ? `<p>${esc(w.m)}</p>${w.ex ? `<p class="dw-ex">${esc(w.ex)}</p>` : ''}` : '<p class="mute">Утгыг нь таагаад үзээрэй</p>'}</div>`).join('');
  const step = (n, done, t) => `<li class="${done ? 'done' : ''}"><i>${done ? '✓' : n}</i>${t}</li>`;
  body().innerHTML = `${hero(true)}
<div class="gm-sec"><h2 class="gm-h">📘 01 · Өдрийн үг <small>${new Date().toLocaleDateString('mn-MN')}</small></h2>
<ol class="dsteps">${step(1, d.qDone, 'Утгыг таах, зөв хэрэглээг сонгох (8 асуулт)')}${step(2, d.sent, 'Өөрөө өгүүлбэр зохиох')}${step(3, d.used, 'Чатад эсвэл пост-доо хэрэглэх')}</ol>
<div class="dwords">${cards}</div>
${!d.qDone ? '<div class="gm-go"><button type="button" class="btn" data-g="dq">Эхлэх · 8 асуулт</button></div>' : ''}
${d.qDone && !d.sent ? `<div class="dsent"><label for="dsW">Аль үгээр өгүүлбэр зохиох вэ?</label>
<select id="dsW">${words.map((w) => `<option${w.t === d.word ? ' selected' : ''}>${esc(w.t)}</option>`).join('')}</select>
<textarea id="dsT" rows="3" maxlength="240" placeholder="Жишээ нь: ${esc(words[0].ex || 'Тэр ханцуй шамлан ажиллалаа.')}"></textarea>
<button type="button" class="btn" data-g="dsent">Шалгах</button><p class="mute" id="dsMsg"></p></div>` : ''}
${d.sent ? `<div class="dsent done"><p class="mute">Таны өгүүлбэр:</p><blockquote>${esc(d.text)}</blockquote>
<div class="row"><button type="button" class="pill hot" data-g="dchat">💬 Найздаа илгээх</button><button type="button" class="pill" data-g="dpost">📝 Пост болгох</button><button type="button" class="pill" data-g="dcopy">Хуулах</button></div></div>` : ''}
${d.fin ? `<div class="gm-done"><img src="${bm('cheer')}" alt="" width="70" height="70"><p><b>Өнөөдрийн даалгавар биеллээ!</b><br>Маргааш 4 шинэ үг гарна. ${g.dstreak > 1 ? `🔥 ${g.dstreak} өдөр дараалан` : ''}</p></div>` : ''}
</div>`;
}
function dailyRound() {
  const qs = dailyQuestions(dailyWords());
  runRound({ el: body(), title: '📘 Өдрийн үг', qs,
    onAnswer: (q, ok) => (ok && !dState()?.qDone ? addPoints('learn', PTS.dRight) : 0),
    onEnd: (r) => { const d = dState(); if (d && !d.qDone) { d.qDone = true; d.right = r.right; saveGame(); } toast(`${r.right}/${r.n} зөв · +${r.pts} суралцах оноо`); daily(); },
    onQuit: () => daily(), endLabel: 'Өгүүлбэр зохих ›' });
}
function dailyFinish() {
  const g = game(); const d = dState(); if (!d || d.fin || !d.qDone || !d.sent) return 0;
  d.fin = true;
  const y = new Date(Date.now() + 8 * 36e5 - 864e5).toISOString().slice(0, 10);
  g.dstreak = g.dlast === y ? g.dstreak + 1 : 1; g.dlast = today();
  const bonus = PTS.dDone + Math.min(PTS.dStreakMax, (g.dstreak - 1) * PTS.dStreak);
  addPoints('learn', bonus); toast(`🎉 Өдрийн үг биеллээ · +${bonus} суралцах оноо`);
  return bonus;
}
function checkSentence() {
  const d = dState(); const word = $('#dsW').value; const text = $('#dsT').value.trim();
  const msg = (t) => { $('#dsMsg').textContent = t; };
  const it = dailyWords().find((w) => w.t === word);
  if (text.split(/\s+/).filter(Boolean).length < 3) return msg('Дор хаяж 3 үгтэй өгүүлбэр бичээрэй.');
  if (!sentenceHas(text, word)) return msg(`Өгүүлбэрт «${word}» гэсэн үг (нөхцөл залгавартай ч болно) орох ёстой.`);
  if (it?.ex && text.replace(/\s+/g, ' ').toLowerCase() === it.ex.toLowerCase()) return msg('Жишээг хуулалгүй өөрийн өгүүлбэрийг бичээрэй 🙂');
  d.sent = true; d.text = text; d.word = word; saveGame();
  addPoints('learn', PTS.dSentence); toast(`Сайхан өгүүлбэр! +${PTS.dSentence} суралцах оноо`);
  dailyFinish(); daily();
}

/* ---------- 02 Үгийн сорил ---------- */
function quizHome() {
  G.tab = 'quiz';
  const n = (c) => D.g.items.filter((x) => c === 'all' || x.cat === c).length;
  body().innerHTML = `${hero(true)}
<div class="gm-sec"><h2 class="gm-h">🧠 02 · Үгийн сорил</h2>
<div class="gm-modes" role="radiogroup" aria-label="Сорилын төрөл">${QUIZ_MODES.map((m) => `<button type="button" class="gm-mode" role="radio" aria-checked="${G.mode === m.id}" data-mode="${m.id}"><span class="gm-mi">${m.ic}</span><b>${esc(m.name)}</b><small>${esc(m.d)}</small></button>`).join('')}</div>
${G.mode === 'prov' ? `<h3 class="gm-h">Ангилал</h3><div class="gm-cats" role="radiogroup" aria-label="Ангилал">
  <button type="button" class="gm-cat" role="radio" data-cat="all" aria-checked="${G.cat === 'all'}"><span>🎲</span><b>Холимог</b><small>${n('all')} илэрхийлэл</small></button>
  ${D.g.cats.map((c) => `<button type="button" class="gm-cat" role="radio" data-cat="${c.id}" aria-checked="${G.cat === c.id}"><span>${c.ic}</span><b>${esc(c.name)}</b><small>${n(c.id)} илэрхийлэл</small></button>`).join('')}</div>` : ''}
<div class="gm-go"><button type="button" class="btn" data-g="qstart">Эхлэх · 10 асуулт</button></div></div>`;
}
function quizRound() {
  const qs = quizQuestions(G.mode, G.cat, 10);
  if (!qs.length) return toast('Асуулт олдсонгүй');
  const mode = QUIZ_MODES.find((m) => m.id === G.mode);
  runRound({ el: body(), title: `🧠 ${mode.name}`, qs, onAnswer: (q, ok) => scoreAnswer(ok, q.id), onEnd: (r) => quizEnd(r), onQuit: () => quizHome() });
}
function quizEnd(r) {
  const bonus = scoreRound(r.right, r.n); r.pts += bonus;
  const x = r.right / r.n;
  const [img, msg] = x === 1 ? ['cheer', 'Гайхалтай! Бүгдийг зөв!'] : x >= 0.8 ? ['cool', 'Мундаг байна!'] : x >= 0.5 ? ['wink', 'Сайн байна, улам сайжирна!'] : ['hug', 'Давтаад дахиад оролдоё!'];
  G.last = r; G.tab = 'quizEnd';
  body().innerHTML = `<div class="gm-end">
<img class="gm-end-img" src="${bm(img)}" alt="" width="120" height="120"><h2>${esc(msg)}</h2>
<p class="gm-big"><b>${r.right}</b>/${r.n} зөв</p>
<div class="gm-chips"><span>🧠 +${r.pts} мэдлэгийн оноо</span>${bonus ? `<span>🎁 +${bonus} шагнал</span>` : ''}</div>
<div class="gm-acts"><button type="button" class="btn" data-g="qstart">Дахин тоглох</button><button type="button" class="pill" data-g="qshare">Хуваалцах</button><a class="pill" href="#game/quiz">Төрөл солих</a><a class="pill" href="#game/board">🏆 Тэргүүлэгчид</a></div>
${r.miss.length ? `<h3 class="gm-h">Давтах нь (${r.miss.length})</h3><ul class="gm-miss">${r.miss.map((q) => `<li><b>${esc(q.prompt)}</b><span>Зөв хариулт: ${esc(q.ok)}</span></li>`).join('')}</ul>` : ''}
${uidNow() ? '' : '<p class="gm-note">Нэвтэрвэл оноо тань хадгалагдаж, тэргүүлэгчдийн жагсаалтад орно.</p>'}</div>`;
  window.scrollTo({ top: 0 });
}
function shareText(text, st) {
  if (uidNow() && G.ctx.shareCard) G.ctx.shareCard({ text, st });
  else if (canShare) share(text); else copy(text, 'Хуулагдлаа — найздаа илгээгээрэй');
}

/* ---------- 04 Үгийн хэрэглээ: өдрийн даалгавар ---------- */
const MISSIONS = [
  { id: 'daily', ic: '📘', t: 'Өнөөдрийн шинэ үгсээс нэгийг чатад хэрэглэ', go: '#chat', test: ({ found, where }) => where === 'chat' && found.some((f) => dailyIds().includes(f.id)) },
  { id: 'idiom', ic: '💬', t: 'Найзтайгаа ярихдаа хэлц үг хэрэглэ', go: '#chat', test: ({ found, where }) => where === 'chat' && found.some((f) => f.type === 'idiom') },
  { id: 'prov', ic: '📜', t: 'Чатад зүйр үг илгээ', go: '#chat', test: ({ found, where }) => where === 'chat' && found.some((f) => f.type === 'prov') },
  { id: 'rare', ic: '💎', t: 'Ховор үгийг чатад хэрэглэ', go: '#chat', test: ({ found, where }) => where === 'chat' && found.some((f) => f.type === 'rare') },
  { id: 'post', ic: '📝', t: 'Ховор үг, хэлц үг эсвэл зүйр үгтэй пост бич', go: '#feed', test: ({ where }) => where === 'post' },
  { id: 'story', ic: '📸', t: 'Зүйр үг эсвэл хэлц үгтэй story оруул', go: '#feed', test: ({ found, where }) => where === 'story' && found.some((f) => f.type !== 'rare') },
  { id: 'three', ic: '🎯', t: 'Өнөөдөр 3 өөр илэрхийлэл хэрэглэ', go: '#chat', test: () => game().today.length >= 3 },
  { id: 'new', ic: '🌱', t: 'Үгийн сандаа 1 шинэ үг нэм', go: '#chat', test: ({ fresh }) => fresh.length > 0 },
];
function pickMissions() { const r = rng(dayNo * 31 + 5); return ['daily', ...shuffleR(MISSIONS.slice(1).map((m) => m.id), r).slice(0, 2)]; }
function onUse(ev) {
  if (!uidNow()) return 0;
  const d = dState(); if (d && !d.used && ev.found.some((f) => dailyIds().includes(f.id))) { d.used = true; saveGame(); }
  let gx = 0; if (D.g) gx = gerTaskCheck(ev.found, exprId); else loadGame().then(() => gerTaskCheck(ev.found, exprId)).catch(() => {});
  const ms = mState(); let add = 0;
  for (const id of ms.ids) {
    if (ms.done.includes(id)) continue;
    const m = MISSIONS.find((x) => x.id === id); if (m?.test(ev)) { ms.done.push(id); add += addPoints('use', PTS.mission); }
  }
  if (add && ms.done.length === ms.ids.length) add += addPoints('use', PTS.missionsAll);
  add += gx;
  if (add) { saveGame(); setTimeout(() => toast(ms.done.length === ms.ids.length ? '🎉 Өнөөдрийн бүх даалгавар биеллээ!' : '✅ Даалгавар биеллээ!'), 2000); }
  return add;
}
function mission() {
  G.tab = 'mission';
  if (!uidNow()) {
    body().innerHTML = `${hero(true)}<div class="gm-sec"><h2 class="gm-h">💬 04 · Үгийн хэрэглээ</h2><div class="lb-empty"><img src="${bm('phone')}" alt="" width="90" height="90"><p>Сурсан үгээ чат, пост, story-доо хэрэглэж оноо авахын тулд нэвтэрнэ үү.</p><a class="btn" href="#me">Нэвтрэх</a></div></div>`;
    return;
  }
  const ms = mState(); const g = game();
  const words = dailyWords(); const X = pools();
  const used = new Set(g.vocab);
  const sugg = [...words, ...shuffleR(X.expr.filter((x) => x.type === 'helts'), rng(dayNo)).slice(0, 3)].filter((w) => !used.has(exprId(w.t))).slice(0, 6);
  const labels = vocabLabels(g.vocab);
  body().innerHTML = `${hero(true)}
<div class="gm-sec"><h2 class="gm-h">💬 04 · Үгийн хэрэглээ</h2>
<p class="mute">Ховор үг, хэлц үг, зүйр үгийг жинхэнэ яриандаа хэрэглэх нь хамгийн сайн суралцах арга. Чат, пост, story-д хэрэглэх бүрт апп өөрөө таниад оноо өгнө.</p>
<ul class="missions">${ms.ids.map((id) => { const m = MISSIONS.find((x) => x.id === id); const done = ms.done.includes(id); return `<li class="${done ? 'done' : ''}"><span class="mi-ic">${done ? '✅' : m.ic}</span><span class="mi-t">${esc(m.t)}<small>+${PTS.mission} хэрэглээний оноо</small></span>${done ? '<b class="mi-ok">Биелсэн</b>' : `<a class="pill hot" href="${m.go}">Хийх ›</a>`}</li>`; }).join('')}</ul>
<p class="mute">Бүгдийг биелүүлбэл нэмэлт +${PTS.missionsAll}. Даалгавар өдөр бүр шинэчлэгдэнэ.</p>
${sugg.length ? `<h3 class="gm-h">Хэрэглэж үзэх үгс</h3><div class="sugg">${sugg.map((w) => `<button type="button" class="sg" data-copy="${esc(w.t)}"><b>${esc(w.t)}</b><small>${esc(w.m)}</small></button>`).join('')}</div><p class="mute">Дээр нь дарвал хуулна — чатдаа буулгаад өгүүлбэр болгоорой.</p>` : ''}
<h3 class="gm-h">Миний үгийн сан (${g.vocab.length})</h3>
${labels.length ? `<div class="vocab">${labels.map((l) => `<span class="vc vc-${l.type}" title="${esc(l.g || '')}">${esc(l.label)}</span>`).join('')}</div>` : '<p class="mute">Чатад хэрэглэсэн үгс энд цугларна.</p>'}
</div>`;
}
function vocabLabels(ids) {
  const set = new Set(ids); const X = pools(); const out = [];
  const seen = new Set();
  for (const w of [...X.rare, ...X.expr]) { const id = exprId(w.t); if (id && set.has(id) && !seen.has(id)) { seen.add(id); out.push({ label: w.t, g: w.m, type: w.type }); } }
  return out.slice(0, 300);
}

/* ---------- тэргүүлэгчид ---------- */
const SORTS = [
  { id: 'week', name: '7 хоног', unit: 'оноо', v: (r) => r.week_points },
  { id: 'points', name: 'Нийт', unit: 'оноо', v: (r) => r.points },
  { id: 'learn', name: '📘 Суралцах', unit: 'оноо', v: (r) => r.learn },
  { id: 'know', name: '🧠 Мэдлэг', unit: 'оноо', v: (r) => r.know },
  { id: 'battle', name: '⚔️ Өрсөлдөөн', unit: 'оноо', v: (r) => r.battle },
  { id: 'use', name: '💬 Хэрэглээ', unit: 'оноо', v: (r) => r.use_pts },
  { id: 'vocab', name: '📚 Үгийн сан', unit: 'үг', v: (r) => r.vocab },
];
async function board() {
  G.tab = 'board';
  const S = SORTS.find((s) => s.id === G.sort);
  const head = `${hero()}${seg()}<div class="lb-ctl">
<div class="chips" role="group" aria-label="Хэнтэй">${[['all', 'Бүгд'], ['friends', 'Найзууд']].map(([k, n]) => `<button type="button" class="cat" data-scope="${k}" aria-pressed="${G.scope === k}">${n}</button>`).join('')}</div>
<div class="chips scroll" role="group" aria-label="Эрэмбэ">${SORTS.map((s) => `<button type="button" class="cat" data-sort="${s.id}" aria-pressed="${G.sort === s.id}">${s.name}</button>`).join('')}</div></div>`;
  if (!uidNow()) { body().innerHTML = head + `<div class="lb-empty"><img src="${bm('sign')}" alt="" width="90" height="90"><p>Тэргүүлэгчдийн жагсаалтыг харах, өөрөө орохын тулд нэвтэрнэ үү.</p><a class="btn" href="#me">Нэвтрэх</a></div>`; return; }
  body().innerHTML = head + '<p class="t-hint">Ачаалж байна…</p>';
  syncSoon(0);
  let rows = [];
  try { rows = await G.ctx.api.leaderboard(G.scope, G.sort); } catch { body().innerHTML = head + '<p class="t-hint">Жагсаалт ачаалж чадсангүй. Supabase дээр schema.sql-ийг дахин ажиллуулсан эсэхээ шалгана уу.</p>'; return; }
  if (G.tab !== 'board') return;
  const me = rows.find((r) => r.is_me);
  const name = (r) => esc(r.display_name || r.username);
  const badges = (r) => [r.top_week ? '👑' : '', ...['learn', 'know', 'battle', 'use'].filter((k) => r['top_' + k]).map((k) => `<span class="kb" title="${esc(KIND_BADGE[k])}">${K[k].ic}</span>`)].join('');
  const strong = (r) => { const e = [['learn', r.learn], ['know', r.know], ['battle', r.battle], ['use', r.use_pts]].sort((a, b) => b[1] - a[1])[0]; return e[1] > 0 ? `${K[e[0]].ic} ${K[e[0]].name}` : ''; };
  const visible = rows.filter((r) => !(r.is_me && r.hidden));
  const top = visible.filter((r) => r.rnk <= 3).slice(0, 3);
  const podium = top.length ? `<div class="podium">${[1, 0, 2].map((k) => top[k]).filter(Boolean).map((r) => `<div class="pd pd${Math.min(r.rnk, 3)}${r.is_me ? ' me' : ''}">
<span class="pd-medal">${['🥇', '🥈', '🥉'][r.rnk - 1] || ''}</span>${r.top_week ? '<span class="pd-crown">👑</span>' : ''}<span class="pd-av">${avatar(r.avatar)}</span>
<b>${name(r)}</b><small>${titleOf(r.vocab).ic} ${esc(titleOf(r.vocab).name)}</small><span class="pd-v">${S.v(r)} ${S.unit}</span><span class="pd-b">${badges(r)}</span><i class="pd-step">${r.rnk}</i></div>`).join('')}</div>` : '';
  const rest = rows.filter((r) => !top.includes(r));
  const list = rest.length ? `<ol class="lb-list">${rest.map((r) => `<li class="${r.is_me ? 'me' : ''}"><span class="lb-r">${r.is_me && r.hidden ? '—' : r.rnk}</span><span class="lb-av">${avatar(r.avatar)}</span><span class="lb-n"><b>${name(r)}${r.is_me ? ' (та)' : ''} ${badges(r)}</b><small>${titleOf(r.vocab).ic} ${esc(titleOf(r.vocab).name)}${strong(r) ? ' · давуу тал: ' + strong(r) : ''}${r.is_me && r.hidden ? ' · нуусан' : ''}</small></span><span class="lb-v">${S.v(r)}<small>${S.unit}</small></span></li>`).join('')}</ol>` : '';
  const empty = !visible.some((r) => S.v(r) > 0) ? `<div class="lb-empty"><img src="${bm('hello')}" alt="" width="80" height="80"><p>${G.scope === 'friends' ? 'Найзууд тань хараахан оноо аваагүй байна. Тулаанд урьж өрсөлдөөрэй!' : 'Одоохондоо хоосон байна — эхний тэргүүлэгч нь та болоорой!'}</p><a class="btn" href="#game">Тоглох</a></div>` : '';
  body().innerHTML = head + `<div class="lb">${empty || podium + list}</div>
<div class="lb-legend">${['learn', 'know', 'battle', 'use'].map((k) => `<span>${esc(KIND_BADGE[k])}</span>`).join('')}<span>👑 7 хоногийн тэргүүлэгч</span></div>
${me ? `<div class="lb-me"><span>Таны байр: <b>${me.hidden ? '—' : '#' + me.rnk}</b> · ${S.v(me)} ${S.unit}</span>
<label class="sw"><input type="checkbox" id="lbHide" ${me.hidden ? 'checked' : ''}> Намайг жагсаалтад бүү харуул</label></div>` : '<p class="mute lb-note">Тоглож эсвэл чатад шинэ үг хэрэглэж оноо аваад жагсаалтад ороорой.</p>'}
<p class="mute lb-note">Жагсаалтад таны нэр, хэрэглэгчийн нэр, аватар, оноо, үгийн сангийн тоо харагдана. Хаасан хүмүүс бие биеэ харахгүй.</p>`;
}

/* ---------- чиглүүлэлт ---------- */
export async function gameShow(arg) {
  try { await loadGame(); } catch { body().innerHTML = '<p class="t-hint">Тоглоом ачаалж чадсангүй. Хуудсаа дахин ачаална уу.</p>'; return; }
  const [sub, id] = String(arg || '').split('/');
  if (roundActive() && ['daily', 'quiz', 'battle'].includes(G.tab) && sub === G.tab) return; // явж буй тойргийг бүү эвд
  stopRound();
  if (sub === 'daily') return daily();
  if (sub === 'quiz') return quizHome();
  if (sub === 'mission') return mission();
  if (sub === 'ger') { G.tab = 'ger'; return gerShow(body(), G.ctx, id); }
  if (sub === 'board') return board();
  if (sub === 'battle') { G.tab = 'battle'; return battleShow(id || null, { el: body(), hero: () => hero(true) }); }
  return hub();
}
export function initGame(ctx) {
  G.ctx = ctx; initRound(); initBattle(ctx); onUsage(onUse);
  const el = body();
  el.addEventListener('click', (e) => {
    const t = e.target;
    const md = t.closest('[data-mode]'); if (md) { G.mode = md.dataset.mode; if (G.mode !== 'prov') G.cat = 'all'; quizHome(); return; }
    const ct = t.closest('[data-cat]'); if (ct) { G.cat = ct.dataset.cat; quizHome(); return; }
    const sc = t.closest('[data-scope]'); if (sc) { G.scope = sc.dataset.scope; board(); return; }
    const so = t.closest('[data-sort]'); if (so) { G.sort = so.dataset.sort; board(); return; }
    const cp = t.closest('[data-copy]'); if (cp) { copy(cp.dataset.copy, `«${cp.dataset.copy}» хуулагдлаа`); return; }
    const a = t.closest('[data-g]')?.dataset.g; if (!a) return;
    if (a === 'dq') dailyRound();
    if (a === 'dsent') checkSentence();
    if (a === 'dcopy') copy(dState()?.text || '');
    if (a === 'dchat') { const tx = dState()?.text; if (tx) { if (uidNow()) G.ctx.shareText(tx); else copy(tx, 'Хуулагдлаа — найздаа илгээгээрэй'); } }
    if (a === 'dpost') { const tx = dState()?.text; if (!tx) return; if (!uidNow()) return toast('Пост бичихийн тулд нэвтэрнэ үү'); if (!confirm('Энэ өгүүлбэрийг найзууддаа харагдах пост болгох уу?')) return; G.ctx.post(tx).then((okp) => { if (okp) daily(); }); }
    if (a === 'qstart') quizRound();
    if (a === 'qshare') { const r = G.last; const m = myStats(); shareText(`Mongol Mood «Үгийн сорил»-д ${r.right}/${r.n} зөв хариуллаа! ${m.t.ic} ${m.t.name} · үгийн сан ${m.vocab}. Чи хэдийг таах бол?`, r.right === r.n ? 'mn-cheer' : 'mn-cool'); }
  });
  el.addEventListener('change', async (e) => {
    if (e.target.id === 'dsW') { const d = dState(); if (d) { d.word = e.target.value; saveGame(); } return; }
    if (e.target.id !== 'lbHide') return;
    try { await G.ctx.api.setScoreHidden(e.target.checked); toast(e.target.checked ? 'Жагсаалтаас нуулаа' : 'Жагсаалтад харагдана'); board(); } catch { toast('Хадгалж чадсангүй'); e.target.checked = !e.target.checked; }
  });
  onScore(() => { if (G.tab === 'hub' && !$('#v-game').hidden) hub(); });
}
export { scoreUsage, findExpressions };
