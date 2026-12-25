// Mongol Mood — жигд загвартай эможи. Утас бүрт өөр харагддаг эможиг нэг загварын
// (бяцхан монгол дүр) SVG-ээр солино. Мессежинд жинхэнэ эможи тэмдэгт хадгалагдана,
// зөвхөн харуулахдаа энэ зургаар солигдоно.
const K = '#3b2b24', SK = `stroke="${K}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;
const SKIN = '#f8d6b4', NAVY = '#25407a', RED = '#c8342b', GOLD = '#e7b23f', MOUTH = '#8a2f2a', PINK = '#f29b97', BLUE = '#6fb7e8';

function hat(c = NAVY) {
  return `<path d="M11 33C11 15 53 15 53 33Z" fill="${c}" ${SK}/>
<path d="M9.5 33.5Q32 26 54.5 33.5L54 38Q32 31 10 38Z" fill="${c}" ${SK}/><path d="M12 34.6Q32 28.6 52 34.6" fill="none" stroke="${GOLD}" stroke-width="1.8"/>
<path d="M32 15V10" ${SK}/><circle cx="32" cy="8.6" r="3.6" fill="${GOLD}" ${SK}/><circle cx="32" cy="23.5" r="3.2" fill="${GOLD}" stroke="${K}" stroke-width="1.6"/>`;
}
const braids = `<path d="M14 40C10 48 12 54 9 60M50 40C54 48 52 54 55 60" fill="none" stroke="#3a2a22" stroke-width="5" stroke-linecap="round"/><circle cx="9" cy="60" r="2.4" fill="${RED}"/><circle cx="55" cy="60" r="2.4" fill="${RED}"/>`;
function face(tint = SKIN, girl = false) {
  return `${girl ? braids : ''}<circle cx="13.5" cy="41" r="4" fill="${tint}" ${SK}/><circle cx="50.5" cy="41" r="4" fill="${tint}" ${SK}/>
