// Демо горим: Supabase түлхүүргүй үед бүх мэдээллийг энэ браузерт хадгална.
// Таб бүр өөр хэрэглэгчээр нэвтэрч болно (sessionStorage) — хоёр таб нээж чатыг туршина.
const KEY = 'mm-demo-v1', SKEY = 'mm-demo-session';
const bc = 'BroadcastChannel' in window ? new BroadcastChannel('mm-demo') : null;
const now = () => new Date().toISOString();
const rid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Math.random().toString(36).slice(2) + Date.now());
const code = () => Math.random().toString(36).slice(2, 10).padEnd(8, '0');
const wait = (ms = 60) => new Promise((r) => setTimeout(r, ms));
const err = (m) => { throw new Error(m); };
const BOT_SCORES = { 'bot-borte': { learn: 260, know: 220, battle: 60, use_pts: 100, vocab: 31, week_points: 120, bot: 1 }, 'bot-temuujin': { learn: 40, know: 90, battle: 230, use_pts: 50, vocab: 18, week_points: 210, bot: 1 }, 'bot-saraa': { learn: 30, know: 20, battle: 40, use_pts: 190, vocab: 24, week_points: 60, bot: 1 } };
const weekId = () => { const d = new Date(Date.now() + 8 * 36e5); d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() + 3 - ((d.getUTCDay() + 6) % 7)); const y = d.getUTCFullYear(); const w1 = new Date(Date.UTC(y, 0, 4)); return y + '-W' + String(1 + Math.round(((d - w1) / 864e5 - 3 + ((w1.getUTCDay() + 6) % 7)) / 7)).padStart(2, '0'); };
const pub = (p) => p && { id: p.id, username: p.username, display_name: p.display_name, avatar: p.avatar, bio: p.bio };

const BOTS = [
  { id: 'bot-borte', username: 'borte', display_name: 'Бөртэ (демо)', avatar: 'borte', bio: 'Ухаалаг зөвлөгөө өгнө' },
  { id: 'bot-temuujin', username: 'temuujin', display_name: 'Тэмүүжин (демо)', avatar: 'chinggis', bio: 'Нэгдье!' },
  { id: 'bot-saraa', username: 'saraa', display_name: 'Сараа (демо)', avatar: 'mandukhai', bio: 'Барилдах уу?' },
];
function seed() {
  const t = Date.now(), ago = (m) => new Date(t - m * 60000).toISOString(), ahead = (h) => new Date(t + h * 3600000).toISOString();
  return {
    n: 100, users: BOTS.map((b) => ({ id: b.id, email: b.username + '@demo', password: '', profile: { ...b, invite_code: b.username + '01', created_at: ago(9000) } })),
    requests: [{ id: 1, from_id: 'bot-borte', to_id: 'bot-temuujin', status: 'accepted', created_at: ago(9000) }, { id: 2, from_id: 'bot-saraa', to_id: 'bot-borte', status: 'accepted', created_at: ago(9000) }],
    blocks: [], reports: [], convs: [], members: [], messages: [], usage: [],
    posts: [
      { id: 3, author_id: 'bot-temuujin', body: 'Өнөөдөр шинэ төсөл эхлүүллээ!', phrase_id: 'newb-007', sticker_id: null, bg: 'teal', created_at: ago(95) },
      { id: 4, author_id: 'bot-borte', body: 'Өглөө бүр ингэж ерөөе 🙏', phrase_id: 'family-004', sticker_id: null, bg: null, created_at: ago(40) },
      { id: 5, author_id: 'bot-saraa', body: 'Наадамд хэн явах вэ?', phrase_id: null, sticker_id: 'mandukhai', bg: 'orange', created_at: ago(15) },
    ],
    likes: [{ post_id: 3, user_id: 'bot-borte' }, { post_id: 3, user_id: 'bot-saraa' }],
    stories: [
      { id: 6, author_id: 'bot-borte', body: 'Сайхан өвөлжиж байна уу?', phrase_id: null, sticker_id: 'tsai', bg: 'teal', created_at: ago(120), expires_at: ahead(20) },
      { id: 7, author_id: 'bot-saraa', body: '', phrase_id: 'prov-023', sticker_id: null, bg: 'gold', created_at: ago(60), expires_at: ahead(22) },
    ],
  };
}
let db = load();
function load() { try { return JSON.parse(localStorage.getItem(KEY)) || seed(); } catch { return seed(); } }
function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch {} }
function fresh() { db = load(); }
const nid = () => ++db.n;
let uid = sessionStorage.getItem(SKEY) || null;
const listeners = new Set();
let authCb = null, brain = null;
function emit(ev) { listeners.forEach((l) => l(ev)); bc?.postMessage(ev); }
bc?.addEventListener('message', (e) => { fresh(); listeners.forEach((l) => l(e.data)); });

