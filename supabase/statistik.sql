-- NextClassmate: anonyme Nutzungsstatistik und Absturzberichte
-- Einmal im Supabase SQL Editor ausführen. Danach sammelt die App automatisch:
--   • wo Leute abspringen (Onboarding, Einführung, erste Schritte)
--   • Fehler/Abstürze (Meldung, Datei, Zeile, Version)
-- Es werden KEINE Namen, Benutzernamen, E-Mails oder Inhalte gespeichert,
-- nur eine zufällige Geräte-Nummer, die nichts über die Person verrät.

create table if not exists public.app_events (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  device text not null,
  kind text not null,          -- z. B. 'open', 'onboard', 'tutorial', 'first_win', 'crash'
  name text,                   -- z. B. 'slide_2', 'step_4', 'skip', Fehlermeldung
  version text,
  view text
);
alter table public.app_events enable row level security;
-- Niemand darf direkt lesen oder schreiben, nur über die Funktion unten
revoke all on public.app_events from anon, authenticated;

create or replace function public.log_events(pdevice text, pevents jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare e jsonb; n int := 0;
begin
  if pdevice is null or length(pdevice) > 40 or jsonb_typeof(pevents) <> 'array' then return; end if;
  -- Schutz gegen Spam: höchstens 500 Einträge pro Gerät und Tag
  if (select count(*) from app_events where device = pdevice and at > now() - interval '1 day') > 500 then return; end if;
  -- ab und zu alte Einträge löschen (älter als 12 Monate)
  if random() < 0.01 then delete from app_events where at < now() - interval '12 months'; end if;
  for e in select * from jsonb_array_elements(pevents) loop
    n := n + 1; exit when n > 40;
    insert into app_events(device, kind, name, version, view)
    values (pdevice, left(coalesce(e->>'k', '?'), 30), left(e->>'n', 300), left(e->>'v', 12), left(e->>'w', 30));
  end loop;
end $$;
revoke all on function public.log_events(text, jsonb) from public;
grant execute on function public.log_events(text, jsonb) to anon, authenticated;

-- ===== Auswerten (im SQL Editor ausführen, wenn du schauen willst) =====
-- Wo springen Leute ab? Anzahl Geräte pro Schritt (letzte 30 Tage):
-- select kind, name, count(distinct device) as geraete from app_events
--   where at > now() - interval '30 days' and kind in ('open','onboard','login','tutorial','first_win','day2')
--   group by kind, name order by kind, geraete desc;
-- Häufigste Fehler:
-- select name, version, count(*) from app_events where kind = 'crash' group by name, version order by 3 desc limit 30;
-- Kommen Leute am nächsten Tag wieder? (Geräte mit 'day2' geteilt durch Geräte mit 'open')
-- select (select count(distinct device) from app_events where kind = 'day2')::float / nullif((select count(distinct device) from app_events where kind = 'open'), 0) as wiederkehr;
