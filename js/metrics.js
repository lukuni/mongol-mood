// Туршилтын үзүүлэлт: хэрэглэгчийн туршилтын үед апп хэр ашиглагдаж байгааг тоолно.
// Төхөөрөмж дээр хадгалж, нэвтэрсэн бол Supabase-д (зөвхөн өөрөө, админ нийлбэрээр) хадгална.
import { $, esc, copy, toast } from './core.js';

const KEY = (u) => 'mm-metrics-' + (u || 'guest');
const today = () => new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10); // Улаанбаатарын цагаар
const blank = () => ({ v: 1, sent: 0, shown: 0, picked: 0, pickedSent: 0, stickers: 0, emoji: 0, shares: 0, wod: 0, saved: [], quiz: { n: 0, u: 0, r: 0 }, days: [], g: blankG() });
export const blankG = () => ({ pts: 0, p: { learn: 0, know: 0, battle: 0, use: 0 }, vocab: [], won: [], games: 0, right: 0, asked: 0, best: 0, streak: 0, day: '', dayChat: 0, today: [], daily: null, dstreak: 0, dlast: '', mis: null, bAw: [], bot: { d: '', n: 0 } });
const X = { api: null, uid: null, m: blank(), t: null, pending: false };

function load(u) { try { const m = { ...blank(), ...JSON.parse(localStorage.getItem(KEY(u)) || '{}') }; m.g = { ...blankG(), ...(m.g || {}) }; m.g.p = { ...blankG().p, ...(m.g.p || {}) }; return m; } catch { return blank(); } }
function persist() {
  try { localStorage.setItem(KEY(X.uid), JSON.stringify(X.m)); } catch {}
  if (X.uid && X.api) { clearTimeout(X.t); X.t = setTimeout(() => X.api.saveMetrics(X.m).catch(() => {}), 3000); }
}
function touchDay() { const d = today(); if (!X.m.days.includes(d)) { X.m.days.push(d); X.m.days = X.m.days.slice(-366); } }
// хоёр төхөөрөмжийн тоог нэгтгэх: тоо бүрийн их нь, жагсаалтын нэгдэл
function merge(a, b) {
  if (!b) return a; const r = blank();
  for (const k of ['sent', 'shown', 'picked', 'pickedSent', 'stickers', 'emoji', 'shares', 'wod']) r[k] = Math.max(a[k] || 0, b[k] || 0);
  for (const k of ['n', 'u', 'r']) r.quiz[k] = Math.max(a.quiz?.[k] || 0, b.quiz?.[k] || 0);
  r.saved = [...new Set([...(b.saved || []), ...(a.saved || [])])].slice(0, 500);
  r.days = [...new Set([...(b.days || []), ...(a.days || [])])].sort().slice(-366);
  const ga = { ...blankG(), ...(a.g || {}) }, gb = { ...blankG(), ...(b.g || {}) };
  for (const k of ['games', 'right', 'asked', 'best', 'streak', 'dstreak']) r.g[k] = Math.max(ga[k] || 0, gb[k] || 0);
  for (const k of ['learn', 'know', 'battle', 'use']) r.g.p[k] = Math.max(ga.p?.[k] || 0, gb.p?.[k] || 0);
  r.g.pts = Math.max(ga.pts || 0, gb.pts || 0, Object.values(r.g.p).reduce((a, b) => a + b, 0));
  r.g.dlast = ga.dlast > gb.dlast ? ga.dlast : gb.dlast;
  r.g.bAw = [...new Set([...(ga.bAw || []), ...(gb.bAw || [])])].slice(-200);
  for (const k of ['daily', 'mis', 'bot']) { const x = ga[k], y = gb[k]; r.g[k] = !x ? y : !y ? x : (y.d > x.d ? y : x); }
  r.g.today = ga.day >= gb.day ? ga.today || [] : gb.today || [];
  r.g.vocab = [...new Set([...ga.vocab, ...gb.vocab])].slice(0, 1200);
  r.g.won = [...new Set([...ga.won, ...gb.won])].slice(0, 400);
  // Монгол гэр (1-р үе): илүү ахисан хувилбарыг авна (бариа ихтэй, тэнцвэл олсон зоос ихтэй)
  { const x = ga.ger, y = gb.ger, nb = (o) => o?.built?.length || 0, ce = (o) => o?.coin?.e || 0;
    if (x || y) r.g.ger = !x ? y : !y ? x : (nb(y) > nb(x) || (nb(y) === nb(x) && ce(y) > ce(x)) ? y : x); }
  if (ga.day === gb.day) { r.g.day = ga.day; r.g.dayChat = Math.max(ga.dayChat, gb.dayChat); } else { const x = ga.day > gb.day ? ga : gb; r.g.day = x.day; r.g.dayChat = x.dayChat; }
  return r;
}

export function initMetrics(api) { X.api = api; X.m = load(null); touchDay(); persist(); }
const loginCbs = [];
export const onMetricsLogin = (f) => loginCbs.push(f);
export const game = () => X.m.g;
export const saveGame = () => { touchDay(); persist(); };
export const uidNow = () => X.uid;
export { today };
export async function metricsLogin(uid) {
  X.uid = uid; let m = merge(load(uid), load(null));
  try { m = merge(m, await X.api.myMetrics()); } catch {}
  X.m = m; touchDay(); persist();
  loginCbs.forEach((f) => { try { f(uid); } catch {} });
}
export function metricsLogout() { clearTimeout(X.t); X.uid = null; X.m = load(null); }

