-- NextClassmate: Härtung nach dem Sicherheits-Audit (Dezember 2026)
-- Einmal im Supabase "SQL Editor" ausführen, NACH setup.sql, klasse.sql, sicherheit.sql und spiele.sql.
-- Man kann es mehrmals ausführen, es macht nichts kaputt.
--  1) Geteilter Klassen-Stundenplan: nur echte Farbwerte (verhindert eingeschleusten Code über Fachfarben)
--  2) Passwort mit Notfall-Code zurückgesetzt: alle alten Anmeldungen werden beendet
--  3) Klassen-Codes mit kryptografischem Zufall statt random()
--  4) planner.user_id kommt standardmäßig aus dem Token

-- 1) Stundenplan teilen: Farben prüfen -------------------------------------------
create or replace function public.share_timetable(cid uuid, plan jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare clean jsonb := '{}'::jsonb; k text; v jsonb;
begin
  if not public._is_member(cid) then raise exception 'not_member'; end if;
  if octet_length(plan::text) > 100000 then raise exception 'too_big'; end if;
  if jsonb_typeof(plan->'colors') = 'object' then
    for k, v in select * from jsonb_each(plan->'colors') loop
      if jsonb_typeof(v) = 'string' and char_length(k) <= 40 and (v #>> '{}') ~* '^#[0-9a-f]{3,8}$' then
        clean := clean || jsonb_build_object(k, v);
      end if;
    end loop;
  end if;
  update public.classes
     set timetable = (plan - 'colors' - 'by' - 'at') || jsonb_build_object('colors', clean, 'by', public._my_name(), 'at', floor(extract(epoch from now()) * 1000))
   where id = cid;
end $$;

-- 2) Passwort zurücksetzen: wie in sicherheit.sql, zusätzlich alle Sitzungen beenden ---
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
  -- Wer das alte Passwort (oder ein gestohlenes Token) hatte, fliegt raus
  delete from auth.sessions where user_id = uid;
  update public.profiles set recovery_hash = null where id = uid; -- Code ist jetzt verbraucht
  return true;
end $$;
revoke all on function public.reset_password_with_code(text, text, text) from public;
grant execute on function public.reset_password_with_code(text, text, text) to anon;

-- 3) Klasse gründen: Code mit sicherem Zufall --------------------------------------
create or replace function public.create_class(pname text, pdescr text default '') returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); nm text := public._my_name(); cid uuid; c text; abc text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; rb bytea;
begin
  if me is null or nm is null then raise exception 'not_logged_in'; end if;
  if (select count(*) from public.classes where owner = me and created_at > now() - interval '1 day') >= 3 then raise exception 'too_many'; end if;
  loop
    rb := extensions.gen_random_bytes(6); c := '';
    for i in 0..5 loop c := c || substr(abc, 1 + (get_byte(rb, i) % 32), 1); end loop;
    exit when not exists (select 1 from public.classes where code = c);
  end loop;
  delete from public.class_members where user_id = me and not banned; -- man ist immer nur in einer Klasse
  insert into public.classes (name, descr, code, owner) values (trim(pname), coalesce(trim(pdescr), ''), c, me) returning id into cid;
  insert into public.class_members (class_id, user_id, username) values (cid, me, nm);
  return public.my_class();
end $$;

-- 4) planner: user_id aus dem Token als Standardwert --------------------------------
alter table public.planner alter column user_id set default auth.uid();

do $$
declare f text;
begin
  foreach f in array array['share_timetable(uuid, jsonb)', 'create_class(text, text)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

notify pgrst, 'reload schema';
