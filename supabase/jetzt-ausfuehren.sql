-- NextClassmate: JETZT AUSFÜHREN (Benutzername ändern + weltweite Bestenliste)
-- Alles markieren, kopieren, im Supabase SQL Editor einfügen und auf "Run" klicken.
-- Man kann es gefahrlos mehrmals ausführen.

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

-- NextClassmate: weltweite Bestenliste für alle Spiele (statt nur in der Klasse)
-- Einmal im Supabase "SQL Editor" ausführen (nach setup.sql).
-- Man kann es auch mehrmals ausführen, es macht nichts kaputt.

create table if not exists public.game_scores (
  user_id uuid not null references auth.users on delete cascade,
  game text not null check (game ~ '^[a-z0-9_-]{2,24}$'),
  best int not null check (best between 0 and 1000000),
  at timestamptz not null default now(),
  primary key (user_id, game)
);
create index if not exists game_scores_top on public.game_scores (game, best desc, at);
alter table public.game_scores enable row level security;
-- Kein direkter Zugriff: nur über die Funktionen unten
revoke all on public.game_scores from public, anon, authenticated;

-- Zähler gegen Spam (gleich wie in sicherheit.sql)
create table if not exists public.security_hits (key text not null, at timestamptz not null default now());
create index if not exists security_hits_key on public.security_hits (key, at desc);
alter table public.security_hits enable row level security;
revoke all on public.security_hits from public, anon, authenticated;

-- Ergebnis eintragen (es zählt nur der beste Wert) und gleich die Bestenliste zurückgeben:
-- { top: [{name, best, me}], me: {rank, best} }
create or replace function public.submit_score(pgame text, pscore int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null or pgame !~ '^[a-z0-9_-]{2,24}$' then return null; end if;
  if pscore between 0 and 1000000
     and (select count(*) from public.security_hits where key = 'score:' || me::text and at > now() - interval '1 hour') < 120 then
    insert into public.security_hits (key) values ('score:' || me::text);
    insert into public.game_scores as s (user_id, game, best) values (me, pgame, pscore)
      on conflict (user_id, game) do update
        set best = greatest(s.best, excluded.best),
            at = case when excluded.best > s.best then now() else s.at end;
  end if;
  return public.game_top(pgame);
end $$;

-- Die besten 10 weltweit für ein Spiel, plus dein eigener Platz
create or replace function public.game_top(pgame text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid(); mine record; myrank int;
begin
  select best, at into mine from public.game_scores where user_id = me and game = pgame;
  if found then
    select count(*) + 1 into myrank from public.game_scores
     where game = pgame and (best > mine.best or (best = mine.best and at < mine.at));
  end if;
  return jsonb_build_object(
    'top', coalesce((select jsonb_agg(jsonb_build_object('name', t.username, 'best', t.best, 'me', t.user_id = me) order by t.best desc, t.at)
      from (select s.user_id, s.best, s.at, p.username from public.game_scores s join public.profiles p on p.id = s.user_id
             where s.game = pgame order by s.best desc, s.at limit 10) t), '[]'::jsonb),
    'me', case when myrank is null then null else jsonb_build_object('rank', myrank, 'best', mine.best) end,
    'players', (select count(*) from public.game_scores where game = pgame));
end $$;

-- Viele Bestwerte auf einmal eintragen (z. B. alte Rekorde von diesem Gerät): {"spiel": punkte, ...}
create or replace function public.submit_scores(scores jsonb) returns int
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); k text; v jsonb; n int := 0;
begin
  if me is null or jsonb_typeof(scores) <> 'object' then return 0; end if;
  if (select count(*) from public.security_hits where key = 'scores:' || me::text and at > now() - interval '1 day') >= 5 then return 0; end if;
  insert into public.security_hits (key) values ('scores:' || me::text);
  for k, v in select * from jsonb_each(scores) loop
    exit when n >= 200;
    if k ~ '^[a-z0-9_-]{2,24}$' and jsonb_typeof(v) = 'number' and (v::text)::numeric between 0 and 1000000 then
      insert into public.game_scores as s (user_id, game, best) values (me, k, (v::text)::numeric::int)
        on conflict (user_id, game) do update set best = greatest(s.best, excluded.best),
          at = case when excluded.best > s.best then now() else s.at end;
      n := n + 1;
    end if;
  end loop;
  return n;
end $$;
revoke all on function public.submit_scores(jsonb) from public, anon;
grant execute on function public.submit_scores(jsonb) to authenticated;

-- Punkte aus der alten Klassen-Bestenliste übernehmen (falls vorhanden)
do $$
begin
  if to_regclass('public.class_game_scores') is not null then
    insert into public.game_scores as s (user_id, game, best, at)
      select user_id, game, max(best), min(at) from public.class_game_scores group by user_id, game
      on conflict (user_id, game) do update set best = greatest(s.best, excluded.best);
  end if;
end $$;

revoke all on function public.submit_score(text, int) from public, anon;
grant execute on function public.submit_score(text, int) to authenticated;
revoke all on function public.game_top(text) from public, anon;
grant execute on function public.game_top(text) to authenticated;

notify pgrst, 'reload schema';
