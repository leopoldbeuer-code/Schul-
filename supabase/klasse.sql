-- NextClassmate: Klassen auf dem Server + Belohnung fürs Weiterempfehlen
-- Einmal komplett im Supabase "SQL Editor" ausführen (nach setup.sql).
-- Man kann es auch mehrmals ausführen, es macht nichts kaputt.

create extension if not exists pgcrypto with schema extensions;

-- 1) Tabellen ---------------------------------------------------------------
create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 40),
  descr text not null default '' check (char_length(descr) <= 160),
  code text not null unique check (code ~ '^[A-Z0-9]{6}$'),
  owner uuid references auth.users on delete set null,
  timetable jsonb,
  created_at timestamptz not null default now()
);
create table if not exists public.class_members (
  class_id uuid not null references public.classes on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  username text not null,
  points int not null default 0,
  ranked boolean not null default true,
  banned boolean not null default false,
  joined_at timestamptz not null default now(),
  primary key (class_id, user_id)
);
create table if not exists public.class_posts (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes on delete cascade,
  author uuid references auth.users on delete cascade,
  author_name text not null,
  type text not null check (type in ('hw', 'test', 'protokoll', 'frage')),
  subject text not null default '' check (char_length(subject) <= 40),
  date date,
  body text not null check (char_length(body) between 1 and 2000),
  reply_to uuid references public.class_posts on delete set null,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists class_posts_class on public.class_posts (class_id, created_at desc);
create table if not exists public.class_helpful (
  post_id uuid not null references public.class_posts on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  primary key (post_id, user_id)
);
create table if not exists public.class_changes (
  class_id uuid not null references public.classes on delete cascade,
  key text not null check (key ~ '^\d{4}-\d{2}-\d{2}\|\d{1,2}$'),
  entry jsonb not null,
  by_name text not null,
  at timestamptz not null default now(),
  primary key (class_id, key)
);
-- Meldungen: siehst du im Supabase "Table Editor" unter class_reports
create table if not exists public.class_reports (
  id uuid primary key default gen_random_uuid(),
  class_id uuid references public.classes on delete cascade,
  post_id uuid references public.class_posts on delete cascade,
  post_author text,
  post_text text,
  reporter uuid references auth.users on delete set null,
  reporter_name text,
  reason text not null,
  note text not null default '',
  created_at timestamptz not null default now(),
  unique (post_id, reporter)
);
-- Weiterempfehlen: wer hat wen eingeladen (jeder neue Nutzer nur einmal)
create table if not exists public.referrals (
  referee uuid primary key references auth.users on delete cascade,
  referrer uuid not null references auth.users on delete cascade,
  rewarded boolean not null default false,
  created_at timestamptz not null default now()
);

-- Niemand darf direkt in die Tabellen, alles läuft über die Funktionen unten
alter table public.classes enable row level security;
alter table public.class_members enable row level security;
alter table public.class_posts enable row level security;
alter table public.class_helpful enable row level security;
alter table public.class_changes enable row level security;
alter table public.class_reports enable row level security;
alter table public.referrals enable row level security;
revoke all on public.classes, public.class_members, public.class_posts, public.class_helpful,
  public.class_changes, public.class_reports, public.referrals from anon, authenticated;

-- 2) Hilfsfunktionen ---------------------------------------------------------
create or replace function public._my_name() returns text
language sql stable security definer set search_path = '' as $$
  select username from public.profiles where id = auth.uid();
$$;
create or replace function public._is_member(cid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.class_members where class_id = cid and user_id = auth.uid() and not banned);
$$;
revoke all on function public._my_name() from public, anon, authenticated;
revoke all on function public._is_member(uuid) from public, anon, authenticated;

