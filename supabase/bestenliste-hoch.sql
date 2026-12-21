-- NextClassmate: Bestenliste für Punkte über 1.000 (z. B. Kreide-Knaller mit 10.000+ Punkten)
-- Einmal im Supabase "SQL Editor" ausführen (nach bestenliste.sql). Man kann es mehrmals ausführen.
-- Vorher wurden Ergebnisse über 1.000 auf 1.000 gekürzt. Neue Höchstgrenze: 1.000.000.

do $$
declare c record;
begin
  for c in select conname from pg_constraint
            where conrelid = 'public.game_scores'::regclass and contype = 'c' and pg_get_constraintdef(oid) ilike '%best%'
  loop
    execute format('alter table public.game_scores drop constraint %I', c.conname);
  end loop;
end $$;
alter table public.game_scores add constraint game_scores_best_check check (best between 0 and 1000000);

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

revoke all on function public.submit_score(text, int) from public, anon;
grant execute on function public.submit_score(text, int) to authenticated;
revoke all on function public.submit_scores(jsonb) from public, anon;
grant execute on function public.submit_scores(jsonb) to authenticated;

notify pgrst, 'reload schema';
