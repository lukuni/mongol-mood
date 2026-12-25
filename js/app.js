// Mongol Mood — эхлэл, хуудас солих
import { $, $$, st, loadData, toast, openModal, copy, canShare, share } from './core.js';
import * as settings from './settings.js';
import { api, MODE, errText } from './api/index.js';
import { initSocial, social, shareToChat, friendsList, meProfile, sendTo, postText } from './social.js';
import { initScore } from './score.js';
import { initGame, gameShow } from './game.js';
import { initMetrics } from './metrics.js';
import { initWords, wodPopup } from './words.js';
import { sorilShow } from './soril.js';
import { initHome } from './home.js';
import { initI18n, reapply } from './i18n.js';
import { initEmoji } from './emoji.js';
import { initPassword, afterSession, onAuthEvent } from './password.js';
import { initFeedback, showAdmin, checkAdmin, clearAdmin } from './feedback.js';

const VIEWS = ['feed', 'chat', 'game', 'soril', 'me', 'tukhai', 'nuuts', 'admin'];
const TAB_OF = { soril: 'game', tukhai: 'me', nuuts: 'me', admin: 'me' };
const OLD = { bot: 'soril', san: 'chat', stiker: 'chat' }; // хуучин холбоосууд
const GATED = ['feed', 'chat', 'me', 'admin'];
const parse = () => { const [v, ...rest] = location.hash.replace(/^#/, '').split('/'); const arg = rest.join('/'); return { v: v || 'feed', arg: arg ? decodeURIComponent(arg) : null }; };

let lastView = null;
async function route() {
  let { v, arg } = parse();
  if (v === 'add') {
    if (arg && social.loggedIn) { await social.acceptInvite(arg); history.replaceState(null, '', '#me'); v = 'me'; }
    else { if (arg) { sessionStorage.setItem('mm-invite', arg); toast('Нэвтэрсний дараа найз болно'); } history.replaceState(null, '', '#feed'); v = 'feed'; }
    arg = null;
  }
  if (OLD[v]) { v = OLD[v]; arg = null; history.replaceState(null, '', '#' + v); }
  if (!VIEWS.includes(v)) v = 'feed';
  const view = GATED.includes(v) && !social.loggedIn ? 'auth' : v;
  st.view = view;
  $$('[data-view]').forEach((s) => { s.hidden = s.dataset.view !== view; });
  const tab = TAB_OF[v] || v;
  $$('[data-tab]').forEach((a) => { if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (view !== lastView || (view !== 'chat' && view !== 'game')) window.scrollTo({ top: 0 });
  lastView = view;
  if (view === 'soril') { sorilShow(); reapply(); return; }
  if (view === 'game') { await gameShow(arg); reapply(); return; }
  if (view === 'admin') { await showAdmin(); return; }
  if (view !== 'auth') await social.show(v, arg);
  reapply();
}
export function go(path) { if (location.hash !== '#' + path) history.pushState(null, '', '#' + path); route(); }
window.addEventListener('hashchange', route);
window.addEventListener('popstate', route);

let busy = false;
async function onSession(session) {
  if (session && !social.loggedIn && !busy) { busy = true; try { if (await social.login()) await checkAdmin(); } finally { busy = false; } }
  if (!session && social.loggedIn) { social.logout(); clearAdmin(); }
  route();
  afterSession(social.loggedIn);
  if (!popped) { popped = true; setTimeout(() => { if (!document.querySelector('dialog[open]')) wodPopup(); }, 600); }
}
let popped = false;

async function main() {
  settings.init(); initEmoji();
  settings.mountUI($('#setBody'));
  $('#authLook').addEventListener('click', () => { const m = openModal('<div class="m-h"><b>Харагдах байдал</b><button class="x" data-close aria-label="Хаах">✕</button></div><div></div>', { cls: 'wide' }); settings.mountUI(m.lastElementChild); });
  await loadData();
  initMetrics(api); initScore(api);
  initSocial({ api, MODE, errText, go });
  initHome(); initI18n();
  initWords({ sendText: (text) => (social.loggedIn ? shareToChat({ text }) : canShare ? share(text) : copy(text, 'Хуулагдлаа — найздаа илгээгээрэй')) });
  initGame({ api, errText, shareCard: (card) => shareToChat({ card }), shareText: (text) => shareToChat({ text }), friends: friendsList, me: meProfile, sendTo, post: postText });
  initFeedback({ api, errText, mode: MODE });
  initPassword({ api, errText, mode: MODE });
  api.onAuth((ev, session) => { onAuthEvent(ev); if (ev === 'TOKEN_REFRESHED') return; onSession(session); });
  await onSession(await api.session());
}
main().catch((err) => { console.error(err); document.querySelector('#main').insertAdjacentHTML('afterbegin', '<p style="padding:20px">Апп ачаалж чадсангүй. Хуудсаа дахин ачаална уу.</p>'); });
