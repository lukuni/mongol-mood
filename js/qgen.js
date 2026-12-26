// Тоглоомын асуулт бэлтгэгч: утга, ижил утга, эсрэг утга, зөв хэрэглээ, зүйр үг
// Бүх функц санамсаргүй тооны функц (r) авна — тулаанд хоёр тал ижил seed-ээр ижил асуулт авна.
import { st, norm, wordOfDay, dayNo } from './core.js';
import { rng, shuffleR } from './score.js';

export const D = { g: null };
let loading = null;
export function loadGame() {
  if (!loading) loading = fetch('/data/game.json').then((r) => { if (!r.ok) throw new Error('game'); return r.json(); }).then((d) => { D.g = d; return d; }).catch((e) => { loading = null; throw e; });
  return loading;
}
const cyr = (w) => /[а-яөүё]/i.test(w);
const stem = (w) => (w.length > 4 ? w.slice(0, -2) : w.length > 3 ? w.slice(0, -1) : w);
export const SITU = ['deel', 'hurim', 'tursun', 'ger', 'zam', 'tsagaan', 'surah', 'eruul']; // нөхцөл байдлын ангилал
export const catOf = (id) => D.g.cats.find((c) => c.id === id);

/* ---------- сангууд ---------- */
let P = null;
export function pools() {
  if (P) return P;
  const rare = st.words.rare.filter((r) => r.g && r.ex).map((r) => ({ key: 'r:' + r.w, t: r.w, m: r.g, type: 'rare', ex: r.ex, pos: r.pos }));
  const items = D.g.items.map((x) => ({ key: x.id, t: x.t, m: x.m, type: x.type, cat: x.cat }));
  const seen = new Set(items.filter((x) => x.type === 'helts').map((x) => norm(x.t)));
  const idioms = st.words.idioms.filter((x) => x.m && !seen.has(norm(x.t))).map((x) => ({ key: 'i:' + x.t, t: x.t, m: x.m.replace(/\s*\(.*?\)\s*$/, ''), type: 'helts' }));
  const at = (a) => (typeof a === 'string' ? a : a.t) || '';
  const syn = st.syn.filter((g) => g.type === 'syn').map((g) => ({ w: g.w.find(cyr)?.replace(/^=/, ''), alts: g.alt.map(at).filter((t) => cyr(t) && !t.includes(' ')), all: new Set([...g.w.map((w) => w.replace(/^=/, '')), ...g.alt.map(at)].map(norm)) })).filter((g) => g.w && g.alts.length);
  const blank = rare.filter((x) => findTok(x.ex, x.t) >= 0 && x.ex.split(/\s+/).length >= 4);
  return (P = { rare, items, idioms, syn, ant: D.g.ant || [], blank, expr: [...items, ...idioms] });
}
function findTok(ex, w) {
  const toks = ex.split(/(\s+)/); const s = stem(norm(w));
  return toks.findIndex((t) => norm(t).startsWith(s));
}
const pickN = (arr, n, r, not = () => false) => shuffleR(arr, r).filter((x) => !not(x)).slice(0, n);
const uniq = (a) => [...new Set(a)];

