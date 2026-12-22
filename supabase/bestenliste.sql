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
