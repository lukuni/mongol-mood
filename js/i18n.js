// English / Монгол — үндсэн цэс, гарчиг, товчны орчуулга (монгол үг, ерөөл, сорил өөрөө монголоороо үлдэнэ)
import { $$ } from './core.js';
import * as settings from './settings.js';
import { EMO } from './emoji.js';
import { EN, RX } from './i18n-en.js';

const T = [
  ['.tabs a[data-tab=feed], .bnav a[data-tab=feed]', 'Home'], ['.tabs a[data-tab=chat], .bnav a[data-tab=chat]', 'Chat'], ['.tabs a[data-tab=game], .bnav a[data-tab=game]', 'Games'], ['.tabs a[data-tab=me], .bnav a[data-tab=me]', 'Me'],
  ['.brand small', 'Mongolian digital language'],
  ['#h-auth', 'Enrich your Mongolian'],
  ['#v-auth .auth-hero .lead', 'While you chat with friends, Little Mongol suggests rare Mongolian words and idioms with similar meanings. Learn one new word every day.'],
  ['a.pill[href="#soril"]', '🦉 Try the quiz'], ['#v-auth a.pill[href="#tukhai"]', 'About'], ['#authLook', '🌗 Appearance'], ['#v-auth [data-feedback]', '💬 Feedback'],
  ['#authForm [data-am=in]', 'Log in'], ['#authForm [data-am=up]', 'Sign up'], ['#forgotPw', 'Forgot your password?'],
  ['#authForm .fld:has([name=email]) > span', 'Email'], ['#authForm .fld:has([name=password]) > span', 'Password'],
  ['#authForm .fld:has([name=display_name]) > span', 'Your name'], ['#authForm .fld:has([name=username]) > span', 'Username'],
  ['.soril-cta:not(.nice-cta) b', 'Little Mongol quiz'], ['#sorilSub', 'Blessings, proverbs, idioms — 1 sentence, 2 questions'],
  ['.nice-cta b', '✨ What do you want to say?'], ['.nice-cta small', 'Turn your words into a nice phrase, proverb or a fun GIF card'],
  ['#postText', 'What’s on your mind? Share in Mongolian…', 'placeholder'], ['#postSticker', '+ Sticker'], ['#postImg', '📷 Photo'], ['#postBtn', 'Post'],
  ['#postsHead', 'Friends’ posts'],
  ['#h-chats', 'Chat'], ['#newGroup', '+ Group'], ['.citem.bot b', 'Little Mongol'], ['.citem.bot small', 'Blessing, proverb & idiom quiz 🦉'],
  ['#tQ', 'Write a message…', 'placeholder'], ['#tEmpty p', 'Select a chat'],
  ['#tChips [data-tc=trend]', '🔥 Trending'], ['#tChips [data-tc=prov]', '🦉 Proverbs'], ['#tChips [data-tc=nice]', '✨ Make it nice'], ['#tChips [data-tc=bg]', '🎨 Colour'],
  ['#meEdit', 'Edit profile'], ['#likesCard h2', 'My interests'], ['#relCard h2', 'People I talk to'], ['#wordsCard h2', 'Vocabulary progress'],
  ['#statCard h2', 'Test metrics'], ['#statCopy', 'Copy results'], ['#setCard h2', 'Appearance'],
  ['#v-me [data-feedback]', '💬 Feedback'], ['#chPw', '🔑 Change password'], ['#logout', 'Log out'], ['#delAcc', 'Delete account'],
  ['#h-soril', 'Little Mongol quiz'], ['#v-soril .back', '← Back to games'],
];
function apply(lang) {
  document.documentElement.lang = lang === 'en' ? 'en' : 'mn';
  T.forEach(([sel, en, attr]) => {
    let els = []; try { els = $$(sel); } catch { return; }
    els.forEach((el) => {
      if (attr) { if (el.dataset.mnAttr === undefined) el.dataset.mnAttr = el.getAttribute(attr) || ''; el.setAttribute(attr, lang === 'en' ? en : el.dataset.mnAttr); return; }
      // зөвхөн текстийн хэсгийг солино (дүрс, тэмдэг хэвээр)
      const node = [...el.childNodes].reverse().find((n) => n.nodeType === 3 && n.textContent.trim()) || null;
      if (!node) { if (el.dataset.mn === undefined) el.dataset.mn = el.textContent; el.textContent = lang === 'en' ? en : el.dataset.mn; return; }
      if (el.dataset.mn === undefined) el.dataset.mn = node.textContent;
      // эможи аль хэдийн зураг болсон бол орчуулгаас эможиг хасна (давхардахгүй)
      const e2 = el.querySelector('img.emj') ? ' ' + en.replace(EMO, '').trim() : en;
      node.textContent = lang === 'en' ? e2 : el.dataset.mn;
    });
  });
  const b = document.getElementById('langBtn'); if (b) b.textContent = lang === 'en' ? 'Монгол' : 'English';
}
/* ---------- динамик текстийн орчуулга (English горимд) ----------
   Хуудсан дээрх бүх текстийг EN толиор солино. Сурах агуулга (үг, хэлц, зүйр үг, ерөөл, сорил, мессеж) толинд байхгүй тул монголоороо үлдэнэ. */
