// Чатад харилцааны түгээмэл хэлбэр санал болгох (мэндчилгээ, баяр хүргэх, уучлал, хүсэлт…) — data/talk.json
import { esc, norm } from './core.js';
import { makeMatcher } from './text.js';

let T = null, match = () => null, loading = null;
export function loadTalk() {
  return loading || (loading = fetch('/data/talk.json').then((r) => r.json()).then((d) => {
    T = d; T.byId = Object.fromEntries(d.cats.map((c) => [c.id, c]));
    match = makeMatcher(d.cats.filter((c) => c.kw?.length));
  }).catch(() => {}));
}
export const talkReady = () => !!T;
// бичиж буй мессежийн нөхцөл
export const talkFor = (text) => (T && String(text || '').trim() ? match(text) : null);
// найзын мессежид хариулах нөхцөл
export const talkReplyFor = (text) => { const c = talkFor(text); return c && T.reply[c.id] ? T.byId[T.reply[c.id]] : null; };
export const talkCats = () => (T ? T.cats.filter((c) => !c.reply) : []);
export const talkCat = (id) => T?.byId[id] || null;
// хүндэтгэлтэй хэлбэрийг (ахмад, гэр бүл) эхэнд
export function talkItems(cat, { polite = false, n = 6 } = {}) {
  const items = cat.items.map((x, i) => ({ ...x, i }));
  if (polite) items.sort((a, b) => (b.r === 'h') - (a.r === 'h'));
  return items.slice(0, n);
}
export const isTalkPhrase = (cat, text) => cat.items.some((x) => norm(x.t) === norm(text));
export const talkChip = (cat, x) => `<button type="button" class="tchip${x.r === 'h' ? ' h' : ''}" data-tp="${cat.id}:${x.i}"${x.r === 'h' ? ' title="Хүндэтгэлтэй хэлбэр"' : ''}>${esc(x.t)}</button>`;
export const talkCatChip = (c) => `<button type="button" class="tcat" data-tcat="${c.id}">${c.ic} ${esc(c.name)}</button>`;
