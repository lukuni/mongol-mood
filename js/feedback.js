// Санал хүсэлт: илгээх цонх (бүх хэрэглэгч) + ирсэн саналын жагсаалт (зөвхөн админ)
import { $, $$, esc, toast, timeAgo, avatar, openModal, closeModal, confirmBox, copy } from './core.js';
import { summarize, statRows, statText, csv } from './metrics.js';

const KINDS = [
  { id: 'idea', ic: '💡', name: 'Санал' },
  { id: 'bug', ic: '🐞', name: 'Алдаа' },
  { id: 'thanks', ic: '❤️', name: 'Талархал' },
  { id: 'other', ic: '💬', name: 'Бусад' },
];
const STATUS = { new: 'Шинэ', read: 'Уншсан', done: 'Шийдсэн' };
const F = { api: null, errText: (e) => String(e), isAdmin: false, list: [], filter: 'new' };

export function openFeedback() {
  let kind = 'idea';
  const m = openModal(`<div class="m-h"><b>💬 Санал хүсэлт</b><button class="x" data-close aria-label="Хаах">✕</button></div>
<p class="mute fb-intro">Таны бичсэнийг зөвхөн Mongol Mood-ын баг уншина. Баярлалаа! 🙏</p>
<form class="fb-form" novalidate>
  <div class="fb-kinds" role="radiogroup" aria-label="Төрөл">${KINDS.map((k) => `<button type="button" role="radio" data-k="${k.id}" aria-checked="${k.id === kind}"><span aria-hidden="true">${k.ic}</span>${k.name}</button>`).join('')}</div>
  <label class="fld"><span>Юу хэлэх вэ?</span><textarea name="msg" rows="5" maxlength="2000" required placeholder="Жишээ: Стикерт тэмээ нэмээч / Чат ачаалахгүй байна / Ерөөлийн сан их таалагдлаа"></textarea><small class="fb-cnt">0 / 2000</small></label>
  <label class="fld"><span>Холбоо барих (заавал биш)</span><input name="contact" maxlength="120" autocomplete="email" placeholder="Имэйл эсвэл утас — хариу авахыг хүсвэл"></label>
  <p class="ferr" role="alert"></p>
  <div class="row end"><button type="button" class="pill" data-close>Болих</button><button class="pill hot">Илгээх</button></div>
</form>`, { cls: 'wide' });
  const ta = m.querySelector('textarea');
  ta.addEventListener('input', () => { m.querySelector('.fb-cnt').textContent = `${ta.value.length} / 2000`; m.querySelector('.ferr').textContent = ''; });
  m.querySelector('.fb-kinds').addEventListener('click', (e) => {
    const b = e.target.closest('[data-k]'); if (!b) return; kind = b.dataset.k;
    $$('.fb-kinds [data-k]', m).forEach((x) => x.setAttribute('aria-checked', x.dataset.k === kind));
  });
  m.querySelector('form').addEventListener('submit', async (e) => {
    e.preventDefault(); const err = m.querySelector('.ferr'), btn = m.querySelector('button.hot'); err.textContent = '';
    if (ta.value.trim().length < 2) { err.textContent = 'Санал хүсэлтээ бичнэ үү.'; return ta.focus(); }
    btn.disabled = true;
    try {
      await F.api.submitFeedback({ kind, message: ta.value, contact: e.target.contact.value, page: (location.hash.replace('#', '') || 'feed').split('/')[0] });
      closeModal(); toast('Баярлалаа! Таны санал хүсэлт илгээгдлээ 🙏');
      if (F.isAdmin) refreshBadge();
    } catch (x) { err.textContent = F.errText(x); } finally { btn.disabled = false; }
  });
  setTimeout(() => ta.focus(), 50);
}

