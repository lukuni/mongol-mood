// Supabase дээр ажиллах хувилбар
import { createClient } from '../../vendor/supabase.js';
import { SUPABASE_URL, SUPABASE_KEY } from '../config.js';

const sb = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
const PCOLS = 'id,username,display_name,avatar,bio';
let uid = null;
const ok = ({ data, error }) => { if (error) throw error; return data; };

async function profilesByIds(ids) {
  if (!ids.length) return [];
  return ok(await sb.from('profiles').select(PCOLS).in('id', [...new Set(ids)]));
}

const api = {
  name: 'cloud',
  // ---- нэвтрэх ----
  async session() { const { data } = await sb.auth.getSession(); uid = data.session?.user?.id || null; return data.session ? { user: { id: uid, email: data.session.user.email } } : null; },
  onAuth(cb) { sb.auth.onAuthStateChange((ev, s) => { uid = s?.user?.id || null; cb(ev, s ? { user: { id: uid, email: s.user.email } } : null); }); },
  async signUp({ email, password, username, display_name }) {
    const data = ok(await sb.auth.signUp({ email, password, options: { data: { username, display_name }, emailRedirectTo: location.origin } }));
    return { needsConfirm: !data.session };
  },
  async signIn({ email, password }) { ok(await sb.auth.signInWithPassword({ email, password })); },
  async resetPassword(email) { ok(await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + '/' })); },
  async updatePassword(password) { ok(await sb.auth.updateUser({ password })); },
  async signOut() { await sb.auth.signOut(); uid = null; },

  // ---- профайл ----
  async me() { return ok(await sb.from('profiles').select('*').eq('id', uid).single()); },
  async updateProfile(f) {
    const row = {}; ['username', 'display_name', 'avatar', 'bio', 'settings'].forEach((k) => { if (f[k] !== undefined) row[k] = f[k]; });
    return ok(await sb.from('profiles').update(row).eq('id', uid).select('*').single());
  },
  async newInviteCode() { return ok(await sb.rpc('new_invite_code')); },
  async searchUsers(q) {
    q = String(q).toLowerCase().replace(/[^a-z0-9_]/g, ''); if (q.length < 2) return [];
    return ok(await sb.from('profiles').select(PCOLS).ilike('username', `${q}%`).neq('id', uid).limit(10));
  },
  async profiles(ids) { return profilesByIds(ids); },

  // ---- найз ----
  async friendData() {
    const reqs = ok(await sb.from('friend_requests').select('id,from_id,to_id,status,created_at'));
    const other = (r) => (r.from_id === uid ? r.to_id : r.from_id);
    const ps = await profilesByIds(reqs.map(other)); const P = Object.fromEntries(ps.map((p) => [p.id, p]));
    const blocks = ok(await sb.from('blocks').select('blocked'));
    const bp = await profilesByIds(blocks.map((b) => b.blocked));
    return {
      friends: reqs.filter((r) => r.status === 'accepted').map((r) => P[other(r)]).filter(Boolean),
      incoming: reqs.filter((r) => r.status === 'pending' && r.to_id === uid).map((r) => ({ id: r.id, profile: P[r.from_id] })).filter((x) => x.profile),
      outgoing: reqs.filter((r) => r.status === 'pending' && r.from_id === uid).map((r) => ({ id: r.id, profile: P[r.to_id] })).filter((x) => x.profile),
      blocked: bp,
    };
  },
  async sendRequest(id) { return ok(await sb.rpc('send_friend_request', { target: id })); },
  async respond(req, accept) { ok(await sb.rpc('respond_friend_request', { req, accept })); },
  async acceptInvite(code) { const id = ok(await sb.rpc('accept_invite', { code })); return (await profilesByIds([id]))[0]; },
  async removeFriend(id) { ok(await sb.rpc('remove_friend', { other: id })); },
  async block(id) { ok(await sb.rpc('block_user', { other: id })); },
  async unblock(id) { ok(await sb.rpc('unblock_user', { other: id })); },
  async report(r) { ok(await sb.from('reports').insert({ ...r, reporter: uid })); },

  // ---- чат ----
  async conversations() { return ok(await sb.rpc('list_conversations')); },
  async dm(other) { return ok(await sb.rpc('get_or_create_dm', { other })); },
  async createGroup(title, members) { return ok(await sb.rpc('create_group', { title, members })); },
  async addMembers(conv, members) { ok(await sb.rpc('add_group_members', { conv, members })); },
  async leave(conv) { ok(await sb.rpc('leave_conversation', { conv })); },
  async markRead(conv) { await sb.rpc('mark_read', { conv }); },
  async renameGroup(conv, title) { ok(await sb.rpc('rename_group', { conv, t: title })); },
  async setConvTheme(conv, theme) { ok(await sb.rpc('set_conv_theme', { conv, t: theme || null })); },
  async messages(conv, before) {
    let q = sb.from('messages').select('*').eq('conversation_id', conv).order('created_at', { ascending: false }).limit(50);
    if (before) q = q.lt('created_at', before);
    return ok(await q).reverse();
  },
  async send(conv, m) {
    return ok(await sb.from('messages').insert({ conversation_id: conv, sender_id: uid, kind: m.kind || 'text', body: m.body || '', phrase_id: m.phrase_id || null, sticker_id: m.sticker_id || null }).select('*').single());
  },
  // зураг хуулах (Storage «media» сан, өөрийн хавтас)
  async uploadImage(blob, kind = 'img') {
    const ext = blob.type === 'image/jpeg' ? 'jpg' : blob.type === 'image/png' ? 'png' : 'webp';
    const path = `${uid}/${kind}-${Date.now()}.${ext}`;
    ok(await sb.storage.from('media').upload(path, blob, { contentType: blob.type, upsert: false }));
    return sb.storage.from('media').getPublicUrl(path).data.publicUrl;
  },
  async myTexts() { return ok(await sb.from('messages').select('body').eq('sender_id', uid).eq('kind', 'text').order('created_at', { ascending: false }).limit(300)); },
  subscribe({ onMessage, onSocial }) {
    const ch = sb.channel('mm-live')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (p) => onMessage?.(p.new))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'friend_requests' }, () => onSocial?.('friends'))
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'conversation_members' }, () => onSocial?.('convs'))
      .subscribe();
    return () => sb.removeChannel(ch);
  },

  // ---- пост, story ----
  async feed() {
    const rows = ok(await sb.from('posts').select(`*, author:profiles!posts_author_id_fkey(${PCOLS}), post_likes(user_id)`).order('created_at', { ascending: false }).limit(60));
    return rows.map((r) => ({ ...r, likes: r.post_likes.length, liked: r.post_likes.some((l) => l.user_id === uid) }));
  },
  async createPost(p) { ok(await sb.from('posts').insert({ author_id: uid, body: p.body || '', phrase_id: p.phrase_id || null, sticker_id: p.sticker_id || null, bg: p.bg || null, image: p.image || null })); },
  async deletePost(id) { ok(await sb.from('posts').delete().eq('id', id)); },
  async like(id, on) {
    if (on) ok(await sb.from('post_likes').insert({ post_id: id, user_id: uid }));
    else ok(await sb.from('post_likes').delete().eq('post_id', id).eq('user_id', uid));
  },
  async stories() { return ok(await sb.from('stories').select(`*, author:profiles!stories_author_id_fkey(${PCOLS})`).gt('expires_at', new Date().toISOString()).order('created_at')); },
  async createStory(s) { ok(await sb.from('stories').insert({ author_id: uid, body: s.body || '', phrase_id: s.phrase_id || null, sticker_id: s.sticker_id || null, bg: s.bg || null, image: s.image || null })); },
  async deleteStory(id) { ok(await sb.from('stories').delete().eq('id', id)); },

  // ---- хэрэглээ ----
  async bump(kind, item) { try { await sb.rpc('bump_usage', { k: kind, item }); } catch {} },
  async myUsage() { return ok(await sb.from('usage').select('kind,item_id,uses').order('uses', { ascending: false }).limit(100)); },
  async trending() { return ok(await sb.rpc('trending', { days: 7 })); },
  async ai(payload) {
    const { data } = await sb.auth.getSession(); const t = data.session?.access_token; if (!t) throw new Error('not_allowed');
    // 35 секундээс удвал хүлээхээ болино (Gemini удаашрах үед «бодож байна…» дээр гацахгүй)
    const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), 35000);
    let r; try { r = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + t }, body: JSON.stringify(payload), signal: ac.signal }); } catch (e) { throw new Error(e?.name === 'AbortError' ? 'ai_timeout' : 'network'); } finally { clearTimeout(tm); }
    if (r.status === 504) throw new Error('ai_timeout');
    if (r.status === 404 || r.status === 501) throw new Error('ai_local');
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'ai_failed'); return j;
  },
  // ---- санал хүсэлт ----
  async submitFeedback(f) { ok(await sb.rpc('submit_feedback', { k: f.kind, msg: f.message, contact: f.contact || null, pg: f.page || null })); },
  // ---- туршилтын үзүүлэлт ----
  async myMetrics() { if (!uid) return null; const r = ok(await sb.from('metrics').select('data').eq('user_id', uid).maybeSingle()); return r?.data || null; },
  async saveMetrics(data) { if (!uid) return; ok(await sb.from('metrics').upsert({ user_id: uid, data, updated_at: new Date().toISOString() })); },
  async allMetrics() { return ok(await sb.rpc('metrics_all')) || []; },
  // ---- тоглоом: оноо, тэргүүлэгчид ----
  async submitScore(p, vocab) { if (!uid) return null; const r = ok(await sb.rpc('submit_score', { p_learn: p.learn | 0, p_know: p.know | 0, p_battle: p.battle | 0, p_use: p.use | 0, p_vocab: vocab | 0 })); return Array.isArray(r) ? r[0] : r; },
  async leaderboard(scope = 'all', sort = 'week') { return ok(await sb.rpc('leaderboard', { p_scope: scope, p_sort: sort })) || []; },
  async setScoreHidden(h) { ok(await sb.rpc('set_score_hidden', { h })); },
  async createBattle(other, seed) { return ok(await sb.rpc('create_battle', { other, p_seed: seed })); },
  async submitBattle(id, r) { ok(await sb.rpc('submit_battle', { bid: id, p_score: r.score, p_right: r.right, p_ms: r.ms, p_text: r.text || '' })); },
  async battles() {
    const rows = ok(await sb.from('battles').select('*').order('created_at', { ascending: false }).limit(30)) || [];
    const ps = await profilesByIds([...new Set(rows.flatMap((b) => [b.creator, b.opponent]))]); const P = Object.fromEntries(ps.map((p) => [p.id, p]));
    return rows.map((b) => ({ ...b, cp: P[b.creator], op: P[b.opponent] }));
  },
  async battle(id) { const b = ok(await sb.from('battles').select('*').eq('id', id).maybeSingle()); if (!b) return null; const ps = await profilesByIds([b.creator, b.opponent]); const P = Object.fromEntries(ps.map((p) => [p.id, p])); return { ...b, cp: P[b.creator], op: P[b.opponent] }; },
  async isAdmin() { if (!uid) return false; const { data, error } = await sb.rpc('is_admin'); return !error && !!data; },
  async listFeedback() { return ok(await sb.from('feedback').select(`*, author:profiles!feedback_user_id_fkey(${PCOLS})`).order('created_at', { ascending: false }).limit(300)); },
  async setFeedbackStatus(id, status) { ok(await sb.from('feedback').update({ status }).eq('id', id)); },
  async deleteFeedback(id) { ok(await sb.from('feedback').delete().eq('id', id)); },
  async deleteAccount() { ok(await sb.rpc('delete_my_account')); await sb.auth.signOut(); },
  get uid() { return uid; },
};
export default api;
