// 1-р үе: МОНГОЛ ГЭР — «Үгийн уралдаан»-д морио уралдуулж зоос цуглуулаад,
// тэр зоосоороо гэрийнхээ хэсгүүд (шал, хана, тооно…) болон эд хогшлоо (авдар, ор, зуух…) худалдаж авч гэрээ бүтээнэ.
// Уралдааны асуулт: Demo 20 хэлц, 20 зүйр үг + ойролцоо үг. Гэрийн зургийг Mongol_Mood_level1 загвараас авав.
import { $, esc, toast, share, canShare, copy, norm } from './core.js';
import { game, saveGame, today, uidNow } from './metrics.js';
import { addPoints, shuffleR } from './score.js';
import { D, loadGame, pools, qSyn } from './qgen.js';

/* [нэр, тайлбар, дүрс] */
const G=[['Шал','Газраа тэгшлээд шалаа тавина.','<ellipse cx="160" cy="185" rx="112" ry="17" fill="#a8713c" stroke="#5a3a1f" stroke-width="2"/>'],
['Хаалга','Гэрийн хаалга урагшаа харна.','<path d="M139 186v-52h42v52Z" fill="#c4502f" stroke="#5a1f10" stroke-width="3"/><path d="M147 142h26v36h-26Z" fill="none" stroke="#f2c14e" stroke-width="2"/>'],
['Хана','Мод сүлжсэн эвхдэг тор. Баруун урдаас эхэлж тойруулна.','<g stroke="#d9772b" stroke-width="2.5" fill="none"><path d="M58 133h81M181 133h81"/>'+[58,70,82,94,106,118,181,193,205,217,229,241].map(x=>`<path d="M${x} 184l21-51M${x} 133l21 51"/>`).join('')+'</g>'],
['Тооно, багана','Тооно бол гэрийн орой дахь дугуй хүрээ. Хоёр багана тулна.','<path d="M149 184V74M171 184V74" stroke="#b3462b" stroke-width="5"/><ellipse cx="160" cy="70" rx="27" ry="10" fill="none" stroke="#d9772b" stroke-width="6"/><path d="M133 70h54M160 60v20" stroke="#d9772b" stroke-width="3"/>'],
['Унь','Тооноос хана хүртэл тулах урт модод.','<path stroke="#e8892f" stroke-width="3" d="'+[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>`M${60+i*18.2} 133L${137+i*4.2} 72`).join('')+'"/>'],
['Цаваг','Эсгийн доорх дотор даавуу.','<path d="M58 184v-51l76-61q26-8 52 0l76 61v51h-81v-50h-42v50Z" fill="#f3d9a6" opacity=".92"/>'],
['Эсгий','Туурга ханыг, дээвэр уньг бүрхэж дулаалдаг.','<path d="M56 185v-53l77-62q27-9 54 0l77 62v53h-83v-52h-42v52Z" fill="#e9e2d2" stroke="#9a8c70" stroke-width="2"/>'],
['Бүрээс','Бороо цаснаас хамгаалах гадна даавуу.','<path d="M54 186v-55l78-63q28-10 56 0l78 63v55h-84v-53h-44v53Z" fill="#fff" stroke="#8a7a5c" stroke-width="2"/><path d="M54 131q106 16 212 0" fill="none" stroke="#2458a6" stroke-width="5"/>'],
['Бүслүүр, өрх','Бүслүүрээр бүрээсээ бэхэлж, өрхөөр тооноо таглана.','<path d="M55 150h83M182 150h83M55 168h83M182 168h83" stroke="#7a4a24" stroke-width="4"/><path d="M134 70l26-13 26 13-26 9Z" fill="#c4502f"/>']];
const HW_RAW=[
['Авдар','Энэ авдар их «гоё» юм.',['үзэмжтэй','Харахад сайхан эд зүйлд тохирно.'],['хээнцэр','Хээнцэр гэж хувцаслалтдаа анхаардаг хүнийг хэлдэг.'],['эелдэг','Эелдэг бол хүний харьцаа.'],
'<rect x="132" y="112" width="56" height="34" rx="3" fill="url(#wd)" stroke="#5a1f10" stroke-width="2"/><path d="M132 119h56" stroke="#5a1f10"/><rect x="138" y="124" width="44" height="17" fill="none" stroke="#f2c14e" stroke-width="1.5"/><path d="M160 125l9 8-9 8-9-8Z" fill="#2f7d6b" stroke="#f2c14e"/><circle cx="160" cy="119" r="3" fill="#f2c14e"/>'],
['Ор','Ор их «зөөлөн» юм.',['налимгар','Маш зөөлөн гэсэн утгатай.'],['нялуун','Нялуун нь амт, зан авирт хэрэглэгддэг.'],['намуухан','Намуухан нь дуу, салхинд тохирно.'],
'<path d="M34 128v44M112 140v36" stroke="#8a3a1c" stroke-width="7"/><path d="M34 146l78 8v14l-78-8Z" fill="url(#wd)" stroke="#5a1f10"/><path d="M34 136l78 8v11l-78-8Z" fill="#2f5f9e"/><path d="M38 132q12-8 24 0l-2 9-22-3Z" fill="#fff6e3" stroke="#9a8c70"/><path d="M46 155l56 6" stroke="#f2c14e" stroke-width="2"/>'],
['Зуух','Зуухны гал их «шатаж» байна.',['дүрэлзэж','Гал өндөр дөлтэй асахыг хэлнэ.'],['бүлээсэж','Бүлээсэх нь бага зэрэг дулаарахыг хэлнэ.'],['гялалзаж','Гялалзах нь гэрэл ойхыг хэлнэ.'],
'<path d="M160 138V36" stroke="#565b60" stroke-width="7"/><rect x="143" y="138" width="34" height="30" rx="3" fill="url(#ir)" stroke="#222"/><path d="M140 138h40M148 168v9M172 168v9" stroke="#2b2b2b" stroke-width="4"/><rect x="150" y="147" width="20" height="14" fill="#2a120a"/><path d="M152 161q2-12 7-5q3-11 6-1q4-3 3 6Z" fill="#ff9f2e"/>'],
['Ширээ','Ширээн дээр идээ «их» байна.',['арвин','Элбэг их идээ, ургацад сайхан тохирно.'],['өтгөн','Өтгөн нь шингэн, ой модонд хэрэглэгддэг.'],['нягт','Нягт нь зай завсаргүйг хэлнэ.'],
'<path d="M201 166v20M263 166v20" stroke="#7a2a16" stroke-width="6"/><path d="M194 158h76v10h-76Z" fill="url(#wd)" stroke="#5a1f10"/><ellipse cx="217" cy="156" rx="15" ry="4" fill="#d8dde0"/><path d="M206 154h22M209 150h16M212 146h10" stroke="#e9c27a" stroke-width="4"/>'],
['Домбо','Цай сайхан «үнэртэж» байна.',['анхилж','Сайхан үнэр тархахыг хэлнэ.'],['эхүүрч','Эхүүрэх нь муухай үнэрийг хэлнэ.'],['гашилж','Гашлах нь исэж муудахыг хэлнэ.'],
'<path d="M240 157l3-30h16l3 30Z" fill="url(#mt)" stroke="#6b4a2f"/><path d="M243 127q8-9 16 0M261 133q12 3 0 17" fill="none" stroke="#8a5a30" stroke-width="3"/><path d="M243 137h17M242 148h19" stroke="#f2c14e" stroke-width="2"/><path class="smoke" d="M249 114q-6-7 0-13" fill="none" stroke="#fff" stroke-width="2"/>']];
const insideSvg=(items)=>{const g=(id,a,b)=>'<linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';
let lat='';for(let x=-10;x<320;x+=20)lat+='M'+x+' 140l45-60M'+x+' 80l45 60';let ray='';for(let x=0;x<=320;x+=20)ray+='M'+(160+(x-160)*.16)+' 30L'+x+' 80';
return '<svg viewBox="0 0 320 210" aria-hidden="true"><defs>'+g('wd','#e0662f','#a8301c')+g('ir','#5b6066','#23262a')+g('mt','#f1d3a0','#a8713c')+'</defs><rect width="320" height="210" fill="#efe4c8"/><path d="'+ray+'" stroke="#d9772b" stroke-width="3"/><ellipse cx="160" cy="30" rx="27" ry="9" fill="#9fd3f5" stroke="#c4502f" stroke-width="5"/><path d="'+lat+'" stroke="#b9824a" stroke-width="2" fill="none"/><path d="M0 80h320" stroke="#c4502f" stroke-width="4"/><path d="M0 140h320v70H0Z" fill="#a8713c"/><ellipse cx="160" cy="178" rx="140" ry="28" fill="#8f2f2a"/><ellipse cx="160" cy="178" rx="122" ry="21" fill="none" stroke="#f2c14e" stroke-width="2" stroke-dasharray="7 5"/>'+items.map((x)=>x[5]).join('')+'</svg>'};

