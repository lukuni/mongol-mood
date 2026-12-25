// Туршилтын үзүүлэлт: хэрэглэгчийн туршилтын үед апп хэр ашиглагдаж байгааг тоолно.
// Төхөөрөмж дээр хадгалж, нэвтэрсэн бол Supabase-д (зөвхөн өөрөө, админ нийлбэрээр) хадгална.
import { $, esc, copy, toast } from './core.js';

const KEY = (u) => 'mm-metrics-' + (u || 'guest');
const today = () => new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10); // Улаанбаатарын цагаар
const blank = () => ({ v: 1, sent: 0, shown: 0, picked: 0, pickedSent: 0, stickers: 0, emoji: 0, shares: 0, wod: 0, saved: [], quiz: { n: 0, u: 0, r: 0 }, days: [] });
const X = { api: null, uid: null, m: blank(), t: null, pending: false };

function load(u) { try { return { ...blank(), ...JSON.parse(localStorage.getItem(KEY(u)) || '{}') }; } catch { return blank(); } }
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
  return r;
}

export function initMetrics(api) { X.api = api; X.m = load(null); touchDay(); persist(); }
export async function metricsLogin(uid) {
  X.uid = uid; let m = merge(load(uid), load(null));
  try { m = merge(m, await X.api.myMetrics()); } catch {}
  X.m = m; touchDay(); persist();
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
  });
  t.days = { length: days }; t.saved = { length: saved };
  return t;
}
export function csv(rows) {
  const head = ['username', 'display_name', 'sent', 'shown', 'picked', 'pickedSent', 'stickers', 'emoji', 'shares', 'wod', 'saved', 'quiz_n', 'quiz_understood', 'quiz_replied', 'days', 'updated_at'];
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  return [head.join(','), ...rows.map((r) => { const d = r.data || {}; return [r.username, r.display_name, d.sent, d.shown, d.picked, d.pickedSent, d.stickers, d.emoji, d.shares, d.wod, (d.saved || []).length, d.quiz?.n, d.quiz?.u, d.quiz?.r, (d.days || []).length, r.updated_at].map(q).join(','); })].join('\n');
}
export function toastSaved(on) { toast(on ? 'Үгийг хадгаллаа ⭐' : 'Хадгалснаас хаслаа'); }
