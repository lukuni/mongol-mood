import { khaadSvg, KHAAD_IDS } from './khaad.js';
// Mongol Mood — стикерүүд (SVG). Шинэ стикер нэмэхдээ STICKERS объектод нэг мөр нэмнэ.
// pack: bomboogor | mongol | khaad ; intents: чатад ямар үед санал болгох

const K = '#3b2b24';                       // хар хүрэн хүрээ
const SK = `stroke="${K}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const SK3 = `stroke="${K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const SKIN = '#f8d6b4', SKIN2 = '#ecb98f';

// ---- нүүрний хэсгүүд ----
function eye(x, y, s = 1) {
  return `<ellipse cx="${x}" cy="${y}" rx="${5.2 * s}" ry="${6.6 * s}" fill="${K}"/><circle cx="${x - 1.6 * s}" cy="${y - 2.4 * s}" r="${2 * s}" fill="#fff"/>`;
}
function eyes(x, y, g, t = 'dot', s = 1) {
  const arcUp = (cx) => `<path d="M${cx - 6 * s} ${y + 2 * s}q${6 * s} ${-8 * s} ${12 * s} 0" fill="none" ${SK}/>`;
  const arcDn = (cx) => `<path d="M${cx - 6 * s} ${y - 1 * s}q${6 * s} ${6 * s} ${12 * s} 0" fill="none" ${SK}/>`;
  if (t === 'happy') return arcUp(x - g) + arcUp(x + g);
  if (t === 'closed') return arcDn(x - g) + arcDn(x + g);
  if (t === 'wink') return eye(x - g, y, s) + arcUp(x + g);
  if (t === 'fierce') return eye(x - g, y + 1, s) + eye(x + g, y + 1, s) +
    `<path d="M${x - g - 8 * s} ${y - 10 * s}l${13 * s} ${4 * s}M${x + g + 8 * s} ${y - 10 * s}l${-13 * s} ${4 * s}" ${SK}/>`;
  return eye(x - g, y, s) + eye(x + g, y, s);
}
function mouth(x, y, t = 'smile', s = 1) {
  if (t === 'open') return `<path d="M${x - 8 * s} ${y}q${8 * s} ${13 * s} ${16 * s} 0z" fill="#c94a3a" ${SK3}/>`;
  if (t === 'big') return `<path d="M${x - 11 * s} ${y - 1}q${11 * s} ${17 * s} ${22 * s} 0z" fill="#c94a3a" ${SK3}/><path d="M${x - 5 * s} ${y + 7 * s}q${5 * s} -3 ${10 * s} 0" fill="#f28b82"/>`;
  if (t === 'o') return `<ellipse cx="${x}" cy="${y + 3 * s}" rx="${4.5 * s}" ry="${5.5 * s}" fill="#c94a3a" ${SK3}/>`;
  if (t === 'sad') return `<path d="M${x - 7 * s} ${y + 5 * s}q${7 * s} ${-7 * s} ${14 * s} 0" fill="none" ${SK3}/>`;
  if (t === 'cat') return `<path d="M${x - 9 * s} ${y}q${4.5 * s} ${5 * s} ${9 * s} 0q${4.5 * s} ${5 * s} ${9 * s} 0" fill="none" ${SK3}/>`;
  if (t === 'grin') return `<path d="M${x - 10 * s} ${y}q${10 * s} ${12 * s} ${20 * s} 0z" fill="#fff" ${SK3}/><path d="M${x - 10 * s} ${y}h${20 * s}" ${SK3}/>`;
  return `<path d="M${x - 7 * s} ${y}q${7 * s} ${7 * s} ${14 * s} 0" fill="none" ${SK3}/>`;
}
const blush = (x, y, g, s = 1) => `<ellipse cx="${x - g}" cy="${y}" rx="${8 * s}" ry="${4.6 * s}" fill="#f59a9a" opacity=".75"/><ellipse cx="${x + g}" cy="${y}" rx="${8 * s}" ry="${4.6 * s}" fill="#f59a9a" opacity=".75"/>`;
const face = (x, y, g, e = 'dot', m = 'smile', s = 1) => blush(x, y + 12 * s, g + 6 * s, s) + eyes(x, y, g, e, s) + mouth(x, y + 12 * s, m, s);
const spark = (x, y, r = 8, c = '#f3c14b') => `<path d="M${x} ${y - r}Q${x + r * .18} ${y - r * .18} ${x + r} ${y}Q${x + r * .18} ${y + r * .18} ${x} ${y + r}Q${x - r * .18} ${y + r * .18} ${x - r} ${y}Q${x - r * .18} ${y - r * .18} ${x} ${y - r}Z" fill="${c}"/>`;
const heart = (x, y, s = 1, c = '#ef5b6b') => `<path d="M${x} ${y + 9 * s}C${x - 14 * s} ${y} ${x - 12 * s} ${y - 12 * s} ${x - 5 * s} ${y - 12 * s}C${x - 2 * s} ${y - 12 * s} ${x} ${y - 9 * s} ${x} ${y - 7 * s}C${x} ${y - 9 * s} ${x + 2 * s} ${y - 12 * s} ${x + 5 * s} ${y - 12 * s}C${x + 12 * s} ${y - 12 * s} ${x + 14 * s} ${y} ${x} ${y + 9 * s}Z" fill="${c}"/>`;
const note = (x, y, c = '#2fa596') => `<path d="M${x} ${y}v-18l12-4v18" fill="none" stroke="${c}" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="${x - 4}" cy="${y}" rx="5" ry="4" fill="${c}"/><ellipse cx="${x + 8}" cy="${y - 4}" rx="5" ry="4" fill="${c}"/>`;
const steam = (x, y) => `<path d="M${x} ${y}c-8-8 8-14 0-24M${x + 16} ${y + 2}c-8-8 8-14 0-24M${x - 16} ${y + 2}c-8-8 8-14 0-24" fill="none" stroke="#c9d6dc" stroke-width="4" stroke-linecap="round"/>`;
// өлзий хээ (хялбаршуулсан)
const olzii = (x, y, r, c, w = 4) => `<g transform="translate(${x} ${y}) rotate(45)" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"><rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" rx="${r * .2}"/><path d="M${-r / 3} ${-r}V${r}M${r / 3} ${-r}V${r}M${-r} ${-r / 3}H${r}M${-r} ${r / 3}H${r}"/><circle cx="${-r - r * .32}" cy="${-r - r * .32}" r="${r * .34}"/><circle cx="${r + r * .32}" cy="${r + r * .32}" r="${r * .34}"/><circle cx="${r + r * .32}" cy="${-r - r * .32}" r="${r * .34}"/><circle cx="${-r - r * .32}" cy="${r + r * .32}" r="${r * .34}"/></g>`;
// хүний биеийн дээд хэсэг (дээл) — хаад хатдад
const bust = (c1, c2, trim = '#e0a93c') => `<path d="M38 198C38 160 62 140 100 140C138 140 162 160 162 198Z" fill="${c1}" ${SK}/><path d="M100 142C92 156 86 172 84 198" fill="none" stroke="${trim}" stroke-width="7"/><path d="M76 146Q100 162 124 146" fill="none" stroke="${c2}" stroke-width="8" stroke-linecap="round"/><path d="M76 146Q100 162 124 146" fill="none" ${SK3}/>`;
const head = (x = 100, y = 98, r = 44) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .94}" fill="${SKIN}" ${SK}/>`;

