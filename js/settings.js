// Хэрэглэгчийн тохиргоо: өнгөний загвар, өдөр/шөнийн горим, текстийн хэмжээ
// localStorage-д шууд хадгалж, нэвтэрсэн бол профайл дээр (бүх төхөөрөмжид) хадгална.
// Байгалийн зураг: Wikimedia Commons-оос (чөлөөт лицензтэй), шууд холбоосоор ачаална.
const WM = (path, file, w) => `https://upload.wikimedia.org/wikipedia/commons/thumb/${path}/${file}/${w}px-${file}`;
export const THEMES = [
  { id: 'tenger', name: 'Мөнх тэнгэр', c: ['#2b5fa8', '#e7b23f', '#0b224a'], place: 'Хангайн тал, цэнхэр тэнгэр', img: WM('c/c3', 'The_Khangai_mountains_%2825156725147%29.jpg', 1920), thumb: WM('c/c3', 'The_Khangai_mountains_%2825156725147%29.jpg', 500), by: 'Sergio Tittarini', lic: 'CC BY 2.0', src: 'https://commons.wikimedia.org/wiki/File:The_Khangai_mountains_(25156725147).jpg' },
  { id: 'tal', name: 'Тал нутаг', c: ['#2fa596', '#e0a93c', '#0f2a2e'], place: 'Ногоон тал нутаг', img: WM('0/08', 'The_Khangai_mountains_%2825156726377%29.jpg', 1920), thumb: WM('0/08', 'The_Khangai_mountains_%2825156726377%29.jpg', 500), by: 'Sergio Tittarini', lic: 'CC BY 2.0', src: 'https://commons.wikimedia.org/wiki/File:The_Khangai_mountains_(25156726377).jpg' },
  { id: 'khuvsgul', name: 'Хөвсгөл', c: ['#2f7fc1', '#e0a93c', '#0e2340'], place: 'Хөвсгөл нуур', img: WM('1/18', 'Lake_Kh%C3%B6vsg%C3%B6l_02.jpg', 1920), thumb: WM('1/18', 'Lake_Kh%C3%B6vsg%C3%B6l_02.jpg', 500), by: 'Bernard Gagnon', lic: 'CC0', src: 'https://commons.wikimedia.org/wiki/File:Lake_Kh%C3%B6vsg%C3%B6l_02.jpg' },
  { id: 'gobi', name: 'Говь', c: ['#b8692d', '#d9a441', '#3a2616'], place: 'Хонгорын элс, Говь', img: WM('f/fb', 'Khongoryn_Els_01.jpg', 1920), thumb: WM('f/fb', 'Khongoryn_Els_01.jpg', 500), by: 'Bernard Gagnon', lic: 'CC0', src: 'https://commons.wikimedia.org/wiki/File:Khongoryn_Els_01.jpg' },
  { id: 'khangai', name: 'Хангай', c: ['#3a8f4e', '#d6a93a', '#12301c'], place: 'Хангайн нуруу', img: WM('8/8d', 'The_Khangai_mountains_%2825156727637%29.jpg', 1920), thumb: WM('8/8d', 'The_Khangai_mountains_%2825156727637%29.jpg', 500), by: 'Sergio Tittarini', lic: 'CC BY 2.0', src: 'https://commons.wikimedia.org/wiki/File:The_Khangai_mountains_(25156727637).jpg' },
  { id: 'tsetseg', name: 'Цэцэг', c: ['#8a4fb8', '#e3a14a', '#2a1638'], place: 'Монголын зэрлэг цэцэг', img: 'https://upload.wikimedia.org/wikipedia/commons/9/98/Mongolian_flowers_in_Natur_-_panoramio.jpg', thumb: WM('9/98', 'Mongolian_flowers_in_Natur_-_panoramio.jpg', 500), by: 'Alex Ang', lic: 'CC BY-SA 3.0', src: 'https://commons.wikimedia.org/wiki/File:Mongolian_flowers_in_Natur_-_panoramio.jpg' },
];
export const MODES = [
  { id: 'sun', name: 'Нараар', hint: 'Нар мандахад өдөр, жаргахад шөнө' },
  { id: 'system', name: 'Утасны', hint: 'Утас, компьютерийн тохиргоог дагана' },
  { id: 'light', name: 'Өдөр', hint: 'Үргэлж цайвар' },
  { id: 'dark', name: 'Шөнө', hint: 'Үргэлж бараан' },
];
const DEF = { theme: 'tenger', mode: 'sun', fs: 1, ai: false, lang: 'mn', likes: [], rel: {}, chatbg: {}, nick: {} };
const KEY = 'mm-settings';
let cur = { ...DEF }, saver = null, saveT = null, tick = null;

