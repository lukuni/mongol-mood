// «Хаад хатад» стикер — Бяцхан Монгол стикертэй ижил загвартай: том толгой, гялалзсан нүд, сүүдэртэй өнгө,
// цагаан хүрээ, гараар бичсэн мэт бичиг. Бүгд SVG тул жижиг, тод.
const OL = 'stroke="#3a2620" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
const OL2 = 'stroke="#3a2620" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
const INK = '#2a1a14', GOLD = '#e7b23f', RED = '#d23a30';
let N = 0;

function shade(hex, f) { // f>0 цайруулах, f<0 бараан
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const t = f > 0 ? 255 : 0, a = Math.abs(f);
  r = Math.round(r + (t - r) * a); g = Math.round(g + (t - g) * a); b = Math.round(b + (t - b) * a);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}
function ctx() {
  const u = 'k' + (++N).toString(36); const defs = []; const seen = {};
  const grad = (c) => { const id = `${u}g${c.slice(1)}`; if (!seen[id]) { seen[id] = 1; defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="${shade(c, .28)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -.22)}"/></linearGradient>`); } return `url(#${id})`; };
  defs.push(`<radialGradient id="${u}sk" cx=".42" cy=".36" r=".75"><stop offset="0" stop-color="#fff0e2"/><stop offset=".65" stop-color="#fbd6b4"/><stop offset="1" stop-color="#efb48c"/></radialGradient>`);
  defs.push(`<filter id="${u}w" x="-12%" y="-12%" width="124%" height="124%"><feMorphology in="SourceAlpha" operator="dilate" radius="6.5" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="o"/><feGaussianBlur in="d" stdDeviation="2.5" result="b"/><feOffset in="b" dy="2.5" result="s"/><feFlood flood-color="#1b2433" flood-opacity=".22"/><feComposite in2="s" operator="in" result="sh"/><feMerge><feMergeNode in="sh"/><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`);
  defs.push(`<radialGradient id="${u}ey" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#7a4b2c"/><stop offset=".55" stop-color="#3b2416"/><stop offset="1" stop-color="#160d08"/></radialGradient>`);
  defs.push(`<radialGradient id="${u}ck"><stop offset="0" stop-color="#ff6f7d" stop-opacity=".75"/><stop offset="1" stop-color="#ff6f7d" stop-opacity="0"/></radialGradient>`);
  return { u, defs, grad, skin: `url(#${u}sk)`, eye: `url(#${u}ey)`, ck: `url(#${u}ck)` };
}

/* ---------- хэсгүүд (толгойн төв 92,114) ---------- */
const HX = 92, HY = 114;
const ears = (c) => `<ellipse cx="40" cy="${HY + 6}" rx="9" ry="11" fill="${c.skin}" ${OL}/><ellipse cx="144" cy="${HY + 6}" rx="9" ry="11" fill="${c.skin}" ${OL}/>`;
const headShape = (c) => `<ellipse cx="${HX}" cy="${HY}" rx="54" ry="50" fill="${c.skin}" ${OL}/>`;
const brimShade = '<path d="M46 118Q92 132 138 118L136 126Q92 136 48 126Z" fill="#e29a72" opacity=".35"/>';
const EY = 128, EX1 = 73, EX2 = 111;
let CUR = null; // зурж буй стикерийн контекст
const eyeShine = (x, y = EY, s = 1, lash = 0) => `<ellipse cx="${x}" cy="${y}" rx="${7.6 * s}" ry="${9.6 * s}" fill="${CUR.eye}" stroke="${INK}" stroke-width="2"/><circle cx="${x + 2.6 * s}" cy="${y - 3.6 * s}" r="${3.3 * s}" fill="#fff"/><circle cx="${x - 2.4 * s}" cy="${y + 3.6 * s}" r="${1.6 * s}" fill="#fff"/>${lash ? `<path d="M${x + lash * 6.5} ${y - 7}l${lash * 5}-4" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` : ''}`;
const eyeHappy = (x, y = EY) => `<path d="M${x - 9} ${y + 3}q9-13 18 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
const eyeCalm = (x, y = EY) => `<path d="M${x - 9} ${y - 2}q9 10 18 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M${x + 8} ${y - 3}l4-3" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
const EYES = {
  shine: () => eyeShine(EX1) + eyeShine(EX2),
  lady: () => eyeShine(EX1, EY, 1, -1) + eyeShine(EX2, EY, 1, 1),
  happy: () => eyeHappy(EX1) + eyeHappy(EX2),
  calm: () => eyeCalm(EX1) + eyeCalm(EX2),
  wink: () => eyeHappy(EX1) + eyeShine(EX2),
  fierce: () => eyeShine(EX1, EY + 1, .95) + eyeShine(EX2, EY + 1, .95) + `<path d="M62 113l15 5M122 113l-15 5" stroke="${INK}" stroke-width="4.6" stroke-linecap="round"/>`,
};
const cheeksF = () => `<ellipse cx="61" cy="${EY + 15}" rx="13" ry="8.5" fill="${CUR.ck}"/><ellipse cx="123" cy="${EY + 15}" rx="13" ry="8.5" fill="${CUR.ck}"/><circle cx="57" cy="${EY + 12}" r="1.8" fill="#fff" opacity=".9"/><circle cx="119" cy="${EY + 12}" r="1.8" fill="#fff" opacity=".9"/>`;
const MY = 148;
const MOUTH = {
  smile: `<path d="M84 ${MY - 2}q8 8 16 0" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>`,
  open: `<path d="M80 ${MY - 4}q12 1 24 0q-2 14-12 14t-12-14z" fill="#b5332d" ${OL2}/><path d="M86 ${MY + 6}q6-5 12 0q-3 4-6 4t-6-4z" fill="#ff8f95"/>`,
  grin: `<path d="M79 ${MY - 4}h26q-1 14-13 14t-13-14z" fill="#b5332d" ${OL2}/><path d="M81 ${MY - 3}h22v4.5h-22z" fill="#fff"/>`,
  o: `<ellipse cx="92" cy="${MY + 1}" rx="5" ry="6" fill="#b5332d" ${OL2}/>`,
};
const face = (e, m) => EYES[e]() + cheeksF() + MOUTH[m];
// дээл: өнгө, энгэрийн хээ, товч
const deel = (c, col, trim) => `<path d="M42 210C40 174 60 158 92 158C124 158 144 174 142 210Q142 218 134 218H50Q42 218 42 210Z" fill="${c.grad(col)}" ${OL}/>
<path d="M54 186q6-7 12 0q6-7 12 0M110 192q6-7 12 0q6-7 12 0" fill="none" stroke="${shade(col, .35)}" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>
<path d="M44 204Q92 212 140 204L141 214Q92 220 43 214Z" fill="${shade(trim, -.05)}" ${OL2}/>
<path d="M92 160C86 176 81 194 79 216" fill="none" stroke="${trim}" stroke-width="8"/><path d="M92 160C86 176 81 194 79 216" fill="none" stroke="#3a2620" stroke-width="1.6" opacity=".5"/>
<path d="M70 162Q92 176 114 162" fill="none" stroke="${trim}" stroke-width="7" stroke-linecap="round"/><path d="M70 162Q92 176 114 162" fill="none" ${OL2}/>
<circle cx="104" cy="180" r="3.4" fill="${GOLD}" ${OL2}/><circle cx="108" cy="196" r="3.4" fill="${GOLD}" ${OL2}/>`;
const sleeve = (c, col, x1, y1, x2, y2, cuff) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#3a2620" stroke-width="27" stroke-linecap="round"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="${col}" stroke-width="20" stroke-linecap="round"/>${cuff ? `<circle cx="${x2}" cy="${y2}" r="10.5" fill="${cuff}" ${OL2}/>` : ''}`;
const fist = (c, x, y, r = 13) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.skin}" ${OL}/><path d="M${x - r * .55} ${y - r * .2}h${r * 1.1}M${x - r * .55} ${y + r * .3}h${r * 1.1}" stroke="#d99a70" stroke-width="2.4" stroke-linecap="round"/>`;
const hand = (c, x, y, r = 12) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.skin}" ${OL}/>`;
const spark = (x, y, r = 8, col = '#f6c84c') => `<path d="M${x} ${y - r}Q${x + r * .18} ${y - r * .18} ${x + r} ${y}Q${x + r * .18} ${y + r * .18} ${x} ${y + r}Q${x - r * .18} ${y + r * .18} ${x - r} ${y}Q${x - r * .18} ${y - r * .18} ${x} ${y - r}Z" fill="${col}"/>`;
const heart = (x, y, s = 1, col = '#ef4f5f') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 9C-14 0-12-12-5-12C-2-12 0-9 0-7C0-9 2-12 5-12C12-12 14 0 0 9Z" fill="${col}" stroke="#3a2620" stroke-width="${1.6 / s}"/>`;
const motion = (pts) => pts.map(([x1, y1, x2, y2]) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#f2a93b" stroke-width="4.5" stroke-linecap="round"/>`).join('');
// гараар бичсэн мэт бичиг
function words(lines, x, y, rot = -10, size = 26, maxW = 76) {
  // нарийн, налуу, гараар бичсэн мэт бичиг (Бяцхан Монгол стикертэй адил)
  return `<g transform="translate(${x} ${y}) rotate(${rot}) skewX(-8)" font-family="Montserrat,Inter,Arial,sans-serif" font-weight="800" font-size="${size}" text-anchor="middle">${lines.map((l, i) => {
    const w = Math.min(maxW, [...l].length * size * 0.6 * 0.8);
    return `<text y="${i * size}" textLength="${w.toFixed(1)}" lengthAdjust="spacingAndGlyphs" fill="#1a2352" stroke="#fff" stroke-width="8" stroke-linejoin="round" paint-order="stroke">${l}</text>`;
  }).join('')}</g>`;
}
const braids = (col = '#2b1d18', bead = RED) => `<path d="M42 126C36 150 42 172 50 194M142 126C148 150 142 172 134 194" fill="none" stroke="#3a2620" stroke-width="15" stroke-linecap="round"/><path d="M42 126C36 150 42 172 50 194M142 126C148 150 142 172 134 194" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round"/><path d="M40 146l7 3M41 162l7 3M42 178l7 2M144 146l-7 3M143 162l-7 3M142 178l-7 2" stroke="#4d3a30" stroke-width="2"/><circle cx="51" cy="198" r="5.5" fill="${bead}" ${OL2}/><circle cx="133" cy="198" r="5.5" fill="${bead}" ${OL2}/>`;
const hairCap = (col = '#2b1d18') => `<path d="M38 122C36 84 60 64 92 64C124 64 148 84 146 122C138 104 120 98 106 102C100 92 84 92 78 102C64 98 46 104 38 122Z" fill="${col}" ${OL}/><path d="M60 80q16-10 30-8" fill="none" stroke="#5a4438" stroke-width="3" stroke-linecap="round"/>`;

/* ---------- дүрүүд ---------- */
const CH = {
  chinggis: (c, bare) => `
${sleeve(c, '#e3a83a', 128, 174, 162, 128, '#2f6fb0')}${fist(c, 168, 116, 15)}${bare ? '' : motion([[184, 96, 194, 86], [190, 114, 204, 112], [178, 84, 182, 72]])}
${deel(c, '#e3a83a', '#2f6fb0')}${hand(c, 56, 194)}
${ears(c)}${headShape(c)}
<path d="M42 108C38 66 62 44 92 44C122 44 146 66 142 108Z" fill="${c.grad('#f7f2e8')}" ${OL}/>
<path d="M92 44C84 62 84 86 92 104M92 44C100 62 100 86 92 104" fill="none" stroke="#2f6fb0" stroke-width="4"/>
<circle cx="92" cy="40" r="8.5" fill="${RED}" ${OL2}/><circle cx="89.5" cy="37.5" r="2.4" fill="#ff9a8f"/>
<path d="M34 112C34 92 150 92 150 112C150 124 128 118 92 118C56 118 34 124 34 112Z" fill="${c.grad('#80573a')}" ${OL}/>
<path d="M46 106q6-4 12 0M70 103q6-4 12 0M100 103q6-4 12 0M126 106q6-4 12 0" fill="none" stroke="#a87a56" stroke-width="3" stroke-linecap="round"/>${brimShade}
${EYES.fierce()}${cheeksF()}
<path d="M92 141C84 135 72 137 64 148C75 143 84 144 92 143C100 144 109 143 120 148C112 137 100 135 92 141Z" fill="#4a3024" ${OL2}/>
<path d="M86 151q6 5 12 0" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><path d="M88 156q4 13 8 0z" fill="#4a3024" ${OL2}/>`,

  borte: (c, bare) => `
${bare ? '' : spark(22, 74, 10) + spark(40, 52, 6, '#ffe28a')}
${sleeve(c, '#cf3b33', 60, 176, 34, 136, GOLD)}<rect x="27" y="96" width="11" height="30" rx="5.5" fill="${c.skin}" ${OL}/>${hand(c, 33, 128, 12)}
${deel(c, '#cf3b33', GOLD)}${hand(c, 128, 196)}
${braids()}
${ears(c)}${headShape(c)}${hairCap()}
<path d="M74 76L66 18H118L110 76Z" fill="${c.grad('#cf3b33')}" ${OL}/>
<path d="M68 34H116M70 52H114" stroke="${GOLD}" stroke-width="5"/><circle cx="92" cy="43" r="5" fill="${GOLD}" ${OL2}/>
<path d="M58 18H126L120 6H64Z" fill="${c.grad(GOLD)}" ${OL}/>
<path d="M98 8C96-12 116-16 120-4C112-6 104-2 98 8Z" fill="#2fa596" ${OL2}/>
<circle cx="38" cy="140" r="4.6" fill="#fff" ${OL2}/><circle cx="146" cy="140" r="4.6" fill="#fff" ${OL2}/>
${face('lady', 'smile')}`,

  oelun: (c, bare) => `
${bare ? '' : heart(166, 56, 1.15) + heart(26, 70, .8, '#f9a0ad') + `<path d="M76 166c-7-8 7-14 0-24M92 162c-7-8 7-14 0-24M108 166c-7-8 7-14 0-24" fill="none" stroke="#c8d5dc" stroke-width="4" stroke-linecap="round"/>`}
${deel(c, '#2a9d8f', GOLD)}
${ears(c)}${headShape(c)}
<path d="M36 128C32 84 56 56 92 56C128 56 152 84 148 128C142 110 132 92 92 90C52 92 42 110 36 128Z" fill="${c.grad('#1f6f78')}" ${OL}/>
<path d="M36 128C32 150 38 168 48 180L60 168C50 156 46 142 46 128Z" fill="${c.grad('#1f6f78')}" ${OL2}/><path d="M148 128C152 150 146 168 136 180L124 168C134 156 138 142 138 128Z" fill="${c.grad('#1f6f78')}" ${OL2}/>
<path d="M60 64C70 40 114 40 124 64Z" fill="${c.grad(GOLD)}" ${OL2}/><circle cx="92" cy="42" r="7" fill="${RED}" ${OL2}/>
${face('calm', 'smile')}
<path d="M54 178H130Q126 214 92 216Q58 214 54 178Z" fill="${c.grad('#ffffff')}" ${OL}/><ellipse cx="92" cy="178" rx="38" ry="8.5" fill="#e6c999" ${OL2}/>
<path d="M62 192Q92 200 122 192" fill="none" stroke="#3d7cc9" stroke-width="4"/><path d="M70 204q6-4 12 0t12 0t12 0" fill="none" stroke="#3d7cc9" stroke-width="2.6"/>
${hand(c, 52, 192, 12)}${hand(c, 132, 192, 12)}`,

  khubilai: (c, bare) => `
${bare ? '' : `<g transform="translate(32 40)"><circle r="17" fill="#ffe27a" ${OL}/><path d="M-6 16h12v7h-12z" fill="#b9c3cc" ${OL2}/><path d="M-5-3q5-8 10 0" fill="none" stroke="#e0a32e" stroke-width="3"/><circle cx="-6" cy="-7" r="4" fill="#fff8d0"/></g><path d="M32 12V2M8 22l-7-6M56 22l7-6M4 42H-6" stroke="#f6c84c" stroke-width="4" stroke-linecap="round"/>`}
${sleeve(c, '#25407a', 128, 178, 150, 160, GOLD)}<g transform="translate(160 150) rotate(12)"><rect x="-16" y="-24" width="32" height="44" rx="4" fill="#f6ead3" ${OL2}/><path d="M-9-12h18M-9-3h18M-9 6h12" stroke="#b08b5c" stroke-width="3" stroke-linecap="round"/><circle cx="7" cy="14" r="4" fill="${RED}"/></g>
${deel(c, '#25407a', GOLD)}${hand(c, 56, 196)}
${ears(c)}${headShape(c)}
<path d="M48 98C48 64 68 52 92 52C116 52 136 64 136 98Z" fill="${c.grad('#3b2f4a')}" ${OL}/>
<ellipse cx="92" cy="100" rx="68" ry="13" fill="${c.grad('#3b2f4a')}" ${OL}/><path d="M50 96Q92 86 134 96" fill="none" stroke="${GOLD}" stroke-width="4"/>
<path d="M92 52V38" ${OL}/><circle cx="92" cy="34" r="8.5" fill="${RED}" ${OL2}/><circle cx="89.5" cy="31.5" r="2.4" fill="#ff9a8f"/>${brimShade}
${EYES.happy()}${cheeksF()}
<path d="M92 141C85 136 74 137 68 145C77 142 85 143 92 142C99 143 107 142 116 145C110 137 99 136 92 141Z" fill="#4a3024" ${OL2}/>
<path d="M82 147q10 1 20 0q-2 11-10 11t-10-11z" fill="#b5332d" ${OL2}/><path d="M89 160q3 9 6 0z" fill="#4a3024" ${OL2}/>`,

  mandukhai: (c, bare) => `
<path d="M34 46C2 86 2 160 34 200" fill="none" stroke="#3a2620" stroke-width="11" stroke-linecap="round"/><path d="M34 46C2 86 2 160 34 200" fill="none" stroke="#9a5a2c" stroke-width="6" stroke-linecap="round"/><path d="M34 46L34 200" stroke="#f1e5cf" stroke-width="2"/>
${sleeve(c, '#6a3f95', 126, 178, 158, 160, GOLD)}${sleeve(c, '#6a3f95', 158, 160, 160, 128, '')}${fist(c, 160, 120, 14)}${bare ? '' : spark(184, 98, 8) + spark(176, 150, 5, '#ffe28a')}
${deel(c, '#6a3f95', GOLD)}${hand(c, 56, 196)}
<path d="M72 166h40l-4 16H76z" fill="${c.grad('#aab6c1')}" ${OL2}/>
${braids()}
${ears(c)}${headShape(c)}
<path d="M38 116C36 76 60 52 92 52C124 52 148 76 146 116C134 104 50 104 38 116Z" fill="${c.grad('#aab6c1')}" ${OL}/>
<path d="M46 98Q92 82 138 98" fill="none" stroke="${GOLD}" stroke-width="6"/><circle cx="92" cy="88" r="5" fill="${RED}" ${OL2}/>
<path d="M38 116L32 146L48 140Z M146 116L152 146L136 140Z" fill="${c.grad('#aab6c1')}" ${OL2}/>
<path d="M92 52V36" ${OL}/><path d="M92 36C78 22 82 4 92 10C102 4 106 22 92 36Z" fill="${RED}" ${OL2}/>
${eyeShine(EX1, EY + 1, .95, -1)}${eyeShine(EX2, EY + 1, .95, 1)}<path d="M62 113l15 5M122 113l-15 5" stroke="${INK}" stroke-width="4.6" stroke-linecap="round"/>${cheeksF()}${MOUTH.grin}`,

  khutulun: (c, bare) => `
${sleeve(c, '#2a9d8f', 58, 176, 30, 118, '#ef7a3c')}${fist(c, 28, 102, 14)}
${sleeve(c, '#2a9d8f', 126, 176, 154, 118, '#ef7a3c')}${fist(c, 156, 102, 14)}
${bare ? '' : spark(92, 40, 10) + spark(172, 72, 6, '#ffe28a') + spark(12, 72, 6, '#ffe28a')}
${deel(c, '#2a9d8f', '#ef7a3c')}
${braids('#2b1d18', '#ef7a3c')}
${ears(c)}${headShape(c)}${hairCap()}
<path d="M40 104Q92 82 144 104" fill="none" stroke="#3a2620" stroke-width="12" stroke-linecap="round"/><path d="M40 104Q92 82 144 104" fill="none" stroke="#ef7a3c" stroke-width="7" stroke-linecap="round"/><circle cx="92" cy="92" r="6" fill="${GOLD}" ${OL2}/>
${eyeHappy(EX1)}${eyeShine(EX2, EY, 1, 1)}${cheeksF()}${MOUTH.grin}`,
};
// стикер дээрх бичиг ба байрлал
const TXT = {
  chinggis: [['Нэгдье!'], 50, 24, -10, 30, 92],
  borte: [['Ухаалаг', 'шийд!'], 172, 62, -10, 26, 70],
  oelun: [['Санаа', 'бүү зов!'], 172, 86, -8, 25, 70],
  khubilai: [['Санаа', 'гарлаа!'], 176, 40, -10, 26, 70],
  mandukhai: [['Би', 'чадна!'], 180, 30, -10, 28, 66],
  khutulun: [['Барилдах уу?'], 96, 22, -5, 26, 140],
};
export const KHAAD_IDS = Object.keys(CH);
export function khaadSvg(id, { label = '', bare = false } = {}) {
  const c = ctx(); CUR = c; const body = CH[id](c, bare);
  return `<svg viewBox="-10 -10 228 234" xmlns="http://www.w3.org/2000/svg" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><defs>${c.defs.join('')}</defs><g filter="url(#${c.u}w)">${body}</g></svg>`;
}
