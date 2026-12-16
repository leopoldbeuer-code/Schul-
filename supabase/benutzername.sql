-- NextClassmate: Benutzernamen ändern
-- Einmal im Supabase "SQL Editor" ausführen (nach setup.sql, klasse.sql und spiele.sql).
-- Man kann es auch mehrmals ausführen, es macht nichts kaputt.

-- Zähler für Begrenzungen (gleich wie in sicherheit.sql, falls die noch nicht ausgeführt wurde)
create table if not exists public.security_hits (
  key text not null,
  at timestamptz not null default now()
);
create index if not exists security_hits_key on public.security_hits (key, at desc);
alter table public.security_hits enable row level security;
revoke all on public.security_hits from public, anon, authenticated;

create or replace function public._limited(k text, max_hits int, win interval) returns boolean
language sql stable security definer set search_path = '' as $$
  select (select count(*) from public.security_hits where key = k and at > now() - win) >= max_hits;
$$;
create or replace function public._hit(k text) returns void
language sql security definer set search_path = '' as $$
  insert into public.security_hits (key) values (k);
$$;
revoke all on function public._limited(text, int, interval) from public, anon, authenticated;
revoke all on function public._hit(text) from public, anon, authenticated;

-- Benutzernamen ändern: höchstens 3-mal in 30 Tagen.
-- Antwort: 'ok', 'invalid' (ungültig), 'taken' (vergeben), 'same' (gleich), 'too_many' (zu oft)
create or replace function public.change_username(new_name text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  nm text := lower(trim(coalesce(new_name, '')));
  old text;
  dom text;
begin
  if me is null then raise exception 'not_allowed'; end if;
  if nm !~ '^[a-z0-9_.-]{3,20}$' then return 'invalid'; end if;
  select username into old from public.profiles where id = me;
  if old is null then raise exception 'not_allowed'; end if;
  if old = nm then return 'same'; end if;
  if exists (select 1 from public.profiles where username = nm) then return 'taken'; end if;
  if public._limited('rename:' || me::text, 3, interval '30 days') then return 'too_many'; end if;

  -- Die Anmeldung läuft über name@<domain>: die Domain bleibt, nur der Name ändert sich
  select split_part(email, '@', 2) into dom from auth.users where id = me;
  update public.profiles set username = nm where id = me;
  update auth.users
     set email = nm || '@' || dom,
         raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || jsonb_build_object('username', nm),
         updated_at = now()
   where id = me;
  if to_regclass('auth.identities') is not null then
    execute 'update auth.identities set identity_data = identity_data || jsonb_build_object(''email'', $1::text), updated_at = now() where user_id = $2 and provider = ''email'''
      using nm || '@' || dom, me;
  end if;

  -- Der Name in der Klasse und in Bestenlisten zieht mit
  if to_regclass('public.class_members') is not null then
    update public.class_members set username = nm where user_id = me;
    update public.class_posts set author_name = nm where author = me;
  end if;
  if to_regclass('public.class_game_scores') is not null then
    update public.class_game_scores set username = nm where user_id = me;
  end if;

  perform public._hit('rename:' || me::text);
  return 'ok';
exception when unique_violation then
  return 'taken';
end $$;
revoke all on function public.change_username(text) from public, anon;
grant execute on function public.change_username(text) to authenticated;