// Улаанбаатарын нар мандах, жаргах цаг (NOAA-гийн хялбаршуулсан томьёо)
export function sunTimes(date = new Date(), lat = 47.9184, lon = 106.9177) {
  const r = Math.PI / 180, JD = date.getTime() / 864e5 + 2440587.5;
  const n = Math.ceil(JD - 2451545.0 + 0.0008), Js = n - lon / 360;
  const M = (357.5291 + 0.98560028 * Js) % 360;
  const C = 1.9148 * Math.sin(M * r) + 0.02 * Math.sin(2 * M * r) + 0.0003 * Math.sin(3 * M * r);
  const L = (M + C + 180 + 102.9372) % 360;
  const Jt = 2451545.0 + Js + 0.0053 * Math.sin(M * r) - 0.0069 * Math.sin(2 * L * r);
  const d = Math.asin(Math.sin(L * r) * Math.sin(23.4397 * r));
  const w = Math.acos((Math.sin(-0.833 * r) - Math.sin(lat * r) * Math.sin(d)) / (Math.cos(lat * r) * Math.cos(d))) / r;
  const ms = (J) => new Date((J - 2440587.5) * 864e5);
  return { rise: ms(Jt - w / 360), set: ms(Jt + w / 360) };
}
const sys = matchMedia('(prefers-color-scheme: dark)');
export function scheme(s = cur) {
  if (s.mode === 'light' || s.mode === 'dark') return s.mode;
  if (s.mode === 'system') return sys.matches ? 'dark' : 'light';
  const now = new Date(), { rise, set } = sunTimes(now);
  return now >= rise && now < set ? 'light' : 'dark';
}
const clean = (s) => ({
  theme: THEMES.some((t) => t.id === s?.theme) ? s.theme : DEF.theme,
  mode: MODES.some((m) => m.id === s?.mode) ? s.mode : DEF.mode,
  fs: Math.min(1.35, Math.max(0.85, Number(s?.fs) || 1)),
  ai: !!s?.ai,
  lang: s?.lang === 'en' ? 'en' : 'mn',
  likes: Array.isArray(s?.likes) ? s.likes.filter((x) => typeof x === 'string').map((x) => x.slice(0, 24)).slice(0, 20) : [],
  rel: obj(s?.rel, 300, 16),
  chatbg: obj(s?.chatbg, 200, 10),
  nick: obj(s?.nick, 300, 30), // найзын хоч (зөвхөн өөрт харагдана)
});
// {түлхүүр: богино текст} — хэт томрохоос сэргийлнэ
function obj(o, max, len) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return {};
  return Object.fromEntries(Object.entries(o).filter(([k, v]) => k.length <= 40 && typeof v === 'string' && v).slice(0, max).map(([k, v]) => [k, v.slice(0, len)]));
}
export function apply(s = cur) {
  const root = document.documentElement, sc = scheme(s);
  root.dataset.theme = s.theme; root.dataset.scheme = sc; root.style.setProperty('--fs', s.fs);
  const T = THEMES.find((t) => t.id === s.theme); const deep = T.c[2];
  root.style.setProperty('--photo', `url("${T.img}")`);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', sc === 'dark' ? '#0b1416' : deep);
  try { localStorage.setItem('mm-scheme', sc); } catch {}
}
export const get = () => ({ ...cur });
export function set(patch, { save = true } = {}) {
  cur = clean({ ...cur, ...patch }); apply();
  try { localStorage.setItem(KEY, JSON.stringify(cur)); } catch {}
  if (save && saver) { clearTimeout(saveT); saveT = setTimeout(() => saver(cur), 600); }
  document.dispatchEvent(new CustomEvent('mm-settings', { detail: cur }));
}
// нэвтрэхэд профайлын тохиргоог авна (байхгүй бол одоогийнхыг профайлд хадгална)
export function fromProfile(p, save) {
  saver = save;
  if (p?.settings && Object.keys(p.settings).length) set(p.settings, { save: false });
  else if (localStorage.getItem(KEY)) saver?.(cur);
}
export const detach = () => { saver = null; };
export function init() {
  try { cur = clean(JSON.parse(localStorage.getItem(KEY) || 'null') || DEF); } catch { cur = { ...DEF }; }
  apply();
  sys.addEventListener?.('change', () => apply());
  clearInterval(tick); tick = setInterval(() => apply(), 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) apply(); });
}
const hm = (d) => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
export function sunText() { const { rise, set: s } = sunTimes(); return `Улаанбаатарт өнөөдөр нар ${hm(rise)}-д мандаж, ${hm(s)}-д жаргана.`; }

