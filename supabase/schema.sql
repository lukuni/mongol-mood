-- =====================================================================
-- Mongol Mood — Supabase мэдээллийн сан
-- Supabase → SQL Editor → New query → энэ файлыг бүтнээр нь буулгаад → Run
-- Дахин ажиллуулж болно (байгаа зүйлийг давхар үүсгэхгүй).
-- =====================================================================

-- ---------- ПРОФАЙЛ ----------
create table if not exists public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  username     text unique not null check (username ~ '^[a-z0-9_]{3,20}$'),
  display_name text not null default '' check (char_length(display_name) <= 40),
  avatar       text not null default 'bm-happy' check (char_length(avatar) <= 30),
  bio          text not null default '' check (char_length(bio) <= 160),
  invite_code  text unique not null default substr(md5(random()::text || clock_timestamp()::text), 1, 8),
  created_at   timestamptz not null default now()
);

-- хэрэглэгчийн тохиргоо (өнгөний загвар, өдөр/шөнө, текстийн хэмжээ)
alter table public.profiles add column if not exists settings jsonb not null default '{}'::jsonb;
alter table public.profiles drop constraint if exists profiles_settings_size;
alter table public.profiles add constraint profiles_settings_size check (pg_column_size(settings) < 24000);

-- шинэ хэрэглэгч бүртгүүлэхэд профайл автоматаар үүснэ
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare u text := lower(coalesce(new.raw_user_meta_data->>'username', ''));
begin
  if u !~ '^[a-z0-9_]{3,20}$' or exists (select 1 from public.profiles where username = u) then
    u := 'user_' || substr(replace(new.id::text, '-', ''), 1, 8);
  end if;
  insert into public.profiles (id, username, display_name)
  values (new.id, u, left(coalesce(nullif(new.raw_user_meta_data->>'display_name', ''), split_part(new.email, '@', 1), 'Хэрэглэгч'), 40));
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- НАЙЗ, ХААЛТ, ГОМДОЛ ----------
create table if not exists public.friend_requests (
  id         bigint generated always as identity primary key,
  from_id    uuid not null references public.profiles(id) on delete cascade,
  to_id      uuid not null references public.profiles(id) on delete cascade,
  status     text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  check (from_id <> to_id)
);
create unique index if not exists friend_pair on public.friend_requests (least(from_id, to_id), greatest(from_id, to_id));

create table if not exists public.blocks (
  blocker    uuid not null references public.profiles(id) on delete cascade,
  blocked    uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker, blocked)
);

create table if not exists public.reports (
  id          bigint generated always as identity primary key,
  reporter    uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  target_user uuid references public.profiles(id) on delete set null,
  target_kind text not null check (target_kind in ('user', 'message', 'post', 'story')),
  target_id   text,
  reason      text not null check (char_length(reason) between 1 and 500),
  created_at  timestamptz not null default now()
);

-- ---------- ЧАТ ----------
create table if not exists public.conversations (
  id              uuid primary key default gen_random_uuid(),
  is_group        boolean not null default false,
  title           text check (char_length(title) <= 50),
  created_by      uuid references public.profiles(id) on delete set null,
  created_at      timestamptz not null default now(),
  last_message_at timestamptz not null default now()
);
-- чатын загвар (бүх гишүүнд ижил харагдана)
alter table public.conversations add column if not exists theme text check (theme ~ '^[a-z]{1,20}$');
create table if not exists public.conversation_members (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id         uuid not null references public.profiles(id) on delete cascade,
  role            text not null default 'member' check (role in ('admin', 'member')),
  joined_at       timestamptz not null default now(),
  last_read_at    timestamptz not null default now(),
  primary key (conversation_id, user_id)
);
create index if not exists members_by_user on public.conversation_members (user_id);
create table if not exists public.messages (
  id              bigint generated always as identity primary key,
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id       uuid references public.profiles(id) on delete set null default auth.uid(),
  kind            text not null default 'text' check (kind in ('text', 'phrase', 'sticker')),
  body            text not null default '' check (char_length(body) <= 2000),
  phrase_id       text check (char_length(phrase_id) <= 30),
  sticker_id      text check (char_length(sticker_id) <= 30),
  created_at      timestamptz not null default now()
);
create index if not exists messages_by_conv on public.messages (conversation_id, created_at desc);