let pickedPending = false;
export const track = {
  shown() { X.m.shown++; touchDay(); persist(); },
  picked() { X.m.picked++; pickedPending = true; persist(); },
  sent(kind = 'text') { X.m.sent++; if (kind === 'sticker') X.m.stickers++; if (pickedPending && kind !== 'sticker') { X.m.pickedSent++; pickedPending = false; } touchDay(); persist(); },
  emoji() { X.m.emoji++; persist(); },
  share() { X.m.shares++; persist(); },
  wod() { const d = today(); if (X.m.wodDay !== d) { X.m.wodDay = d; X.m.wod++; persist(); } },
  quiz(understood, replied) { X.m.quiz.n++; if (understood) X.m.quiz.u++; if (replied) X.m.quiz.r++; touchDay(); persist(); },
};
export const saved = () => X.m.saved;
export const isSaved = (w) => X.m.saved.includes(w);
export function toggleSave(w) {
  const i = X.m.saved.indexOf(w);
  if (i >= 0) X.m.saved.splice(i, 1); else X.m.saved.unshift(w);
  persist(); return i < 0;
}
export const metrics = () => X.m;

const pct = (a, b) => (b ? Math.round((a / b) * 100) + '%' : '—');
export function statRows(m = X.m) {
  return [
    ['Илгээсэн мессеж', m.sent], ['Үгийн санал харсан', m.shown], ['Санал сонгосон', m.picked], ['Санал сонгож илгээсэн', m.pickedSent],
    ['Стикер илгээсэн', m.stickers], ['Эможи сонгосон', m.emoji], ['Хуваалцсан', m.shares], ['Өнөөдрийн үг үзсэн өдөр', m.wod],
    ['Хадгалсан үг', (m.saved || []).length], ['Сорилын асуулт', m.quiz?.n || 0],
    ['Ойлгосон', pct(m.quiz?.u || 0, m.quiz?.n || 0)], ['Зөв хариулсан', pct(m.quiz?.r || 0, m.quiz?.n || 0)], ['Ашигласан өдөр', (m.days || []).length],
    ['Тоглоомын оноо', m.g?.pts || 0], ['Суралцах оноо', m.g?.p?.learn || 0], ['Мэдлэгийн оноо', m.g?.p?.know || 0], ['Өрсөлдөөний оноо', m.g?.p?.battle || 0], ['Хэрэглээний оноо', m.g?.p?.use || 0], ['Үгийн сан (ашигласан)', (m.g?.vocab || []).length], ['Тоглосон тойрог', m.g?.games || 0], ['Тоглоомд зөв', pct(m.g?.right || 0, m.g?.asked || 0)],
  ];
}
export function statText(m = X.m, title = 'Mongol Mood — туршилтын үзүүлэлт') {
  return title + '\n' + statRows(m).map(([k, v]) => `${k}: ${v}`).join('\n');
}
export function drawStats(box) {
  box.innerHTML = statRows().map(([k, v]) => `<div class="stat"><b>${esc(String(v))}</b><small>${esc(k)}</small></div>`).join('');
}
export function copyStats() { copy(statText(), 'Үр дүн хуулагдлаа'); }

// админ: бүх хэрэглэгчийн нийлбэр
export function summarize(rows) {
  const t = blank(); t.users = rows.length; let days = 0, saved = 0;
  rows.forEach(({ data: d = {} }) => {
    for (const k of ['sent', 'shown', 'picked', 'pickedSent', 'stickers', 'emoji', 'shares', 'wod']) t[k] += d[k] || 0;
    for (const k of ['n', 'u', 'r']) t.quiz[k] += d.quiz?.[k] || 0;
    days += (d.days || []).length; saved += (d.saved || []).length;
    t.g.pts += d.g?.pts || 0; t.g.games += d.g?.games || 0; t.g.right += d.g?.right || 0; t.g.asked += d.g?.asked || 0; t.g.vocab = { length: (t.g.vocab.length || 0) + (d.g?.vocab || []).length };
  });
  t.days = { length: days }; t.saved = { length: saved };
  return t;
}
export function csv(rows) {
  const head = ['username', 'display_name', 'sent', 'shown', 'picked', 'pickedSent', 'stickers', 'emoji', 'shares', 'wod', 'saved', 'quiz_n', 'quiz_understood', 'quiz_replied', 'days', 'game_points', 'learn', 'know', 'battle', 'use', 'vocab', 'games', 'game_right', 'game_asked', 'updated_at'];
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  return [head.join(','), ...rows.map((r) => { const d = r.data || {}; return [r.username, r.display_name, d.sent, d.shown, d.picked, d.pickedSent, d.stickers, d.emoji, d.shares, d.wod, (d.saved || []).length, d.quiz?.n, d.quiz?.u, d.quiz?.r, (d.days || []).length, d.g?.pts || 0, d.g?.p?.learn || 0, d.g?.p?.know || 0, d.g?.p?.battle || 0, d.g?.p?.use || 0, (d.g?.vocab || []).length, d.g?.games || 0, d.g?.right || 0, d.g?.asked || 0, r.updated_at].map(q).join(','); })].join('\n');
}
export function toastSaved(on) { toast(on ? 'Үгийг хадгаллаа ⭐' : 'Хадгалснаас хаслаа'); }
