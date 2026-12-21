// Mongol Mood — эхлэл, хуудас солих
import { $, $$, st, loadData, toast, openModal } from './core.js';
import * as settings from './settings.js';
import { gerSvg } from './stickers.js';
import { api, MODE, errText } from './api/index.js';
import { initBot, botShow } from './bot.js';
import { initLib } from './library.js';
import { initStickers } from './stickerpage.js';
import { initSocial, social, shareToChat } from './social.js';
import { initFeedback, showAdmin, checkAdmin, clearAdmin } from './feedback.js';

const VIEWS = ['feed', 'chat', 'bot', 'san', 'stiker', 'me', 'tukhai', 'nuuts', 'admin'];
const TAB_OF = { bot: 'chat', tukhai: 'me', nuuts: 'me', admin: 'me' };
const GATED = ['feed', 'chat', 'me', 'admin'];
const parse = () => { const [v, arg] = location.hash.replace(/^#/, '').split('/'); return { v: v || 'feed', arg: arg ? decodeURIComponent(arg) : null }; };

let lastView = null;
async function route() {
  let { v, arg } = parse();
  if (v === 'add') {
    if (arg && social.loggedIn) { await social.acceptInvite(arg); history.replaceState(null, '', '#me'); v = 'me'; }
    else { if (arg) { sessionStorage.setItem('mm-invite', arg); toast('Нэвтэрсний дараа найз болно'); } history.replaceState(null, '', '#feed'); v = 'feed'; }
    arg = null;
  }
  if (!VIEWS.includes(v)) v = 'feed';
  const view = GATED.includes(v) && !social.loggedIn ? 'auth' : v;
  st.view = view;
  $$('[data-view]').forEach((s) => { s.hidden = s.dataset.view !== view; });
  const tab = TAB_OF[v] || v;
  $$('[data-tab]').forEach((a) => { if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (view !== lastView || view !== 'chat') window.scrollTo({ top: 0 });
  lastView = view;
  if (view === 'bot') botShow();
  if (view === 'admin') { await showAdmin(); return; }
  if (view !== 'auth') await social.show(v, arg);
}
export function go(path) { if (location.hash !== '#' + path) history.pushState(null, '', '#' + path); route(); }
window.addEventListener('hashchange', route);
window.addEventListener('popstate', route);

let busy = false;
async function onSession(session) {
  if (session && !social.loggedIn && !busy) { busy = true; try { if (await social.login()) await checkAdmin(); } finally { busy = false; } }
  if (!session && social.loggedIn) { social.logout(); clearAdmin(); }
  route();
}

async function main() {
  settings.init();
  settings.mountUI($('#setBody'));
  $('#authLook').addEventListener('click', () => { const m = openModal('<div class="m-h"><b>Харагдах байдал</b><button class="x" data-close aria-label="Хаах">✕</button></div><div></div>', { cls: 'wide' }); settings.mountUI(m.lastElementChild); });
  $('#brandIco').innerHTML = gerSvg('happy');
  await loadData();
  initBot(); initLib(shareToChat); initStickers(shareToChat);
  initSocial({ api, MODE, errText, go });
  initFeedback({ api, errText, mode: MODE });
  api.onAuth((ev, session) => { if (ev === 'TOKEN_REFRESHED') return; onSession(session); });
  await onSession(await api.session());
}
main().catch((err) => { console.error(err); document.querySelector('#main').insertAdjacentHTML('afterbegin', '<p style="padding:20px">Апп ачаалж чадсангүй. Хуудсаа дахин ачаална уу.</p>'); });