/* ---------- үнэ ---------- */
const PRICE_PART = [20, 25, 30, 35, 35, 30, 40, 40, 30]; // G-ийн дарааллаар (барих дараалал)
const PRICE_ITEM = [30, 35, 40, 30, 25]; // HW_RAW: Авдар, Ор, Зуух, Ширээ, Домбо
const ITEM_NOTE = { 'Авдар': 'Эд хогшил, хувцсаа хадгалдаг будаг, хээтэй хайрцаг.', 'Ор': 'Гэрийн хойморын хоёр талд тавьдаг.', 'Зуух': 'Гэрийн голд байх гал голомт — дулаан, хоол унд.', 'Ширээ': 'Зочдод идээ ундаа засдаг.', 'Домбо': 'Сүүтэй цайгаа хийж, аягалдаг сав.' };
const SHOP = [...G.map((g, i) => ({ id: 'p' + i, kind: 'part', i, name: g[0], note: g[1], price: PRICE_PART[i] })),
  ...HW_RAW.map((h, i) => ({ id: 'f' + i, kind: 'item', i, name: h[0], note: ITEM_NOTE[h[0]] || '', price: PRICE_ITEM[i] }))];
const COIN = { right: 4, place: [30, 20, 10, 4] };
const WRONG_LOSS = 1;          // дарааллыг алдвал тухайн барааны үнийн энэ хэсэг үрэгдэнэ (1 = бүтэн үнэ)
const RACE_N = 10;            // барианд хүрэх зөв хариулт
const RACE_SEC = 90;          // уралдааны дээд хугацаа
const RUNS_PER_DAY = 6;       // суралцах оноо өгөх уралдаан (зоос үргэлж)
const grandma = '/stickers/bm/grandma.webp';
const TW = (cp, x, y, s, flip) => `<image href="/emoji/tw/${cp}.svg" x="${flip ? -x - s : x}" y="${y}" width="${s}" height="${s}"${flip ? ' transform="scale(-1 1)"' : ''}/>`;

