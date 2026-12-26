// Нүүр: цаг агаар (+ тохирох үг), мэдээ / Хэл / Өв соёл ангилал
import { $, esc, timeAgo, openModal, toast } from './core.js';
import * as settings from './settings.js';

/* ---------- цаг агаар (Open-Meteo, түлхүүргүй) ---------- */
const WC = [[0, '☀️', 'Цэлмэг'], [2, '⛅️', 'Багавтар үүлтэй'], [3, '☁️', 'Үүлэрхэг'], [48, '🌫', 'Манантай'], [57, '🌦', 'Шиврээ'], [67, '🌧', 'Бороотой'], [77, '🌨', 'Цастай'], [82, '🌧', 'Аадар бороо'], [86, '🌨', 'Цас орно'], [99, '⛈️', 'Аянга цахилгаантай']];
const wc = (c) => WC.find(([k]) => c <= k) || WC[WC.length - 1];
function tip(t, code, wind) {
  if (t <= -25) return ['чөмөг царцам хүйтэн', 'Ясны чөмөг хүртэл хөлдөх мэт тачигнасан хүйтэн.'];
  if (t <= -10) return ['жиндүү', 'Хүйтэн салхитай, даарамтгай өдөр. Дулаан хувцаслаарай!'];
  if (code >= 71 && code <= 86) return ['цасархаг', 'Цас орох өдөр. Замдаа болгоомжтой яваарай.'];
  if (wind >= 30) return ['шуургатай', 'Салхи ихтэй. Малгайгаа сайн өмсөөрэй!'];
  if (t >= 28) return ['халуун', 'Халуун өдөр — сэрүүн айраг уух цаг!'];
  if (t >= 12) return ['налгар', 'Дулаахан, намуухан, тухтай өдөр.'];
  return ['сэрүүвтэр', 'Сэрүүхэн өдөр. Халуун цай уугаарай.'];
}
// цаг агаарын төрөл → өнгө, хөдөлгөөн, Бяцхан Монгол стикер
const kindOf = (code) => (code <= 1 ? 'sun' : code <= 3 ? 'cloud' : code <= 48 ? 'fog' : (code >= 71 && code <= 77) || code === 85 || code === 86 ? 'snow' : code >= 95 ? 'storm' : 'rain');
function mascotFor(t, k, day) {
  if (!day) return 'sleep';
  if (t <= -10) return 'hug';
  if (k === 'snow') return 'lamb';
  if (k === 'rain' || k === 'storm') return 'cat';
  if (t >= 28) return 'airag';
  if (k === 'sun') return 'cool';
  return 'hello';
}
export async function loadWeather() {
  const box = $('#weather'); if (!box) return;
  try {
    const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=47.92&longitude=106.92&current=temperature_2m,weather_code,wind_speed_10m,is_day&daily=temperature_2m_max,temperature_2m_min&timezone=Asia%2FUlaanbaatar&forecast_days=1');
    if (!r.ok) throw new Error(r.status);
    const d = await r.json(), c = d.current, [, ic, name] = wc(c.weather_code), t = Math.round(c.temperature_2m);
    const day = c.is_day !== 0, k = kindOf(c.weather_code), cold = t <= -10;
    const [w, g] = tip(t, c.weather_code, c.wind_speed_10m);
    const lo = Math.round(d.daily.temperature_2m_min[0]), hi = Math.round(d.daily.temperature_2m_max[0]);
    const icon = !day && c.weather_code <= 1 ? '🌙' : ic;
    box.className = `card wx wx-${k}${day ? '' : ' wx-night'}${cold ? ' wx-cold' : ''}`;
    box.innerHTML = `<div class="wx-fx" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
<div class="wx-top"><div class="wx-ic" aria-hidden="true">${icon}</div>
<div class="wx-b"><small class="wx-city">📍 Улаанбаатар</small><b class="wx-t">${t > 0 ? '+' : ''}${t}°</b><small class="wx-name">${name}</small></div></div>
<div class="wx-chips"><span title="Хамгийн бага">↓ ${lo}°</span><span title="Хамгийн их">↑ ${hi}°</span><span title="Салхи">💨 ${Math.round(c.wind_speed_10m)} км/ц</span></div>
<div class="wx-say"><img src="/stickers/bm/${mascotFor(t, k, day)}.webp" alt="" width="46" height="46"><p class="wx-w"><b>${esc(w)}</b> — ${esc(g)}</p></div>`;
    box.hidden = false;
  } catch { box.className = 'card wx wx-cloud'; box.innerHTML = '<div class="wx-top"><div class="wx-ic" aria-hidden="true">🌤️</div><div class="wx-b"><small class="wx-city">📍 Улаанбаатар</small><small class="wx-name">Цаг агаарын мэдээ ачаалж чадсангүй</small></div></div>'; box.hidden = false; }
}