const prof = (id) => db.users.find((u) => u.id === id)?.profile;
const pair = (a, b) => db.requests.find((r) => (r.from_id === a && r.to_id === b) || (r.from_id === b && r.to_id === a));
const friends = (a, b) => pair(a, b)?.status === 'accepted';
const blockedBetween = (a, b) => db.blocks.some((x) => (x.blocker === a && x.blocked === b) || (x.blocker === b && x.blocked === a));
const isMember = (c, u = uid) => db.members.some((m) => m.conversation_id === c && m.user_id === u);
const canSee = (a) => a === uid || (friends(uid, a) && !blockedBetween(uid, a));
const need = () => { fresh(); if (!uid || !prof(uid)) err('not_allowed'); };
function addFriendship(a, b) { const r = pair(a, b); if (r) r.status = 'accepted'; else db.requests.push({ id: nid(), from_id: a, to_id: b, status: 'accepted', created_at: now() }); }
function dmBetween(a, b) {
  return db.convs.find((c) => !c.is_group && isMember(c.id, a) && isMember(c.id, b))?.id;
}
function insertMessage(conv, sender, m) {
  const msg = { id: nid(), conversation_id: conv, sender_id: sender, kind: m.kind || 'text', body: m.body || '', phrase_id: m.phrase_id || null, sticker_id: m.sticker_id || null, created_at: now() };
  db.messages.push(msg); const c = db.convs.find((x) => x.id === conv); if (c) c.last_message_at = msg.created_at;
  return msg;
}
function botReply(conv, text) {
  const bots = db.members.filter((m) => m.conversation_id === conv && m.user_id.startsWith('bot-')).map((m) => m.user_id);
  if (!bots.length || !brain) return;
  const bot = bots[Math.floor(Math.random() * bots.length)];
  setTimeout(() => { fresh(); const r = brain(text, bot); if (!r) return; const msg = insertMessage(conv, bot, r); save(); emit({ type: 'msg', msg }); }, 1100 + Math.random() * 700);
}

