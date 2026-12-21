-- NextClassmate: Widgets fürs iPad/iPhone (Scriptable)
-- Einmal komplett im Supabase "SQL Editor" ausführen. Mehrmals ausführen macht nichts kaputt.
--
-- So funktioniert es:
-- Wer in der App unter Einstellungen → Widgets "Widget einrichten" tippt, bekommt einen
-- geheimen Widget-Schlüssel (32 Zeichen). Die App lädt damit eine kleine Zusammenfassung hoch
-- (Stunden der nächsten 14 Tage, Notenschnitt, nächste Tests). Das Widget liest sie mit
-- demselben Schlüssel. In der Datenbank steht nur der Hash des Schlüssels.
-- Niemand kann die Tabelle direkt lesen; nur die drei Funktionen unten.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.widget_feed (
  key_hash text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.widget_feed enable row level security;
revoke all on public.widget_feed from anon, authenticated;

-- Hochladen (die App). Klappt mit und ohne Konto, der Schlüssel ist das Geheimnis.
create or replace function public.widget_put(wkey text, data jsonb) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if wkey is null or wkey !~ '^[A-Za-z0-9]{32}$' then return false; end if;
  if data is null or jsonb_typeof(data) <> 'object' or octet_length(data::text) > 40000 then return false; end if;
  insert into public.widget_feed (key_hash, payload, updated_at)
  values (encode(extensions.digest(wkey, 'sha256'), 'hex'), data, now())
  on conflict (key_hash) do update set payload = excluded.payload, updated_at = now();
  -- Aufräumen: Widgets, die 60 Tage nicht aktualisiert wurden, verschwinden
  delete from public.widget_feed where updated_at < now() - interval '60 days';
  return true;
end $$;

-- Lesen (das Widget)
create or replace function public.widget_get(wkey text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select payload || jsonb_build_object('serverAt', updated_at)
  from public.widget_feed
  where wkey ~ '^[A-Za-z0-9]{32}$' and key_hash = encode(extensions.digest(wkey, 'sha256'), 'hex');
$$;

-- Löschen (Widget ausschalten)
create or replace function public.widget_delete(wkey text) returns void
language sql security definer set search_path = '' as $$
  delete from public.widget_feed where key_hash = encode(extensions.digest(coalesce(wkey, ''), 'sha256'), 'hex');
$$;

revoke all on function public.widget_put(text, jsonb) from public;
revoke all on function public.widget_get(text) from public;
revoke all on function public.widget_delete(text) from public;
grant execute on function public.widget_put(text, jsonb) to anon, authenticated;
grant execute on function public.widget_get(text) to anon, authenticated;
grant execute on function public.widget_delete(text) to anon, authenticated;
