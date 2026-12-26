// 1-р үе: МОНГОЛ ГЭР — гэрээ буулгаж, тэмээндээ ачиж, нүүж, шинэ бууцанд барина.
// Гэрийн хэсэг бүрийг хэлц үгээр, гэрийн эд бүрийг зүйр үгээр «нээнэ» (Demo 20 хэлц, 20 зүйр үг).
// Зураг, үйл явдлыг Mongol_Mood_level1 загвараас авав.
import { $, esc, toast, share, canShare, copy, norm } from './core.js';
import { game, saveGame, today, uidNow } from './metrics.js';
import { addPoints, shuffleR } from './score.js';
import { D, loadGame } from './qgen.js';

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

/* ---------- тоглоомын явц ---------- */
const STAGES = ['Буулгах', 'Ачих', 'Нүүх', 'Барих', 'Тохижуулах'];
const TW = (cp, x, y, s) => `<image href="/emoji/tw/${cp}.svg" x="${x}" y="${y}" width="${s}" height="${s}"/>`;
const CAMEL = '1f42b', HORSE = '1f40e';
const RUNS_PER_DAY = 3; // өдөрт оноо өгөх тоглолт
let X = null; // идэвхтэй тоглолт
const grandma = '/stickers/bm/grandma.webp';

function st8() { const g = game(); g.ger = g.ger || { best: 0, stars: 0, done: 0, task: false, used: false, learned: [], runs: { d: '', n: 0 } }; return g.ger; }
export const gerState = st8;
// чатад хэрэглэвэл 1-р үеийн даалгавар биелэх хэллэгүүд
export const gerExprs = () => (D.g?.items || []).filter((x) => x.cat === 'chat');

function mark(sentence, plain) {
  const keys = plain.split(',').map((k) => norm(k).split(' ')[0]).filter((k) => k.length >= 3).map((k) => k.slice(0, Math.max(3, k.length - 2)));
  let done = false;
  return esc(sentence).replace(/[\p{L}-]+/gu, (w) => { if (done) return w; const n = norm(w); if (keys.some((k) => n.startsWith(k))) { done = true; return `<mark>${w}</mark>`; } return w; });
}

function frame(el) {
  el.innerHTML = `<div class="gm-hero ger-head"><a class="back" href="#game">← Тоглоом</a><div class="gm-hrow"><div class="gm-hi"><h1 id="h-game">1-р үе · Монгол гэр</h1><p class="gm-title"><span class="gm-badge">🏠 Нүүдэл</span><small>Гэрээ буулгаж, нүүж, шинэ бууцанд барина. Хэсэг бүр нэг хэллэг!</small></p></div></div>
<ol class="ger-steps" id="grSteps">${STAGES.map((s, i) => `<li data-i="${i}"><i>${i + 1}</i>${s}</li>`).join('')}</ol></div>
<div class="gm-sec ger">
<div class="ger-stage" id="grStage"></div>
<div class="ger-say"><img src="${grandma}" alt="" width="52" height="52"><p id="grSay" role="status"></p></div>
<p class="ger-hud" id="grHud"></p>
<div class="ger-q" id="grQ" hidden></div>
<div class="ger-ctl" id="grCtl"></div></div>`;
}
const $s = (id) => X.el.querySelector('#' + id);
function scene(body, sky = '#8ecdf2', ground = '#86b954') {
  $s('grStage').innerHTML = `<svg viewBox="0 0 320 210" aria-hidden="true"><rect width="320" height="210" fill="${sky}"/><g class="cloud" fill="#fff"><ellipse cx="55" cy="30" rx="35" ry="11"/><ellipse cx="80" cy="24" rx="20" ry="10"/></g><circle cx="276" cy="34" r="16" fill="#fff0a8"/><path d="M0 135L55 80l48 45 55-55 70 65 45-38 47 40v75H0Z" fill="#7f8f98"/><path d="M38 97l17-17 17 17-8-3-9 7-9-6Z" fill="#fff"/><path d="M0 160Q90 138 180 160T320 154v56H0Z" fill="${ground}"/>${body}</svg>`;
}
const gerArt = (k) => G.slice(0, k).map((x) => `<g class="drop">${x[2]}</g>`).join('');
const say = (t) => { $s('grSay').innerHTML = t; };
function hud() { $s('grHud').innerHTML = `${'❤️'.repeat(X.life)}${'🤍'.repeat(3 - X.life)} · ⭐ ${X.score}${X.combo > 1 ? ` · 🔥 x${X.combo}` : ''}`; }
function stage(i) { X.stage = i; X.el.querySelectorAll('#grSteps li').forEach((li, k) => { li.className = k < i ? 'done' : k === i ? 'on' : ''; }); }
const ctl = () => $s('grCtl');
function btn(t, fn, cls = 'pill') { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.innerHTML = t; b.onclick = fn; ctl().append(b); return b; }
function beep(f) { try { const a = beep.a = beep.a || new AudioContext(), o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.1, a.currentTime); g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.22); o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + 0.22); } catch {} navigator.vibrate?.(25); }
function bad(m) {
  X.life--; X.combo = 0; beep(130);
  const s = $s('grStage'); s.classList.remove('shake'); void s.offsetWidth; s.classList.add('shake');
  say('«' + m + '»'); hud();
  if (X.life <= 0) { ctl().innerHTML = ''; $s('grQ').hidden = true; say('«За миний хүү, амсхийгээд дахиад оролдъё.»'); btn('Дахин эхлэх ↻', () => gerShow(X.el, X.ctx), 'btn'); return false; }
  return true;
}
function good(m) { X.combo++; X.score += 2 * Math.min(X.combo, 5); beep(380 + X.combo * 40); say(m); hud(); }