function S8() {
  const g = game();
  // объектыг дахин үүсгэхгүй (өмнө нь авсан S-д бичсэн өөрчлөлт алдагдахгүй)
  if (!g.ger) g.ger = {};
  const d0 = { best: 0, stars: 0, done: 0, task: false, used: false, learned: [], runs: { d: '', n: 0 } };
  for (const k in d0) if (g.ger[k] === undefined) g.ger[k] = d0[k];
  g.ger.coin = g.ger.coin || { e: 0, s: 0 }; g.ger.built = g.ger.built || []; g.ger.races = g.ger.races || 0; g.ger.wins = g.ger.wins || 0;
  g.ger.miss = g.ger.miss || 0; g.ger.lost = g.ger.lost || 0; g.ger.seed = g.ger.seed || (1 + Math.floor(Math.random() * 1e6));
  return g.ger;
}
export const gerState = S8;
const coins = () => { const c = S8().coin; return Math.max(0, c.e - c.s); };
export const gerExprs = () => (D.g?.items || []).filter((x) => x.cat === 'chat');
const partsDone = () => SHOP.filter((x) => x.kind === 'part' && S8().built.includes(x.id)).length;
const allDone = () => S8().built.length >= SHOP.length;
// дараагийн зөв бараа: эхлээд гэрийн хэсгүүд барих дарааллаар, дараа нь эд хогшил (дурын дарааллаар)
const nextNeed = () => { const b = S8().built; return SHOP.find((x) => x.kind === 'part' && !b.includes(x.id)) || null; };
const isRight = (x) => { const np = nextNeed(); return np ? x === np : x.kind === 'item'; };
// дэлгүүрийн бараа холилдсон (тоглогч бүрт өөр, байнга үсэрдэггүй) — дарааллыг өөрөө санана
const hash = (str) => { let h = 2166136261; for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
const shopOrder = () => { const sd = S8().seed; return [...SHOP].sort((a, b) => hash(a.id + sd) - hash(b.id + sd)); };

let V = null; // идэвхтэй харагдац
const $v = (sel) => V.el.querySelector(sel);
function beep(f) { try { const a = beep.a = beep.a || new AudioContext(), o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.1, a.currentTime); g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.22); o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + 0.22); } catch {} navigator.vibrate?.(25); }
function party() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const b = document.createElement('div'); b.className = 'ger-party'; b.setAttribute('aria-hidden', 'true'); document.body.append(b);
  for (let i = 0; i < 36; i++) { const c = document.createElement('span'); c.style.cssText = `left:${(i * 29) % 100}%;background:${['#f2c14e', '#e8503f', '#2f80ed', '#2e9e63'][i % 4]}`; b.append(c); c.animate?.([{ transform: 'none' }, { transform: `translate(${i % 2 ? 40 : -40}px,100vh) rotate(540deg)` }], { duration: 1200 + i * 29, fill: 'forwards' }); }
  setTimeout(() => b.remove(), 2600);
}
function mark(sentence, plain) {
  const keys = plain.split(',').map((k) => norm(k).split(' ')[0]).filter((k) => k.length >= 3).map((k) => k.slice(0, Math.max(3, k.length - 2)));
  let done = false;
  return esc(sentence).replace(/[\p{L}-]+/gu, (w) => { if (done) return w; const n = norm(w); if (keys.some((k) => n.startsWith(k))) { done = true; return `<mark>${w}</mark>`; } return w; });
}

