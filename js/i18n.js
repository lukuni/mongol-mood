// English / Монгол — үндсэн цэс, гарчиг, товчны орчуулга (монгол үг, ерөөл, сорил өөрөө монголоороо үлдэнэ)
import { $$ } from './core.js';
import * as settings from './settings.js';
import { EMO } from './emoji.js';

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
export function initI18n() {
  apply(settings.get().lang);
  document.getElementById('langBtn')?.addEventListener('click', () => settings.set({ lang: settings.get().lang === 'en' ? 'mn' : 'en' }));
  document.addEventListener('mm-settings', (e) => apply(e.detail.lang));
}
export const reapply = () => apply(settings.get().lang);