-- 3) Alles über meine Klasse auf einmal (oder null) --------------------------
create or replace function public.my_class() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare cid uuid; me uuid := auth.uid(); res jsonb;
begin
  if me is null then return null; end if;
  select m.class_id into cid from public.class_members m
   where m.user_id = me and not m.banned order by m.joined_at desc limit 1;
  if cid is null then
    if exists (select 1 from public.class_members where user_id = me and banned) then
      return jsonb_build_object('banned', true);
    end if;
    return null;
  end if;
  select jsonb_build_object(
    'id', c.id, 'name', c.name, 'desc', c.descr, 'code', c.code,
    'owner', (select username from public.profiles where id = c.owner),
    'created', to_char(c.created_at, 'YYYY-MM-DD'),
    'me', public._my_name(),
    'timetable', c.timetable,
    'members', coalesce((select jsonb_agg(jsonb_build_object('name', m.username, 'points', m.points, 'ranked', m.ranked) order by m.joined_at)
                 from public.class_members m where m.class_id = c.id and not m.banned), '[]'::jsonb),
    'posts', coalesce((select jsonb_agg(p.j order by p.created_at desc) from (
                 select x.created_at, jsonb_build_object(
                   'id', x.id, 'type', x.type, 'subject', x.subject, 'date', x.date, 'text', x.body,
                   'author', x.author_name, 'created', floor(extract(epoch from x.created_at) * 1000),
                   'replyTo', x.reply_to,
                   'helpful', coalesce((select jsonb_agg(pr.username) from public.class_helpful h
                                join public.profiles pr on pr.id = h.user_id where h.post_id = x.id), '[]'::jsonb)) as j
                 from public.class_posts x where x.class_id = c.id and not x.hidden
                 order by x.created_at desc limit 200) p), '[]'::jsonb),
    'changes', coalesce((select jsonb_object_agg(ch.key, ch.entry || jsonb_build_object('by', ch.by_name, 'at', floor(extract(epoch from ch.at) * 1000)))
                 from public.class_changes ch where ch.class_id = c.id and split_part(ch.key, '|', 1) >= to_char(now() - interval '14 days', 'YYYY-MM-DD')), '{}'::jsonb)
  ) into res from public.classes c where c.id = cid;
  return res;
end $$;

-- 4) Gründen, Beitreten, Verlassen ------------------------------------------
create or replace function public.create_class(pname text, pdescr text default '') returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); nm text := public._my_name(); cid uuid; c text; abc text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
begin
  if me is null or nm is null then raise exception 'not_logged_in'; end if;
  if (select count(*) from public.classes where owner = me and created_at > now() - interval '1 day') >= 3 then raise exception 'too_many'; end if;
  loop
    c := '';
    for i in 1..6 loop c := c || substr(abc, 1 + floor(random() * length(abc))::int, 1); end loop;
    exit when not exists (select 1 from public.classes where code = c);
  end loop;
  delete from public.class_members where user_id = me and not banned; -- man ist immer nur in einer Klasse
  insert into public.classes (name, descr, code, owner) values (trim(pname), coalesce(trim(pdescr), ''), c, me) returning id into cid;
  insert into public.class_members (class_id, user_id, username) values (cid, me, nm);
  return public.my_class();
end $$;

create or replace function public.join_class(pcode text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); nm text := public._my_name(); cid uuid;
begin
  if me is null or nm is null then raise exception 'not_logged_in'; end if;
  select id into cid from public.classes where classes.code = upper(trim(pcode));
  if cid is null then return jsonb_build_object('error', 'not_found'); end if;
  if exists (select 1 from public.class_members where class_id = cid and user_id = me and banned) then
    return jsonb_build_object('error', 'banned');
  end if;
  if (select count(*) from public.class_members where class_id = cid and not banned) >= 60 then
    return jsonb_build_object('error', 'full');
  end if;
  delete from public.class_members where user_id = me and class_id <> cid and not banned;
  insert into public.class_members (class_id, user_id, username) values (cid, me, nm) on conflict do nothing;
  return public.my_class();
end $$;

create or replace function public.leave_class() returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); cid uuid; next_owner uuid;
begin
  for cid in select class_id from public.class_members where user_id = me and not banned loop
    delete from public.class_members where class_id = cid and user_id = me;
    if (select owner from public.classes where id = cid) = me then
      select user_id into next_owner from public.class_members where class_id = cid and not banned order by joined_at limit 1;
      if next_owner is null then delete from public.classes where id = cid;
      else update public.classes set owner = next_owner where id = cid; end if;
    end if;
  end loop;
end $$;

-- 5) Beiträge ---------------------------------------------------------------
create or replace function public.add_post(cid uuid, ptype text, psubject text, pdate date, pbody text, preply uuid default null) returns int
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); pts int;
begin
  if not public._is_member(cid) then raise exception 'not_member'; end if;
  if (select count(*) from public.class_posts where author = me and created_at > now() - interval '1 hour') >= 20 then raise exception 'too_many'; end if;
  if preply is not null and not exists (select 1 from public.class_posts x where x.id = preply and x.class_id = cid) then preply := null; end if;
  insert into public.class_posts (class_id, author, author_name, type, subject, date, body, reply_to)
  values (cid, me, public._my_name(), ptype, coalesce(trim(psubject), ''), pdate, trim(pbody), preply);
  pts := case ptype when 'protokoll' then 15 when 'frage' then 0 else 3 end;
  update public.class_members set points = points + pts where class_id = cid and user_id = me;
  return pts;
end $$;

