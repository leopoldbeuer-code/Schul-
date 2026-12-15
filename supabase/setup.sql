-- NextClassmate: Konten + Sync (einmal komplett im Supabase "SQL Editor" ausführen)
-- Man kann es auch mehrmals ausführen, es macht nichts kaputt.

create extension if not exists pgcrypto with schema extensions;

-- 1) Profile: ein Benutzername pro Konto, jeder Name nur EINMAL
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_.-]{3,20}$'),
  recovery_hash text,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "profil lesen" on public.profiles;
create policy "profil lesen" on public.profiles for select to authenticated using ((select auth.uid()) = id);
drop policy if exists "profil ändern" on public.profiles;
create policy "profil ändern" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
-- Nur der Wiederherstellungs-Code darf selbst geändert werden, nicht der Name
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (recovery_hash) on public.profiles to authenticated;

-- 2) Profil automatisch beim Registrieren anlegen (Name klein geschrieben)
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, username)
  values (new.id, lower(new.raw_user_meta_data->>'username'));
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- 3) Ist ein Benutzername noch frei?
create or replace function public.username_available(name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select not exists (select 1 from public.profiles where username = lower(name));
$$;
revoke all on function public.username_available(text) from public;
grant execute on function public.username_available(text) to anon, authenticated;

-- 4) Passwort vergessen: neues Passwort mit Wiederherstellungscode setzen
create or replace function public.reset_password_with_code(name text, code text, new_password text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare uid uuid;
begin
  if length(new_password) < 8 or length(code) <> 16 then return false; end if;
  select id into uid from public.profiles
   where username = lower(name)
     and recovery_hash is not null
     and recovery_hash = encode(extensions.digest(upper(code), 'sha256'), 'hex');
  if uid is null then return false; end if;
  update auth.users set encrypted_password = extensions.crypt(new_password, extensions.gen_salt('bf')), updated_at = now() where id = uid;
  update public.profiles set recovery_hash = null where id = uid; -- Code ist jetzt verbraucht
  return true;
end $$;
revoke all on function public.reset_password_with_code(text, text, text) from public;
grant execute on function public.reset_password_with_code(text, text, text) to anon;

-- 5) Sync: die Daten jedes Kontos, nur für den Besitzer sichtbar
create table if not exists public.planner (
  user_id uuid primary key references auth.users on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.planner enable row level security;
drop policy if exists "eigene Daten" on public.planner;
create policy "eigene Daten" on public.planner for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
revoke all on public.planner from anon;
grant select, insert, update, delete on public.planner to authenticated;

-- 6) Konto löschen (nur das eigene)
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
