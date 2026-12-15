-- NextClassmate: Bestenlisten für Lernspiele (z. B. Geografie) in der Klasse
-- Einmal im Supabase "SQL Editor" ausführen (nach setup.sql und klasse.sql).
-- Man kann es auch mehrmals ausführen, es macht nichts kaputt.

create table if not exists public.class_game_scores (
  class_id uuid not null references public.classes on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  username text not null,
  game text not null check (game ~ '^[a-z0-9_-]{2,20}$'),
  best int not null check (best between 0 and 1000),
  at timestamptz not null default now(),
  primary key (class_id, user_id, game)
);
alter table public.class_game_scores enable row level security;
-- Kein direkter Zugriff: nur über die Funktionen unten
revoke all on public.class_game_scores from anon, authenticated;

-- Eigenes Ergebnis eintragen (es zählt nur der beste Wert)
create or replace function public.submit_game_score(pgame text, pscore int) returns int
language plpgsql security definer set search_path = '' as $$
declare cid uuid; me uuid := auth.uid(); nm text; res int;
begin
  if me is null or pscore < 0 or pscore > 1000 or pgame !~ '^[a-z0-9_-]{2,20}$' then return null; end if;
  select m.class_id, m.username into cid, nm from public.class_members m
   where m.user_id = me and not m.banned order by m.joined_at desc limit 1;
  if cid is null then return null; end if;
  insert into public.class_game_scores as s (class_id, user_id, username, game, best)
    values (cid, me, nm, pgame, pscore)
    on conflict (class_id, user_id, game) do update
      set best = greatest(s.best, excluded.best), username = excluded.username,
          at = case when excluded.best > s.best then now() else s.at end
    returning best into res;
  return res;
end $$;

-- Bestenliste meiner Klasse für ein Spiel (nur wer in der Rangliste sichtbar ist)
create or replace function public.class_game_top(pgame text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare cid uuid; me uuid := auth.uid();
begin
  if me is null then return '[]'::jsonb; end if;
  select m.class_id into cid from public.class_members m
   where m.user_id = me and not m.banned order by m.joined_at desc limit 1;
  if cid is null then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('name', t.username, 'best', t.best, 'me', t.user_id = me) order by t.best desc, t.at)
    from (select s.* from public.class_game_scores s
            join public.class_members m on m.class_id = s.class_id and m.user_id = s.user_id
           where s.class_id = cid and s.game = pgame and not m.banned and (m.ranked or s.user_id = me)
           order by s.best desc, s.at limit 20) t), '[]'::jsonb);
end $$;

revoke all on function public.submit_game_score(text, int) from public, anon;
grant execute on function public.submit_game_score(text, int) to authenticated;
revoke all on function public.class_game_top(text) from public, anon;
grant execute on function public.class_game_top(text) to authenticated;

notify pgrst, 'reload schema';