const api = {
  name: 'demo',
  setBrain(fn) { brain = fn; },
  async session() { fresh(); if (uid && !prof(uid)) { uid = null; sessionStorage.removeItem(SKEY); } return uid ? { user: { id: uid, email: db.users.find((u) => u.id === uid).email } } : null; },
  onAuth(cb) { authCb = cb; },
  async signUp({ email, password, username, display_name }) {
    await wait(); fresh(); email = String(email).trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) err('invalid email');
    if (String(password).length < 6) err('Password should be at least 6 characters');
    if (db.users.some((u) => u.email === email)) err('User already registered');
    let un = String(username || '').toLowerCase();
    if (!/^[a-z0-9_]{3,20}$/.test(un) || db.users.some((u) => u.profile.username === un)) un = 'user_' + rid().replace(/-/g, '').slice(0, 8);
    const id = rid();
    db.users.push({ id, email, password, profile: { id, username: un, display_name: (display_name || email.split('@')[0]).slice(0, 40), avatar: 'bm-happy', bio: '', invite_code: code(), created_at: now() } });
    // демо найзууд, мэндчилгээ
    addFriendship('bot-borte', id); addFriendship('bot-temuujin', id);
    const c = rid(); db.convs.push({ id: c, is_group: false, title: null, created_by: 'bot-borte', created_at: now(), last_message_at: now() });
    db.members.push({ conversation_id: c, user_id: id, role: 'member', last_read_at: '1970-01-01T00:00:00Z' }, { conversation_id: c, user_id: 'bot-borte', role: 'member', last_read_at: now() });
    insertMessage(c, 'bot-borte', { kind: 'text', body: 'Сайн байна уу! Mongol Mood-д тавтай морил. Надад бичээд үз — би монгол ерөөлөөр хариулна.' });
    save(); uid = id; sessionStorage.setItem(SKEY, id); authCb?.('SIGNED_IN', await api.session()); emit({ type: 'social' });
    return { needsConfirm: false };
  },
  async signIn({ email, password }) {
    await wait(); fresh(); const u = db.users.find((x) => x.email === String(email).trim().toLowerCase() && x.password && x.password === password);
    if (!u) err('Invalid login credentials');
    uid = u.id; sessionStorage.setItem(SKEY, uid); authCb?.('SIGNED_IN', await api.session());
  },
  async resetPassword(email) { await wait(); fresh(); err('demo_reset'); },
  async updatePassword(password) {
    need(); if (String(password).length < 6) err('Password should be at least 6 characters');
    const u = db.users.find((x) => x.id === uid); if (u.password === password) err('New password should be different from the old password.');
    u.password = password; save();
  },
  async signOut() { uid = null; sessionStorage.removeItem(SKEY); authCb?.('SIGNED_OUT', null); },

  async me() { need(); return { ...prof(uid) }; },
  async updateProfile(f) {
    need(); const p = prof(uid);
    if (f.username !== undefined) {
      const un = String(f.username).toLowerCase();
      if (!/^[a-z0-9_]{3,20}$/.test(un)) err('username_invalid');
      if (db.users.some((u) => u.id !== uid && u.profile.username === un)) err('username_taken');
      p.username = un;
    }
    if (f.display_name !== undefined) p.display_name = String(f.display_name).slice(0, 40);
    if (f.avatar !== undefined) p.avatar = f.avatar;
    if (f.bio !== undefined) p.bio = String(f.bio).slice(0, 160);
    if (f.settings !== undefined) p.settings = f.settings;
    save(); emit({ type: 'social' }); return { ...p };
  },
  async newInviteCode() { need(); prof(uid).invite_code = code(); save(); return prof(uid).invite_code; },
  async searchUsers(q) { need(); q = String(q).toLowerCase().replace(/[^a-z0-9_]/g, ''); if (q.length < 2) return []; return db.users.map((u) => u.profile).filter((p) => p.id !== uid && p.username.startsWith(q)).slice(0, 10).map(pub); },
  async profiles(ids) { fresh(); return ids.map(prof).filter(Boolean).map(pub); },

  async friendData() {
    need(); const mine = db.requests.filter((r) => r.from_id === uid || r.to_id === uid), other = (r) => (r.from_id === uid ? r.to_id : r.from_id);
    return {
      friends: mine.filter((r) => r.status === 'accepted').map((r) => pub(prof(other(r)))).filter(Boolean),
      incoming: mine.filter((r) => r.status === 'pending' && r.to_id === uid).map((r) => ({ id: r.id, profile: pub(prof(r.from_id)) })),
      outgoing: mine.filter((r) => r.status === 'pending' && r.from_id === uid).map((r) => ({ id: r.id, profile: pub(prof(r.to_id)) })),
      blocked: db.blocks.filter((b) => b.blocker === uid).map((b) => pub(prof(b.blocked))).filter(Boolean),
    };
  },
  async sendRequest(t) {
    need(); if (t === uid) err('invalid'); if (blockedBetween(uid, t)) err('blocked');
    const r = pair(uid, t); let out = 'pending';
    if (r) { if (r.status === 'accepted') out = 'friends'; else if (r.to_id === uid) { r.status = 'accepted'; out = 'friends'; } }
    else { db.requests.push({ id: nid(), from_id: uid, to_id: t, status: t.startsWith('bot-') ? 'accepted' : 'pending', created_at: now() }); if (t.startsWith('bot-')) out = 'friends'; }
    save(); emit({ type: 'social' }); return out;
  },
  async respond(id, accept) {
    need(); const r = db.requests.find((x) => x.id === id && x.status === 'pending' && (x.to_id === uid || x.from_id === uid)); if (!r) return;
    if (accept && r.to_id === uid) r.status = 'accepted'; else if (!accept) db.requests = db.requests.filter((x) => x !== r);
    save(); emit({ type: 'social' });
  },
  async acceptInvite(c) {
    need(); const u = db.users.find((x) => x.profile.invite_code === String(c).trim().toLowerCase()); if (!u) err('code_not_found');
    if (u.id === uid) err('own_code'); if (blockedBetween(uid, u.id)) err('blocked');
    addFriendship(u.id, uid); save(); emit({ type: 'social' }); return pub(u.profile);
  },
  async removeFriend(o) { need(); db.requests = db.requests.filter((r) => r !== pair(uid, o)); save(); emit({ type: 'social' }); },
  async block(o) { need(); if (!db.blocks.some((b) => b.blocker === uid && b.blocked === o)) db.blocks.push({ blocker: uid, blocked: o }); db.requests = db.requests.filter((r) => r !== pair(uid, o)); save(); emit({ type: 'social' }); },
  async unblock(o) { need(); db.blocks = db.blocks.filter((b) => !(b.blocker === uid && b.blocked === o)); save(); emit({ type: 'social' }); },
  async report(r) { need(); db.reports.push({ ...r, reporter: uid, created_at: now() }); save(); },

  async conversations() {
    need();
    return db.members.filter((m) => m.user_id === uid).map((me) => {
      const c = db.convs.find((x) => x.id === me.conversation_id); if (!c) return null;
      const ms = db.messages.filter((x) => x.conversation_id === c.id); const lm = ms[ms.length - 1];
      return {
        id: c.id, is_group: c.is_group, title: c.title, theme: c.theme || null, last_message_at: c.last_message_at, last_kind: lm?.kind, last_body: lm?.body, last_sender: lm?.sender_id,
        unread: ms.filter((x) => x.created_at > me.last_read_at && x.sender_id !== uid).length,
        members: db.members.filter((m) => m.conversation_id === c.id).map((m) => pub(prof(m.user_id))).filter(Boolean),
      };
    }).filter(Boolean).sort((a, b) => (a.last_message_at < b.last_message_at ? 1 : -1));
  },
  async dm(o) {
    need(); if (!friends(uid, o)) err('not_friends'); if (blockedBetween(uid, o)) err('blocked');
    let c = dmBetween(uid, o);
    if (!c) { c = rid(); db.convs.push({ id: c, is_group: false, title: null, created_by: uid, created_at: now(), last_message_at: now() }); db.members.push({ conversation_id: c, user_id: uid, role: 'member', last_read_at: now() }, { conversation_id: c, user_id: o, role: 'member', last_read_at: now() }); save(); emit({ type: 'social' }); }
    return c;
  },
  async createGroup(title, members) {
    need(); title = String(title || '').trim(); if (!title) err('title_required'); if (!members?.length) err('members_required');
    const c = rid(); db.convs.push({ id: c, is_group: true, title: title.slice(0, 50), created_by: uid, created_at: now(), last_message_at: now() });
    db.members.push({ conversation_id: c, user_id: uid, role: 'admin', last_read_at: now() });
    members.filter((m) => m !== uid && friends(uid, m) && !blockedBetween(uid, m)).forEach((m) => db.members.push({ conversation_id: c, user_id: m, role: 'member', last_read_at: now() }));
    save(); emit({ type: 'social' }); return c;
  },
  async addMembers(c, members) {
    need(); if (!isMember(c) || !db.convs.find((x) => x.id === c)?.is_group) err('not_allowed');
    members.filter((m) => friends(uid, m) && !blockedBetween(uid, m) && !isMember(c, m)).forEach((m) => db.members.push({ conversation_id: c, user_id: m, role: 'member', last_read_at: now() }));
    save(); emit({ type: 'social' });
  },
  async leave(c) { need(); db.members = db.members.filter((m) => !(m.conversation_id === c && m.user_id === uid)); if (!db.members.some((m) => m.conversation_id === c)) db.convs = db.convs.filter((x) => x.id !== c); save(); emit({ type: 'social' }); },
  async markRead(c) { fresh(); const m = db.members.find((x) => x.conversation_id === c && x.user_id === uid); if (m) { m.last_read_at = now(); save(); } },
  async messages(c, before) { need(); if (!isMember(c)) return []; let ms = db.messages.filter((x) => x.conversation_id === c); if (before) ms = ms.filter((x) => x.created_at < before); return ms.slice(-50); },
  // демо: зургийг жижгэрүүлээд браузерт хадгална (data URL)
  async uploadImage(blob) { const { shrink, blobToDataUrl } = await import('../media.js'); const small = await shrink(blob, 480, 'image/jpeg', 0.72); return blobToDataUrl(small); },
  async renameGroup(c, t) {
    need(); const conv = db.convs.find((x) => x.id === c); if (!conv || !isMember(c) || !conv.is_group) err('row-level security');
    t = String(t || '').trim(); if (!t) err('title_required'); conv.title = t.slice(0, 50); save(); emit({ type: 'social' });
  },
  async setConvTheme(c, t) {
    need(); const conv = db.convs.find((x) => x.id === c); if (!conv || !isMember(c)) err('row-level security');
    if (t && !/^[a-z]{1,20}$/.test(t)) err('bad_theme'); conv.theme = t || null; save(); emit({ type: 'social' });
  },
  async send(c, m) {
    need(); const conv = db.convs.find((x) => x.id === c);
    if (!conv || !isMember(c)) err('row-level security');
    if (!conv.is_group && db.members.some((x) => x.conversation_id === c && x.user_id !== uid && blockedBetween(uid, x.user_id))) err('row-level security');
    const msg = insertMessage(c, uid, m); save(); emit({ type: 'msg', msg });
    if (!m.notice) botReply(c, m.body || '');
    return msg;
  },
  async myTexts() { need(); return db.messages.filter((x) => x.sender_id === uid && x.kind === 'text').slice(-300).reverse().map((x) => ({ body: x.body })); },
  subscribe({ onMessage, onSocial }) {
    const l = (ev) => {
      if (ev.type === 'msg') { fresh(); if (isMember(ev.msg.conversation_id)) onMessage?.(ev.msg); }
      else onSocial?.('all');
    };
    listeners.add(l); return () => listeners.delete(l);
  },

  async feed() {
    need();
    return db.posts.filter((p) => canSee(p.author_id)).sort((a, b) => (a.created_at < b.created_at ? 1 : -1)).slice(0, 60)
      .map((p) => { const ls = db.likes.filter((l) => l.post_id === p.id); return { ...p, author: pub(prof(p.author_id)), likes: ls.length, liked: ls.some((l) => l.user_id === uid) }; });
  },
  async createPost(p) { need(); if (!p.body && !p.phrase_id && !p.sticker_id && !p.image) err('empty'); db.posts.push({ id: nid(), author_id: uid, body: String(p.body || '').slice(0, 1000), phrase_id: p.phrase_id || null, sticker_id: p.sticker_id || null, bg: p.bg || null, image: p.image || null, created_at: now() }); save(); emit({ type: 'social' }); },
  async deletePost(id) { need(); db.posts = db.posts.filter((p) => !(p.id === id && p.author_id === uid)); save(); },
  async like(id, on) {
    need(); const p = db.posts.find((x) => x.id === id); if (!p || !canSee(p.author_id)) err('row-level security');
    db.likes = db.likes.filter((l) => !(l.post_id === id && l.user_id === uid)); if (on) db.likes.push({ post_id: id, user_id: uid }); save();
  },
  async stories() { need(); const t = now(); return db.stories.filter((s) => s.expires_at > t && canSee(s.author_id)).sort((a, b) => (a.created_at > b.created_at ? 1 : -1)).map((s) => ({ ...s, author: pub(prof(s.author_id)) })); },
  async createStory(s) { need(); db.stories.push({ id: nid(), author_id: uid, body: String(s.body || '').slice(0, 300), phrase_id: s.phrase_id || null, sticker_id: s.sticker_id || null, bg: s.bg || null, image: s.image || null, created_at: now(), expires_at: new Date(Date.now() + 864e5).toISOString() }); save(); emit({ type: 'social' }); },
  async deleteStory(id) { need(); db.stories = db.stories.filter((s) => !(s.id === id && s.author_id === uid)); save(); },

  async bump(kind, item) { fresh(); if (!uid) return; const r = db.usage.find((u) => u.user_id === uid && u.kind === kind && u.item_id === item); if (r) { r.uses++; r.last_used = now(); } else db.usage.push({ user_id: uid, kind, item_id: String(item).slice(0, 40), uses: 1, last_used: now() }); save(); },
  async myUsage() { need(); return db.usage.filter((u) => u.user_id === uid).sort((a, b) => b.uses - a.uses).slice(0, 100); },
  async trending() { fresh(); const m = {}; db.usage.filter((u) => u.item_id !== 'ai-rewrite').forEach((u) => { const k = u.kind + '|' + u.item_id; m[k] = (m[k] || 0) + u.uses; }); return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 40).map(([k, total]) => { const [kind, item_id] = k.split('|'); return { kind, item_id, total }; }); },
  async ai() { throw new Error('ai_demo'); },
  async submitFeedback(f) {
    fresh(); const msg = String(f.message || '').trim(); if (msg.length < 2) err('feedback_empty');
    db.feedback = db.feedback || []; db.feedback.push({ id: nid(), user_id: uid, kind: f.kind || 'idea', message: msg.slice(0, 2000), contact: String(f.contact || '').slice(0, 120) || null, page: f.page || null, status: 'new', created_at: now() }); save();
  },
  async myMetrics() { fresh(); return uid ? (db.metrics || {})[uid] || null : null; },
  async saveMetrics(data) { if (!uid) return; fresh(); db.metrics = db.metrics || {}; db.metrics[uid] = data; save(); },
  async allMetrics() { fresh(); return Object.entries(db.metrics || {}).map(([id, data]) => { const p = prof(id) || {}; return { username: p.username, display_name: p.display_name, data, updated_at: now() }; }); },
  // ---- тоглоом: оноо, тэргүүлэгчид (демо: ботууд жишээ оноотой) ----
  async submitScore(p, vocab) {
    need(); db.scores = db.scores || {}; const w = weekId(); const r = { learn: 0, know: 0, battle: 0, use_pts: 0, points: 0, vocab: 0, week: w, week_points: 0, hidden: false, ...(db.scores[uid] || {}) };
    let d = 0; for (const [k, c] of [['learn', 'learn'], ['know', 'know'], ['battle', 'battle'], ['use', 'use_pts']]) { const x = Math.max(0, Math.min((p[k] | 0) - r[c], 300)); r[c] += x; d += x; }
    const v = Math.max(0, Math.min((vocab | 0) - r.vocab, 50));
    r.week_points = (r.week === w ? r.week_points : 0) + d; r.week = w; r.points = r.learn + r.know + r.battle + r.use_pts; r.vocab = Math.min(r.vocab + v, 1000);
    db.scores[uid] = r; save(); return { points: r.points, learn: r.learn, know: r.know, battle: r.battle, use_pts: r.use_pts, vocab: r.vocab, week_points: r.week_points };
  },
  async setScoreHidden(h) { need(); db.scores = db.scores || {}; db.scores[uid] = { ...(db.scores[uid] || { points: 0, vocab: 0, week: weekId(), week_points: 0 }), hidden: !!h }; save(); },
  async leaderboard(scope = 'all', sort = 'week') {
    need(); const w = weekId(); const S = { ...BOT_SCORES, ...(db.scores || {}) };
    const key = { points: 'points', learn: 'learn', know: 'know', battle: 'battle', use: 'use_pts', vocab: 'vocab' }[sort] || 'wp';
    let rows = Object.entries(S).map(([id, r]) => ({ user_id: id, ...pub(prof(id)), learn: r.learn || 0, know: r.know || 0, battle: r.battle || 0, use_pts: r.use_pts || 0, points: (r.learn || 0) + (r.know || 0) + (r.battle || 0) + (r.use_pts || 0), vocab: r.vocab || 0, wp: r.week === w || r.bot ? r.week_points || 0 : 0, hidden: !!r.hidden }))
      .filter((r) => r.username && (r.user_id === uid || (!r.hidden && !blockedBetween(uid, r.user_id))) && (scope !== 'friends' || r.user_id === uid || friends(uid, r.user_id)));
    const vis = rows.filter((r) => !r.hidden); const mx = (k) => Math.max(0, ...vis.map((r) => r[k]));
    rows.sort((a, b) => b[key] - a[key] || a.username.localeCompare(b.username));
    let rk = 0, prev = null; rows.forEach((r, i) => { if (r[key] !== prev) { rk = i + 1; prev = r[key]; } r.rnk = rk; r.is_me = r.user_id === uid; r.week_points = r.wp;
      for (const [t, k] of [['top_learn', 'learn'], ['top_know', 'know'], ['top_battle', 'battle'], ['top_use', 'use_pts'], ['top_week', 'wp']]) r[t] = !r.hidden && r[k] > 0 && r[k] === mx(k); });
    return rows.filter((r) => r.rnk <= 50 || r.is_me).slice(0, 51);
  },
  // ---- үгийн тулаан (демо: бот найз 2–5 секундийн дараа өөрөө тоглоно) ----
  async createBattle(other, seed) { need(); if (!friends(uid, other)) err('not_friends'); db.battles = db.battles || []; const b = { id: rid(), seed, creator: uid, opponent: other, created_at: now(), expires_at: new Date(Date.now() + 3 * 864e5).toISOString() }; db.battles.push(b); save(); return b.id; },
  async submitBattle(id, r) {
    need(); const b = (db.battles || []).find((x) => x.id === id); if (!b || ![b.creator, b.opponent].includes(uid)) err('not_allowed');
    const p = uid === b.creator ? 'c_' : 'o_'; if (b[p + 'score'] != null) err('already_done');
    Object.assign(b, { [p + 'score']: r.score, [p + 'right']: r.right, [p + 'ms']: r.ms, [p + 'text']: (r.text || '').slice(0, 240) }); save();
    const other = uid === b.creator ? b.opponent : b.creator; const q = uid === b.creator ? 'o_' : 'c_';
    if (other.startsWith('bot-') && b[q + 'score'] == null) setTimeout(() => { fresh(); const x = db.battles.find((y) => y.id === id); const right = 2 + Math.floor(Math.random() * 4);
      Object.assign(x, { [q + 'score']: right * 20 + Math.floor(Math.random() * 40) + (Math.random() < .6 ? 20 : 0), [q + 'right']: right, [q + 'ms']: 30000 + Math.floor(Math.random() * 30000), [q + 'text']: 'Ханцуй шамлан ажиллавал хийморь бадарна.' }); save(); emit({ type: 'battle', id }); }, 2500);
  },
  async battles() { need(); return (db.battles || []).filter((b) => b.creator === uid || b.opponent === uid).sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 30).map((b) => ({ ...b, cp: pub(prof(b.creator)), op: pub(prof(b.opponent)) })); },
  async battle(id) { need(); const b = (db.battles || []).find((x) => x.id === id && (x.creator === uid || x.opponent === uid)); return b ? { ...b, cp: pub(prof(b.creator)), op: pub(prof(b.opponent)) } : null; },

  async isAdmin() { return !!uid; }, // демо горимд нэвтэрсэн хүн бүр (зөвхөн энэ браузерын) саналыг харна
  async listFeedback() { fresh(); return (db.feedback || []).slice().reverse().map((f) => ({ ...f, author: pub(prof(f.user_id)) })); },
  async setFeedbackStatus(id, status) { fresh(); const f = (db.feedback || []).find((x) => x.id === id); if (f) { f.status = status; save(); } },
  async deleteFeedback(id) { fresh(); db.feedback = (db.feedback || []).filter((x) => x.id !== id); save(); },
  async deleteAccount() {
    need(); const id = uid;
    db.users = db.users.filter((u) => u.id !== id); db.requests = db.requests.filter((r) => r.from_id !== id && r.to_id !== id);
    db.members = db.members.filter((m) => m.user_id !== id); db.posts = db.posts.filter((p) => p.author_id !== id); db.stories = db.stories.filter((s) => s.author_id !== id);
    db.usage = db.usage.filter((u) => u.user_id !== id); db.blocks = db.blocks.filter((b) => b.blocker !== id && b.blocked !== id);
    db.messages.forEach((m) => { if (m.sender_id === id) m.sender_id = null; }); save(); await api.signOut();
  },
  get uid() { return uid; },
};
export default api;