/* ---------- асуултын төрлүүд ---------- */
const LAB = { rare: 'Ховор үг', helts: 'Хэлц үг', zuir: 'Зүйр үг' };
export function qMean(it, r) {
  const pool = it.type === 'rare' ? pools().rare : pools().expr.filter((x) => x.type === it.type);
  const wrong = uniq(pickN(pool, 8, r, (x) => x.m === it.m || x.t === it.t).map((x) => x.m)).slice(0, 3);
  return { kind: 'mean', id: it.key, k: `${LAB[it.type]} · Утга`, ask: 'Утга нь аль вэ?', prompt: it.t, opts: shuffleR([it.m, ...wrong], r), ok: it.m, ex: it.ex ? `Жишээ: ${it.ex}` : '', long: true };
}
export function qWhich(it, r) {
  const pool = it.type === 'rare' ? pools().rare : pools().expr.filter((x) => x.type === it.type);
  const wrong = uniq(pickN(pool, 8, r, (x) => x.t === it.t || x.m === it.m).map((x) => x.t)).slice(0, 3);
  return { kind: 'which', id: it.key, k: `${LAB[it.type]} · Аль нь вэ?`, ask: `Аль ${LAB[it.type].toLowerCase()} ийм утгатай вэ?`, prompt: it.m, small: true, opts: shuffleR([it.t, ...wrong], r), ok: it.t, ex: `«${it.t}» — ${it.m}` };
}
export function halves(t) {
  const c = t.indexOf(',');
  if (c > 3 && c < t.length - 4) return [t.slice(0, c + 1), t.slice(c + 1).trim()];
  const w = t.split(' '); const k = Math.ceil(w.length / 2);
  return w.length >= 4 ? [w.slice(0, k).join(' '), w.slice(k).join(' ')] : null;
}
export function qHalf(it, r) {
  const [a, b] = halves(it.t);
  const wrong = uniq(pickN(pools().items.filter((x) => x.type === 'zuir'), 8, r, (x) => x.key === it.key).map((x) => halves(x.t)?.[1]).filter((x) => x && x !== b)).slice(0, 3);
  return { kind: 'half', id: it.key, k: 'Зүйр үг · Хагасыг нөх', ask: 'Зүйр үгийн үргэлжлэл аль нь вэ?', prompt: a + ' …', opts: shuffleR([b, ...wrong], r), ok: b, ex: `<b>${it.t}</b> — ${it.m}` };
}
export function qSyn(g, r) {
  const ok = g.alts[Math.floor(r() * g.alts.length)];
  // утга нь давхцаж болох бүлгийг (нийтлэг үгтэй) буруу хариултад оруулахгүй
  const others = pools().syn.filter((x) => x !== g && ![...x.all].some((w) => g.all.has(w))).flatMap((x) => x.alts).filter((t) => !g.all.has(norm(t)));
  const wrong = uniq(shuffleR(others, r)).slice(0, 3);
  return { kind: 'syn', id: 's:' + g.w, k: 'Ижил утга', ask: 'Ойролцоо утгатай үг аль нь вэ?', prompt: g.w, opts: shuffleR([ok, ...wrong], r), ok, ex: `«${g.w}» ≈ ${g.alts.join(', ')}` };
}
export function qAnt(pair, r) {
  const flip = r() < 0.5; const [a, b] = flip ? [pair[1], pair[0]] : pair;
  const others = pools().ant.filter((p) => p !== pair).flat().filter((w) => w !== a && w !== b);
  const wrong = uniq(shuffleR(others, r)).slice(0, 3);
  return { kind: 'ant', id: 'a:' + a, k: 'Эсрэг утга', ask: 'Эсрэг утгатай үг аль нь вэ?', prompt: a, opts: shuffleR([b, ...wrong], r), ok: b, ex: `${a} ↔️ ${b}` };
}
// зөв хэрэглээ: жишээ өгүүлбэрт тохирох үгийг сонгох
export function qBlank(it, r) {
  const toks = it.ex.split(/(\s+)/); const i = findTok(it.ex, it.t);
  const punct = toks[i].match(/[.,!?;:»"]+$/)?.[0] || '';
  toks[i] = '_____' + punct;
  const same = pools().rare.filter((x) => x.pos === it.pos && x.t !== it.t);
  const wrong = pickN(same.length >= 3 ? same : pools().rare, 3, r, (x) => x.t === it.t).map((x) => x.t);
  return { kind: 'use', id: it.key, k: 'Ховор үг · Зөв хэрэглээ', ask: 'Өгүүлбэрт аль үг тохирох вэ?', prompt: toks.join(''), small: true, opts: shuffleR([it.t, ...wrong], r), ok: it.t, ex: `${it.ex}<br><small>${it.t} — ${it.m}</small>` };
}
// зөв хэрэглээ: зүйр үг, хэлц үгийг аль үед хэлэх
export function qSitu(it, r) {
  const c = catOf(it.cat);
  const wrong = pickN(SITU.filter((x) => x !== it.cat), 3, r).map((x) => catOf(x).name);
  return { kind: 'situ', id: it.key, k: `${LAB[it.type]} · Хэзээ хэлэх вэ?`, ask: 'Аль үед хэлэхэд хамгийн тохиромжтой вэ?', prompt: it.t, opts: shuffleR([c.name, ...wrong], r), ok: c.name, ex: `${c.ic} ${c.name}: ${it.m}` };
}

/* ---------- Үгийн сорил: 10 асуулт ---------- */
export const QUIZ_MODES = [
  { id: 'mix', ic: '🎲', name: 'Холимог', d: 'Бүх төрлөөс' },
  { id: 'mean', ic: '🦉', name: 'Үгийн утга', d: 'Ховор үг, хэлц үгийн утга' },
  { id: 'syn', ic: '🤝', name: 'Ижил утга', d: 'Ойролцоо утгатай үг' },
  { id: 'ant', ic: '↔️', name: 'Эсрэг утга', d: 'Эсрэг утгатай үг' },
  { id: 'use', ic: '✍️', name: 'Зөв хэрэглээ', d: 'Өгүүлбэрт тохирох үг' },
  { id: 'prov', ic: '📜', name: 'Зүйр үг, хэлц үг', d: 'Утга, үргэлжлэл, ангиллаар' },
];
export function quizQuestions(mode, cat = 'all', n = 10, r = Math.random) {
  const X = pools();
  const provQ = (it) => { const f = [qMean, qWhich]; if (it.type === 'zuir' && halves(it.t)) f.push(qHalf); return f[Math.floor(r() * f.length)](it, r); };
  const gen = {
    mean: () => { const it = r() < 0.5 ? X.rare[Math.floor(r() * X.rare.length)] : X.expr[Math.floor(r() * X.expr.length)]; return r() < 0.7 ? qMean(it, r) : qWhich(it, r); },
    syn: () => qSyn(X.syn[Math.floor(r() * X.syn.length)], r),
    ant: () => qAnt(X.ant[Math.floor(r() * X.ant.length)], r),
    use: () => (r() < 0.75 ? qBlank(X.blank[Math.floor(r() * X.blank.length)], r) : qSitu(X.items.filter((x) => SITU.includes(x.cat))[Math.floor(r() * X.items.filter((x) => SITU.includes(x.cat)).length)], r)),
    prov: () => { const pool = X.items.filter((x) => cat === 'all' || x.cat === cat); return provQ(pool[Math.floor(r() * pool.length)]); },
  };
  const order = mode === 'mix' ? ['mean', 'syn', 'ant', 'use', 'prov'] : [mode];
  const out = []; const used = new Set(); let guard = 0;
  while (out.length < n && guard++ < n * 20) {
    const q = gen[order[out.length % order.length]]();
    if (q && !used.has(q.id) && q.opts.length >= 3) { used.add(q.id); out.push(q); }
  }
  return mode === 'mix' ? shuffleR(out, r) : out;
}

/* ---------- Өдрийн үг: өдөр бүр 4 шинэ үг (бүх хэрэглэгчид ижил) ---------- */
export function dailyWords(day = dayNo) {
  const X = pools(); const r = rng(day * 7919 + 17);
  const wod = wordOfDay(); const w1 = X.rare.find((x) => x.t === wod?.w) || X.rare[Math.floor(r() * X.rare.length)];
  const rest = shuffleR(X.rare.filter((x) => x !== w1), r);
  const w2 = rest[0];
  const sit = X.items.filter((x) => SITU.includes(x.cat));
  const idiom = shuffleR(sit.filter((x) => x.type === 'helts'), r)[0];
  const prov = shuffleR(sit.filter((x) => x.type === 'zuir'), r)[0];
  return [w1, w2, idiom, prov].filter(Boolean);
}
export function dailyQuestions(words, day = dayNo) {
  const r = rng(day * 104729 + 3);
  return words.flatMap((it) => [qMean(it, r), it.type === 'rare' ? (findTok(it.ex, it.t) >= 0 ? qBlank(it, r) : qWhich(it, r)) : qSitu(it, r)]);
}

/* ---------- Тулаан: 6 хурдан асуулт + 1 бүтээлч өгүүлбэр ---------- */
export function battleSet(seed) {
  const r = rng(seed);
  const qs = quizQuestions('mix', 'all', 6, r);
  const X = pools();
  const cand = [...X.rare.slice(0, 60), ...X.items.filter((x) => x.type === 'helts')];
  const word = cand[Math.floor(r() * cand.length)];
  return { qs, word };
}