-- ---------- ПОСТ, STORY ----------
create table if not exists public.posts (
  id         bigint generated always as identity primary key,
  author_id  uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  body       text not null default '' check (char_length(body) <= 1000),
  phrase_id  text check (char_length(phrase_id) <= 30),
  sticker_id text check (char_length(sticker_id) <= 30),
  bg         text check (char_length(bg) <= 20),
  created_at timestamptz not null default now(),
  check (body <> '' or phrase_id is not null or sticker_id is not null)
);
create index if not exists posts_by_time on public.posts (created_at desc);
create table if not exists public.post_likes (
  post_id    bigint not null references public.posts(id) on delete cascade,
  user_id    uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
create table if not exists public.stories (
  id         bigint generated always as identity primary key,
  author_id  uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  body       text not null default '' check (char_length(body) <= 300),
  phrase_id  text check (char_length(phrase_id) <= 30),
  sticker_id text check (char_length(sticker_id) <= 30),
  bg         text check (char_length(bg) <= 20),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '24 hours',
  check (body <> '' or phrase_id is not null or sticker_id is not null)
);

-- ---------- ХЭРЭГЛЭЭНИЙ СТАТИСТИК ----------
create table if not exists public.usage (
  user_id   uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  kind      text not null check (kind in ('phrase', 'sticker', 'word')),
  item_id   text not null check (char_length(item_id) <= 40),
  uses      integer not null default 1,
  last_used timestamptz not null default now(),
  primary key (user_id, kind, item_id)
);

-- ---------- ТУСЛАХ ФУНКЦҮҮД ----------
create or replace function public.are_friends(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from friend_requests
    where status = 'accepted' and least(from_id, to_id) = least(a, b) and greatest(from_id, to_id) = greatest(a, b));
$$;
create or replace function public.is_blocked_between(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from blocks where (blocker = a and blocked = b) or (blocker = b and blocked = a));
$$;
create or replace function public.is_member(conv uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from conversation_members where conversation_id = conv and user_id = auth.uid());
$$;
create or replace function public.can_see(author uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select author = auth.uid() or (are_friends(auth.uid(), author) and not is_blocked_between(auth.uid(), author));
$$;
-- 2 хүний чатад хаалт байвал бичиж болохгүй
create or replace function public.can_send(conv uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select is_member(conv) and not exists (
    select 1 from conversations c join conversation_members m on m.conversation_id = c.id
    where c.id = conv and not c.is_group and m.user_id <> auth.uid() and is_blocked_between(auth.uid(), m.user_id));
$$;

-- ---------- RLS (хэн юуг харах, өөрчлөх) ----------
alter table public.profiles enable row level security;
alter table public.friend_requests enable row level security;
alter table public.blocks enable row level security;
alter table public.reports enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;
alter table public.posts enable row level security;
alter table public.post_likes enable row level security;
alter table public.stories enable row level security;
alter table public.usage enable row level security;

drop policy if exists "profiles read" on public.profiles;
create policy "profiles read" on public.profiles for select to authenticated using (true);
drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
revoke update on public.profiles from authenticated, anon;
grant update (username, display_name, avatar, bio, settings) on public.profiles to authenticated;

drop policy if exists "requests read" on public.friend_requests;
create policy "requests read" on public.friend_requests for select to authenticated using (from_id = auth.uid() or to_id = auth.uid());

drop policy if exists "blocks own" on public.blocks;
create policy "blocks own" on public.blocks for select to authenticated using (blocker = auth.uid());

drop policy if exists "reports insert" on public.reports;
create policy "reports insert" on public.reports for insert to authenticated with check (reporter = auth.uid());

drop policy if exists "conv read" on public.conversations;
create policy "conv read" on public.conversations for select to authenticated using (is_member(id));
drop policy if exists "members read" on public.conversation_members;
create policy "members read" on public.conversation_members for select to authenticated using (is_member(conversation_id));

drop policy if exists "messages read" on public.messages;
create policy "messages read" on public.messages for select to authenticated using (is_member(conversation_id));
drop policy if exists "messages send" on public.messages;
create policy "messages send" on public.messages for insert to authenticated with check (sender_id = auth.uid() and can_send(conversation_id));

drop policy if exists "posts read" on public.posts;
create policy "posts read" on public.posts for select to authenticated using (can_see(author_id));
drop policy if exists "posts insert" on public.posts;
create policy "posts insert" on public.posts for insert to authenticated with check (author_id = auth.uid());
drop policy if exists "posts delete" on public.posts;
create policy "posts delete" on public.posts for delete to authenticated using (author_id = auth.uid());

drop policy if exists "likes read" on public.post_likes;
create policy "likes read" on public.post_likes for select to authenticated using (exists (select 1 from public.posts p where p.id = post_id));
drop policy if exists "likes insert" on public.post_likes;
create policy "likes insert" on public.post_likes for insert to authenticated with check (user_id = auth.uid() and exists (select 1 from public.posts p where p.id = post_id));
drop policy if exists "likes delete" on public.post_likes;
create policy "likes delete" on public.post_likes for delete to authenticated using (user_id = auth.uid());

drop policy if exists "stories read" on public.stories;
create policy "stories read" on public.stories for select to authenticated using (expires_at > now() and can_see(author_id));
drop policy if exists "stories insert" on public.stories;
create policy "stories insert" on public.stories for insert to authenticated with check (author_id = auth.uid());
drop policy if exists "stories delete" on public.stories;
create policy "stories delete" on public.stories for delete to authenticated using (author_id = auth.uid());

drop policy if exists "usage own" on public.usage;
create policy "usage own" on public.usage for select to authenticated using (user_id = auth.uid());

-- ---------- ҮЙЛДЛҮҮД (RPC) ----------
-- найзын хүсэлт илгээх (нөгөө тал аль хэдийн хүсэлт илгээсэн бол шууд найз болно)
create or replace function public.send_friend_request(target uuid) returns text
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); r friend_requests;
begin
  if me is null or target is null or target = me then raise exception 'invalid'; end if;
  if is_blocked_between(me, target) then raise exception 'blocked'; end if;
  select * into r from friend_requests where least(from_id, to_id) = least(me, target) and greatest(from_id, to_id) = greatest(me, target);
  if found then
    if r.status = 'accepted' then return 'friends'; end if;
    if r.to_id = me then update friend_requests set status = 'accepted' where id = r.id; return 'friends'; end if;
    return 'pending';
  end if;
  insert into friend_requests (from_id, to_id) values (me, target);
  return 'pending';
end $$;

create or replace function public.respond_friend_request(req bigint, accept boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if accept then update friend_requests set status = 'accepted' where id = req and to_id = auth.uid() and status = 'pending';
  else delete from friend_requests where id = req and (to_id = auth.uid() or from_id = auth.uid()) and status = 'pending'; end if;
end $$;

-- урилгын кодоор шууд найз болох
create or replace function public.accept_invite(code text) returns uuid
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); other uuid;
begin
  select id into other from profiles where invite_code = lower(trim(code));
  if other is null then raise exception 'code_not_found'; end if;
  if other = me then raise exception 'own_code'; end if;
  if is_blocked_between(me, other) then raise exception 'blocked'; end if;
  insert into friend_requests (from_id, to_id, status) values (other, me, 'accepted')
    on conflict ((least(from_id, to_id)), (greatest(from_id, to_id))) do update set status = 'accepted';
  return other;
end $$;

create or replace function public.new_invite_code() returns text
language plpgsql security definer set search_path = public as $$
declare c text := substr(md5(random()::text || clock_timestamp()::text), 1, 8);
begin update profiles set invite_code = c where id = auth.uid(); return c; end $$;

create or replace function public.remove_friend(other uuid) returns void
language sql security definer set search_path = public as $$
  delete from friend_requests where least(from_id, to_id) = least(auth.uid(), other) and greatest(from_id, to_id) = greatest(auth.uid(), other);
$$;

create or replace function public.block_user(other uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if other = auth.uid() then raise exception 'invalid'; end if;
  insert into blocks (blocker, blocked) values (auth.uid(), other) on conflict do nothing;
  perform remove_friend(other);
end $$;
create or replace function public.unblock_user(other uuid) returns void
language sql security definer set search_path = public as $$
  delete from blocks where blocker = auth.uid() and blocked = other;
$$;

-- 2 хүний чат нээх (байхгүй бол үүсгэнэ)
create or replace function public.get_or_create_dm(other uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); conv uuid;
begin
  if not are_friends(me, other) then raise exception 'not_friends'; end if;
  if is_blocked_between(me, other) then raise exception 'blocked'; end if;
  select c.id into conv from conversations c
    join conversation_members a on a.conversation_id = c.id and a.user_id = me
    join conversation_members b on b.conversation_id = c.id and b.user_id = other
    where not c.is_group limit 1;
  if conv is null then
    insert into conversations (is_group, created_by) values (false, me) returning id into conv;
    insert into conversation_members (conversation_id, user_id) values (conv, me), (conv, other);
  end if;
  return conv;
end $$;

-- бүлгийн чат үүсгэх (зөвхөн өөрийн найзуудыг нэмнэ)
create or replace function public.create_group(title text, members uuid[]) returns uuid
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); conv uuid; m uuid;
begin
  if coalesce(trim(title), '') = '' then raise exception 'title_required'; end if;
  if coalesce(array_length(members, 1), 0) < 1 then raise exception 'members_required'; end if;
  insert into conversations (is_group, title, created_by) values (true, left(trim(title), 50), me) returning id into conv;
  insert into conversation_members (conversation_id, user_id, role) values (conv, me, 'admin');
  foreach m in array members loop
    if m <> me and are_friends(me, m) and not is_blocked_between(me, m) then
      insert into conversation_members (conversation_id, user_id) values (conv, m) on conflict do nothing;
    end if;
  end loop;
  return conv;
end $$;

create or replace function public.add_group_members(conv uuid, members uuid[]) returns void
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); m uuid;
begin
  if not is_member(conv) or not exists (select 1 from conversations where id = conv and is_group) then raise exception 'not_allowed'; end if;
  foreach m in array members loop
    if are_friends(me, m) and not is_blocked_between(me, m) then
      insert into conversation_members (conversation_id, user_id) values (conv, m) on conflict do nothing;
    end if;
  end loop;
end $$;

create or replace function public.leave_conversation(conv uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  delete from conversation_members where conversation_id = conv and user_id = auth.uid();
  delete from conversations c where c.id = conv and not exists (select 1 from conversation_members m where m.conversation_id = conv);
end $$;

create or replace function public.mark_read(conv uuid) returns void
language sql security definer set search_path = public as $$
  update conversation_members set last_read_at = now() where conversation_id = conv and user_id = auth.uid();
$$;

-- чатын жагсаалт: сүүлийн мессеж, уншаагүй тоо, гишүүдтэй
-- буцаах баганыг өөрчлөхөд эхлээд устгана (theme нэмэгдсэн)
drop function if exists public.list_conversations();
create function public.list_conversations() returns table (
  id uuid, is_group boolean, title text, last_message_at timestamptz,
  last_kind text, last_body text, last_sender uuid, unread bigint, members jsonb, theme text)
language sql stable security definer set search_path = public as $$
  select c.id, c.is_group, c.title, c.last_message_at,
    lm.kind, lm.body, lm.sender_id,
    (select count(*) from messages x where x.conversation_id = c.id and x.created_at > me.last_read_at and x.sender_id is distinct from auth.uid()),
    (select jsonb_agg(jsonb_build_object('id', p.id, 'username', p.username, 'display_name', p.display_name, 'avatar', p.avatar))
       from conversation_members cm join profiles p on p.id = cm.user_id where cm.conversation_id = c.id),
    c.theme
  from conversation_members me
  join conversations c on c.id = me.conversation_id
  left join lateral (select kind, body, sender_id from messages m where m.conversation_id = c.id order by m.created_at desc limit 1) lm on true
  where me.user_id = auth.uid()
  order by c.last_message_at desc;
$$;

-- чатын загвар солих (зөвхөн тухайн чатын гишүүн)
create or replace function public.set_conv_theme(conv uuid, t text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_member(conv) then raise exception 'not_member'; end if;
  t := nullif(t, '');
  if t is not null and t !~ '^[a-z]{1,20}$' then raise exception 'bad_theme'; end if;
  update conversations set theme = t where id = conv;
end $$;

-- бүлгийн нэр солих (бүлгийн гишүүн бүр)
create or replace function public.rename_group(conv uuid, t text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_member(conv) then raise exception 'not_member'; end if;
  t := btrim(coalesce(t, ''));
  if t = '' then raise exception 'title_required'; end if;
  update conversations set title = left(t, 50) where id = conv and is_group;
  if not found then raise exception 'not_group'; end if;
end $$;

-- мессеж ирэхэд чатын «сүүлийн мессеж» цагийг шинэчилнэ
create or replace function public.touch_conversation() returns trigger
language plpgsql security definer set search_path = public as $$
begin update conversations set last_message_at = new.created_at where id = new.conversation_id; return new; end $$;
drop trigger if exists on_message on public.messages;
create trigger on_message after insert on public.messages for each row execute function public.touch_conversation();

-- хэрэглээ тоолох (хамгийн их хэрэглэсэн үг, ерөөл, стикер)
create or replace function public.bump_usage(k text, item text) returns void
language sql security definer set search_path = public as $$
  insert into usage (user_id, kind, item_id) values (auth.uid(), k, left(item, 40))
  on conflict (user_id, kind, item_id) do update set uses = usage.uses + 1, last_used = now();
$$;

-- бүх хэрэглэгчийн дунд түгээмэл (зөвхөн нийт тоо, хувийн мэдээлэлгүй)
create or replace function public.trending(days integer default 7) returns table (kind text, item_id text, total bigint)
language sql stable security definer set search_path = public as $$
  select kind, item_id, sum(uses)::bigint from usage
  where last_used > now() - make_interval(days => days) and kind in ('phrase', 'sticker', 'word') and item_id <> 'ai-rewrite'
  group by kind, item_id order by 3 desc limit 40;
$$;

-- AI туслахын өдрийн хязгаар (хэрэглэгч бүр өдөрт lim удаа)
create table if not exists public.ai_usage (
  user_id uuid not null references public.profiles(id) on delete cascade,
  day     date not null default current_date,
  n       integer not null default 0,
  primary key (user_id, day)
);
alter table public.ai_usage enable row level security;
drop policy if exists "ai usage own" on public.ai_usage;
create policy "ai usage own" on public.ai_usage for select to authenticated using (user_id = auth.uid());
create or replace function public.use_ai_quota(lim integer default 40) returns integer
language plpgsql security definer set search_path = public as $$
declare c integer; cap integer := greatest(1, least(coalesce(lim, 40), 200));
begin
  if auth.uid() is null then raise exception 'not_allowed'; end if;
  insert into ai_usage (user_id, day, n) values (auth.uid(), current_date, 1)
    on conflict (user_id, day) do update set n = ai_usage.n + 1 returning n into c;
  if c > cap then raise exception 'ai_quota'; end if;
  return cap - c;
end $$;

-- бүртгэлээ бүрмөсөн устгах
create or replace function public.delete_my_account() returns void
language sql security definer set search_path = public, auth as $$
  delete from auth.users where id = auth.uid();
$$;


-- ---------- САНАЛ ХҮСЭЛТ (зөвхөн админ уншина) ----------
-- Өөрийгөө админ болгох:  insert into public.admins (user_id) select id from auth.users where email = 'ТАНЫ@ИМЭЙЛ';
create table if not exists public.admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;   -- бодлого байхгүй = API-аар хэн ч уншиж, өөрчилж чадахгүй
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where user_id = auth.uid());
$$;

create table if not exists public.feedback (
  id         bigint generated always as identity primary key,
  user_id    uuid references public.profiles(id) on delete set null,
  kind       text not null default 'idea' check (kind in ('idea', 'bug', 'thanks', 'other')),
  message    text not null check (char_length(message) between 2 and 2000),
  contact    text check (char_length(contact) <= 120),
  page       text check (char_length(page) <= 60),
  status     text not null default 'new' check (status in ('new', 'read', 'done')),
  created_at timestamptz not null default now()
);
create index if not exists feedback_by_time on public.feedback (created_at desc);
alter table public.feedback enable row level security;
drop policy if exists "feedback admin read" on public.feedback;
create policy "feedback admin read" on public.feedback for select to authenticated using (is_admin());
drop policy if exists "feedback admin update" on public.feedback;
create policy "feedback admin update" on public.feedback for update to authenticated using (is_admin()) with check (is_admin());
drop policy if exists "feedback admin delete" on public.feedback;
create policy "feedback admin delete" on public.feedback for delete to authenticated using (is_admin());
revoke insert, update on public.feedback from anon, authenticated;
grant update (status) on public.feedback to authenticated;

-- санал илгээх (нэвтэрсэн: өдөрт 10, нэвтрээгүй: нийтдээ цагт 30)
create or replace function public.submit_feedback(k text, msg text, contact text default null, pg text default null) returns void
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  msg := trim(coalesce(msg, ''));
  if char_length(msg) < 2 then raise exception 'feedback_empty'; end if;
  if me is not null then
    if (select count(*) from feedback where user_id = me and created_at > now() - interval '1 day') >= 10 then raise exception 'feedback_limit'; end if;
  elsif (select count(*) from feedback where user_id is null and created_at > now() - interval '1 hour') >= 30 then raise exception 'feedback_limit'; end if;
  insert into feedback (user_id, kind, message, contact, page)
  values (me, case when k in ('idea', 'bug', 'thanks', 'other') then k else 'other' end, left(msg, 2000), nullif(left(trim(coalesce(contact, '')), 120), ''), left(pg, 60));
end $$;



-- ---------- 2026-12: карт мессеж, зураг (профайл, story, пост) ----------
alter table public.messages drop constraint if exists messages_kind_check;
alter table public.messages add constraint messages_kind_check check (kind in ('text', 'phrase', 'sticker', 'card'));
-- аватар: стикерийн нэр эсвэл өөрийн Supabase Storage дахь зураг (img:https://<төсөл>.supabase.co/storage/v1/object/public/media/...)
alter table public.profiles drop constraint if exists profiles_avatar_check;
alter table public.profiles add constraint profiles_avatar_check check (char_length(avatar) <= 300 and (avatar !~ '^img:' or avatar ~ '^img:https://[a-z0-9]+\.supabase\.co/storage/v1/object/public/media/'));
alter table public.posts add column if not exists image text;
alter table public.stories add column if not exists image text;
alter table public.posts drop constraint if exists posts_image_check;
alter table public.posts add constraint posts_image_check check (image is null or (char_length(image) <= 400 and image ~ '^https://[a-z0-9]+\.supabase\.co/storage/v1/object/public/media/'));
alter table public.stories drop constraint if exists stories_image_check;
alter table public.stories add constraint stories_image_check check (image is null or (char_length(image) <= 400 and image ~ '^https://[a-z0-9]+\.supabase\.co/storage/v1/object/public/media/'));
alter table public.posts drop constraint if exists posts_check;
alter table public.posts add constraint posts_check check (body <> '' or phrase_id is not null or sticker_id is not null or image is not null);
alter table public.stories drop constraint if exists stories_check;
alter table public.stories add constraint stories_check check (body <> '' or phrase_id is not null or sticker_id is not null or image is not null);

-- зургийн сан (Storage): хэрэглэгч бүр зөвхөн өөрийн хавтас (<user id>/...) руу зураг хуулна
do $$
begin
  if exists (select 1 from pg_namespace where nspname = 'storage') then
    begin
      insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
      values ('media', 'media', true, 2097152, array['image/webp', 'image/jpeg', 'image/png'])
      on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
      drop policy if exists "media upload own" on storage.objects;
      create policy "media upload own" on storage.objects for insert to authenticated
        with check (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);
      drop policy if exists "media delete own" on storage.objects;
      create policy "media delete own" on storage.objects for delete to authenticated
        using (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);
    exception when others then
      raise notice 'Storage тохируулж чадсангүй (%). Dashboard → Storage → New bucket: media (Public) гэж гараар үүсгэнэ үү.', sqlerrm;
    end;
  end if;
end $$;

-- ---------- ТУРШИЛТЫН ҮЗҮҮЛЭЛТ (хэрэглэгч өөрийнхөө, админ нийтийг харна) ----------
create table if not exists public.metrics (
  user_id    uuid primary key references public.profiles(id) on delete cascade default auth.uid(),
  data       jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object' and octet_length(data::text) < 20000),
  updated_at timestamptz not null default now()
);
alter table public.metrics enable row level security;
drop policy if exists "metrics own read" on public.metrics;
create policy "metrics own read" on public.metrics for select to authenticated using (user_id = auth.uid());
drop policy if exists "metrics own insert" on public.metrics;
create policy "metrics own insert" on public.metrics for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "metrics own update" on public.metrics;
create policy "metrics own update" on public.metrics for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
revoke delete on public.metrics from anon, authenticated;

create or replace function public.metrics_all() returns table (username text, display_name text, data jsonb, updated_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not_allowed'; end if;
  return query select p.username, p.display_name, m.data, m.updated_at from public.metrics m join public.profiles p on p.id = m.user_id order by m.updated_at desc;
end $$;

-- ---------- ТОГЛООМ: 4 ТӨРЛИЙН ОНОО, ҮГИЙН САН, ТУЛААН, ТЭРГҮҮЛЭГЧИД ----------
-- learn = Өдрийн үг (суралцах), know = Үгийн сорил (мэдлэг), battle = Үгийн тулаан (өрсөлдөөн), use_pts = Үгийн хэрэглээ.
-- Хэрэглэгч зөвхөн өөрийнхөө оноог submit_score-оор ахиулна: буурахгүй, нэг удаад төрөл бүр 300 хүртэл, 5 секундээс ойр давтагдахгүй.
-- 7 хоногийн оноог сервер өөрөө тооцно (Улаанбаатарын цагаар, даваа гарагаас).
create table if not exists public.scores (
  user_id     uuid primary key references public.profiles(id) on delete cascade,
  points      integer not null default 0 check (points >= 0),
  vocab       integer not null default 0 check (vocab between 0 and 1000),
  week        text not null default '',
  week_points integer not null default 0 check (week_points >= 0),
  hidden      boolean not null default false,
  updated_at  timestamptz not null default now()
);
alter table public.scores add column if not exists learn   integer not null default 0 check (learn >= 0);
alter table public.scores add column if not exists know    integer not null default 0 check (know >= 0);
alter table public.scores add column if not exists battle  integer not null default 0 check (battle >= 0);
alter table public.scores add column if not exists use_pts integer not null default 0 check (use_pts >= 0);
alter table public.scores enable row level security;
drop policy if exists "scores own read" on public.scores;
create policy "scores own read" on public.scores for select to authenticated using (user_id = auth.uid());
revoke insert, update, delete on public.scores from anon, authenticated;

create or replace function public.cur_week() returns text
language sql stable set search_path = public as $$
  select to_char(timezone('Asia/Ulaanbaatar', now()), 'IYYY-"W"IW');
$$;

drop function if exists public.submit_score(integer, integer);
create or replace function public.submit_score(p_learn integer, p_know integer, p_battle integer, p_use integer, p_vocab integer)
returns table (points integer, learn integer, know integer, battle integer, use_pts integer, vocab integer, week_points integer)
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid(); w text := public.cur_week(); r public.scores;
  dl integer; dk integer; db integer; du integer; v integer; d integer;
begin
  if me is null then raise exception 'not_allowed'; end if;
  insert into public.scores (user_id, week) values (me, w) on conflict (user_id) do nothing;
  select * into r from public.scores s where s.user_id = me for update;
  dl := greatest(0, least(coalesce(p_learn, 0) - r.learn, 300));
  dk := greatest(0, least(coalesce(p_know, 0) - r.know, 300));
  db := greatest(0, least(coalesce(p_battle, 0) - r.battle, 300));
  du := greatest(0, least(coalesce(p_use, 0) - r.use_pts, 300));
  v  := greatest(0, least(coalesce(p_vocab, 0) - r.vocab, 50));
  if r.updated_at > now() - interval '5 seconds' and (r.points > 0 or r.vocab > 0) then dl := 0; dk := 0; db := 0; du := 0; v := 0; end if;
  d := dl + dk + db + du;
  update public.scores s set
    learn = r.learn + dl, know = r.know + dk, battle = r.battle + db, use_pts = r.use_pts + du,
    points = r.learn + dl + r.know + dk + r.battle + db + r.use_pts + du,
    vocab = least(r.vocab + v, 1000),
    week_points = case when r.week = w then r.week_points + d else d end,
    week = w,
    updated_at = case when d > 0 or v > 0 then now() else r.updated_at end
  where s.user_id = me;
  return query select s.points, s.learn, s.know, s.battle, s.use_pts, s.vocab, s.week_points from public.scores s where s.user_id = me;
end $$;

create or replace function public.set_score_hidden(h boolean) returns void
language sql security definer set search_path = public as $$
  insert into public.scores (user_id, hidden) values (auth.uid(), h)
  on conflict (user_id) do update set hidden = excluded.hidden;
$$;

-- scope: 'all' | 'friends'; sort: 'week' | 'points' | 'learn' | 'know' | 'battle' | 'use' | 'vocab'
-- top_* = тухайн төрлөөр 1-р байр (ангиллын шилдгийн тэмдэг)
drop function if exists public.leaderboard(text, text);
create or replace function public.leaderboard(p_scope text default 'all', p_sort text default 'week')
returns table (user_id uuid, username text, display_name text, avatar text, points integer, learn integer, know integer, battle integer, use_pts integer,
               vocab integer, week_points integer, rnk bigint, is_me boolean, hidden boolean,
               top_learn boolean, top_know boolean, top_battle boolean, top_use boolean, top_week boolean)
language sql stable security definer set search_path = public as $$
  with base as (
    select s.user_id, p.username, p.display_name, p.avatar, s.points, s.learn, s.know, s.battle, s.use_pts, s.vocab,
           case when s.week = public.cur_week() then s.week_points else 0 end as wp, s.hidden
    from public.scores s join public.profiles p on p.id = s.user_id
    where auth.uid() is not null
      and (s.user_id = auth.uid() or (not s.hidden and not public.is_blocked_between(auth.uid(), s.user_id)))
      and (p_scope <> 'friends' or s.user_id = auth.uid() or public.are_friends(auth.uid(), s.user_id))
  ), vis as (select * from base b where not b.hidden),
  mx as (select max(learn) ml, max(know) mk, max(battle) mb, max(use_pts) mu, max(wp) mw from vis),
  ranked as (
    select b.*, rank() over (order by case p_sort when 'points' then b.points when 'learn' then b.learn when 'know' then b.know
      when 'battle' then b.battle when 'use' then b.use_pts when 'vocab' then b.vocab else b.wp end desc) as r
    from base b
  )
  select x.user_id, x.username, x.display_name, x.avatar, x.points, x.learn, x.know, x.battle, x.use_pts, x.vocab, x.wp, x.r,
         x.user_id = auth.uid(), x.hidden,
         not x.hidden and x.learn > 0 and x.learn = mx.ml, not x.hidden and x.know > 0 and x.know = mx.mk,
         not x.hidden and x.battle > 0 and x.battle = mx.mb, not x.hidden and x.use_pts > 0 and x.use_pts = mx.mu,
         not x.hidden and x.wp > 0 and x.wp = mx.mw
  from ranked x cross join mx
  where x.r <= 50 or x.user_id = auth.uid()
  order by x.r, x.username
  limit 51;
$$;

-- Үгийн тулаан: хоёр найз ижил асуултыг (seed) хугацаатай тоглож, үр дүнгээ хадгална.
create table if not exists public.battles (
  id          uuid primary key default gen_random_uuid(),
  seed        integer not null,
  creator     uuid not null references public.profiles(id) on delete cascade,
  opponent    uuid not null references public.profiles(id) on delete cascade,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null default now() + interval '3 days',
  c_score integer check (c_score between 0 and 300), c_right integer check (c_right between 0 and 10), c_ms integer check (c_ms between 0 and 900000), c_text text check (char_length(c_text) <= 240),
  o_score integer check (o_score between 0 and 300), o_right integer check (o_right between 0 and 10), o_ms integer check (o_ms between 0 and 900000), o_text text check (char_length(o_text) <= 240),
  check (creator <> opponent)
);
create index if not exists battles_creator_idx on public.battles (creator, created_at desc);
create index if not exists battles_opponent_idx on public.battles (opponent, created_at desc);
alter table public.battles enable row level security;
drop policy if exists "battles read own" on public.battles;
create policy "battles read own" on public.battles for select to authenticated using (creator = auth.uid() or opponent = auth.uid());
revoke insert, update, delete on public.battles from anon, authenticated;

create or replace function public.create_battle(other uuid, p_seed integer) returns uuid
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); bid uuid;
begin
  if me is null or other is null or other = me then raise exception 'invalid'; end if;
  if not public.are_friends(me, other) then raise exception 'not_friends'; end if;
  if public.is_blocked_between(me, other) then raise exception 'blocked'; end if;
  if (select count(*) from public.battles where creator = me and created_at > now() - interval '1 day') >= 30 then raise exception 'rate_limited'; end if;
  insert into public.battles (seed, creator, opponent) values (p_seed, me, other) returning id into bid;
  return bid;
end $$;

-- нэг хүн нэг тулаанд нэг л удаа үр дүн илгээнэ
create or replace function public.submit_battle(bid uuid, p_score integer, p_right integer, p_ms integer, p_text text) returns void
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); b public.battles;
begin
  select * into b from public.battles where id = bid for update;
  if b.id is null or me not in (b.creator, b.opponent) then raise exception 'not_allowed'; end if;
  if b.expires_at < now() then raise exception 'expired'; end if;
  if me = b.creator then
    if b.c_score is not null then raise exception 'already_done'; end if;
    update public.battles set c_score = p_score, c_right = p_right, c_ms = p_ms, c_text = left(coalesce(p_text, ''), 240) where id = bid;
  else
    if b.o_score is not null then raise exception 'already_done'; end if;
    update public.battles set o_score = p_score, o_right = p_right, o_ms = p_ms, o_text = left(coalesce(p_text, ''), 240) where id = bid;
  end if;
end $$;

-- RPC-г зөвхөн нэвтэрсэн хэрэглэгч дуудна
do $$
declare f text;
begin
  foreach f in array array[
    'send_friend_request(uuid)', 'respond_friend_request(bigint,boolean)', 'accept_invite(text)', 'new_invite_code()',
    'remove_friend(uuid)', 'block_user(uuid)', 'unblock_user(uuid)', 'get_or_create_dm(uuid)', 'create_group(text,uuid[])',
    'add_group_members(uuid,uuid[])', 'leave_conversation(uuid)', 'mark_read(uuid)', 'list_conversations()', 'set_conv_theme(uuid,text)', 'rename_group(uuid,text)',
    'bump_usage(text,text)', 'trending(integer)', 'delete_my_account()', 'use_ai_quota(integer)', 'is_admin()', 'metrics_all()', 'submit_score(integer,integer,integer,integer,integer)', 'set_score_hidden(boolean)', 'leaderboard(text,text)', 'cur_week()', 'create_battle(uuid,integer)', 'submit_battle(uuid,integer,integer,integer,text)',
    'are_friends(uuid,uuid)', 'is_blocked_between(uuid,uuid)', 'is_member(uuid)', 'can_see(uuid)', 'can_send(uuid)']
  loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

-- санал хүсэлтийг нэвтрээгүй хүн ч илгээж болно
revoke execute on function public.submit_feedback(text, text, text, text) from public;
grant execute on function public.submit_feedback(text, text, text, text) to anon, authenticated;

-- ---------- БОДИТ ЦАГ (Realtime) ----------
do $$
declare t text;
begin
  foreach t in array array['messages', 'friend_requests', 'conversation_members'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;