// ---- Бөмбөгөр (гэр сахиус) ----
const BE = {
  calm: eyes(90, 132, 18), happy: eyes(90, 132, 18, 'happy'), wink: eyes(90, 132, 18, 'wink'),
  sleepy: `<path d="M66 134h14M100 134h14" ${SK}/>`, wow: eyes(90, 132, 18, 'dot', 1.35),
  love: heart(72, 133, 1.15) + heart(108, 133, 1.15), sad: eyes(90, 134, 18) + `<path d="M62 120l14 4M118 120l-14 4" ${SK}/><path d="M68 146q-4 8 0 11q4-3 0-11z" fill="#7cc4ee"/>`
};
const BM = { calm: mouth(90, 148), happy: mouth(90, 146, 'open'), wink: mouth(90, 146, 'cat', .9), sleepy: `<ellipse cx="90" cy="151" rx="4" ry="4.5" fill="#c94a3a"/>`, wow: mouth(90, 145, 'o', 1.2), love: mouth(90, 146, 'open'), sad: mouth(90, 148, 'sad') };
const BX = {
  calm: '', happy: spark(152, 40) + spark(24, 70, 6),
  wink: spark(152, 46, 9, '#2fa596'), love: heart(154, 52, 1.2) + heart(22, 66, .9, '#f7a1ad'),
  sleepy: `<text x="134" y="58" font-family="Montserrat,Arial,sans-serif" font-size="26" font-weight="800" fill="#8fa8c4">z</text><text x="152" y="38" font-family="Montserrat,Arial,sans-serif" font-size="18" font-weight="800" fill="#8fa8c4">z</text>`,
  wow: spark(154, 40, 11) + spark(20, 56, 8) + spark(162, 100, 6), sad: `<path d="M142 40q10 0 10 10t-10 10h-6q-6 0-6-6t6-6q0-8 6-8z" fill="#cfd9e3"/>`
};
export function gerSvg(e = 'calm', vb = '0 0 180 200') {
  return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<ellipse cx="90" cy="192" rx="62" ry="6" fill="#0000001a"/>
<ellipse cx="62" cy="182" rx="15" ry="9" fill="#e8673c" ${SK3}/><ellipse cx="118" cy="182" rx="15" ry="9" fill="#e8673c" ${SK3}/>
<rect x="26" y="92" width="128" height="86" rx="16" fill="#fffaf1" ${SK}/>
<path d="M30 106h120" stroke="#2fa596" stroke-width="4" stroke-dasharray="10 6"/>
<path d="M16 100Q90 16 164 100Z" fill="#fffaf1" ${SK}/>
<path d="M90 36v62M56 52l16 44M124 52l-16 44" stroke="#e8673c" stroke-width="3.5" stroke-linecap="round"/>
<path d="M40 166h100" stroke="#2fa596" stroke-width="4" stroke-dasharray="10 6"/>
<circle cx="90" cy="34" r="11" fill="#e0a93c" ${SK3}/>
${blush(90, 145, 30)}${BE[e]}${BM[e]}${BX[e]}</svg>`;
}

// ---- стикерүүд ----
const S = {};
const add = (id, pack, label, intents, body, extra = {}) => { S[id] = { id, pack, label, intents, body, ...extra }; };

// Бөмбөгөр багц
add('bm-happy', 'bomboogor', 'Сайн уу!', ['greet', 'morning'], () => gerSvg('happy', '-10 -6 200 206'));
add('bm-love', 'bomboogor', 'Хайртай шүү!', ['love', 'thanks', 'miss'], () => gerSvg('love', '-10 -6 200 206'));
add('bm-wow', 'bomboogor', 'Гайхалтай!', ['congrats', 'birthday', 'newthing'], () => gerSvg('wow', '-10 -6 200 206'));
add('bm-wink', 'bomboogor', 'Тэгье!', ['travel', 'exam'], () => gerSvg('wink', '-10 -6 200 206'));
add('bm-sad', 'bomboogor', 'Гуниглаа…', ['sad', 'lonely', 'condol'], () => gerSvg('sad', '-10 -6 200 206'));
add('bm-sleepy', 'bomboogor', 'Нойр хүрлээ', ['sleep'], () => gerSvg('sleepy', '-10 -6 200 206'));
add('bm-calm', 'bomboogor', 'Тайван байна', ['greet', 'none'], () => gerSvg('calm', '-10 -6 200 206'));

// Монгол багц
add('botgo', 'mongol', 'Ботго шиг хөөрхөн', ['love', 'baby'], () => `
<circle cx="62" cy="126" r="30" fill="#d9a463" ${SK}/><circle cx="138" cy="126" r="30" fill="#d9a463" ${SK}/>
<rect x="56" y="150" width="16" height="40" rx="8" fill="#d9a463" ${SK}/><rect x="128" y="150" width="16" height="40" rx="8" fill="#d9a463" ${SK}/>
<rect x="48" y="118" width="104" height="54" rx="27" fill="#e9bf86" ${SK}/>
<ellipse cx="52" cy="54" rx="13" ry="8" transform="rotate(-30 52 54)" fill="#d9a463" ${SK}/><ellipse cx="148" cy="54" rx="13" ry="8" transform="rotate(30 148 54)" fill="#d9a463" ${SK}/>
<ellipse cx="100" cy="76" rx="48" ry="44" fill="#f0c993" ${SK}/>
<path d="M78 36q6-14 14-4q6-12 14 0q8-10 14 4q-22 8-42 0z" fill="#c58c4f" ${SK3}/>
<ellipse cx="100" cy="102" rx="27" ry="18" fill="#f8e0bc" ${SK}/>
<ellipse cx="92" cy="98" rx="3" ry="4" fill="${K}"/><ellipse cx="108" cy="98" rx="3" ry="4" fill="${K}"/>
${mouth(100, 106, 'smile', .8)}${blush(100, 86, 34)}${eyes(100, 70, 19)}${heart(160, 30, .9)}`);

add('airag', 'mongol', 'Айраг уу!', ['food', 'naadam'], () => `
<path d="M34 92H166Q162 168 100 172Q38 168 34 92Z" fill="#fffaf2" ${SK}/>
<path d="M44 116H156" stroke="#9aa9b4" stroke-width="9"/><path d="M44 116H156" stroke="#d4dde3" stroke-width="4"/>
${olzii(100, 150, 7, '#2fa596', 3)}
<ellipse cx="100" cy="92" rx="66" ry="15" fill="#f6efdf" ${SK}/>
<circle cx="76" cy="88" r="4" fill="#fff" ${SK3}/><circle cx="118" cy="86" r="3" fill="#fff" ${SK3}/><circle cx="132" cy="94" r="5" fill="#fff" ${SK3}/>
${face(100, 128, 26, 'happy', 'open', .9)}${spark(36, 50)}${spark(166, 44, 10)}${spark(150, 64, 5)}`);

add('tsai', 'mongol', 'Цай уух уу?', ['food', 'cold', 'greet', 'back'], () => `
${steam(100, 70)}
<path d="M38 94H162Q158 166 100 170Q42 166 38 94Z" fill="#ffffff" ${SK}/>
<path d="M46 112Q100 122 154 112" fill="none" stroke="#3d7cc9" stroke-width="5"/>
<path d="M60 156q8-8 16 0t16 0t16 0t16 0" fill="none" stroke="#3d7cc9" stroke-width="3.5" stroke-linecap="round"/>
<ellipse cx="100" cy="94" rx="62" ry="14" fill="#e3c79a" ${SK}/>
${face(100, 128, 24, 'closed', 'smile', .9)}`);

add('buuz', 'mongol', 'Бууз идэх үү?', ['food', 'tsagaan'], () => `
<ellipse cx="100" cy="170" rx="80" ry="18" fill="#ffffff" ${SK}/><ellipse cx="100" cy="170" rx="64" ry="11" fill="none" stroke="#3d7cc9" stroke-width="3"/>
${steam(100, 42)}
<path d="M36 158Q30 86 100 64Q170 86 164 158Q100 176 36 158Z" fill="#fffbf3" ${SK}/>
<path d="M100 66L74 92M100 66L88 96M100 66L112 96M100 66L126 92M100 66L60 104M100 66L140 104" stroke="#e6d6bd" stroke-width="3" stroke-linecap="round"/>
<circle cx="100" cy="64" r="8" fill="#fffbf3" ${SK3}/>
${face(100, 122, 26, 'dot', 'open', .95)}`);

add('tarvaga', 'mongol', 'Сайн уу!', ['greet', 'morning'], () => `
<circle cx="70" cy="48" r="11" fill="#9a6b42" ${SK}/><circle cx="130" cy="48" r="11" fill="#9a6b42" ${SK}/>
<path d="M100 34C144 34 156 78 154 120C152 162 132 186 100 186C68 186 48 162 46 120C44 78 56 34 100 34Z" fill="#bb8b5d" ${SK}/>
<ellipse cx="100" cy="140" rx="34" ry="40" fill="#ecd3ad"/>
<ellipse cx="78" cy="188" rx="16" ry="8" fill="#9a6b42" ${SK}/><ellipse cx="122" cy="188" rx="16" ry="8" fill="#9a6b42" ${SK}/>
<ellipse cx="78" cy="132" rx="12" ry="9" fill="#9a6b42" ${SK}/>
<path d="M140 118C156 104 162 84 168 70" fill="none" stroke="#bb8b5d" stroke-width="16" stroke-linecap="round"/>
<circle cx="170" cy="66" r="11" fill="#9a6b42" ${SK}/>
<path d="M178 40q12 6 12 20M186 32q16 10 14 30" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>
${eyes(100, 80, 20)}${blush(100, 98, 30)}
<ellipse cx="100" cy="94" rx="7" ry="5" fill="${K}"/>
<path d="M100 99v6" ${SK3}/><path d="M86 104q14 10 28 0" fill="none" ${SK3}/>
<rect x="94" y="106" width="12" height="11" rx="2" fill="#fff" ${SK3}/><path d="M100 106v11" stroke="${K}" stroke-width="2"/>`);

add('khadag', 'mongol', 'Хүндэтгэе', ['thanks', 'tsagaan', 'congrats', 'wedding'], () => `
<path d="M24 64C60 34 96 96 136 66C152 54 166 54 178 60L176 104C164 98 152 98 138 110C98 142 62 80 28 110Z" fill="#7fb6ea" ${SK}/>
<path d="M44 74C76 62 104 112 140 84M40 92C72 80 104 128 140 102" fill="none" stroke="#b8d8f5" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/>
${olzii(92, 88, 8, '#d9ecfb', 3)}
<path d="M28 110l-4 14M34 106l-2 15M22 114l-6 12M178 104l4 14M172 102l2 15M184 102l6 12" ${SK3}/>
<path d="M24 64l-6-12M30 60l-3-13M178 60l6-12M172 58l3-13" ${SK3}/>
${spark(50, 150, 12)}${spark(150, 150, 9)}${spark(100, 30, 8)}${spark(166, 130, 6)}`);

const shagaiPath = 'M-34 -10C-34 -30 -12 -34 0 -34C14 -34 34 -30 34 -10C26 -2 26 4 34 12C34 30 14 34 0 34C-12 34 -34 30 -34 12C-26 4 -26 -2 -34 -10Z';
add('shagai', 'mongol', 'Шагай харвах уу?', ['naadam', 'tsagaan'], () => `
<g transform="translate(50 64) rotate(-20) scale(.62)"><path d="${shagaiPath}" fill="#f6ead3" ${SK}/><path d="M-14 -6q14 10 28 0" fill="none" stroke="#c9b18c" stroke-width="5"/></g>
<g transform="translate(152 58) rotate(18) scale(.62)"><path d="${shagaiPath}" fill="#efe0c2" ${SK}/><circle cx="0" cy="0" r="10" fill="none" stroke="#c9b18c" stroke-width="5"/></g>
<g transform="translate(160 150) rotate(-10) scale(.6)"><path d="${shagaiPath}" fill="#f6ead3" ${SK}/><path d="M-16 0h32" stroke="#c9b18c" stroke-width="6" stroke-linecap="round"/></g>
<g transform="translate(92 128) scale(1.25)"><path d="${shagaiPath}" fill="#fff6e6" ${SK3}/></g>
${face(92, 120, 18, 'wink', 'open', .9)}`);

add('khuur', 'mongol', 'Сэтгэл уярлаа', ['love', 'thanks', 'miss'], () => `
<rect x="94" y="40" width="14" height="96" rx="4" fill="#8a4b25" ${SK}/>
<path d="M112 46C114 22 96 10 78 16L62 28L68 38L82 34C86 42 94 48 104 48Z" fill="#8a4b25" ${SK}/>
<circle cx="80" cy="25" r="2.6" fill="#f6d9a8"/><path d="M96 16l6-10l4 12" fill="#8a4b25" ${SK3}/>
<path d="M88 62h-10M88 76h-10" stroke="#6b3a1c" stroke-width="6" stroke-linecap="round"/>
<path d="M64 126H136L144 192H56Z" fill="#c8763c" ${SK}/>
<path d="M98 48V186M104 48V186" stroke="#f6e7c8" stroke-width="1.8"/>
${face(100, 146, 20, 'closed', 'smile', .85)}
<path d="M22 196L182 160" stroke="#6b4226" stroke-width="6" stroke-linecap="round"/><path d="M24 188L180 152" stroke="#f1e5cf" stroke-width="2"/>${note(152, 64)}${note(40, 92, '#e8673c')}`);

add('mori', 'mongol', 'Давхиж очлоо!', ['travel', 'naadam', 'back'], () => `
<path d="M10 84h24M4 104h30M14 124h20" stroke="#c4cfd6" stroke-width="5" stroke-linecap="round"/>
<path d="M52 104C32 94 20 106 14 124C28 114 38 118 52 118Z" fill="#5a3020" ${SK}/>
<path d="M128 128L152 148L168 146M116 132L130 162L146 168M70 128L48 150L32 148M82 134L68 164L54 170" fill="none" stroke="${K}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M128 128L152 148L168 146M116 132L130 162L146 168M70 128L48 150L32 148M82 134L68 164L54 170" fill="none" stroke="#c46c3a" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
<ellipse cx="96" cy="114" rx="52" ry="30" fill="#c46c3a" ${SK}/>
<path d="M76 90h40l-4 26h-32z" fill="#2f6fb0" ${SK3}/><path d="M80 98h32" stroke="#e0a93c" stroke-width="3"/>
<path d="M124 104C126 78 136 58 154 50C174 44 188 58 184 74C182 86 170 88 160 86L150 84C148 96 144 106 138 114Z" fill="#c46c3a" ${SK}/>
<ellipse cx="176" cy="74" rx="10" ry="8" fill="#e7a47a"/><circle cx="178" cy="72" r="2" fill="${K}"/>
<path d="M150 50L150 32L162 48Z" fill="#c46c3a" ${SK3}/>
<path d="M152 46C136 50 126 70 122 100C114 82 118 62 132 50C140 44 148 42 152 46Z" fill="#5a3020" ${SK3}/>
<path d="M160 44l10-10l2 12z" fill="#7fb6ea" ${SK3}/>
${eye(160, 64, 1.05)}<ellipse cx="166" cy="80" rx="6" ry="3.4" fill="#f59a9a" opacity=".8"/>`);

add('bukh', 'mongol', 'Ялалт!', ['congrats', 'naadam', 'exam'], () => `
<path d="M80 108C54 102 30 88 10 66C18 98 44 122 78 132Z" fill="#2b5fa8" ${SK}/><path d="M120 108C146 102 170 88 190 66C182 98 156 122 122 132Z" fill="#2b5fa8" ${SK}/>
<path d="M24 82l-10 4M36 96l-12 6M176 82l10 4M164 96l12 6" stroke="#9bb8e0" stroke-width="3" stroke-linecap="round"/>
<path d="M80 104Q100 98 120 104L120 146Q100 152 80 146Z" fill="${SKIN}" ${SK}/>
<path d="M80 104L74 146M120 104L126 146" stroke="#2b5fa8" stroke-width="7"/>
<path d="M78 144H122L118 164Q100 168 82 164Z" fill="#d64541" ${SK}/>
<rect x="84" y="162" width="12" height="18" fill="${SKIN}" ${SK3}/><rect x="104" y="162" width="12" height="18" fill="${SKIN}" ${SK3}/>
<path d="M80 176h18v16H70q-6 0-4-8q2-8 14-8z" fill="#8b3a2a" ${SK3}/><path d="M120 176h-18v16h28q6 0 4-8q-2-8-14-8z" fill="#8b3a2a" ${SK3}/>
${head(100, 74, 32)}
<path d="M66 64Q100 6 134 64Z" fill="#d64541" ${SK}/><path d="M66 64h68" stroke="#2b5fa8" stroke-width="8" stroke-linecap="round"/><circle cx="100" cy="24" r="6" fill="#e0a93c" ${SK3}/>
${face(100, 80, 14, 'happy', 'big', .8)}${spark(30, 40, 10)}${spark(170, 36, 9)}`);

add('khurga', 'mongol', 'Хурга шиг номхон', ['sorry', 'greet', 'love'], () => `
<rect x="64" y="150" width="14" height="34" rx="6" fill="#4b3a33" ${SK3}/><rect x="122" y="150" width="14" height="34" rx="6" fill="#4b3a33" ${SK3}/>
<path d="M40 120a24 24 0 0 1 20-34a26 26 0 0 1 40-14a26 26 0 0 1 40 14a24 24 0 0 1 20 34a24 24 0 0 1-20 34a26 26 0 0 1-40 10a26 26 0 0 1-40-10a24 24 0 0 1-20-34z" fill="#fffdf8" ${SK}/>
<ellipse cx="58" cy="92" rx="18" ry="9" transform="rotate(-25 58 92)" fill="#4b3a33" ${SK3}/><ellipse cx="142" cy="92" rx="18" ry="9" transform="rotate(25 142 92)" fill="#4b3a33" ${SK3}/>
<ellipse cx="100" cy="108" rx="36" ry="34" fill="#f2e4d4" ${SK}/>
<path d="M80 72a10 10 0 0 1 14-6a10 10 0 0 1 16 2a9 9 0 0 1 4 12q-18-8-34 0a8 8 0 0 1 0-8z" fill="#fffdf8" ${SK3}/>
${face(100, 104, 16, 'closed', 'cat', .85)}`);

add('burged', 'mongol', 'Зорилгодоо хүр!', ['exam', 'newjob', 'congrats', 'sad'], () => `
<path d="M44 196C40 150 56 116 100 112C144 116 160 150 156 196Z" fill="#6e4127" ${SK}/>
<path d="M64 196C64 160 74 138 100 132C126 138 136 160 136 196" fill="#8a5634"/>
<path d="M70 150l10 10M90 146l8 12M110 146l-8 12M130 150l-10 10M76 172l10 10M124 172l-10 10" stroke="#5a3420" stroke-width="3" stroke-linecap="round"/>
<ellipse cx="100" cy="84" rx="48" ry="46" fill="#c99446" ${SK}/>
<path d="M56 98C62 120 80 132 100 132C120 132 138 120 144 98C130 108 70 108 56 98Z" fill="#8a5634"/>
${eyes(100, 76, 20, 'fierce', 1)}${blush(100, 96, 32)}
<path d="M86 92C86 80 114 80 114 92C114 104 106 116 100 122C94 116 86 104 86 92Z" fill="#f2c14e" ${SK}/>
<path d="M94 112C98 120 102 120 106 112" fill="#3b2b24"/>
<path d="M58 48l-6-14l14 8M142 48l6-14l-14 8" fill="#c99446" ${SK3}/>${spark(170, 50, 10)}${spark(26, 40, 7)}`);

add('bankhar', 'mongol', 'Нохой хорио!', ['greet', 'back', 'none'], () => `
<path d="M150 150q24-14 26-40" fill="none" stroke="#2a2629" stroke-width="12" stroke-linecap="round"/><path d="M168 96l10-6M182 104l10 2" stroke="#9aa4ad" stroke-width="3" stroke-linecap="round"/>
<path d="M50 196C44 146 64 116 100 114C136 116 156 146 150 196Z" fill="#2a2629" stroke="#141214" stroke-width="4"/>
<ellipse cx="78" cy="190" rx="16" ry="9" fill="#d69a5c" stroke="#141214" stroke-width="3"/><ellipse cx="122" cy="190" rx="16" ry="9" fill="#d69a5c" stroke="#141214" stroke-width="3"/>
<path d="M44 56C30 70 26 104 42 118C54 104 58 80 58 62Z" fill="#1d1a1c" stroke="#141214" stroke-width="4" stroke-linejoin="round"/>
<path d="M156 56C170 70 174 104 158 118C146 104 142 80 142 62Z" fill="#1d1a1c" stroke="#141214" stroke-width="4" stroke-linejoin="round"/>
<path d="M100 32C140 32 158 60 156 92C154 122 130 140 100 140C70 140 46 122 44 92C42 60 60 32 100 32Z" fill="#2f2b2f" stroke="#141214" stroke-width="4"/>
<path d="M60 44q10-8 18 0M122 44q10-8 18 0" fill="none" stroke="#3d383d" stroke-width="5" stroke-linecap="round"/>
<ellipse cx="78" cy="68" rx="7" ry="5" fill="#d69a5c"/><ellipse cx="122" cy="68" rx="7" ry="5" fill="#d69a5c"/>
<ellipse cx="100" cy="112" rx="32" ry="24" fill="#d69a5c" stroke="#141214" stroke-width="3"/>
<ellipse cx="100" cy="98" rx="11" ry="7.5" fill="#141214"/><ellipse cx="97" cy="96" rx="3" ry="2" fill="#5d575d"/>
<path d="M86 112q14 10 28 0M100 106v8" fill="none" stroke="#141214" stroke-width="3" stroke-linecap="round"/>
<path d="M92 116q8 22 16 0z" fill="#f07a8a" stroke="#141214" stroke-width="3" stroke-linejoin="round"/>
<ellipse cx="78" cy="84" rx="6.5" ry="8" fill="#fff"/><ellipse cx="122" cy="84" rx="6.5" ry="8" fill="#fff"/>
<ellipse cx="79" cy="86" rx="4.2" ry="5.4" fill="#141214"/><ellipse cx="123" cy="86" rx="4.2" ry="5.4" fill="#141214"/>
<circle cx="77.6" cy="84" r="1.6" fill="#fff"/><circle cx="121.6" cy="84" r="1.6" fill="#fff"/>`);

add('boov', 'mongol', 'Сар шинийн мэнд!', ['tsagaan'], () => `
<ellipse cx="100" cy="182" rx="86" ry="14" fill="#fff" ${SK}/><ellipse cx="100" cy="182" rx="70" ry="8" fill="none" stroke="#3d7cc9" stroke-width="3"/>
<rect x="40" y="146" width="120" height="30" rx="10" fill="#e3ad6b" ${SK}/>
<rect x="44" y="120" width="112" height="28" rx="10" fill="#ebbb7e" ${SK}/>
<rect x="48" y="96" width="104" height="26" rx="10" fill="#e3ad6b" ${SK}/>
<circle cx="70" cy="134" r="6" fill="none" stroke="#c98a45" stroke-width="3"/><circle cx="130" cy="134" r="6" fill="none" stroke="#c98a45" stroke-width="3"/>
<circle cx="66" cy="109" r="5" fill="none" stroke="#c98a45" stroke-width="3"/><circle cx="134" cy="109" r="5" fill="none" stroke="#c98a45" stroke-width="3"/>
<rect x="66" y="76" width="22" height="20" rx="5" fill="#fffdf6" ${SK3}/><rect x="90" y="70" width="22" height="26" rx="5" fill="#fffdf6" ${SK3}/><rect x="114" y="78" width="20" height="18" rx="5" fill="#fffdf6" ${SK3}/>
<path d="M76 62l12 4l-2 8l-12-4z" fill="#e8673c" ${SK3}/><path d="M104 54l12-2l2 8l-12 2z" fill="#2fa596" ${SK3}/><path d="M122 64l10 6l-4 7l-10-6z" fill="#e0a93c" ${SK3}/>
${face(100, 156, 22, 'happy', 'open', .85)}${spark(30, 60, 9)}${spark(172, 52, 11)}`);

add('olzii', 'mongol', 'Хайртай шүү', ['love', 'wedding', 'miss', 'thanks'], () => `
<path d="M100 184C40 140 20 108 22 76C24 46 48 28 72 30C86 32 96 40 100 52C104 40 114 32 128 30C152 28 176 46 178 76C180 108 160 140 100 184Z" fill="#e8505b" ${SK}/>
<path d="M44 68C46 54 56 46 66 46" fill="none" stroke="#ff9aa2" stroke-width="7" stroke-linecap="round"/>
${olzii(100, 98, 22, '#ffd36b', 5)}${spark(178, 28, 10)}${spark(22, 150, 7)}${spark(170, 150, 6)}`);

add('toono', 'mongol', 'Өглөөний мэнд!', ['morning', 'home'], () => `
<g stroke="#e8673c" stroke-width="7" stroke-linecap="round">${Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8; return `<path d="M${100 + Math.cos(a) * 66} ${100 + Math.sin(a) * 66}L${100 + Math.cos(a) * 96} ${100 + Math.sin(a) * 96}"/>`; }).join('')}</g>
<circle cx="100" cy="100" r="62" fill="#ffd66b" stroke="#a8622e" stroke-width="12"/>
<circle cx="100" cy="100" r="62" fill="none" ${SK}/>
${face(100, 94, 18, 'happy', 'open', 1)}`);

add('uvuu', 'mongol', 'Сайн, сайн!', ['greet', 'back', 'tsagaan'], () => `
${bust('#2f6fb0', '#e0a93c')}
${head(100, 104, 44)}
<path d="M54 80C50 50 74 30 100 30C126 30 150 50 146 80C140 70 60 70 54 80Z" fill="#d6372f" ${SK}/>
<path d="M100 30l0-14" ${SK}/><circle cx="100" cy="12" r="6" fill="#d6372f" ${SK3}/>
<path d="M44 92C40 68 60 66 66 82C70 96 66 120 58 132C50 126 46 108 44 92Z" fill="#d98a3d" ${SK}/>
<path d="M156 92C160 68 140 66 134 82C130 96 134 120 142 132C150 126 154 108 156 92Z" fill="#d98a3d" ${SK}/>
<path d="M50 82Q100 58 150 82Q148 70 100 64Q52 70 50 82Z" fill="#e89a4c" ${SK}/>
<path d="M74 92q8-5 14 0M112 92q8-5 14 0" fill="none" stroke="#b9b2aa" stroke-width="5" stroke-linecap="round"/>
${eyes(100, 102, 18, 'happy')}${blush(100, 116, 28)}
<path d="M100 122C90 118 76 122 70 134C80 130 90 130 100 128C110 130 120 130 130 134C124 122 110 118 100 122Z" fill="#e7e2dc" ${SK3}/>
<path d="M92 134q8 8 16 0" fill="#c94a3a" ${SK3}/><path d="M94 140q6 12 12 0z" fill="#e7e2dc" ${SK3}/>`);

// Хаад хатад багц
add('chinggis', 'khaad', 'Нэгдье!', ['congrats', 'exam', 'newjob', 'sad'], () => `
<path d="M150 150C160 128 166 108 166 86" fill="none" stroke="${K}" stroke-width="26" stroke-linecap="round"/><path d="M150 150C160 128 166 108 166 86" fill="none" stroke="#e0a93c" stroke-width="18" stroke-linecap="round"/>
<circle cx="166" cy="78" r="14" fill="${SKIN}" ${SK}/><path d="M158 74h14M158 80h14" stroke="${SKIN2}" stroke-width="3" stroke-linecap="round"/>
${bust('#e0a93c', '#2f6fb0', '#2f6fb0')}
${head(100, 104, 44)}
<path d="M56 86C52 52 74 26 100 26C126 26 148 52 144 86Z" fill="#f4efe4" ${SK}/>
<path d="M100 26C92 40 92 60 100 78M100 26C108 40 108 60 100 78" fill="none" stroke="#2f6fb0" stroke-width="4"/>
<circle cx="100" cy="22" r="8" fill="#d6372f" ${SK3}/>
<path d="M48 90C48 72 152 72 152 90C152 100 132 96 100 96C68 96 48 100 48 90Z" fill="#6b4a32" ${SK}/>
<path d="M60 86q6-3 12 0M90 84q6-3 12 0M122 86q6-3 12 0" fill="none" stroke="#8d6a4e" stroke-width="3" stroke-linecap="round"/>
<path d="M76 104l16 3M124 104l-16 3" ${SK}/>
${eye(84, 114, .95)}${eye(116, 114, .95)}${blush(100, 126, 30)}
<path d="M100 126C90 122 78 124 70 138C80 134 90 134 100 132C110 134 120 134 130 138C122 124 110 122 100 126Z" fill="#4a3426" ${SK3}/>
<path d="M92 136q8 6 16 0" fill="none" ${SK3}/><path d="M94 140q6 16 12 0z" fill="#4a3426" ${SK3}/>`, {
  who: 'Чингис хаан', story: '1206 онд монгол аймгуудыг нэгтгэж, Их Монгол Улсыг байгуулсан. Тиймээс түүний стикер «Нэгдье!» гэж уриална.'
});

add('borte', 'khaad', 'Ухаалаг шийд', ['sorry', 'exam', 'sad', 'none'], () => `
<path d="M144 150C152 136 156 122 152 108" fill="none" stroke="${K}" stroke-width="22" stroke-linecap="round"/><path d="M144 150C152 136 156 122 152 108" fill="none" stroke="#c7323b" stroke-width="14" stroke-linecap="round"/>
<circle cx="152" cy="102" r="11" fill="${SKIN}" ${SK}/><path d="M152 92V72" stroke="${K}" stroke-width="13" stroke-linecap="round"/><path d="M152 92V72" stroke="${SKIN}" stroke-width="6" stroke-linecap="round"/>
${spark(168, 62, 9)}
${bust('#c7323b', '#e0a93c')}
<path d="M58 104C52 140 64 160 72 168M142 104C148 140 136 160 128 168" fill="none" stroke="#2b2220" stroke-width="12" stroke-linecap="round"/>
${head(100, 106, 42)}
<path d="M58 100C56 72 74 58 100 58C126 58 144 72 142 100C130 86 70 86 58 100Z" fill="#2b2220" ${SK}/>
<path d="M84 64L80 16H120L116 64Z" fill="#c7323b" ${SK}/>
<path d="M74 16H126L122 6H78Z" fill="#e0a93c" ${SK3}/>
<path d="M82 40H118M82 52H118" stroke="#e0a93c" stroke-width="4"/>
<path d="M100 6C96 -10 112 -14 116 -4C110 -6 104 -2 100 6Z" fill="#2fa596" ${SK3}/>
<circle cx="56" cy="124" r="5" fill="#fff" ${SK3}/><circle cx="56" cy="136" r="4" fill="#e0a93c" ${SK3}/><circle cx="144" cy="124" r="5" fill="#fff" ${SK3}/><circle cx="144" cy="136" r="4" fill="#e0a93c" ${SK3}/>
${eyes(100, 112, 17, 'dot', .95)}<path d="M76 106l-5-4M124 106l5-4" ${SK3}/>${blush(100, 126, 28)}${mouth(100, 128, 'smile', .9)}`, {
  who: 'Бөртэ хатан', story: 'Чингис хааны их хатан. Нууц товчоонд Тэмүжинд Жамухаас салж нүүх ухаалаг зөвлөгөө өгснөөр тэмдэглэгдсэн. Өндөр бохтаг малгай нь эзэнт гүрний үеийн хатдын тэмдэг байв.'
});

add('oelun', 'khaad', 'Санаа бүү зов', ['sad', 'sick', 'food', 'lonely'], () => `
${bust('#2fa596', '#e0a93c')}
${head(100, 104, 42)}
<path d="M54 110C50 70 70 44 100 44C130 44 150 70 146 110C140 96 134 82 100 80C66 82 60 96 54 110Z" fill="#1f6f78" ${SK}/>
<path d="M54 110C50 130 54 148 62 160L74 150C66 138 62 124 62 110Z" fill="#1f6f78" ${SK3}/><path d="M146 110C150 130 146 148 138 160L126 150C134 138 138 124 138 110Z" fill="#1f6f78" ${SK3}/>
<path d="M70 50C80 30 120 30 130 50Z" fill="#e0a93c" ${SK3}/><circle cx="100" cy="30" r="6" fill="#d6372f" ${SK3}/>
${eyes(100, 108, 17, 'closed')}${blush(100, 122, 28)}${mouth(100, 124, 'smile', .9)}${heart(160, 60, 1.1)}${heart(40, 74, .8, '#f7a1ad')}
<path d="M60 152H140Q136 192 100 194Q64 192 60 152Z" fill="#fff" ${SK}/><ellipse cx="100" cy="152" rx="40" ry="9" fill="#e3c79a" ${SK3}/>
<path d="M68 166Q100 174 132 166" fill="none" stroke="#3d7cc9" stroke-width="4"/>
<circle cx="58" cy="168" r="11" fill="${SKIN}" ${SK3}/><circle cx="142" cy="168" r="11" fill="${SKIN}" ${SK3}/>`, {
  who: 'Өэлүн эх', story: 'Тэмүжиний эх. Нөхрөө алдсаны дараа хүүхдүүдээ ганцаараа өсгөж, эв нэгдэлтэй байхыг сургасан тэвчээртэй ээж. Нууц товчоонд түүний сургаалууд тэмдэглэгдсэн.'
});

add('khubilai', 'khaad', 'Санаа гарлаа!', ['congrats', 'newjob', 'exam'], () => `
${bust('#24407a', '#e0a93c')}
<path d="M62 168l6 6M76 176l4 8M124 176l-4 8M138 168l-6 6" stroke="#e0a93c" stroke-width="4" stroke-linecap="round"/>
${head(100, 106, 46)}
<path d="M58 84C58 52 78 40 100 40C122 40 142 52 142 84Z" fill="#3a2f45" ${SK}/>
<ellipse cx="100" cy="84" rx="64" ry="12" fill="#3a2f45" ${SK}/>
<path d="M100 40V26" ${SK}/><circle cx="100" cy="22" r="8" fill="#d6372f" ${SK3}/><path d="M96 18l4-6l4 6" fill="#e0a93c"/>
${eyes(100, 110, 19, 'happy')}${blush(100, 124, 32)}
<path d="M100 128C92 126 82 128 76 136C84 134 92 134 100 132C108 134 116 134 124 136C118 128 108 126 100 128Z" fill="#4a3426" ${SK3}/>
${mouth(100, 136, 'open', .8)}<path d="M96 146q4 8 8 0z" fill="#4a3426" ${SK3}/>
<g transform="translate(162 46)"><circle r="18" fill="#ffe27a" ${SK}/><path d="M-6 -2q6-10 12 0q-2 6-6 8q-4-2-6-8z" fill="#fff4bf"/></g>
<path d="M162 18v-10M188 46h10M182 26l7-7M142 26l-7-7" stroke="#f3c14b" stroke-width="4" stroke-linecap="round"/>
<g transform="translate(34 160) rotate(-14)"><rect x="-18" y="-24" width="36" height="48" rx="4" fill="#f6ead3" ${SK3}/><path d="M-10 -12h20M-10 -2h20M-10 8h14" stroke="#b08b5c" stroke-width="3" stroke-linecap="round"/></g>`, {
  who: 'Хубилай хаан', story: 'Чингис хааны ач. 1271 онд Юань гүрнийг байгуулсан. Дөрвөлжин бичиг зохиолгож, цаасан мөнгийг өргөн хэрэглээнд нэвтрүүлсэн шинэчлэгч хаан.'
});

add('mandukhai', 'khaad', 'Би чадна!', ['exam', 'sad', 'newjob', 'congrats'], () => `
<path d="M150 40C186 70 186 130 150 160" fill="none" stroke="#8a4b25" stroke-width="7" stroke-linecap="round"/><path d="M150 40L150 160" stroke="#f1e5cf" stroke-width="2"/>
<rect x="34" y="54" width="20" height="70" rx="6" transform="rotate(-18 44 89)" fill="#8a4b25" ${SK3}/>
<path d="M30 52l-4-14l8 4M40 48l2-14l6 8M50 50l6-12l4 10" fill="none" stroke="#d6372f" stroke-width="4" stroke-linecap="round"/>
${bust('#6a3f95', '#e0a93c')}
<path d="M78 150h44l-4 18H82z" fill="#9aa7b3" ${SK3}/><path d="M86 156h28" stroke="#d4dde3" stroke-width="3"/>
<path d="M60 112C54 140 60 160 66 172M140 112C146 140 140 160 134 172" fill="none" stroke="#2b2220" stroke-width="11" stroke-linecap="round"/>
<circle cx="66" cy="176" r="5" fill="#d6372f" ${SK3}/><circle cx="134" cy="176" r="5" fill="#d6372f" ${SK3}/>
${head(100, 108, 42)}
<path d="M56 100C54 62 76 40 100 40C124 40 146 62 144 100C134 90 66 90 56 100Z" fill="#9aa7b3" ${SK}/>
<path d="M64 84Q100 70 136 84" fill="none" stroke="#e0a93c" stroke-width="6"/>
<path d="M100 40V22" ${SK}/><path d="M100 22C88 10 92 -2 100 2C108 -2 112 10 100 22Z" fill="#d6372f" ${SK3}/>
<path d="M56 100L50 128L62 124Z M144 100L150 128L138 124Z" fill="#9aa7b3" ${SK3}/>
${eyes(100, 114, 17, 'fierce', .95)}${blush(100, 128, 28)}${mouth(100, 130, 'grin', .85)}`, {
  who: 'Мандухай сэцэн хатан', story: '15-р зуунд задарсан монголчуудыг дахин нэгтгэж, Батмөнх Даян хааныг өсгөн хүмүүжүүлсэн. Өөрөө цэрэг удирдан тулалдсан баатар хатан.'
});

add('khutulun', 'khaad', 'Барилдах уу?', ['naadam', 'congrats', 'exam'], () => `
<path d="M66 156 L24 140" fill="none" stroke="${K}" stroke-width="28" stroke-linecap="round"/><path d="M66 156 L24 140" fill="none" stroke="#2fa596" stroke-width="20" stroke-linecap="round"/><path d="M24 140 L30 98" fill="none" stroke="${K}" stroke-width="22" stroke-linecap="round"/><path d="M24 140 L30 98" fill="none" stroke="${SKIN}" stroke-width="14" stroke-linecap="round"/><circle cx="31" cy="92" r="13" fill="${SKIN}" ${SK}/>
<path d="M134 156 L176 140" fill="none" stroke="${K}" stroke-width="28" stroke-linecap="round"/><path d="M134 156 L176 140" fill="none" stroke="#2fa596" stroke-width="20" stroke-linecap="round"/><path d="M176 140 L170 98" fill="none" stroke="${K}" stroke-width="22" stroke-linecap="round"/><path d="M176 140 L170 98" fill="none" stroke="${SKIN}" stroke-width="14" stroke-linecap="round"/><circle cx="169" cy="92" r="13" fill="${SKIN}" ${SK}/>
<path d="M18 124q8-10 18-6M182 124q-8-10-18-6" fill="none" stroke="#1f7f73" stroke-width="3" stroke-linecap="round"/>
${bust('#2fa596', '#e8673c', '#e8673c')}
<path d="M66 110C58 140 64 164 72 176M134 110C142 140 136 164 128 176" fill="none" stroke="#2b2220" stroke-width="10" stroke-linecap="round"/>
${head(100, 110, 40)}
<path d="M60 104C58 76 76 62 100 62C124 62 142 76 140 104C128 92 72 92 60 104Z" fill="#2b2220" ${SK}/>
<path d="M62 92Q100 76 138 92" fill="none" stroke="#e8673c" stroke-width="7" stroke-linecap="round"/><circle cx="100" cy="82" r="5" fill="#e0a93c" ${SK3}/>
${eyes(100, 114, 16, 'wink', .95)}${blush(100, 128, 26)}${mouth(100, 130, 'grin', .8)}${spark(100, 30, 10)}`, {
  who: 'Хотулун гүнж', story: 'Хайду хааны охин. Өөрийг нь барилдаж ялсан хүнтэй л гэрлэнэ гэж болзоод, олон эрийг ялсан тухай Марко Поло тэмдэглэн үлдээжээ.'
});


// ---- Бяцхан Монгол: зурагт стикер (stickers/bm/*.webp) ----
// [id, файл, дээрх бичиг/нэр, intents, бичих үед таних түлхүүр үгс]
const BAGA = [
  ['mn-hello', 'hello', 'Сайхан байна уу!', ['greet', 'morning'], ['сайн байна уу', 'сайхан байна уу', 'сайн уу', 'мэнд', 'sain uu', 'snu']],
  ['mn-cheer', 'cheer', 'Сайн байна!', ['greet', 'congrats'], ['сайн байна', 'сайн', 'гайгүй']],
  ['mn-cat', 'cat', 'Амар байна уу?', ['greet', 'tsagaan'], ['амар байна уу', 'амар', 'амарч']],
  ['mn-thanks', 'thanks', 'Баярлалаа!', ['thanks'], ['баярлалаа', 'bayrlalaa', 'гоё', 'thanks']],
  ['mn-lamb', 'lamb', 'Баярлалаа!', ['thanks', 'love'], ['баярлалаа', 'хурга']],
  ['mn-camel2', 'camel2', 'Баярлалаа!', ['thanks'], ['баярлалаа', 'тэмээ']],
  ['mn-pray', 'pray', 'Гуйя, баярлалаа', ['thanks', 'sorry'], ['гуйя', 'гуйж', 'уучлаарай', 'хүлцэл']],
  ['mn-heart', 'heart', 'Хайртай шүү', ['love', 'miss'], ['хайртай', 'хайр', 'санаж', 'love']],
  ['mn-wink', 'wink', 'Хайртай', ['love', 'miss'], ['хайртай', 'чамд', 'хөөрхөн']],
  ['mn-hug', 'hug', 'Тэвэрье', ['love', 'miss', 'lonely', 'sad'], ['тэвэр', 'тэврэ', 'ганцаар', 'гуниг', 'санаж']],
  ['mn-horse', 'horse', 'Явъя!', ['travel', 'bye', 'naadam'], ['явъя', 'явах', 'яв', 'гаръя', 'морь']],
  ['mn-camel', 'camel', 'Сайхан аялаарай!', ['travel', 'bye'], ['аялал', 'аялах', 'аян', 'зам', 'явж байна']],
  ['mn-cool', 'cool', 'Go!', ['exam', 'newjob', 'congrats'], ['go', 'гоу', 'чадна', 'эхэлье']],
  ['mn-warrior', 'warrior', 'Болно шүү!', ['exam', 'newjob', 'sad'], ['болно', 'чадна', 'зориг', 'тэмцээн', 'шалгалт']],
  ['mn-grandpa', 'grandpa', 'Амжилт хүсье!', ['exam', 'newjob', 'congrats', 'birthday'], ['амжилт', 'шалгалт', 'тэмцээн', 'ажил']],
  ['mn-grandma', 'grandma', 'Эрүүл энх байгаарай!', ['sick', 'cold', 'sneeze', 'birthday', 'tsagaan'], ['эрүүл', 'өвч', 'ханиад', 'эмнэлэг', 'төрсөн өдөр']],
  ['mn-sheep', 'sheep', 'Хөөх!', ['congrats', 'newthing'], ['хөөх', 'гайхалтай', 'мундаг', 'wow', 'ёстой']],
  ['mn-zugeer', 'zugeer', 'Зүгээр дээ', ['sorry', 'sad'], ['зүгээр', 'уучлаарай', 'гайгүй', 'zgr']],
  ['mn-ger', 'ger', 'Гэртээ', ['home', 'back'], ['гэр', 'гэртээ', 'ирлээ', 'харьж']],
  ['mn-buuz', 'buuz', 'Бууз', ['food', 'tsagaan'], ['бууз', 'хоол', 'өлсөж', 'идэх']],
  ['mn-airag', 'airag', 'Айраг', ['naadam', 'food'], ['айраг', 'наадам', 'зун']],
  ['mn-sleep', 'sleep', 'Унтлаа', ['sleep'], ['унт', 'нойр', 'сайхан амраарай', 'шөнө']],
  ['mn-phone', 'phone', 'Бичиж байна…', ['none'], ['бичиж байна', 'утас', 'хүлээ']],
  ['mn-evtei', 'evtei', 'Эвтэй бол хүчтэй', ['congrats', 'wedding'], ['эв', 'хамт', 'баг', 'нэгдье']],
  ['mn-scroll', 'scroll', 'Монгол бичиг', ['newthing'], ['монгол бичиг', 'бичиг', 'сур']],
  ['mn-cloud', 'cloud', 'Өлзий хээ', ['congrats', 'wedding'], ['өлзий', 'хээ', 'аз']],
  ['mn-sign', 'sign', 'Mongol Mood', ['greet'], ['mongol mood']],
  ['mn-badge', 'badge', 'Mongol Mood', ['greet'], []],
];
BAGA.forEach(([id, file, label, intents, kw]) => { S[id] = { id, pack: 'baga', label, intents, kw, img: `/stickers/bm/${file}.webp`, body: () => '' }; });

export const PACKS = [
  { id: 'baga', name: 'Бяцхан Монгол', desc: 'Mongol Mood-ын гол дүр бяцхан монгол болон найзууд' },
  { id: 'khaad', name: 'Хаад хатад', desc: 'Түүхэн хаад хатдын хөөрхөн дүр' },
  { id: 'mongol', name: 'Монгол', desc: 'Гэр, айраг, бууз, банхар, бөх — өдөр тутмын монгол стикер', hidden: true },
  { id: 'bomboogor', name: 'Бөмбөгөр', desc: 'Хуучин сахиус бяцхан гэр', hidden: true },
];
// «Хаад хатад»-ыг Бяцхан Монгол загвараар шинэчилсэн дүр (js/khaad.js)
KHAAD_IDS.forEach((id) => { if (S[id]) S[id].svg = (o) => khaadSvg(id, o); });
export const STICKERS = S;
export function stickerSvg(id, label = true, bare = false) {
  const s = S[id]; if (!s) return '';
  if (s.svg) return s.svg({ label: label ? s.label : '', bare });
  if (s.img) return `<img class="stimg" src="${s.img}" ${label ? `alt="${s.label}"` : 'alt=""'} loading="lazy" decoding="async" draggable="false">`;
  const inner = s.body();
  if (inner.trim().startsWith('<svg')) return label ? inner.replace('aria-hidden="true"', `role="img" aria-label="${s.label}"`) : inner;
  return `<svg viewBox="-6 -6 212 212" xmlns="http://www.w3.org/2000/svg" ${label ? `role="img" aria-label="${s.label}"` : 'aria-hidden="true"'}>${inner}</svg>`;
}