/* ---------- админ ---------- */
function card(f) {
  const k = KINDS.find((x) => x.id === f.kind) || KINDS[3];
  const who = f.author ? `<span class="av-sm">${avatar(f.author.avatar)}</span><span><b>${esc(f.author.display_name || f.author.username)}</b><small>@${esc(f.author.username)}</small></span>`
    : '<span class="av-sm anon">?</span><span><b>Нэвтрээгүй хэрэглэгч</b><small>&nbsp;</small></span>';
  return `<article class="fb card st-${f.status}" data-id="${f.id}">
<header><span class="fb-k">${k.ic} ${k.name}</span><span class="fb-st">${STATUS[f.status]}</span><small>${timeAgo(f.created_at)}${f.page ? ' · #' + esc(f.page) : ''}</small></header>
<p class="fb-msg">${esc(f.message)}</p>
<div class="fb-who">${who}${f.contact ? `<span class="fb-ct">📮 ${esc(f.contact)}</span>` : ''}</div>
<div class="row">${f.status !== 'read' ? '<button class="pill" data-s="read">Уншсан</button>' : ''}${f.status !== 'done' ? '<button class="pill hot" data-s="done">Шийдсэн</button>' : ''}${f.status !== 'new' ? '<button class="pill" data-s="new">Шинэ болгох</button>' : ''}<button class="pill danger" data-del>Устгах</button></div></article>`;
}
function draw() {
  const cnt = { all: F.list.length, new: 0, read: 0, done: 0 }; F.list.forEach((f) => cnt[f.status]++);
  $('#admFilter').innerHTML = [['new', 'Шинэ'], ['read', 'Уншсан'], ['done', 'Шийдсэн'], ['all', 'Бүгд']].map(([k, n]) => `<button data-f="${k}" aria-pressed="${k === F.filter}">${n}<i>${cnt[k]}</i></button>`).join('');
  const list = F.list.filter((f) => F.filter === 'all' || f.status === F.filter);
  $('#admList').innerHTML = list.length ? list.map(card).join('') : `<p class="empty">${F.filter === 'new' ? 'Шинэ санал хүсэлт алга 🎉' : 'Энд одоогоор юу ч алга.'}</p>`;
  setBadge(cnt.new);
}
function setBadge(n) { const b = $('#admBadge'); if (b) { b.hidden = !n; b.textContent = n; } }
async function refreshBadge() { try { const l = await F.api.listFeedback(); setBadge(l.filter((f) => f.status === 'new').length); } catch {} }
let MROWS = [];
async function adminStats() {
  try { MROWS = await F.api.allMetrics(); } catch (e) { $('#admStats').innerHTML = `<p class="empty">${esc(F.errText(e))}</p>`; return; }
  const t = summarize(MROWS);
  $('#admStUsers').textContent = `${t.users} хэрэглэгч`;
  $('#admStats').innerHTML = statRows(t).map(([k, v]) => `<div class="stat"><b>${esc(String(v))}</b><small>${esc(k)}</small></div>`).join('');
}
export async function showAdmin() {
  if (F.isAdmin) adminStats();
  if (!F.isAdmin) { $('#admList').innerHTML = '<p class="empty">Энэ хуудсыг зөвхөн админ харна.</p>'; $('#admFilter').innerHTML = ''; return; }
  $('#admList').innerHTML = '<p class="empty">Ачаалж байна…</p>';
  try { F.list = await F.api.listFeedback(); draw(); } catch (e) { $('#admList').innerHTML = `<p class="empty">${esc(F.errText(e))}</p>`; }
}
export async function checkAdmin() {
  F.isAdmin = await F.api.isAdmin().catch(() => false);
  $('#adminLink').hidden = !F.isAdmin;
  if (F.isAdmin) refreshBadge();
  return F.isAdmin;
}
export function clearAdmin() { F.isAdmin = false; F.list = []; $('#adminLink').hidden = true; setBadge(0); }

export function initFeedback({ api, errText, mode }) {
  Object.assign(F, { api, errText });
  document.addEventListener('click', (e) => { if (e.target.closest('[data-feedback]')) { e.preventDefault(); openFeedback(); } });
  if (mode === 'demo') $('#admLead').textContent = 'Демо горим: зөвхөн энэ браузераас илгээсэн саналууд харагдана. Supabase холбоход бүх хэрэглэгчийн санал энд ирнэ.';
  $('#admRefresh').addEventListener('click', showAdmin);
  $('#admStCopy').addEventListener('click', () => copy(statText(summarize(MROWS), `Mongol Mood — туршилтын нийт үзүүлэлт (${MROWS.length} хэрэглэгч)`), 'Үр дүн хуулагдлаа'));
  $('#admStCsv').addEventListener('click', () => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv(MROWS)], { type: 'text/csv;charset=utf-8' }));
    a.download = 'mongol-mood-turshilt.csv'; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  });
  $('#admFilter').addEventListener('click', (e) => { const b = e.target.closest('[data-f]'); if (b) { F.filter = b.dataset.f; draw(); } });
  $('#admList').addEventListener('click', async (e) => {
    const art = e.target.closest('.fb'); if (!art) return; const id = Number(art.dataset.id), f = F.list.find((x) => x.id === id);
    const s = e.target.closest('[data-s]');
    try {
      if (s) { await F.api.setFeedbackStatus(id, s.dataset.s); f.status = s.dataset.s; draw(); toast(STATUS[f.status] + ' гэж тэмдэглэлээ'); }
      if (e.target.closest('[data-del]') && await confirmBox('Энэ санал хүсэлтийг бүрмөсөн устгах уу?', 'Устгах', true)) { await F.api.deleteFeedback(id); F.list = F.list.filter((x) => x.id !== id); draw(); }
    } catch (x) { toast(F.errText(x)); }
  });
}