const KEEP = '.bb,.wchip,.tchip,.gm-o,.gm-q,.ger-plain,.p-body,.p-text,.sv-c,.cinfo small,.wod,.wcard,.m-it,.tray .s,.dayprov,#homeNews h3,#homeNews p,.lb-n,.pi b,.ui b,.t-who b,input,textarea,[contenteditable],[data-no-tr]';
const CY = /[А-Яа-яЁёӨөҮү]/;
const ORIG = new Map(); // text node → монгол эх
const SET = new WeakMap(); // бидний бичсэн англи текст (өөрсдийн өөрчлөлтийг ажиглагч алгасна)
function tr(raw) {
  const t = raw.trim(); if (!t || !CY.test(t)) return null;
  let out = EN[t];
  if (out === undefined) {
    const nums = t.match(/\d+/g) || []; const k = t.replace(/\d+/g, '#');
    if (nums.length && EN[k] !== undefined) { let i = 0; out = EN[k].replace(/#/g, () => nums[i++] ?? '#'); }
  }
  if (out === undefined) for (const [re, rep] of RX) if (re.test(t)) { const o = t.replace(re, typeof rep === 'function' ? (...a) => rep(EN, ...a) : rep); if (o !== t) { out = o; break; } }
  if (out === undefined) return null;
  const lead = raw.match(/^\s*/)[0], tail = raw.match(/\s*$/)[0];
  return lead + out + tail;
}
function trNode(n) {
  const p = n.parentElement; if (!p || p.closest(KEEP) || p.closest('script,style')) return;
  const src = ORIG.has(n) ? ORIG.get(n) : n.textContent;
  const out = tr(src); if (out == null || out === n.textContent) return;
  ORIG.set(n, src); SET.set(n, out); n.textContent = out;
}
const ATTRS = ['placeholder', 'aria-label', 'title'];
function trAttrs(el) {
  for (const a of ATTRS) {
    const v = el.getAttribute(a); if (!v || !CY.test(v)) continue;
    const out = tr(v); if (out == null) continue;
    el.setAttribute('data-mn-' + a, v); el.setAttribute(a, out);
  }
}
function trTree(root) {
  if (root.nodeType === 3) return trNode(root);
  if (root.nodeType !== 1) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) trNode(n);
  if (root.matches?.('[placeholder],[aria-label],[title]')) trAttrs(root);
  root.querySelectorAll?.('[placeholder],[aria-label],[title]').forEach(trAttrs);
}
let obs = null, queued = new Set(), raf = 0;
function flush() { raf = 0; const list = [...queued]; queued.clear(); if (!obs) return; list.forEach((n) => n.isConnected && trTree(n)); }
function startDyn() {
  trTree(document.body);
  if (obs) return;
  obs = new MutationObserver((ms) => {
    for (const m of ms) {
      if (m.type === 'characterData') { const n = m.target; if (SET.get(n) === n.textContent) continue; if (CY.test(n.textContent)) { ORIG.delete(n); queued.add(n); } }
      else if (m.type === 'attributes') { if (CY.test(m.target.getAttribute(m.attributeName) || '')) queued.add(m.target); }
      else m.addedNodes.forEach((n) => queued.add(n));
    }
    if (queued.size && !raf) raf = requestAnimationFrame(flush);
  });
  obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}
function stopDyn() {
  obs?.disconnect(); obs = null; queued.clear(); if (raf) { cancelAnimationFrame(raf); raf = 0; }
  for (const [n, src] of ORIG) if (n.isConnected) n.textContent = src;
  ORIG.clear();
  document.querySelectorAll(ATTRS.map((a) => `[data-mn-${a}]`).join(',')).forEach((el) => {
    for (const a of ATTRS) { const v = el.getAttribute('data-mn-' + a); if (v != null) { el.setAttribute(a, v); el.removeAttribute('data-mn-' + a); } }
  });
}
function applyAll(lang) { apply(lang); if (lang === 'en') startDyn(); else stopDyn(); }

export function initI18n() {
  applyAll(settings.get().lang);
  document.getElementById('langBtn')?.addEventListener('click', () => settings.set({ lang: settings.get().lang === 'en' ? 'mn' : 'en' }));
  document.addEventListener('mm-settings', (e) => applyAll(e.detail.lang));
}
export const reapply = () => applyAll(settings.get().lang);