/* ---------- гэрийн зураг ---------- */
function outside(built, extra = '') {
  const parts = G.map((g, i) => (built.includes('p' + i) ? `<g class="${V?.fresh === 'p' + i ? 'drop' : ''}">${g[2]}</g>` : '')).join('');
  return `<svg viewBox="0 0 320 210" aria-hidden="true"><rect width="320" height="210" fill="#8ecdf2"/><g class="cloud" fill="#fff"><ellipse cx="55" cy="30" rx="35" ry="11"/><ellipse cx="80" cy="24" rx="20" ry="10"/></g><circle cx="276" cy="34" r="16" fill="#fff0a8"/><path d="M0 135L55 80l48 45 55-55 70 65 45-38 47 40v75H0Z" fill="#7f8f98"/><path d="M38 97l17-17 17 17-8-3-9 7-9-6Z" fill="#fff"/><path d="M0 160Q90 138 180 160T320 154v56H0Z" fill="#86b954"/>${parts}${extra}</svg>`;
}
function interior(built) {
  const items = HW_RAW.filter((h, i) => built.includes('f' + i));
  return insideSvg(items);
}

/* ---------- 1-р үеийн нүүр: гэр + дэлгүүр ---------- */
function home(msg) {
  const S = S8(); const c = coins(); const pd = partsDone(); const total = SHOP.length; const n = S.built.length;
  const inside = pd === G.length && V.view !== 'out';
  const nextPart = SHOP.find((x) => x.kind === 'part' && !S.built.includes(x.id));
  V.el.innerHTML = `<div class="gm-hero ger-head"><a class="back" href="#game">← Тоглоом</a>
<div class="gm-hrow"><div class="gm-hi"><h1 id="h-game">1-р үе · Монгол гэр</h1><p class="gm-title"><span class="gm-badge">🏠 ${n}/${total}</span><small>Уралдаанд түрүүлж зоос цуглуулаад гэрээ бүтээгээрэй!</small></p>
<div class="gm-bar"><i style="width:${Math.round((n / total) * 100)}%"></i></div></div>
<div class="ger-coins" aria-label="Зоос"><b>🪙 ${c}</b><small>зоос</small></div></div></div>
<div class="gm-sec ger">
<div class="ger-stage">${inside ? interior(S.built) : outside(S.built, allDone() ? '<circle class="smoke" cx="160" cy="55" r="9" fill="#eee"/>' : '')}
${pd === G.length ? `<div class="ger-tog" role="group" aria-label="Харах"><button type="button" class="${inside ? '' : 'on'}" data-gv="out">Гадна</button><button type="button" class="${inside ? 'on' : ''}" data-gv="in">Дотор</button></div>` : ''}</div>
<div class="ger-say"><img src="${grandma}" alt="" width="52" height="52"><p role="status">${msg || (allDone() ? '«Гэр маань бүрэн бүтэн боллоо! Одоо сурсан хэллэгээ найздаа бичээрэй.»' : n === 0 ? '«Миний хүү, шинэ бууцандаа гэр барья. Морио уралдуулж зоос цуглуулаад, гэрийн хэсгүүдийг <b>барих дарааллаар нь</b> өөрөө сонгоорой. Буруу сонговол зоос үрэгдэнэ шүү!»' : nextPart ? `«Гэрээ барих дарааллаар нь <b>өөрөө</b> сонгоорой. Буруу сонговол зоос чинь үрэгдэнэ шүү!»` : '«Гэр бослоо! Одоо дотор нь тохижуулъя.»')}</p></div>
<button type="button" class="ger-race-btn" data-g8="race"><span>🏇</span><b>Үгийн уралдаан</b><small>Зөв хариулт бүр морийг тань урагшлуулна · зөв бүр +${COIN.right} 🪙 · 1-р байр +${COIN.place[0]} 🪙</small></button>
${S.task && !S.used ? '<p class="gm-note">🎯 <b>Даалгавар:</b> уралдаанд сурсан хэллэгээсээ нэгийг найздаа чатаар бичээрэй — +50 хэрэглээний оноо. <a href="#chat">Чат руу ›</a></p>' : ''}
${S.used && allDone() ? '<p class="gm-note">✅ 1-р үе бүрэн давлаа! Удахгүй 2-р үе нэмэгдэнэ.</p>' : ''}
<h3 class="gm-h">🛒 Гэрийн дэлгүүр</h3>
<div class="ger-shop">${shopOrder().map((x) => {
    const own = S.built.includes(x.id);
    const can = !own && c >= x.price;
    return `<div class="gs ${own ? 'own' : ''}${V.bad === x.id ? ' bad' : ''}"><b>${x.kind === 'part' ? '🪵' : '🏺'} ${esc(x.name)}</b><small>${own ? 'Байгаа ✓' : esc(x.note)}</small>${own ? '' : `<button type="button" class="${can ? 'btn' : 'pill'}" data-buy="${x.id}" ${can ? '' : 'disabled'}>🪙 ${x.price}</button>`}</div>`;
  }).join('')}</div>
<p class="mute">⚠️ Гэрийн 9 хэсгийг <b>барих дарааллаар</b> нь өөрөө сонгож авна. Дараалал алдвал тэр барааны зоос үрэгдэж, бараа нь ирэхгүй. Гэр боссоны дараа эд хогшлоо дурын дарааллаар авна.</p>
${S.miss ? `<p class="mute">❌ Буруу сонголт: ${S.miss} · үрэгдсэн зоос: 🪙 ${S.lost}</p>` : ''}
${S.races ? `<p class="mute">🏇 ${S.races} уралдаан · 🥇 ${S.wins} түрүү${S.best ? ` · хамгийн хурдан ${S.best} сек` : ''}</p>` : ''}
</div>`;
  V.fresh = null; V.bad = null;
}
function buy(id) {
  const S = S8(); const x = SHOP.find((y) => y.id === id); if (!x || S.built.includes(id)) return;
  if (coins() < x.price) { toast('Зоос хүрэлцэхгүй байна — уралдаанд дахиад ороорой 🏇'); return; }
  if (!isRight(x)) { // дараалал алдлаа: зоос үрэгдэнэ, бараа ирэхгүй
    const loss = Math.round(x.price * WRONG_LOSS), np = nextNeed();
    S.coin.s += loss; S.miss++; S.lost += loss; saveGame(); beep(130);
    V.bad = id;
    const why = x.kind === 'item' ? `Гэр босоогүй байхад ${esc(x.name)} тавих газар алга.` : `${esc(x.name)} одоохондоо хэрэггүй.`;
    home(`«Өө, миний хүү! ${why} Эхлээд <b>${esc(np.name)}</b> хэрэгтэй — ${esc(np.note)}» <b class="ger-loss">🪙 −${loss} үрэгдлээ</b>`);
    $v('.ger-stage')?.classList.add('shake'); setTimeout(() => $v('.ger-stage')?.classList.remove('shake'), 450);
    return;
  }
  S.coin.s += x.price; S.built.push(id); saveGame(); beep(600);
  V.fresh = id; V.view = x.kind === 'item' ? 'in' : 'out';
  const done = allDone();
  if (done) { S.done = 1; S.task = true; saveGame(); party(); addPoints('learn', 50); }
  home(done ? '«Гэр маань бүрэн бүтэн боллоо! Мундаг байна. +50 суралцах оноо. Одоо сурсан хэллэгээ найздаа бичээрэй.»' : `«✓ ${esc(x.name)} — ${esc(x.note)}»`);
}

