// Үгсийн сан
import { $, esc, pick, dayNo, st, copy, canShare, share, saveFav, toast, norm, STICKERS, stickerSvg } from './core.js';
let L = { cat: 'all', onSend: null };

function card(p) {
  const fav = st.fav.has(p.id), uses = st.use.phrase[p.id];
  return `<article class="bl" id="p-${p.id}"><div class="k"><span>${esc(st.catLabel[p.cat])}</span><em class="${p.src}">${esc(st.src[p.src])}</em></div>
<b>${esc(p.mn)}</b><span class="en">${esc(p.en)}</span><span class="w">${esc(p.use)}</span>
${p.reply ? `<span class="rp"><i>Хариу:</i> ${esc(p.reply)}</span>` : ''}
${p.origin ? `<details><summary>Гарал үүсэл</summary>${esc(p.origin)}</details>` : ''}
${uses ? `<span class="used">Та ${uses} удаа хэрэглэсэн</span>` : ''}
<div class="act"><button data-a="copy" data-id="${p.id}">Хуулах</button>${canShare ? `<button data-a="share" data-id="${p.id}">Хуваалцах</button>` : ''}<button data-a="send" data-id="${p.id}">Чатад</button>
<button class="fav" data-a="fav" data-id="${p.id}" aria-pressed="${fav}" aria-label="${fav ? 'Дуртайгаас хасах' : 'Дуртайд нэмэх'}">♥</button></div></article>`;
}
function drawCats() {
  const cnt = {}; st.P.forEach((p) => { cnt[p.cat] = (cnt[p.cat] || 0) + 1; });
  const used = st.P.filter((p) => st.use.phrase[p.id]).length;
  $('#cats').innerHTML = [['all', 'Бүгд', st.P.length], ['fav', '♥ Дуртай', st.fav.size], ...(used ? [['top', '★ Миний их хэрэглэдэг', used]] : []), ...st.cats.map((c) => [c.id, c.label, cnt[c.id] || 0])]
    .map(([k, n, c]) => `<button data-c="${k}" aria-pressed="${k === L.cat}">${esc(n)}<i>${c}</i></button>`).join('');
}
function drawCards() {
  const q = norm($('#find').value);
  let list = st.P.filter((p) => (L.cat === 'all' || (L.cat === 'fav' ? st.fav.has(p.id) : L.cat === 'top' ? st.use.phrase[p.id] : p.cat === L.cat)) && (!q || p._h.includes(q)));
  if (L.cat === 'top') list = list.sort((a, b) => st.use.phrase[b.id] - st.use.phrase[a.id]);
  $('#count').textContent = list.length ? `${list.length} хэллэг` : '';
  $('#cards').innerHTML = list.length ? list.map(card).join('') :
    `<p class="empty">${L.cat === 'fav' && !q ? 'Дуртай хэллэг алга байна. Картан дээрх ♥ товчийг дарж нэмээрэй.' : 'Олдсонгүй. Өөр үгээр хайгаад үзээрэй — латин үсгээр ч болно.'}</p>`;
}
function drawDayProv() {
  const prov = st.P.filter((p) => p.cat === 'prov'); const p = prov[dayNo % prov.length];
  $('#dayProv').innerHTML = `<svg class="pat" viewBox="-60 -60 120 120" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="5"><rect x="-30" y="-30" width="60" height="60" rx="6" transform="rotate(45)"/><path d="M-10 -30V30M10 -30V30M-30 -10H30M-30 10H30" transform="rotate(45)"/></g></svg>
<div><small>Өнөөдрийн зүйр үг</small><b>${esc(p.mn)}</b><span>${esc(p.en)}</span><p>${esc(p.use)}</p></div>
<div class="row"><button class="pill" data-a="copy" data-id="${p.id}">Хуулах</button><button class="pill" data-a="send" data-id="${p.id}">Чатад илгээх</button></div>`;
}
// бүх хэрэглэгчийн дунд түгээмэл
export function drawTrending(rows, el = $('#libTrend')) {
  const items = (rows || []).map((r) => r.kind === 'phrase' ? st.byId[r.item_id] && { k: 'p', id: r.item_id, t: st.byId[r.item_id].mn, n: r.total } : STICKERS[r.item_id] && { k: 's', id: r.item_id, n: r.total }).filter(Boolean).slice(0, 10);
  if (!el) return;
  el.hidden = !items.length;
  el.innerHTML = items.length ? `<small>🔥 Энэ долоо хоногт түгээмэл</small><div class="tr-row">${items.map((x) => x.k === 'p' ? `<button class="tr" data-a="send" data-id="${x.id}">${esc(x.t)}<i>${x.n}</i></button>` : `<span class="tr s" title="${esc(STICKERS[x.id].label)}">${stickerSvg(x.id, false)}<i>${x.n}</i></span>`).join('')}</div>` : '';
}
function act(e) {
  const b = e.target.closest('button[data-a]'); if (!b) return;
  const p = st.byId[b.dataset.id];
  if (b.dataset.a === 'copy') copy(p.mn);
  else if (b.dataset.a === 'share') share(p.mn + (p.en ? `\n(${p.en})` : '') + '\n— Mongol Mood');
  else if (b.dataset.a === 'send') L.onSend?.({ phrase: p });
  else if (b.dataset.a === 'fav') {
    st.fav.has(p.id) ? st.fav.delete(p.id) : st.fav.add(p.id); saveFav();
    const on = st.fav.has(p.id); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Дуртайгаас хасах' : 'Дуртайд нэмэх');
    toast(on ? 'Дуртайд нэмэгдлээ' : 'Дуртайгаас хасагдлаа'); drawCats(); if (L.cat === 'fav') drawCards();
  }
}
export function refreshLib() { drawCats(); drawCards(); }
export function initLib(onSend) {
  L.onSend = onSend;
  $('#sanLead').textContent = `${st.P.length} монгол ерөөл, мэндчилгээ, зүйр үг — хэзээ хэлэх, англиар ямар утгатай, хаанаас гаралтай.`;
  $('#dayProv').insertAdjacentHTML('afterend', '<div class="trend" id="libTrend" hidden></div>');
  drawCats(); drawCards(); drawDayProv();
  $('#cats').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; L.cat = b.dataset.c; drawCats(); drawCards(); });
  $('#find').addEventListener('input', () => { if (L.cat !== 'all' && $('#find').value) { L.cat = 'all'; drawCats(); } drawCards(); });
  $('#cards').addEventListener('click', act); $('#dayProv').addEventListener('click', act); $('#libTrend').addEventListener('click', act);
  $('#rand').addEventListener('click', () => {
    L.cat = 'all'; $('#find').value = ''; drawCats(); drawCards();
    const p = pick(st.P), el = document.getElementById('p-' + p.id);
    el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  });
}