<circle cx="32" cy="40" r="19" fill="${tint}" ${SK}/>${hat(girl ? RED : NAVY)}`;
}
const cheeks = (o = 0.75) => `<ellipse cx="20.5" cy="46.5" rx="3.6" ry="2.2" fill="${PINK}" opacity="${o}"/><ellipse cx="43.5" cy="46.5" rx="3.6" ry="2.2" fill="${PINK}" opacity="${o}"/>`;
const dot = (x, y = 41) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="3.2" fill="${K}"/><circle cx="${x - 0.9}" cy="${y - 1.3}" r="0.95" fill="#fff"/>`;
const up = (x, y = 42) => `<path d="M${x - 4} ${y}q4-5 8 0" fill="none" ${SK}/>`;
const down = (x, y = 40) => `<path d="M${x - 4} ${y}q4 4 8 0" fill="none" ${SK}/>`;
const heartP = (x, y, s = 1, c = '#e0453a') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 3.6C-4.6 0.4-5.6-3.4-3.2-4.8C-1.6-5.7-0.4-4.8 0-3.6C0.4-4.8 1.6-5.7 3.2-4.8C5.6-3.4 4.6 0.4 0 3.6Z" fill="${c}" stroke="${K}" stroke-width="${1.4 / s}"/>`;
const star = (x, y, r = 4, c = GOLD) => `<path d="M${x} ${y - r}L${x + r * 0.3} ${y - r * 0.3}L${x + r} ${y}L${x + r * 0.3} ${y + r * 0.3}L${x} ${y + r}L${x - r * 0.3} ${y + r * 0.3}L${x - r} ${y}L${x - r * 0.3} ${y - r * 0.3}Z" fill="${c}" stroke="${K}" stroke-width="1.3" stroke-linejoin="round"/>`;
const tear = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-4C2.4-0.6 3 1.2 3 2.2A3 3 0 0 1-3 2.2C-3 1.2-2.4-0.6 0-4Z" fill="${BLUE}" stroke="${K}" stroke-width="1.3"/>`;
const M = {
  smile: `<path d="M27 48q5 5 10 0" fill="none" ${SK}/>`,
  grin: `<path d="M25.5 47h13q-1 8-6.5 8t-6.5-8Z" fill="${MOUTH}" ${SK}/><path d="M28.4 52.6q3.6-2.6 7.2 0q-1.6 2-3.6 2t-3.6-2Z" fill="${PINK}"/>`,
  laugh: `<path d="M23.5 46h17q-1.5 10-8.5 10t-8.5-10Z" fill="${MOUTH}" ${SK}/><path d="M27 53q5-3.4 10 0q-2 2.6-5 2.6t-5-2.6Z" fill="${PINK}"/>`,
  o: `<ellipse cx="32" cy="50" rx="2.8" ry="3.4" fill="${MOUTH}" ${SK}/>`,
  frown: `<path d="M27 52q5-5 10 0" fill="none" ${SK}/>`,
  flat: `<path d="M27.5 50h9" fill="none" ${SK}/>`,
  kiss: `<path d="M31 45.5q4.5 1.6 0 3.4q4.5 1.6 0 3.4" fill="none" ${SK}/>`,
  tongue: `<path d="M26.5 47.5q5.5 5 11 0" fill="none" ${SK}/><path d="M33 49.6q0 4.6 2.6 4.6t2.2-4.4Z" fill="${PINK}" ${SK}/>`,
  wavy: `<path d="M24 52q2-3 4 0t4 0t4 0t4 0" fill="none" ${SK}/>`,
  cry: `<path d="M25 52q7-8 14 0Z" fill="${MOUTH}" ${SK}/>`,
};
const sweat = `<path d="M50 22C53 26 53.6 28 53.6 29a3.2 3.2 0 0 1-6.4 0C47.2 28 47.8 26 50 22Z" fill="${BLUE}" stroke="${K}" stroke-width="1.4"/>`;
const hand = (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-6" y="-5" width="12" height="11" rx="5" fill="${SKIN}" ${SK}/><path d="M-6 -1h4M-6 2.5h4" stroke="${K}" stroke-width="1.4" stroke-linecap="round"/></g>`;

// эможи → SVG дотор хэсэг
const D = {
  '😀': () => face() + dot(25) + dot(39) + cheeks() + M.grin,
  '🙂': () => face() + dot(25) + dot(39) + cheeks() + M.smile,
  '😊': () => face() + up(25) + up(39) + cheeks(1) + M.smile,
  '😂': () => face() + up(25, 41) + up(39, 41) + cheeks() + M.laugh + tear(14, 46) + tear(50, 46),
  '😅': () => face() + up(25) + up(39) + cheeks() + M.grin + sweat,
  '😉': () => face() + dot(25) + up(39) + cheeks() + M.smile,
  '😍': () => face() + heartP(25, 41, 1.05) + heartP(39, 41, 1.05) + cheeks() + M.grin,
  '🥰': () => face(SKIN, true) + up(25) + up(39) + cheeks(1) + M.smile + heartP(8, 22, 0.8) + heartP(56, 20, 0.9) + heartP(58, 33, 0.65),
  '😘': () => face(SKIN, true) + dot(25) + up(39) + cheeks(1) + M.kiss + heartP(46, 52, 0.8),
  '😋': () => face() + up(25) + up(39) + cheeks() + M.tongue,
  '😎': () => face() + `<path d="M17.5 37.5h11l-1 6.5h-9ZM35.5 37.5h11l-1 6.5h-9Z" fill="#20232c" ${SK}/><path d="M28.5 39h7" ${SK}/>` + M.smile,
  '🤩': () => face() + star(25, 41, 4.6) + star(39, 41, 4.6) + cheeks() + M.grin,
  '🤔': () => face() + `<path d="M21 35.5l7-1.6" fill="none" ${SK}/>` + dot(25, 41.5) + dot(39) + M.flat + hand(41, 55, -18),
  '😮': () => face() + `<circle cx="25" cy="41" r="3.6" fill="#fff" ${SK}/><circle cx="39" cy="41" r="3.6" fill="#fff" ${SK}/><circle cx="25" cy="41.4" r="1.6" fill="${K}"/><circle cx="39" cy="41.4" r="1.6" fill="${K}"/>` + M.o,
  '😳': () => face() + `<circle cx="25" cy="41" r="3.6" fill="#fff" ${SK}/><circle cx="39" cy="41" r="3.6" fill="#fff" ${SK}/><circle cx="25" cy="41.4" r="1.6" fill="${K}"/><circle cx="39" cy="41.4" r="1.6" fill="${K}"/>` + cheeks(1) + cheeks(1) + M.flat,
  '🥺': () => face() + `<circle cx="25" cy="41.5" r="4" fill="${K}"/><circle cx="39" cy="41.5" r="4" fill="${K}"/><circle cx="23.6" cy="40" r="1.6" fill="#fff"/><circle cx="37.6" cy="40" r="1.6" fill="#fff"/><path d="M20.5 35.5l7 1.6M43.5 35.5l-7 1.6" fill="none" ${SK}/>` + cheeks() + `<path d="M28.5 51q3.5-2.6 7 0" fill="none" ${SK}/>`,
  '😐': () => face() + dot(25) + dot(39) + M.flat,
  '😢': () => face() + `<path d="M20.5 35l7-1.6M43.5 35l-7-1.6" fill="none" ${SK}/>` + dot(25) + dot(39) + M.frown + tear(40, 48, 0.9),
  '😭': () => face() + down(25, 40) + down(39, 40) + M.cry + `<path d="M24 44v14M40 44v14" stroke="${BLUE}" stroke-width="4.2" stroke-linecap="round"/>`,
  '😡': () => face('#f08a74') + `<path d="M19.5 34.5l8 3M44.5 34.5l-8 3" fill="none" ${SK}/>` + dot(25, 42) + dot(39, 42) + M.frown + `<path d="M51 20l3-3M54 22.5l4-1M49 17l1-4" stroke="#d6372f" stroke-width="2.4" stroke-linecap="round"/>`,
  '😴': () => face() + down(25, 41) + down(39, 41) + `<ellipse cx="32" cy="50.5" rx="2" ry="2.4" fill="${MOUTH}" ${SK}/>` + `<text x="47" y="21" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="9" fill="${NAVY}" stroke="#fff" stroke-width="2.6" paint-order="stroke">z</text><text x="53" y="13" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="11" fill="${NAVY}" stroke="#fff" stroke-width="2.6" paint-order="stroke">Z</text>`,
  '🥳': () => face() + up(25) + up(39) + cheeks() + M.grin + `<path d="M6 18l3 2M58 14l-2 3M5 30l4-1M57 28l4 1" stroke="${RED}" stroke-width="2.6" stroke-linecap="round"/><circle cx="10" cy="9" r="2" fill="#2fa596"/><circle cx="55" cy="6" r="2" fill="${GOLD}"/><circle cx="4" cy="23" r="1.6" fill="${GOLD}"/><circle cx="60" cy="21" r="1.6" fill="#2fa596"/>`,
  '🤗': () => face() + up(25) + up(39) + cheeks(1) + M.smile + hand(14, 55, 20) + hand(50, 55, -20),
  '🥶': () => face('#bfe0f6') + `<path d="M21 41h8M35 41h8" ${SK}/>` + M.wavy + `<path d="M10 52l3 6M54 52l-3 6" stroke="#fff" stroke-width="3" stroke-linecap="round"/>` + star(55, 14, 4, '#d8f0ff'),
  '🤒': () => face('#f7c7a7') + down(25, 41) + down(39, 41) + `<path d="M28 50.5h4" ${SK}/><g transform="rotate(-24 40 51)"><rect x="33" y="49" width="16" height="4.4" rx="2.2" fill="#fff" ${SK}/><circle cx="34" cy="51.2" r="2.8" fill="#e0453a" ${SK}/></g>` + `<path d="M17 29q3-3 6 0" fill="none" stroke="${BLUE}" stroke-width="2"/>`,
  '❤️': () => heartP(32, 34, 5.6) + `<ellipse cx="22" cy="22" rx="4" ry="2.6" transform="rotate(-30 22 22)" fill="#fff" opacity=".7"/>`,
  '👍': () => `<path d="M22 30h-9v24h9Z" fill="${NAVY}" ${SK}/><path d="M22 31l8-15c2-4 7-3 7 1l-1 9h12c3 0 5 3 4 6l-4 17c-1 3-3 5-6 5H22Z" fill="${SKIN}" ${SK}/><path d="M37 36h12M36 43h11M35 50h9" stroke="${K}" stroke-width="1.6" stroke-linecap="round"/>`,
  '🙏': () => `<path d="M31 9c-3 0-5 3-6 7l-6 22-6 8 8 9 9-10 1-16Z" fill="${SKIN}" ${SK}/><path d="M33 9c3 0 5 3 6 7l6 22 6 8-8 9-9-10-1-16Z" fill="${SKIN}" ${SK}/><path d="M13 46l8 9-4 4-8-9ZM51 46l-8 9 4 4 8-9Z" fill="${RED}" ${SK}/>` + star(10, 14, 3.4) + star(55, 16, 3),
  '👋': () => `<path d="M20 40l-6-16c-1-3 3-5 5-2l5 11-4-18c-1-3 4-5 5-1l4 16-1-19c0-4 5-4 6 0l1 19 3-14c1-4 6-3 5 1l-3 20 6-6c3-3 7 0 5 3l-11 16c-4 6-16 8-20-2Z" fill="${SKIN}" ${SK}/><path d="M6 20q-3 5 0 10M10 15q-4 8 0 16M57 34q3 5 0 10" fill="none" stroke="${GOLD}" stroke-width="2.4" stroke-linecap="round"/>`,
  '🔥': () => `<path d="M32 4c4 10 18 16 18 34 0 11-8 19-18 19S14 49 14 38c0-8 4-13 8-17 0 6 2 9 5 10-2-10 1-19 5-27Z" fill="#f08a2a" ${SK}/><path d="M32 30c3 5 9 8 9 15 0 5-4 9-9 9s-9-4-9-9c0-4 2-6 4-8 0 3 1 4 3 5-1-4 0-8 2-12Z" fill="${GOLD}"/>`,
  '✨': () => star(26, 34, 15) + star(48, 16, 8) + star(50, 50, 6),
  '🎉': () => `<path d="M10 56l9-30 19 19Z" fill="${GOLD}" ${SK}/><path d="M14 43l11 11M17 33l15 15" stroke="${RED}" stroke-width="3"/><path d="M30 16q4-6 9-3M44 26q6-4 10 1M40 8l2 4M54 14l-3 3M50 40l5 1" fill="none" stroke="#2fa596" stroke-width="2.8" stroke-linecap="round"/><circle cx="34" cy="26" r="2.4" fill="${RED}"/><circle cx="48" cy="33" r="2.4" fill="${NAVY}"/><circle cx="26" cy="9" r="2.2" fill="${GOLD}"/>`,
  '⭐': () => star(32, 33, 24),
  '🌞': () => `<g stroke="${GOLD}" stroke-width="4" stroke-linecap="round"><path d="M32 3v7M32 54v7M3 32h7M54 32h7M11 11l5 5M48 48l5 5M53 11l-5 5M16 48l-5 5"/></g><circle cx="32" cy="32" r="16" fill="#ffd45e" ${SK}/>` + up(26, 32) + up(38, 32) + `<path d="M27 38q5 4 10 0" fill="none" ${SK}/>` + `<ellipse cx="22" cy="37" rx="2.6" ry="1.6" fill="${PINK}"/><ellipse cx="42" cy="37" rx="2.6" ry="1.6" fill="${PINK}"/>`,
  '🌙': () => `<path d="M40 6A26 26 0 1 0 58 44 21 21 0 1 1 40 6Z" fill="${GOLD}" ${SK}/>` + star(46, 22, 4, '#fff6c8'),
  '🍵': () => `<path d="M22 22q-3-5 0-9M32 20q-3-5 0-9M42 22q-3-5 0-9" fill="none" stroke="#9aa7b3" stroke-width="2.4" stroke-linecap="round"/><path d="M8 28h48c0 15-10 25-24 25S8 43 8 28Z" fill="#fff" ${SK}/><path d="M11 34h42" stroke="${BLUE}" stroke-width="3"/><path d="M16 41q4-3 8 0t8 0t8 0t8 0" fill="none" stroke="#2b5fa8" stroke-width="2.2"/><ellipse cx="32" cy="28" rx="24" ry="4" fill="#e7c9a2" ${SK}/><path d="M24 53h16l-2 5H26Z" fill="#fff" ${SK}/>`,
  '🥟': () => `<path d="M8 44c0-14 10-26 24-26s24 12 24 26c0 6-10 10-24 10S8 50 8 44Z" fill="#fbf1de" ${SK}/><path d="M32 18c-2 6-1 10 0 14M32 18c-6 4-9 9-10 14M32 18c6 4 9 9 10 14M32 18c-10 3-15 9-17 16M32 18c10 3 15 9 17 16" fill="none" stroke="${K}" stroke-width="1.8" stroke-linecap="round"/><path d="M28 14q4-4 8 0" fill="none" stroke="${K}" stroke-width="2.2" stroke-linecap="round"/>` + up(25, 45) + up(39, 45) + `<ellipse cx="19" cy="48" rx="2.6" ry="1.6" fill="${PINK}"/><ellipse cx="45" cy="48" rx="2.6" ry="1.6" fill="${PINK}"/>`,
  '🏠': () => `<path d="M6 40c0-12 12-20 26-20s26 8 26 20Z" fill="#fbf4e4" ${SK}/><path d="M6 40h52v14H6Z" fill="#fbf4e4" ${SK}/><path d="M26 20l6-8 6 8" fill="${GOLD}" ${SK}/><path d="M6 40h52" stroke="${RED}" stroke-width="3"/><path d="M26 44h12v10H26Z" fill="${RED}" ${SK}/><path d="M32 44v10M28 48h8" stroke="${GOLD}" stroke-width="1.6"/><path d="M4 56h56" ${SK}/>`,
  '☁️': () => `<path d="M10 46c-6 0-8-8-2-10 0-8 9-11 14-6 3-8 15-9 19-1 6-2 12 3 10 9 6 1 6 8 0 8Z" fill="${NAVY}" ${SK}/><path d="M18 40c0-4 6-4 6 0s-5 4-5 1M30 36c0-5 8-5 8 0s-6 5-6 1M42 41c0-3 5-3 5 0" fill="none" stroke="${GOLD}" stroke-width="2.4" stroke-linecap="round"/>` + star(52, 16, 4),
};

export const EMOJI = Object.keys(D);
const NAMES = {
  '😀': 'инээмсэглэл', '🙂': 'сайхан', '😊': 'баяртай', '😂': 'инээд', '😅': 'хөлрөв', '😉': 'нүд ирмэх', '😍': 'дурласан', '🥰': 'хайртай', '😘': 'үнсэлт', '😋': 'амттай',
  '😎': 'гоё', '🤩': 'гайхалтай', '🤔': 'бодож байна', '😮': 'гайхсан', '😳': 'ичсэн', '🥺': 'гуйя', '😐': 'хэлэх үггүй', '😢': 'гунигтай', '😭': 'уйлж байна', '😡': 'уурласан',
  '😴': 'нойрмог', '🥳': 'баяр', '🤗': 'тэврэлт', '🥶': 'даарч байна', '🤒': 'өвчтэй', '❤️': 'зүрх', '👍': 'зүгээр', '🙏': 'баярлалаа', '👋': 'сайн уу', '🔥': 'гал',
  '✨': 'гялбаа', '🎉': 'баяр хүргэе', '⭐': 'од', '🌞': 'нар', '🌙': 'сар', '🍵': 'цай', '🥟': 'бууз', '🏠': 'гэр', '☁️': 'үүл хээ',
};
export const emojiName = (e) => NAMES[e] || '';
const cache = {};
export function emojiSvg(e) {
  const f = D[e] || D[e + '\uFE0F'] || D[e.replace('\uFE0F', '')]; if (!f) return '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${f()}</svg>`;
}
export function emojiSrc(e) {
  if (cache[e] === undefined) { const s = emojiSvg(e); cache[e] = s ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s) : ''; }
  return cache[e];
}
// Бусад бүх эможи: Twemoji SVG (/emoji/tw/, MIT + CC-BY 4.0) — iPhone, Android, Windows дээр ижил харагдана
const TW = '/emoji/tw/';
export const EMO = /(?:\p{RI}\p{RI}|[#*0-9]\uFE0F?\u20E3|(?:\p{Emoji_Presentation}|(?=\p{Extended_Pictographic})[\u{1F000}-\u{1FAFF}]|\p{Extended_Pictographic}\uFE0F)\uFE0F?\p{EMod}?(?:\u200D\p{Extended_Pictographic}\uFE0F?\p{EMod}?)*)/gu;
export function twName(e) {
  let cps = [...e].map((c) => c.codePointAt(0).toString(16)).filter((c) => !/^1f3f[b-f]$/.test(c));
  if (!cps.includes('200d')) cps = cps.filter((c) => c !== 'fe0f');
  return cps.join('-');
}
const customKey = (e) => { const k = e.replace(/\uFE0F/g, ''); return D[k] ? k : D[k + '\uFE0F'] ? k + '\uFE0F' : null; };
export const emojiImg = (e, cls = 'emj') => {
  const k = customKey(e);
  if (k) return `<img class="${cls}" src="${emojiSrc(k)}" alt="${e}" title="${NAMES[k] || ''}" draggable="false">`;
  return `<img class="${cls} tw" src="${TW}${twName(e)}.svg" alt="${e}" draggable="false" loading="lazy">`;
};

// аль хэдийн esc() хийсэн HTML доторх эможиг зургаар солино
export function emojify(html) {
  return String(html).replace(EMO, (m) => emojiImg(m));
}
// зөвхөн эможигоос бүрдсэн богино мессеж бол томоор харуулна
export function onlyEmoji(text) {
  const t = String(text || '').replace(/\s+/g, '');
  if (!t || t.length > 16) return false;
  return t.replace(EMO, '') === '';
}

// Хуудасны бүх текст доторх эможиг автоматаар зургаар солих (товч, гарчиг, мэдэгдэл г.м.)
const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'SELECT', 'OPTION', 'TITLE', 'CODE', 'PRE', 'NOSCRIPT', 'svg', 'SVG']);
const has = (t) => { EMO.lastIndex = 0; return EMO.test(t); };
function skipEl(el) {
  for (let e = el; e && e !== document.body; e = e.parentElement) {
    if (SKIP.has(e.nodeName) || e.isContentEditable || e.classList?.contains('no-emj')) return true;
  }
  return false;
}
function fixText(node) {
  const t = node.nodeValue; if (!t || !has(t) || skipEl(node.parentElement)) return;
  EMO.lastIndex = 0;
  const frag = document.createDocumentFragment(); let last = 0, m;
  while ((m = EMO.exec(t))) {
    if (m.index > last) frag.append(t.slice(last, m.index));
    const tpl = document.createElement('template'); tpl.innerHTML = emojiImg(m[0]); frag.append(tpl.content);
    last = m.index + m[0].length;
  }
  if (last < t.length) frag.append(t.slice(last));
  node.replaceWith(frag);
}
function walk(root) {
  if (root.nodeType === 3) return fixText(root);
  if (root.nodeType !== 1 || SKIP.has(root.nodeName)) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (has(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) });
  const list = []; while (w.nextNode()) list.push(w.currentNode);
  list.forEach(fixText);
}
export function initEmoji() {
  // зураг ачаалагдахгүй бол (шинэ эможи) жинхэнэ тэмдэгтээр нь үлдээнэ
  document.addEventListener('error', (e) => {
    const img = e.target; if (img?.tagName !== 'IMG' || !img.classList.contains('tw')) return;
    const alt = img.alt; const plain = TW + [...alt].map((c) => c.codePointAt(0).toString(16)).filter((c) => c !== 'fe0f' && !/^1f3f[b-f]$/.test(c)).join('-') + '.svg';
    if (!img.dataset.retry && !img.src.endsWith(plain)) { img.dataset.retry = 1; img.src = plain; } else img.replaceWith(alt);
  }, true);
  walk(document.body);
  let q = new Set(), sched = false;
  new MutationObserver((ms) => {
    for (const m of ms) { if (m.type === 'characterData') q.add(m.target); else m.addedNodes.forEach((n) => q.add(n)); }
    if (!sched) { sched = true; queueMicrotask(() => { sched = false; const l = q; q = new Set(); l.forEach((n) => n.isConnected && walk(n)); }); }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
}