/* ---------- Үгийн уралдаан ---------- */
function raceQuestions(n) {
  const ex = gerExprs(); const out = [];
  const exQ = (it) => {
    const pool = ex.filter((x) => x.type === it.type && x.t !== it.t && x.plain !== it.plain);
    const wrong = shuffleR(pool).slice(0, 2);
    if (Math.random() < 0.6) return { k: it.type === 'zuir' ? '📜 Зүйр үг' : '💬 Хэлц үг', html: `«${it.type === 'zuir' ? esc(it.ex[0]) : mark(it.ex[0], it.plain)}»`, ask: it.type === 'zuir' ? 'Аль зүйр үг тохирох вэ?' : 'Тодруулсан үгийн оронд аль хэлц үг вэ?', opts: shuffleR([it.t, ...wrong.map((w) => w.t)]), ok: it.t, it };
    return { k: it.type === 'zuir' ? '📜 Зүйр үгийн утга' : '💬 Хэлц үгийн утга', html: `<b>${esc(it.t)}</b>`, ask: 'Утга нь аль вэ?', opts: shuffleR([it.m, ...wrong.map((w) => w.m)]), ok: it.m, it, long: true };
  };
  const synQ = () => { const P = pools().syn; const q = qSyn(P[Math.floor(Math.random() * P.length)], Math.random); return { k: '🤝 Ойролцоо үг', html: `<b>${esc(q.prompt)}</b>`, ask: q.ask, opts: q.opts.slice(0, 3).includes(q.ok) ? q.opts.slice(0, 3) : shuffleR([q.ok, ...q.opts.filter((o) => o !== q.ok).slice(0, 2)]), ok: q.ok }; };
  const order = shuffleR(ex);
  for (let i = 0; out.length < n; i++) out.push(i % 4 === 3 ? synQ() : exQ(order[i % order.length]));
  return out;
}
const RIVALS = [{ name: 'Хүрэн', col: '#a0522d', sec: 52 }, { name: 'Саарал', col: '#8a9aa6', sec: 64 }, { name: 'Халзан', col: '#c9a227', sec: 76 }];
function race() {
  const qs = raceQuestions(RACE_N * 3);
  const R = { qi: 0, right: 0, wrong: 0, t0: 0, stall: 0, done: false, miss: [], seen: [], riv: RIVALS.map((r) => ({ ...r, sec: r.sec * (0.85 + Math.random() * 0.3), fin: 0 })) };
  V.race = R;
  V.el.innerHTML = `<div class="gm-hero ger-head"><a class="back" href="#game/ger">← Гэр рүү</a><div class="gm-hrow"><div class="gm-hi"><h1 id="h-game">🏇 Үгийн уралдаан</h1><p class="gm-title"><span class="gm-badge">🪙 ${coins()}</span><small>${RACE_N} зөв хариулбал бариа. Буруу бол морь бүдэрнэ!</small></p></div></div></div>
<div class="gm-sec ger race">
<div class="ger-track" id="rcTrack"></div>
<p class="ger-hud" id="rcHud"></p>
<div class="ger-q" id="rcQ"></div></div>`;
  const lanes = [{ name: 'Та', col: '#d6372f', me: true }, ...R.riv];
  const draw = () => {
    const now = (performance.now() - R.t0) / 1000;
    const pos = lanes.map((l) => (l.me ? R.right / RACE_N : Math.min(1, R.t0 ? now / l.sec : 0)));
    $v('#rcTrack').innerHTML = `<svg viewBox="0 0 320 150" aria-hidden="true"><rect width="320" height="150" fill="#9fd3f5"/><path d="M0 40L50 18l40 16 50-22 60 24 50-14 70 20V40Z" fill="#8c9a86"/><rect y="38" width="320" height="112" fill="#b9d27a"/>${lanes.map((l, i) => `<path d="M0 ${64 + i * 26}h320" stroke="#a3bd62" stroke-width="1.5" stroke-dasharray="6 5"/><rect x="0" y="${41 + i * 26}" width="44" height="20" fill="#ffffffb0"/><text x="4" y="${55 + i * 26}" font-size="8.5" font-weight="800" fill="${l.me ? '#b0201a' : '#3a4a20'}">${l.me ? 'Та' : l.name}</text>`).join('')}<rect x="294" y="40" width="8" height="110" fill="#fff"/><rect x="294" y="40" width="8" height="110" fill="url(#chk)" opacity=".8"/><defs><pattern id="chk" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#222"/><rect x="4" y="4" width="4" height="4" fill="#222"/></pattern></defs>${lanes.map((l, i) => `<g transform="translate(${46 + pos[i] * 222} ${38 + i * 26})">${TW('1f40e', 0, 0, 26, true)}<circle cx="15" cy="4" r="4" fill="${l.col}" stroke="#3a2620" stroke-width="1"/></g>`).join('')}</svg>`;
    R.riv.forEach((r, i) => { if (!r.fin && pos[i + 1] >= 1) r.fin = now; });
  };
  const hud = () => { const left = Math.max(0, RACE_SEC - (performance.now() - R.t0) / 1000); $v('#rcHud').innerHTML = `✅ ${R.right}/${RACE_N} · ❌ ${R.wrong} · ⏱️ ${Math.ceil(left)} · 🪙 +${R.right * COIN.right}`; };
  const ask = () => {
    const q = qs[R.qi++ % qs.length]; R.cur = q;
    $v('#rcQ').innerHTML = `<small class="gm-k">${q.k}</small><p class="ger-plain">${q.html}</p><p class="gm-ask">${esc(q.ask)}</p><div class="gm-opts">${q.opts.map((o, i) => `<button type="button" class="gm-o${q.long ? ' long' : ''}" data-ri="${i}"><i>${i + 1}</i><span>${esc(o)}</span></button>`).join('')}</div>`;
  };
  const end = () => {
    if (R.done) return; R.done = true; clearInterval(R.tick); draw();
    const S = S8(); const sec = Math.round((performance.now() - R.t0) / 1000);
    const finished = R.right >= RACE_N;
    const place = finished ? 1 + R.riv.filter((r) => r.fin && r.fin < sec).length : 4;
    const gain = R.right * COIN.right + (finished ? COIN.place[place - 1] : 0);
    S.coin.e += gain; S.races++; if (place === 1) S.wins++; if (finished && (!S.best || sec < S.best)) S.best = sec;
    S.task = true; S.learned = [...new Set([...(S.learned || []), ...R.seen])].slice(0, 80);
    if (S.runs.d !== today()) S.runs = { d: today(), n: 0 };
    const paid = S.runs.n < RUNS_PER_DAY; S.runs.n++; saveGame();
    const pts = paid ? addPoints('learn', R.right * 2 + (place === 1 ? 10 : 0)) : 0;
    if (place === 1) party();
    const medal = ['🥇', '🥈', '🥉', '🏁'][place - 1];
    $v('#rcHud').innerHTML = '';
    $v('#rcQ').innerHTML = `<div class="ger-res"><span class="ger-medal">${medal}</span><h2>${finished ? `${place}-р байр!` : 'Хугацаа дууслаа'}</h2>
<p>${R.right} зөв · ${R.wrong} буруу · ${sec} сек</p>
<div class="gm-chips"><span>🪙 +${gain} зоос</span>${pts ? `<span>📘 +${pts} суралцах оноо</span>` : ''}</div>
<p class="mute">Нийт зоос: <b>🪙 ${coins()}</b></p>
<div class="gm-acts"><a class="btn" href="#game/ger">🛒 Гэр рүү, худалдан авах</a><button type="button" class="pill" data-g8="race">🏇 Дахин уралдах</button></div>
${R.miss.length ? `<h3 class="gm-h">Давтах нь</h3><ul class="gm-miss">${R.miss.slice(0, 6).map((it) => `<li><b>${esc(it.t)}</b><span>${esc(it.m)} — <i>${esc(it.ex[1])}</i></span></li>`).join('')}</ul>` : ''}</div>`;
  };
  $v('#rcQ').onclick = (e) => {
    const b = e.target.closest('[data-ri]'); if (!b || R.done || performance.now() < R.stall) return;
    const q = R.cur; const ok = q.opts[+b.dataset.ri] === q.ok;
    if (ok) { R.right++; beep(500 + R.right * 30); if (q.it && !R.seen.includes(q.it.t)) R.seen.push(q.it.t); b.classList.add('right'); }
    else { R.wrong++; beep(130); b.classList.add('wrong'); if (q.it && !R.miss.includes(q.it)) R.miss.push(q.it); R.stall = performance.now() + 1200; $v('#rcTrack').classList.add('shake'); setTimeout(() => $v('#rcTrack')?.classList.remove('shake'), 400); }
    draw(); hud();
    if (R.right >= RACE_N) return end();
    setTimeout(() => { if (!R.done) ask(); }, ok ? 250 : 1200);
  };
  // 3-2-1
  draw(); let c = 3;
  $v('#rcQ').innerHTML = `<div class="ger-count" id="rcCount">3</div><p class="mute" style="text-align:center">Бэлдээрэй…</p>`;
  const cd = setInterval(() => { c--; const el = $v('#rcCount'); if (!el) return clearInterval(cd); if (c > 0) { el.textContent = c; beep(400); } else { clearInterval(cd); beep(800); el.textContent = 'Гийнгоо!'; setTimeout(() => { R.t0 = performance.now(); ask(); hud(); R.tick = setInterval(() => { if (!V.el.isConnected || !$v('#rcTrack')) return clearInterval(R.tick); draw(); hud(); if ((performance.now() - R.t0) / 1000 >= RACE_SEC) end(); }, 200); }, 500); } }, 700);
}

