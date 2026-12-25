// Бяцхан Монголын сорил: нэг өгүүлбэрээс 2 зүйл шалгана — (1) ойлгосон уу, (2) зөв хариулж чадах уу
import { $, esc, toast, MASCOT } from './core.js';
import { track } from './metrics.js';

const WHO = { 'Эмээ': 'grandma', 'Өвөө': 'grandpa', 'Ээж': 'heart', 'Эгч': 'lamb', 'Найз': 'wink', 'Ах': 'cool', 'Аав': 'warrior', 'Багш': 'scroll', 'Хөрш': 'cat' };
const Q = { data: null, topic: 'all', order: [], pos: 0, cur: null, step: 0, score: { n: 0, u: 0, r: 0 }, busy: false };
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const av = (who) => `<img class="sr-av" src="${who ? `/stickers/bm/${WHO[who] || 'hello'}.webp` : MASCOT}" alt="">`;

function bubble(html, cls = 'm', who = null) {
  const c = $('#srChat');
  c.insertAdjacentHTML('beforeend', `<div class="sr-b ${cls}">${cls === 'u' ? '' : av(who)}<div class="sr-t">${html}</div></div>`);
  c.lastElementChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
const later = (ms) => new Promise((r) => setTimeout(r, ms));
function opts(list, onPick) {
  const box = $('#srOpts');
  box.innerHTML = list.map((o, i) => `<button type="button" class="pill sr-o" data-i="${i}">${esc(o.t)}</button>`).join('');
  box.onclick = (e) => { const b = e.target.closest('.sr-o'); if (!b || Q.busy) return; box.onclick = null; box.innerHTML = ''; onPick(list[+b.dataset.i]); };
}
function drawTopics() {
  const t = Q.data.topics;
  $('#srTopics').innerHTML = `<button type="button" class="cat" data-t="all" aria-pressed="${Q.topic === 'all'}">🎲 Холимог</button>` +
    t.map((x) => `<button type="button" class="cat" data-t="${x.id}" aria-pressed="${Q.topic === x.id}">${x.ic} ${esc(x.name)}</button>`).join('');
}
function scoreLine() { const s = Q.score; return s.n ? `Энэ удаа: ${s.n} асуулт · ойлгосон ${s.u} · зөв хариулсан ${s.r}` : ''; }

async function ask() {
  if (Q.pos >= Q.order.length) { Q.order = shuffle(Q.order); Q.pos = 0; }
  const it = Q.cur = Q.order[Q.pos++]; Q.step = 1; Q.busy = true;
  const tp = Q.data.topics.find((t) => t.id === it.topic);
  bubble(`<small class="sr-k">${tp.ic} ${esc(tp.name)}</small>${esc(it.sit)}`);
  await later(450);
  bubble(`<b class="sr-line">«${esc(it.line)}»</b><small class="sr-who">— ${esc(it.who)}</small>`, 'e', it.who);
  await later(500);
  bubble(`<b>1.</b> ${esc(it.q1)}`); Q.busy = false;
  opts(shuffle([{ t: it.a1, ok: true }, ...it.w1.map((t) => ({ t, ok: false }))]), async (o) => {
    bubble(esc(o.t), 'u'); Q.busy = true; await later(350);
    const u = o.ok;
    bubble(u ? '✅ Зөв ойлгожээ!' : `🤔 Үгүй ээ. Утга нь: <b>${esc(it.a1)}</b>`, u ? 'm ok' : 'm no');
    await later(500);
    bubble(`<b>2.</b> ${esc(it.q2)}`); Q.busy = false;
    opts(shuffle([{ t: it.a2, ok: true }, ...it.w2.map((t) => ({ t, ok: false }))]), async (o2) => {
      bubble(esc(o2.t), 'u'); Q.busy = true; await later(350);
      const r = o2.ok;
      bubble(r ? '🎉 Яг тохирох хариулт!' : `Ингэж хариулбал илүү зохимжтой: <b>${esc(it.a2)}</b>`, r ? 'm ok' : 'm no');
      await later(300);
      bubble(`📘 ${esc(it.why)}`, 'm why');
      Q.score.n++; if (u) Q.score.u++; if (r) Q.score.r++; track.quiz(u, r);
      $('#srOpts').innerHTML = `<p class="sr-score">${esc(scoreLine())}</p><button type="button" class="pill hot" id="srNext">Дараагийн асуулт ›</button>`;
      $('#srNext').onclick = () => { $('#srOpts').innerHTML = ''; ask(); };
      Q.busy = false;
    });
  });
}
function start() {
  const items = Q.data.items.filter((x) => Q.topic === 'all' || x.topic === Q.topic);
  Q.order = shuffle(items); Q.pos = 0;
  $('#srChat').innerHTML = ''; $('#srOpts').innerHTML = '';
  bubble(Q.topic === 'all' ? 'Сайн уу! Би Бяцхан Монгол байна. Эмээ, өвөөгийн хэлдэг ерөөл, зүйр үгийг хэр ойлгодгоо шалгаад үзье. Нэг өгүүлбэр — хоёр асуулт 😊' : 'За, энэ сэдвээр сорилоо эхэлье!');
  setTimeout(ask, 500);
}
let loading = null;
export async function sorilShow() {
  if (loading) return loading;
  loading = (async () => {
    try { Q.data = await fetch('/data/quiz.json').then((r) => r.json()); } catch { toast('Сорил ачаалж чадсангүй'); loading = null; return; }
    $('#srTopics').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (!b || Q.busy) return; Q.topic = b.dataset.t; drawTopics(); start(); });
    drawTopics(); start();
  })();
  return loading;
}