// хэллэгийн асуулт: энгийн үгийг хэлц/зүйр үгээр солих
function askExpr(it, pool, done) {
  const q = $s('grQ'); ctl().querySelectorAll('button').forEach((b) => { b.dataset.was = b.hidden ? '1' : ''; b.hidden = true; });
  const wrong = shuffleR(pool.filter((x) => x.t !== it.t && x.plain !== it.plain)).slice(0, 2);
  const opts = shuffleR([it, ...wrong]);
  const isZ = it.type === 'zuir';
  q.hidden = false;
  q.innerHTML = `<small class="gm-k">${isZ ? '📜 Зүйр үг' : '💬 Хэлц үг'}</small>
<p class="ger-plain">«${isZ ? esc(it.ex[0]) : mark(it.ex[0], it.plain)}»</p>
<p class="gm-ask">${isZ ? 'Энэ үед аль зүйр үгийг хэлэх вэ?' : `Тодруулсан энгийн үгийг аль хэлц үгээр солих вэ?`}</p>
<div class="gm-opts">${opts.map((o, i) => `<button type="button" class="gm-o" data-i="${i}"><i>${i + 1}</i><span>${esc(o.t)}</span></button>`).join('')}</div><div id="grFb"></div>`;
  let locked = false;
  q.querySelectorAll('.gm-o').forEach((b) => b.onclick = () => {
    if (locked) return; const o = opts[+b.dataset.i];
    if (o !== it) { b.disabled = true; b.classList.add('wrong'); bad(isZ ? 'Энэ зүйр үг өөр утгатай шүү. Дахиад бодоорой.' : `«${o.t}» гэдэг нь «${o.plain}» гэсэн утгатай. Дахиад бодоорой.`); return; }
    locked = true; b.classList.add('right'); q.querySelectorAll('.gm-o').forEach((x) => { x.disabled = true; });
    if (!X.learned.includes(it.t)) X.learned.push(it.t);
    good('✓ ' + esc(it.t) + ' — ' + esc(it.m));
    $s('grFb').innerHTML = `<div class="gm-res ok"><div><p class="gm-v">Ингэж хэлбэл илүү гоё:</p><p class="gm-ex">${esc(it.ex[1])}</p></div></div>`;
    const nb = document.createElement('button'); nb.type = 'button'; nb.className = 'btn'; nb.textContent = 'Үргэлжлүүлэх ›';
    nb.onclick = () => { q.hidden = true; q.innerHTML = ''; ctl().querySelectorAll('button').forEach((x) => { x.hidden = x.dataset.was === '1'; }); done(); };
    $s('grFb').append(nb); nb.focus({ preventScroll: true });
  });
  q.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

/* 1, 4. буулгах ба барих */
function work(build) {
  let k = build ? 0 : G.length; scene(gerArt(k)); ctl().innerHTML = ''; stage(build ? 3 : 0);
  say(build ? '«Шинэ бууц сайхан байна. Гэрээ барья! Хэсэг бүрийг тавихын өмнө хэлц үгээ ол.»' : '«Цаг боллоо! Гэрээ хурааж нүүхэд бэлд. Хамгийн сүүлд тавьсныг эхэлж авна.»');
  const helts = shuffleR(gerExprs().filter((x) => x.type === 'helts'));
  let qi = 0;
  const order = [4, 8, 1, 6, 0, 3, 7, 2, 5].map((i) => [i, btn(G[i][0], () => pick(i))]);
  function pick(i) {
    const want = build ? k : k - 1;
    if (i !== want) { bad(build ? `Хөөе, «${G[i][0]}» арай болоогүй ээ!` : 'Болгоомжтой! Эхлээд гадна талынхыг нь авна.'); return; }
    const finish = () => {
      k += build ? 1 : -1; scene(gerArt(k)); order.find((o) => o[0] === i)[1].hidden = true;
      if (!build) good('📦 ' + G[i][0] + ': ' + G[i][1]); else say('✓ ' + G[i][0] + ': ' + G[i][1]);
      if (k === (build ? G.length : 0)) { ctl().innerHTML = ''; if (build) decorStart(); else btn('Ачаагаа ачих 🐪 ›', load, 'btn'); }
    };
    if (!build) return finish();
    askExpr(helts[qi++ % helts.length], gerExprs().filter((x) => x.type === 'helts'), () => ((i === 3 || i === 4) ? effort(i, finish) : finish()));
  }
}
function effort(i, done) {
  const keep = [...ctl().children]; keep.forEach((b) => { b.dataset.was = b.hidden ? '1' : ''; b.hidden = true; });
  let v = 0; const need = i === 3 ? 6 : 10;
  say(i === 3 ? '💪 Тооног өргө! Хурдан дар, удвал буугаад ирнэ.' : '🪵 Унинуудаа нэг нэгээр нь углаарай!');
  const bar = document.createElement('progress'); bar.max = need; bar.value = 0; bar.className = 'ger-bar'; ctl().append(bar);
  const b = btn(i === 3 ? '⬆️ Өргө!' : '➕ Унь угла', () => { beep(250 + v * 40); bar.value = ++v; if (v >= need) { clearInterval(iv); bar.remove(); b.remove(); keep.forEach((x) => { x.hidden = x.dataset.was === '1'; }); done(); } }, 'btn');
  const iv = setInterval(() => { if (!bar.isConnected) return clearInterval(iv); if (i === 3 && v > 0) bar.value = --v; }, 600);
}
/* 2. ачих: тэмээний хоёр талд тэгш */
function load() {
  stage(1); let n = 0, L = 0, R = 0; ctl().innerHTML = '';
  say('🐪 Ачаагаа тэмээний бөхний хоёр талд тэгш хуваарилж ач. Нэг тал хэт хүнд болбол тэмээ хазайна!');
  const base = TW(CAMEL, 98, 78, 112); let bags = ''; scene(base);
  [['Эсгий', 3], ['Хана', 3], ['Унь', 2], ['Тооно', 2], ['Авдар', 2], ['Тогоо', 2]].forEach(([t, w]) => {
    const row = document.createElement('span'); row.className = 'ger-row'; ctl().append(row);
    [['⬅️ ' + t, 0], [t + ' ➡️', 1]].forEach(([lab, side]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pill'; b.textContent = lab; row.append(b);
      b.onclick = () => {
        const nl = L + (side ? 0 : w), nr = R + (side ? w : 0);
        if (Math.abs(nl - nr) > 3) { bad('Тэмээ хазайлаа! Нөгөө талд нь ач.'); return; }
        L = nl; R = nr; bags += `<rect class="drop" x="${side ? 196 : 92}" y="${170 - (side ? R : L) * 7}" width="34" height="${w * 7}" rx="4" fill="${['#e9e2d2', '#c4502f', '#d9772b'][n % 3]}" stroke="#4a2c20"/>`;
        scene(base + bags); row.remove(); good(`${t} ачлаа. Зүүн ${L} · баруун ${R}`);
        if (++n === 6) { ctl().innerHTML = ''; btn('Нүүцгээе! 🐫 ›', move, 'btn'); }
      };
    });
  });
}
/* 3. нүүх: замын асуулт */
function move() {
  stage(2);
  const Q = [['Замд гол таарлаа. Яах вэ?', ['Гүехэн гарам хайна', 'Хамгийн нарийхан гүн газраар орно'], 'Гарам нь өргөн, гүехэн газар байдаг.'],
    ['Хаана буудаллах вэ?', ['Ус, бэлчээр ойр цэвэр газар', 'Өөр айлын хуучин бууц дээр'], 'Уламжлалт ёсоор бусдын хуучин бууцан дээр гэр барихаас цээрлэдэг.'],
    ['Гэрийн хаалгыг аль зүгт харуулах вэ?', ['Урагш', 'Хойш'], 'Монгол гэрийн хаалга урагшаа хардаг.']];
  let q = 0;
  const ask = () => {
    ctl().innerHTML = '';
    if (q === Q.length) { scene(TW(CAMEL, 120, 120, 64)); say('«Хүрээд ирлээ! Одоо гэрээ барья.»'); btn('Гэрээ барих 🔨 ›', () => work(true), 'btn'); return; }
    const [text, a, why] = Q[q];
    scene(`<g class="walk">${TW(CAMEL, 0, 138, 50)}${TW(CAMEL, 46, 138, 50)}${TW(HORSE, 92, 140, 48)}</g>` + (q === 0 ? '<path d="M230 150q-30 30 10 60h35q-35-30-5-60Z" fill="#4fb0da"/>' : ''), '#f7c98a', '#c9a45c');
    say('❓ ' + text);
    [q % 2, 1 - (q % 2)].forEach((j) => btn(a[j], () => { if (j) { bad(why); return; } q++; good('✓ ' + why); ask(); }));
  };
  ask();
}
/* 5. гэрээ тохижуулах: эд бүрт нэг зүйр үг */
function decorStart() {
  stage(4); ctl().innerHTML = '';
  const zu = shuffleR(gerExprs().filter((x) => x.type === 'zuir'));
  const items = HW_RAW; const placed = [];
  const next = (i) => {
    $s('grStage').innerHTML = insideSvg(placed);
    if (i === items.length) return finish();
    const it = zu[i % zu.length];
    say(`«${items[i][0]}-аа тавья. Энэ үед ямар зүйр үг хэлэх вэ?»`);
    askExpr(it, gerExprs().filter((x) => x.type === 'zuir'), () => { placed.push(items[i]); next(i + 1); });
  };
  say('«Гэр маань бослоо! Одоо дотор нь тохижуулъя. Эд бүрийг тавихын өмнө тохирох зүйр үгийг ол.»');
  $s('grStage').innerHTML = insideSvg([]);
  btn('Тохижуулж эхлэх 🪑 ›', () => { ctl().innerHTML = ''; next(0); }, 'btn');
}
function finish() {
  const S = st8(); const sec = Math.round((Date.now() - X.t0) / 1000); const stars = X.life; const rec = !S.best || sec < S.best;
  if (S.runs.d !== today()) S.runs = { d: today(), n: 0 };
  const paid = S.runs.n < RUNS_PER_DAY; S.runs.n++;
  S.stars = Math.max(S.stars || 0, stars); if (rec) S.best = sec; S.done = (S.done || 0) + 1; S.task = true;
  S.learned = [...new Set([...(S.learned || []), ...X.learned])].slice(0, 60);
  saveGame();
  const pts = paid ? addPoints('learn', X.score) : 0;
  stage(5); ctl().innerHTML = '';
  $s('grStage').innerHTML = insideSvg(HW_RAW).replace('</svg>', '<circle class="smoke" cx="160" cy="24" r="8" fill="#fff"/></svg>');
  say('«Мундаг байна! Цайгаа уугаарай. Одоо сурсан хэллэгээсээ нэгийг найздаа бичээд үзээрэй.»');
  const learned = X.learned.map((t) => gerExprs().find((x) => x.t === t)).filter(Boolean);
  $s('grHud').innerHTML = `${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)} · ${X.score} оноо · ${sec} секунд${rec ? ' · шинэ амжилт!' : ''}`;
  const q = $s('grQ'); q.hidden = false;
  q.innerHTML = `<div class="gm-chips"><span>📘 ${pts ? `+${pts} суралцах оноо` : 'Өнөөдрийн оноо авсан — дасгал'}</span><span>🏠 ${learned.length} хэллэг сурлаа</span></div>
${S.used ? '<p class="gm-note">✓ 1-р үеийн даалгавар биелсэн.</p>' : `<p class="gm-note">🎯 <b>Даалгавар:</b> сурсан хэллэгээсээ нэгийг найздаа чатаар бичээрэй — +50 хэрэглээний оноо, 1-р үе бүрэн давна.</p>`}
<h3 class="gm-h">Энэ удаа сурсан хэллэгүүд</h3><ul class="gm-miss">${learned.map((x) => `<li><b>${esc(x.t)}</b><span>${esc(x.m)} — <i>${esc(x.ex[1])}</i></span></li>`).join('')}</ul>`;
  btn('💬 Найздаа бичих', () => { location.hash = '#chat'; }, 'btn');
  btn('Дахин нүүх ↻', () => gerShow(X.el, X.ctx));
  btn('🤝 Найзаа уриалах', () => { const t = `Би Mongol Mood-д монгол гэрээ ${sec} секундэд нүүлгэж, ${learned.length} хэллэг сурлаа! Чи чадах уу?`; if (canShare) share(t); else copy(t, 'Хуулагдлаа'); });
  try { party(); } catch {}
}
function party() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const b = document.createElement('div'); b.className = 'ger-party'; b.setAttribute('aria-hidden', 'true'); document.body.append(b);
  for (let i = 0; i < 36; i++) { const c = document.createElement('span'); c.style.cssText = `left:${(i * 29) % 100}%;background:${['#f2c14e', '#e8503f', '#2f80ed', '#2e9e63'][i % 4]}`; b.append(c); c.animate?.([{ transform: 'none' }, { transform: `translate(${i % 2 ? 40 : -40}px,100vh) rotate(540deg)` }], { duration: 1200 + i * 29, fill: 'forwards' }); }
  setTimeout(() => b.remove(), 2600);
}