/* ---------- эхлэл ---------- */
export async function gerShow(el, ctx, arg) {
  try { await loadGame(); } catch { el.innerHTML = '<p class="t-hint">Ачаалж чадсангүй. Хуудсаа дахин ачаална уу.</p>'; return; }
  if (V?.race && !V.race.done) clearInterval(V.race.tick);
  V = { el, ctx, view: V?.view || null };
  if (!el.dataset.g8) {
    el.dataset.g8 = 1;
    el.addEventListener('click', (e) => {
      if (!V || V.el !== el) return;
      const by = e.target.closest('[data-buy]'); if (by) return buy(by.dataset.buy);
      const gv = e.target.closest('[data-gv]'); if (gv) { V.view = gv.dataset.gv; return home(); }
      const a = e.target.closest('[data-g8]')?.dataset.g8; if (a === 'race') { history.replaceState(null, '', '#game/ger/race'); race(); }
    });
  }
  if (arg === 'race') return race();
  home();
}
// чатад хэрэглэсэн үед 1-р үеийн даалгаврыг шалгах (game.js-ээс дуудна)
export function gerTaskCheck(found, exprId) {
  const S = S8(); if (!S.task || S.used || !found.length) return 0;
  const ids = new Set(gerExprs().map((x) => exprId(x.t)).filter(Boolean));
  if (!found.some((f) => ids.has(f.id))) return 0;
  S.used = true; saveGame();
  const n = addPoints('use', 50);
  setTimeout(() => { toast('🎉 Сурсан хэллэгээ хэрэглэлээ! 1-р үеийн даалгавар биеллээ · +50 хэрэглээний оноо'); party(); }, 2200);
  return n;
}