create or replace function public.mark_helpful(pid uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare cid uuid; au uuid;
begin
  select class_id, author into cid, au from public.class_posts where id = pid;
  if cid is null or not public._is_member(cid) or au = auth.uid() then return; end if;
  insert into public.class_helpful (post_id, user_id) values (pid, auth.uid()) on conflict do nothing;
end $$;

-- Eigenen Beitrag löschen, oder als Gründer jeden Beitrag der Klasse
create or replace function public.delete_post(pid uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.class_posts p set hidden = true
   where p.id = pid and (p.author = auth.uid() or exists (select 1 from public.classes c where c.id = p.class_id and c.owner = auth.uid()));
end $$;

-- Melden: ab 3 Meldungen wird der Beitrag automatisch ausgeblendet
create or replace function public.report_post(pid uuid, preason text, pnote text default '') returns void
language plpgsql security definer set search_path = '' as $$
declare p public.class_posts;
begin
  select * into p from public.class_posts where id = pid;
  if p.id is null or not public._is_member(p.class_id) then return; end if;
  insert into public.class_reports (class_id, post_id, post_author, post_text, reporter, reporter_name, reason, note)
  values (p.class_id, p.id, p.author_name, p.body, auth.uid(), public._my_name(), left(preason, 60), left(coalesce(pnote, ''), 300))
  on conflict (post_id, reporter) do nothing;
  if (select count(*) from public.class_reports where post_id = pid) >= 3 then
    update public.class_posts set hidden = true where id = pid;
  end if;
end $$;

-- Gründer kann jemanden aus der Klasse sperren
create or replace function public.ban_member(cid uuid, member_name text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if (select owner from public.classes where id = cid) is distinct from auth.uid() then raise exception 'not_owner'; end if;
  update public.class_members set banned = true
   where class_id = cid and username = lower(member_name) and user_id <> auth.uid();
  update public.class_posts set hidden = true where class_id = cid and author_name = lower(member_name);
end $$;

create or replace function public.set_ranked(cid uuid, on_list boolean) returns void
language sql security definer set search_path = '' as $$
  update public.class_members set ranked = on_list where class_id = cid and user_id = auth.uid();
$$;

-- 6) Stundenplan und Vertretungen der Klasse ----------------------------------
create or replace function public.share_timetable(cid uuid, plan jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public._is_member(cid) then raise exception 'not_member'; end if;
  if octet_length(plan::text) > 100000 then raise exception 'too_big'; end if;
  update public.classes set timetable = plan || jsonb_build_object('by', public._my_name(), 'at', floor(extract(epoch from now()) * 1000))
   where id = cid;
end $$;

create or replace function public.set_change(cid uuid, ckey text, pentry jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public._is_member(cid) then raise exception 'not_member'; end if;
  if pentry is null then
    delete from public.class_changes where class_id = cid and key = ckey;
  else
    if octet_length(pentry::text) > 2000 then raise exception 'too_big'; end if;
    insert into public.class_changes (class_id, key, entry, by_name) values (cid, ckey, pentry - 'by' - 'at', public._my_name())
    on conflict (class_id, key) do update set entry = excluded.entry, by_name = excluded.by_name, at = now();
  end if;
  delete from public.class_changes where class_id = cid and split_part(key, '|', 1) < to_char(now() - interval '14 days', 'YYYY-MM-DD');
end $$;

-- 7) Weiterempfehlen ----------------------------------------------------------
-- Der neue Nutzer meldet nach dem Registrieren, wer ihn eingeladen hat (nur einmal, nur am ersten Tag)
create or replace function public.claim_referral(ref text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); rid uuid;
begin
  if me is null then return false; end if;
  if (select created_at from auth.users where id = me) < now() - interval '1 day' then return false; end if;
  select id into rid from public.profiles where username = lower(trim(ref));
  if rid is null or rid = me then return false; end if;
  if (select count(*) from public.referrals where referrer = rid) >= 50 then return false; end if;
  insert into public.referrals (referee, referrer) values (me, rid) on conflict do nothing;
  return found;
end $$;
-- Der Einladende holt seine Belohnungen ab: Anzahl der neuen Freunde seit dem letzten Mal
create or replace function public.collect_referrals() returns int
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  with r as (update public.referrals set rewarded = true where referrer = auth.uid() and not rewarded returning 1)
  select count(*) into n from r;
  return n;
end $$;

-- 8) Rechte: nur angemeldete Nutzer dürfen die Funktionen aufrufen -------------
do $$
declare f text;
begin
  foreach f in array array[
    'my_class()', 'create_class(text, text)', 'join_class(text)', 'leave_class()',
    'add_post(uuid, text, text, date, text, uuid)', 'mark_helpful(uuid)', 'delete_post(uuid)',
    'report_post(uuid, text, text)', 'ban_member(uuid, text)', 'set_ranked(uuid, boolean)',
    'share_timetable(uuid, jsonb)', 'set_change(uuid, text, jsonb)',
    'claim_referral(text)', 'collect_referrals()'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

-- Damit die App die neuen Funktionen sofort findet
notify pgrst, 'reload schema';