// тохиргооны хэсгийг (Би хуудас эсвэл цонхонд) зурах
let uid = 0;
export function mountUI(box) {
  const id = 'fs' + (++uid);
  box.innerHTML = `<div class="set-grp"><b>Өнгөний загвар</b><div class="themes" role="radiogroup" aria-label="Өнгөний загвар">${THEMES.map((t) => `<button type="button" role="radio" data-theme="${t.id}"><span class="ph" style="background-image:url('${t.thumb}')"><span class="sw">${t.c.map((c) => `<i style="background:${c}"></i>`).join('')}</span></span>${t.name}</button>`).join('')}</div><p class="mute set-cred" id="setCred"></p></div>
<div class="set-grp"><b>Өдөр / шөнө</b><div class="modes" role="radiogroup" aria-label="Өдөр шөнийн горим">${MODES.map((m) => `<button type="button" role="radio" data-mode="${m.id}" title="${m.hint}"><span aria-hidden="true">${{ sun: '🌅', system: '📱', light: '☀️', dark: '🌙' }[m.id]}</span>${m.name}</button>`).join('')}</div><p class="set-note" data-note></p></div>
<div class="set-grp"><b>Текстийн хэмжээ <small class="mute" data-fsv></small></b>
<div class="fsz"><span class="a1" aria-hidden="true">А</span><input type="range" id="${id}" min="85" max="135" step="5" aria-label="Текстийн хэмжээ"><span class="a2" aria-hidden="true">А</span></div>
<div class="fs-prev"><b>Буян нь дэлгэрэг!</b><small>Текст ийм хэмжээтэй харагдана</small></div></div>
<div class="set-grp"><label class="ai-tg"><input type="checkbox" data-ai> <span><b>✨ AI туслах</b><small>Чатад ✨ товч дарахад таны бичсэн мессеж болон чатын сүүлийн 6 мессеж Google Gemini руу илгээгдэж, илүү сайхан монгол хувилбар, ойролцоо үг санал болгоно. Товч дараагүй үед юу ч илгээгдэхгүй.</small></span></label></div>
<button type="button" class="pill" data-reset>Анхны тохиргоо</button>`;
  const draw = () => {
    const s = get();
    box.querySelectorAll('[data-theme]').forEach((b) => b.setAttribute('aria-checked', b.dataset.theme === s.theme));
    { const T = THEMES.find((t) => t.id === s.theme); const c = box.querySelector('#setCred'); if (c) c.innerHTML = `📷 ${T.place} · Зураг: ${T.by}, ${T.lic}, <a href="${T.src}" target="_blank" rel="noopener">Wikimedia Commons</a>`; }
    box.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-checked', b.dataset.mode === s.mode));
    const now = scheme(s) === 'dark' ? 'шөнийн' : 'өдрийн', m = MODES.find((x) => x.id === s.mode);
    box.querySelector('[data-note]').textContent = (s.mode === 'sun' ? sunText() + ' ' : m.hint + '. ') + `Одоо ${now} горим.`;
    const r = box.querySelector('input[type=range]'); r.value = Math.round(s.fs * 100);
    box.querySelector('[data-fsv]').textContent = Math.round(s.fs * 100) + '%';
    box.querySelector('[data-ai]').checked = s.ai;
  };
  box.addEventListener('click', (e) => {
    const t = e.target.closest('[data-theme]'), m = e.target.closest('[data-mode]');
    if (t) set({ theme: t.dataset.theme }); if (m) set({ mode: m.dataset.mode });
    if (e.target.closest('[data-reset]')) { const g = get(); set({ ...DEF, ai: g.ai, lang: g.lang, likes: g.likes, rel: g.rel, chatbg: g.chatbg, nick: g.nick }); }
  });
  box.querySelector('input[type=range]').addEventListener('input', (e) => set({ fs: e.target.value / 100 }));
  box.querySelector('[data-ai]').addEventListener('change', (e) => set({ ai: e.target.checked }));
  document.addEventListener('mm-settings', draw);
  draw();
}
