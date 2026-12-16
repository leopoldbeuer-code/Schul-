-- NextClassmate: Nutzerzähler für die Startseite („Noch X bis 100 Nutzer“)
-- Einmal im Supabase SQL Editor ausführen. Gibt nur die Anzahl zurück, keine Namen.
create or replace function public.user_count() returns int
language sql security definer set search_path = public stable as $$
  select count(*)::int from profiles;
$$;
revoke all on function public.user_count() from public;
grant execute on function public.user_count() to anon, authenticated;
