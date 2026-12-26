// Оноо 4 төрөлтэй — хүн бүр өөрийн давуу талаараа тодорно:
//   📘 Суралцах (Өдрийн үг) · 🧠 Мэдлэг (Үгийн сорил) · ⚔️ Өрсөлдөөн (Үгийн тулаан) · 💬 Хэрэглээ (чат, пост, story-д хэрэглэх)
// Үгийн сан = чат, пост, story-д бодитоор хэрэглэсэн өөр өөр ховор үг, хэлц үг, зүйр үгийн тоо.
import { st, norm, toast } from './core.js';
import { game, saveGame, today, uidNow, onMetricsLogin } from './metrics.js';

export const KINDS = [
  { id: 'learn', ic: '📘', name: 'Суралцах', game: 'Өдрийн үг' },
  { id: 'know', ic: '🧠', name: 'Мэдлэг', game: 'Үгийн сорил' },
  { id: 'battle', ic: '⚔️', name: 'Өрсөлдөөн', game: 'Үгийн тулаан' },
  { id: 'use', ic: '💬', name: 'Хэрэглээ', game: 'Үгийн хэрэглээ' },
];
export const PTS = {
  right: 10, streakStep: 2, streakMax: 10, perfect: 30, good: 15, // мэдлэг
  dRight: 10, dSentence: 20, dDone: 20, dStreak: 5, dStreakMax: 30, // суралцах
  first: 15, again: 2, useDay: 120, mission: 25, missionsAll: 25, // хэрэглээ
  win: 40, draw: 20, lose: 10, botWin: 10, botDay: 3, // өрсөлдөөн
};
export const TITLES = [
  { min: 100, name: 'Үгийн баатар', ic: '🏆' },
  { min: 30, name: 'Үгийн мэргэн', ic: '🦉' },
  { min: 10, name: 'Үгийн анчин', ic: '🏹' },
  { min: 0, name: 'Шинэхэн', ic: '🌱' },
];
// ангилал бүрийн шилдэгт өгөх тэмдэг
export const KIND_BADGE = { learn: '📘 Шилдэг суралцагч', know: '🧠 Мэдлэгийн мэргэн', battle: '⚔️ Тулааны аварга', use: '💬 Хэрэглээний манлай' };
export const titleOf = (vocab) => TITLES.find((t) => vocab >= t.min);
export const nextTitle = (vocab) => [...TITLES].reverse().find((t) => t.min > vocab) || null;