export async function gerShow(el, ctx) {
  try { await loadGame(); } catch { el.innerHTML = '<p class="t-hint">Ачаалж чадсангүй. Хуудсаа дахин ачаална уу.</p>'; return; }
  X = { el, ctx, life: 3, score: 0, combo: 0, t0: 0, stage: -1, learned: [] };
  frame(el); scene(gerArt(G.length) + '<circle class="smoke" cx="160" cy="55" r="9" fill="#eee"/>');
  const S = st8();
  say('«Өвөлжөө рүүгээ нүүх цаг боллоо, туслаач! Замдаа хэлц үг, зүйр үг заая.»');
  $s('grHud').textContent = S.best ? `Дээд амжилт: ${S.best} сек · ${'⭐'.repeat(S.stars)}` : '3 амьтай. Алдаагүй дараалбал оноо үржинэ.';
  if (S.task && !S.used) { const q = $s('grQ'); q.hidden = false; q.innerHTML = '<p class="gm-note">🎯 Даалгавар: сурсан хэллэгээсээ нэгийг найздаа чатаар бичээрэй (+50).</p>'; }
  btn('▶️ Эхлэх', () => { X.t0 = Date.now(); $s('grQ').hidden = true; hud(); work(false); }, 'btn');
}
// чатад хэрэглэсэн үед 1-р үеийн даалгаврыг шалгах (game.js-ээс дуудна)
export function gerTaskCheck(found, exprId) {
  const S = st8(); if (!S.task || S.used || !found.length) return 0;
  const ids = new Set(gerExprs().map((x) => exprId(x.t)).filter(Boolean));
  if (!found.some((f) => ids.has(f.id))) return 0;
  S.used = true; saveGame();
  const n = addPoints('use', 50);
  setTimeout(() => { toast('🎉 1-р үе «Монгол гэр» бүрэн давлаа! +50 хэрэглээний оноо'); party(); }, 2200);
  return n;
}
