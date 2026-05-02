-- Schéma pour appeven : profils, événements, participations + RLS + temps réel.
-- Appliquez ce fichier via Supabase Dashboard > SQL Editor, ou `supabase db push`.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  first_name text not null default '',
  last_name text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid (),
  creator_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  description text not null default '',
  date timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists public.participations (
  id uuid primary key default gen_random_uuid (),
  event_id uuid not null references public.events (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  joined_at timestamptz not null default now (),
  unique (event_id, user_id)
);

create index if not exists events_date_idx on public.events (date);
create index if not exists participations_event_id_idx on public.participations (event_id);

-- ---------------------------------------------------------------------------
-- Trigger : créer automatiquement une ligne profiles à l'inscription
-- (first_name / last_name depuis raw_user_meta_data du client Flutter)
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user ()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, first_name, last_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'first_name', ''),
    coalesce(new.raw_user_meta_data ->> 'last_name', '')
  )
  on conflict (id) do update
    set email = excluded.email,
        first_name = excluded.first_name,
        last_name = excluded.last_name,
        updated_at = now ();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user ();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.participations enable row level security;

-- Profiles : lecture pour utilisateurs connectés ; mise à jour de sa propre ligne
drop policy if exists "profiles_select_authenticated" on public.profiles;
create policy "profiles_select_authenticated"
  on public.profiles for select
  to authenticated
  using (true);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check (id = auth.uid ());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (id = auth.uid ())
  with check (id = auth.uid ());

-- Events : liste pour tous les connectés ; création si créateur = self
drop policy if exists "events_select_authenticated" on public.events;
create policy "events_select_authenticated"
  on public.events for select
  to authenticated
  using (true);

drop policy if exists "events_insert_creator" on public.events;
create policy "events_insert_creator"
  on public.events for insert
  to authenticated
  with check (creator_id = auth.uid ());

drop policy if exists "events_update_creator" on public.events;
create policy "events_update_creator"
  on public.events for update
  to authenticated
  using (creator_id = auth.uid ())
  with check (creator_id = auth.uid ());

drop policy if exists "events_delete_creator" on public.events;
create policy "events_delete_creator"
  on public.events for delete
  to authenticated
  using (creator_id = auth.uid ());

-- Participations : lecture ; rejoindre / quitter uniquement pour soi
drop policy if exists "participations_select_authenticated" on public.participations;
create policy "participations_select_authenticated"
  on public.participations for select
  to authenticated
  using (true);

drop policy if exists "participations_insert_self" on public.participations;
create policy "participations_insert_self"
  on public.participations for insert
  to authenticated
  with check (user_id = auth.uid ());

drop policy if exists "participations_delete_self" on public.participations;
create policy "participations_delete_self"
  on public.participations for delete
  to authenticated
  using (user_id = auth.uid ());

-- ---------------------------------------------------------------------------
-- Temps réel (écoute des changements Postgres côté client)
-- Dashboard > Database > Replication ou via SQL ci-dessous.
-- ---------------------------------------------------------------------------

alter publication supabase_realtime add table public.profiles;
alter publication supabase_realtime add table public.events;
alter publication supabase_realtime add table public.participations;