const h36 = (s) => { let h = 5381; for (const c of s) h = ((h * 33) ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
let IDX = null;
function index() {
  if (IDX) return IDX;
  const stem = (w) => (w.length > 4 ? w.slice(0, -2) : w.length > 3 ? w.slice(0, -1) : w);
  const rare = (st.words.rare || []).map((r) => { const n = norm(r.w); return { id: 'r' + h36(n), n, multi: n.includes(' '), label: r.w, g: r.g }; }).filter((r) => r.n.length >= 3);
  const idioms = (st.words.idioms || []).filter((r) => !r.z).map((r) => { const n = norm(r.t); const ws = n.split(' '); return { id: 'i' + h36(n), ws: ws.map(stem), label: r.t, g: r.m }; }).filter((r) => r.ws.length >= 2);
  const prov = st.P.filter((p) => p.cat === 'prov' && p._n.length >= 8).map((p) => ({ id: 'p' + p.id.replace(/\D/g, ''), n: p._n, pid: p.id, label: p.mn, g: p.use }));
  return (IDX = { rare, idioms, prov });
}

// текстэд орсон илэрхийллүүд (ховор үг, хэлц үг, зүйр үг)
export function findExpressions(text, phraseId = null) {
  const X = index(); const n = norm(text); if (!n) return [];
  const toks = n.split(' '); const out = new Map();
  if (phraseId) { const p = X.prov.find((x) => x.pid === phraseId); if (p) out.set(p.id, { ...p, type: 'prov' }); }
  for (const p of X.prov) if (!out.has(p.id) && n.includes(p.n)) out.set(p.id, { ...p, type: 'prov' });
  for (const r of X.idioms) {
    if (out.has(r.id)) continue;
    for (let i = 0; i + r.ws.length <= toks.length; i++) if (r.ws.every((w, k) => toks[i + k].startsWith(w))) { out.set(r.id, { ...r, type: 'idiom' }); break; }
  }
  for (const r of X.rare) {
    if (out.has(r.id)) continue;
    const hit = r.multi ? n.includes(r.n) : toks.some((t) => t === r.n || (r.n.length >= 4 && t.startsWith(r.n) && t.length <= r.n.length + 6));
    if (hit) out.set(r.id, { ...r, type: 'rare' });
  }
  return [...out.values()];
}
// нэг илэрхийллийн өөрийн id (өдрийн үг, тулааны үгийг танихад)
export const exprId = (t) => findExpressions(t)[0]?.id || null;
// өгүүлбэрт тухайн үг орсон эсэх (нөхцөл залгавартай ч таниина)
export function sentenceHas(sentence, word) {
  const id = exprId(word);
  if (id && findExpressions(sentence).some((f) => f.id === id)) return true;
  const ws = norm(word).split(' '), toks = norm(sentence).split(' ');
  const stem = (w) => (w.length > 4 ? w.slice(0, -2) : w.length > 3 ? w.slice(0, -1) : w);
  for (let i = 0; i + ws.length <= toks.length; i++) if (ws.every((w, k) => toks[i + k].startsWith(stem(w)))) return true;
  return false;
}

/* ---------- оноо нэмэх ---------- */
function add(kind, n) {
  if (!n) return 0; const g = game();
  g.p[kind] = (g.p[kind] || 0) + n; g.pts = Object.values(g.p).reduce((a, b) => a + b, 0);
  saveGame(); syncSoon(); return n;
}
export const addPoints = add;
export const kindPts = () => game().p;

// мэдлэг: сорилын нэг асуулт
export function scoreAnswer(ok, itemId) {
  const g = game(); g.asked++;
  if (!ok) { g.streak = 0; saveGame(); return 0; }
  g.right++; g.streak++;
  if (itemId && !g.won.includes(itemId)) { g.won.push(itemId); if (g.won.length > 400) g.won.shift(); }
  return add('know', PTS.right + Math.min(PTS.streakMax, (g.streak - 1) * PTS.streakStep));
}
export function scoreRound(right, total) {
  const g = game(); g.games++; g.best = Math.max(g.best, right); saveGame();
  return add('know', right === total ? PTS.perfect : right >= total * 0.8 ? PTS.good : 0);
}

/* ---------- хэрэглээ: чат, пост, story ---------- */
const TYPE_LAB = { rare: 'ховор үг', idiom: 'хэлц үг', prov: 'зүйр үг' };
let missionHook = null;
export const onUsage = (f) => { missionHook = f; };
export function scoreUsage(text, where = 'chat', phraseId = null) {
  const found = findExpressions(text, phraseId);
  const g = game(); const d = today(); if (g.day !== d) { g.day = d; g.dayChat = 0; g.today = []; }
  const fresh = found.filter((f) => !g.vocab.includes(f.id));
  fresh.forEach((f) => g.vocab.push(f.id));
  found.forEach((f) => { if (!g.today.includes(f.id)) g.today.push(f.id); });
  const again = Math.min((found.length - fresh.length) * PTS.again, Math.max(0, PTS.useDay - g.dayChat));
  g.dayChat += again;
  const n = add('use', fresh.length * PTS.first + again); if (!n) saveGame();
  const mis = (found.length && missionHook?.({ found, fresh, where, text })) || 0;
  if (fresh.length) toast(`+${n + mis} хэрэглээний оноо · Шинэ ${TYPE_LAB[fresh[0].type]}: «${fresh[0].label}» — үгийн сан ${g.vocab.length}`);
  else if (n || mis) toast(`+${n + mis} хэрэглээний оноо${found[0] ? ` · «${found[0].label}»` : ''}`);
  return { add: n + mis, found, fresh };
}

/* ---------- серверт илгээх (6 секунд тутамд, нэг удаад хязгаартай) ---------- */
let API = null, T = null, server = null, last = 0;
const cbs = new Set();
const SK = { learn: 'learn', know: 'know', battle: 'battle', use: 'use_pts' };
export const onScore = (f) => { cbs.add(f); return () => cbs.delete(f); };
export const serverScore = () => server;
export function initScore(api) { API = api; onMetricsLogin(() => { server = null; syncSoon(200); }); }
export function syncSoon(ms = 1500) {
  if (!API || !uidNow()) return;
  clearTimeout(T); T = setTimeout(sync, Math.max(ms, last + 6000 - Date.now()));
}
async function sync() {
  const g = game(); if (!uidNow()) return;
  last = Date.now();
  try {
    const r = await API.submitScore({ ...g.p }, g.vocab.length); if (!r) return;
    server = r; let ch = false;
    for (const k in SK) { const v = r[SK[k]] || 0; if (v > g.p[k]) { g.p[k] = v; ch = true; } } // өөр төхөөрөмж дээрх оноо
    if (ch) { g.pts = Object.values(g.p).reduce((a, b) => a + b, 0); saveGame(); }
    cbs.forEach((f) => f(r));
    if (Object.keys(SK).some((k) => (r[SK[k]] || 0) < g.p[k]) || r.vocab < g.vocab.length) syncSoon(6000);
  } catch { /* сүлжээгүй үед дараа дахин */ }
}

// seed-тэй санамсаргүй тоо (тулаанд хоёр тал ижил асуулт авна)
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const shuffleR = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