/* ---------- мэдээ, нийтлэл ---------- */
const H = { arts: null, news: null, cat: 'all', newsErr: false };
const CATS = [['all', 'Бүгд'], ['posts', 'Пост'], ['news', 'Мэдээ'], ['lang', 'Хэл'], ['heritage', 'Өв соёл']];
const GRAD = { news: 'linear-gradient(135deg,#d9e6f7,#b8cdea)', lang: 'linear-gradient(135deg,#fbe3c8,#f6c79a)', heritage: 'linear-gradient(135deg,#e6dcf5,#c9b5ea)' };
function artCard(a) {
  return `<article class="card hn" data-art="${a.id}"><div class="hn-top" style="background:${GRAD[a.cat]}"><span>${a.ic}</span></div>
<div class="hn-b"><small class="hn-k">${a.cat === 'lang' ? 'Хэл' : 'Өв соёл'} · Mongol Mood</small><h3>${esc(a.t)}</h3><p>${esc(a.s)}</p><span class="hn-more">Дарж уншаарай ›</span></div></article>`;
}
function newsCard(n) {
  return `<a class="card hn" href="${esc(n.link)}" target="_blank" rel="noopener noreferrer"><div class="hn-top" style="background:${GRAD.news}"><span>📰</span></div>
<div class="hn-b"><small class="hn-k">Мэдээ · ${esc(n.src || '')}${n.date ? ' · ' + timeAgo(n.date) : ''}</small><h3>${esc(n.t)}</h3><span class="hn-more">Дарж уншаарай ↗</span></div></a>`;
}
function sortedArts() {
  const likes = settings.get().likes || [];
  return H.arts.slice().sort((a, b) => (b.tags || []).filter((t) => likes.includes(t)).length - (a.tags || []).filter((t) => likes.includes(t)).length);
}
export function drawHome() {
  const box = $('#homeNews'); if (!box || !H.arts) return;
  $('#feedCats').innerHTML = CATS.map(([id, n]) => `<button type="button" class="cat" data-hc="${id}" aria-pressed="${H.cat === id}">${n}</button>`).join('');
  const arts = sortedArts(), news = H.news || [];
  let html = '';
  if (H.cat === 'all') html = [...news.slice(0, 2).map(newsCard), ...arts.slice(0, 2).map(artCard)].join('');
  if (H.cat === 'news') html = news.length ? news.map(newsCard).join('') : `<p class="empty">${H.newsErr ? 'Мэдээ ачаалж чадсангүй. Vercel дээр нээхэд ажиллана.' : 'Ачаалж байна…'}</p>`;
  if (H.cat === 'lang' || H.cat === 'heritage') html = arts.filter((a) => a.cat === H.cat).map(artCard).join('');
  box.innerHTML = html; box.hidden = H.cat === 'posts' || !html;
  $('#posts').hidden = !(H.cat === 'all' || H.cat === 'posts');
  $('#postsHead').hidden = $('#posts').hidden;
}
export async function initHome() {
  $('#feedCats').addEventListener('click', (e) => { const b = e.target.closest('[data-hc]'); if (b) { H.cat = b.dataset.hc; drawHome(); } });
  $('#homeNews').addEventListener('click', (e) => {
    const c = e.target.closest('[data-art]'); if (!c) return;
    const a = H.arts.find((x) => x.id === c.dataset.art);
    openModal(`<div class="m-h"><b>${a.ic} ${esc(a.t)}</b><button class="x" data-close aria-label="Хаах">✕</button></div><p class="lead">${esc(a.s)}</p><p>${esc(a.b)}</p><p class="mute"><small>Mongol Mood · ${a.cat === 'lang' ? 'Хэл' : 'Өв соёл'}</small></p>`, { cls: 'wide' });
  });
  document.addEventListener('mm-settings', () => drawHome());
  try { H.arts = (await fetch('/data/articles.json').then((r) => r.json())).items; } catch { H.arts = []; }
  drawHome();
  fetch('/api/news').then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then((d) => { H.news = d.items || []; drawHome(); })
    .catch(() => { H.newsErr = true; H.news = []; drawHome(); });
  loadWeather();
}
export { toast };
