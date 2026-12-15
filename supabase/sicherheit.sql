-- NextClassmate: Sicherheits-Update (einmal im Supabase "SQL Editor" ausführen, NACH setup.sql und klasse.sql)
-- Man kann es mehrmals ausführen, es macht nichts kaputt.
--  1) Passwort-Zurücksetzen: höchstens 5 falsche Codes pro Benutzername und Stunde
--  2) Klasse beitreten: höchstens 10 falsche Klassen-Codes pro Person und Stunde (kein Durchprobieren)
--  3) Schnell-Chat: der Server nimmt nur die festen Nachrichten und Antworten an (kein Freitext über Tricks)

-- Protokoll für Fehlversuche. Niemand darf direkt rein, nur die Funktionen unten.
create table if not exists public.security_hits (
  key text not null,
  at timestamptz not null default now()
);
create index if not exists security_hits_key on public.security_hits (key, at desc);
alter table public.security_hits enable row level security;
revoke all on public.security_hits from public, anon, authenticated;

-- true = zu viele Fehlversuche in letzter Zeit
create or replace function public._limited(k text, max_hits int, win interval) returns boolean
language sql stable security definer set search_path = '' as $$
  select (select count(*) from public.security_hits where key = k and at > now() - win) >= max_hits;
$$;
create or replace function public._hit(k text) returns void
language sql security definer set search_path = '' as $$
  insert into public.security_hits (key) values (k);
  delete from public.security_hits where at < now() - interval '1 day';
$$;
revoke all on function public._limited(text, int, interval) from public, anon, authenticated;
revoke all on function public._hit(text) from public, anon, authenticated;

-- 1) Passwort vergessen: wie vorher, aber mit Sperre nach 5 falschen Versuchen
create or replace function public.reset_password_with_code(name text, code text, new_password text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare uid uuid; k text := 'reset:' || lower(coalesce(name, ''));
begin
  if public._limited(k, 5, interval '1 hour') then raise exception 'too_many'; end if;
  if length(new_password) < 8 or length(code) <> 16 then return false; end if;
  select id into uid from public.profiles
   where username = lower(name)
     and recovery_hash is not null
     and recovery_hash = encode(extensions.digest(upper(code), 'sha256'), 'hex');
  if uid is null then perform public._hit(k); return false; end if;
  update auth.users set encrypted_password = extensions.crypt(new_password, extensions.gen_salt('bf')), updated_at = now() where id = uid;
  update public.profiles set recovery_hash = null where id = uid; -- Code ist jetzt verbraucht
  return true;
end $$;
revoke all on function public.reset_password_with_code(text, text, text) from public;
grant execute on function public.reset_password_with_code(text, text, text) to anon;

-- 2) Klasse beitreten: falsche Codes werden gezählt
create or replace function public.join_class(pcode text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); nm text := public._my_name(); cid uuid; k text := 'join:' || auth.uid()::text;
begin
  if me is null or nm is null then raise exception 'not_logged_in'; end if;
  if public._limited(k, 10, interval '1 hour') then return jsonb_build_object('error', 'too_many'); end if;
  select id into cid from public.classes where classes.code = upper(trim(pcode));
  if cid is null then perform public._hit(k); return jsonb_build_object('error', 'not_found'); end if;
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

-- 3) Beiträge: Schnell-Chat nur mit festen Texten
create or replace function public.add_post(cid uuid, ptype text, psubject text, pdate date, pbody text, preply uuid default null) returns int
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); pts int;
begin
  if not public._is_member(cid) then raise exception 'not_member'; end if;
  if (select count(*) from public.class_posts where author = me and created_at > now() - interval '1 hour') >= 30 then raise exception 'too_many'; end if;
  if preply is not null and not exists (select 1 from public.class_posts x where x.id = preply and x.class_id = cid) then preply := null; end if;
  if left(trim(pbody), 1) = '⚡' and trim(pbody) not in (
      '⚡ Was haben wir auf? 📚', '⚡ Fällt morgen was aus? 🤔', '⚡ Kann jemand die Hausaufgabe schicken? 🙏', '⚡ Bin heute krank 🤒',
      '⚡ Wann ist der nächste Test? 📝', '⚡ Was brauchen wir morgen? 🎒', '⚡ Hab’s verstanden! 💡', '⚡ Danke! 🙏',
      '⚡ Viel Glück beim Test! 🍀', '⚡ Bis morgen! 👋',
      '⚡ ✅ Ja', '⚡ ❌ Nein', '⚡ 🤷 Weiß nicht', '⚡ 🙋 Ich auch', '⚡ 👍 Danke') then
    raise exception 'not_allowed';
  end if;
  insert into public.class_posts (class_id, author, author_name, type, subject, date, body, reply_to)
  values (cid, me, public._my_name(), ptype, coalesce(trim(psubject), ''), pdate, trim(pbody), preply);
  pts := case ptype when 'protokoll' then 15 when 'frage' then 0 else 3 end;
  update public.class_members set points = points + pts where class_id = cid and user_id = me;
  return pts;
end $$;
revoke all on function public.join_class(text) from public, anon;
grant execute on function public.join_class(text) to authenticated;
revoke all on function public.add_post(uuid, text, text, date, text, uuid) from public, anon;
grant execute on function public.add_post(uuid, text, text, date, text, uuid) to authenticated;

-- 4) Gespeicherte App-Daten pro Konto höchstens 5 MB (sonst könnte jemand die Datenbank vollmüllen)
do $$ begin
  alter table public.planner add constraint planner_size check (octet_length(data::text) < 5000000) not valid;
exception when duplicate_object then null; end $$;
