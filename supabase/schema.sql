-- ============================================================
-- HackFlow — Supabase / PostgreSQL schema
-- Run this entire file in Supabase Dashboard -> SQL Editor.
-- ============================================================

create extension if not exists pgcrypto;

-- ------------------------------------------------------------
-- 1. USERS (profiles linked to auth.users)
-- ------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  college text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- 2. EVENTS
-- ------------------------------------------------------------
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  tagline text not null default '',
  description text not null default '',
  theme text not null default 'General',
  mode text not null default 'online' check (mode in ('online', 'offline', 'hybrid')),
  location text not null default 'Online',
  start_date timestamptz not null,
  end_date timestamptz not null,
  registration_deadline timestamptz not null,
  min_team_size integer not null default 1 check (min_team_size >= 1),
  max_team_size integer not null default 4 check (max_team_size >= 1),
  prize_pool text not null default '',
  capacity integer not null default 200 check (capacity > 0),
  status text not null default 'published' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint events_date_order check (end_date > start_date),
  constraint events_team_size_order check (max_team_size >= min_team_size)
);

-- ------------------------------------------------------------
-- 3. REGISTRATIONS (one registration per user per event)
-- ------------------------------------------------------------
create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  full_name text not null,
  email text not null,
  phone text not null,
  college text not null,
  year_of_study text not null,
  skills text[] not null default '{}',
  experience_level text not null default 'beginner' check (experience_level in ('beginner', 'intermediate', 'advanced')),
  status text not null default 'confirmed' check (status in ('confirmed', 'waitlisted', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint registrations_unique_user_event unique (user_id, event_id)
);

create index if not exists registrations_event_id_idx on public.registrations (event_id);
create index if not exists registrations_user_id_idx on public.registrations (user_id);

-- ------------------------------------------------------------
-- 4. TEAMS
-- ------------------------------------------------------------
create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  name text not null,
  description text not null default '',
  invite_code text not null unique,
  leader_id uuid not null references public.profiles(id) on delete cascade,
  max_members integer not null check (max_members >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint teams_id_event_unique unique (id, event_id)
);

create unique index if not exists teams_event_name_unique on public.teams (event_id, lower(name));
create index if not exists teams_event_id_idx on public.teams (event_id);
create index if not exists teams_leader_id_idx on public.teams (leader_id);

-- ------------------------------------------------------------
-- 5. TEAM MEMBERS (join table: one team per user per event)
-- ------------------------------------------------------------
create table if not exists public.team_members (
  team_id uuid not null,
  user_id uuid not null references public.profiles(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  role text not null default 'member' check (role in ('leader', 'member')),
  joined_at timestamptz not null default now(),
  primary key (team_id, user_id),
  constraint team_members_one_team_per_event unique (user_id, event_id),
  constraint team_members_team_fk foreign key (team_id, event_id)
    references public.teams(id, event_id) on delete cascade
);

create index if not exists team_members_user_id_idx on public.team_members (user_id);
create index if not exists team_members_event_id_idx on public.team_members (event_id);

-- ------------------------------------------------------------
-- updated_at helper
-- ------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists events_set_updated_at on public.events;
create trigger events_set_updated_at
  before update on public.events
  for each row execute function public.set_updated_at();

drop trigger if exists registrations_set_updated_at on public.registrations;
create trigger registrations_set_updated_at
  before update on public.registrations
  for each row execute function public.set_updated_at();

drop trigger if exists teams_set_updated_at on public.teams;
create trigger teams_set_updated_at
  before update on public.teams
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------
-- Auto-create a profile when a user signs up
-- ------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, college)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'full_name', ''), split_part(coalesce(new.email, 'participant@example.com'), '@', 1)),
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'college', '')
  )
  on conflict (id) do update
    set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ------------------------------------------------------------
-- Row Level Security
-- The Next.js API uses the service role after verifying the user.
-- These policies protect direct Supabase client access as well.
-- ------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.registrations enable row level security;
alter table public.teams enable row level security;
alter table public.team_members enable row level security;

create or replace function public.is_team_member(p_team_id uuid, p_user_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.team_members
    where team_id = p_team_id and user_id = p_user_id
  );
$$;

create or replace function public.is_teammate(p_user_id uuid, p_viewer_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.team_members mine
    join public.team_members theirs on theirs.team_id = mine.team_id
    where mine.user_id = p_viewer_id and theirs.user_id = p_user_id
  );
$$;

revoke all on function public.is_team_member(uuid, uuid) from public;
grant execute on function public.is_team_member(uuid, uuid) to authenticated, service_role;

revoke all on function public.is_teammate(uuid, uuid) from public;
grant execute on function public.is_teammate(uuid, uuid) to authenticated, service_role;

-- profiles
drop policy if exists "Profiles are viewable by owner and teammates" on public.profiles;
create policy "Profiles are viewable by owner and teammates"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id or public.is_teammate(id, auth.uid()));

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- events
drop policy if exists "Published events are public" on public.events;
create policy "Published events are public"
  on public.events for select
  to anon, authenticated
  using (status = 'published');

-- registrations
drop policy if exists "Users can view own registrations" on public.registrations;
create policy "Users can view own registrations"
  on public.registrations for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can register themselves" on public.registrations;
create policy "Users can register themselves"
  on public.registrations for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own registrations" on public.registrations;
create policy "Users can update own registrations"
  on public.registrations for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own registrations" on public.registrations;
create policy "Users can delete own registrations"
  on public.registrations for delete
  to authenticated
  using (auth.uid() = user_id);

-- teams: only members can read; writes go through secure RPCs / API
drop policy if exists "Team members can view their teams" on public.teams;
create policy "Team members can view their teams"
  on public.teams for select
  to authenticated
  using (public.is_team_member(id, auth.uid()));

drop policy if exists "Team members can view team rosters" on public.team_members;
create policy "Team members can view team rosters"
  on public.team_members for select
  to authenticated
  using (public.is_team_member(team_id, auth.uid()));

-- ------------------------------------------------------------
-- Secure team RPC functions
-- Only the service role can execute these. The Next.js API
-- verifies the logged-in user before calling them.
-- ------------------------------------------------------------
create or replace function public.generate_invite_code()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code text;
begin
  loop
    v_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
    exit when not exists (select 1 from public.teams where invite_code = v_code);
  end loop;
  return v_code;
end;
$$;

revoke all on function public.generate_invite_code() from public;
grant execute on function public.generate_invite_code() to service_role;

create or replace function public.create_team(
  p_user_id uuid,
  p_event_id uuid,
  p_name text,
  p_description text default ''
)
returns public.teams
language plpgsql
security definer
set search_path = public
as $$
declare
  v_event public.events%rowtype;
  v_team public.teams%rowtype;
  v_name text := btrim(coalesce(p_name, ''));
  v_description text := btrim(coalesce(p_description, ''));
  v_code text;
begin
  if char_length(v_name) < 3 or char_length(v_name) > 50 then
    raise exception using errcode = 'P0001', message = 'Team name must be between 3 and 50 characters.';
  end if;

  if char_length(v_description) > 300 then
    raise exception using errcode = 'P0001', message = 'Team description must be 300 characters or fewer.';
  end if;

  select * into v_event
  from public.events
  where id = p_event_id and status = 'published';

  if not found then
    raise exception using errcode = 'P0001', message = 'Event not found.';
  end if;

  if v_event.registration_deadline <= now() then
    raise exception using errcode = 'P0001', message = 'Team formation is closed for this event.';
  end if;

  if not exists (
    select 1 from public.registrations
    where user_id = p_user_id and event_id = p_event_id and status = 'confirmed'
  ) then
    raise exception using errcode = 'P0001', message = 'You must register for this event before creating a team.';
  end if;

  if exists (
    select 1 from public.team_members
    where user_id = p_user_id and event_id = p_event_id
  ) then
    raise exception using errcode = '23505', message = 'You are already in a team for this event.';
  end if;

  if exists (
    select 1 from public.teams
    where event_id = p_event_id and lower(name) = lower(v_name)
  ) then
    raise exception using errcode = '23505', message = 'A team with that name already exists for this event.';
  end if;

  v_code := public.generate_invite_code();

  begin
    insert into public.teams (event_id, name, description, invite_code, leader_id, max_members)
    values (p_event_id, v_name, v_description, v_code, p_user_id, v_event.max_team_size)
    returning * into v_team;

    insert into public.team_members (team_id, user_id, event_id, role)
    values (v_team.id, p_user_id, p_event_id, 'leader');
  exception
    when unique_violation then
      raise exception using errcode = '23505', message = 'You are already in a team for this event, or that team name is taken.';
  end;

  return v_team;
end;
$$;

revoke all on function public.create_team(uuid, uuid, text, text) from public;
grant execute on function public.create_team(uuid, uuid, text, text) to service_role;

create or replace function public.join_team(
  p_user_id uuid,
  p_invite_code text
)
returns public.teams
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code text := upper(btrim(coalesce(p_invite_code, '')));
  v_team public.teams%rowtype;
  v_event public.events%rowtype;
  v_count integer;
begin
  if v_code = '' then
    raise exception using errcode = 'P0001', message = 'Enter an invite code.';
  end if;

  select * into v_team
  from public.teams
  where invite_code = v_code
  for update;

  if not found then
    raise exception using errcode = 'P0001', message = 'Invalid invite code. Check the code and try again.';
  end if;

  select * into v_event from public.events where id = v_team.event_id;

  if v_event.status <> 'published' then
    raise exception using errcode = 'P0001', message = 'This event is no longer accepting teams.';
  end if;

  if v_event.registration_deadline <= now() then
    raise exception using errcode = 'P0001', message = 'Team formation is closed for this event.';
  end if;

  if not exists (
    select 1 from public.registrations
    where user_id = p_user_id and event_id = v_team.event_id and status = 'confirmed'
  ) then
    raise exception using errcode = 'P0001', message = 'You must register for this event before joining a team.';
  end if;

  if exists (
    select 1 from public.team_members
    where user_id = p_user_id and event_id = v_team.event_id
  ) then
    raise exception using errcode = '23505', message = 'You are already in a team for this event.';
  end if;

  select count(*) into v_count from public.team_members where team_id = v_team.id;

  if v_count >= v_team.max_members then
    raise exception using errcode = 'P0001', message = 'This team is full.';
  end if;

  begin
    insert into public.team_members (team_id, user_id, event_id, role)
    values (v_team.id, p_user_id, v_team.event_id, 'member');
  exception
    when unique_violation then
      raise exception using errcode = '23505', message = 'You are already in a team for this event.';
  end;

  return v_team;
end;
$$;

revoke all on function public.join_team(uuid, text) from public;
grant execute on function public.join_team(uuid, text) to service_role;

create or replace function public.leave_team(
  p_user_id uuid,
  p_team_id uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text;
begin
  select role into v_role
  from public.team_members
  where team_id = p_team_id and user_id = p_user_id
  for update;

  if not found then
    raise exception using errcode = 'P0001', message = 'You are not a member of this team.';
  end if;

  if v_role = 'leader' then
    raise exception using errcode = 'P0001', message = 'Team leaders must transfer leadership or delete the team before leaving.';
  end if;

  delete from public.team_members
  where team_id = p_team_id and user_id = p_user_id;
end;
$$;

revoke all on function public.leave_team(uuid, uuid) from public;
grant execute on function public.leave_team(uuid, uuid) to service_role;

create or replace function public.remove_team_member(
  p_actor_id uuid,
  p_team_id uuid,
  p_member_id uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_leader_id uuid;
begin
  select leader_id into v_leader_id
  from public.teams
  where id = p_team_id
  for update;

  if not found then
    raise exception using errcode = 'P0001', message = 'Team not found.';
  end if;

  if v_leader_id <> p_actor_id then
    raise exception using errcode = 'P0001', message = 'Only the team leader can remove members.';
  end if;

  if p_member_id = p_actor_id then
    raise exception using errcode = 'P0001', message = 'Transfer leadership or delete the team instead of removing yourself.';
  end if;

  delete from public.team_members
  where team_id = p_team_id and user_id = p_member_id;

  if not found then
    raise exception using errcode = 'P0001', message = 'Member not found in this team.';
  end if;
end;
$$;

revoke all on function public.remove_team_member(uuid, uuid, uuid) from public;
grant execute on function public.remove_team_member(uuid, uuid, uuid) to service_role;

create or replace function public.delete_team(
  p_actor_id uuid,
  p_team_id uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_leader_id uuid;
begin
  select leader_id into v_leader_id
  from public.teams
  where id = p_team_id
  for update;

  if not found then
    raise exception using errcode = 'P0001', message = 'Team not found.';
  end if;

  if v_leader_id <> p_actor_id then
    raise exception using errcode = 'P0001', message = 'Only the team leader can delete this team.';
  end if;

  delete from public.teams where id = p_team_id;
end;
$$;

revoke all on function public.delete_team(uuid, uuid) from public;
grant execute on function public.delete_team(uuid, uuid) to service_role;

create or replace function public.regenerate_invite_code(
  p_actor_id uuid,
  p_team_id uuid
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_leader_id uuid;
  v_code text;
begin
  select leader_id into v_leader_id
  from public.teams
  where id = p_team_id
  for update;

  if not found then
    raise exception using errcode = 'P0001', message = 'Team not found.';
  end if;

  if v_leader_id <> p_actor_id then
    raise exception using errcode = 'P0001', message = 'Only the team leader can regenerate the invite code.';
  end if;

  v_code := public.generate_invite_code();

  update public.teams
  set invite_code = v_code
  where id = p_team_id;

  return v_code;
end;
$$;

revoke all on function public.regenerate_invite_code(uuid, uuid) from public;
grant execute on function public.regenerate_invite_code(uuid, uuid) to service_role;

create or replace function public.transfer_leadership(
  p_actor_id uuid,
  p_team_id uuid,
  p_new_leader_id uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_leader_id uuid;
begin
  select leader_id into v_leader_id
  from public.teams
  where id = p_team_id
  for update;

  if not found then
    raise exception using errcode = 'P0001', message = 'Team not found.';
  end if;

  if v_leader_id <> p_actor_id then
    raise exception using errcode = 'P0001', message = 'Only the team leader can transfer leadership.';
  end if;

  if p_new_leader_id = p_actor_id then
    raise exception using errcode = 'P0001', message = 'Choose another member to become the leader.';
  end if;

  if not exists (
    select 1 from public.team_members
    where team_id = p_team_id and user_id = p_new_leader_id
  ) then
    raise exception using errcode = 'P0001', message = 'The new leader must be a member of this team.';
  end if;

  update public.team_members
  set role = 'member'
  where team_id = p_team_id and user_id = p_actor_id;

  update public.team_members
  set role = 'leader'
  where team_id = p_team_id and user_id = p_new_leader_id;

  update public.teams
  set leader_id = p_new_leader_id
  where id = p_team_id;
end;
$$;

revoke all on function public.transfer_leadership(uuid, uuid, uuid) from public;
grant execute on function public.transfer_leadership(uuid, uuid, uuid) to service_role;

create or replace function public.update_team(
  p_actor_id uuid,
  p_team_id uuid,
  p_name text,
  p_description text default ''
)
returns public.teams
language plpgsql
security definer
set search_path = public
as $$
declare
  v_team public.teams%rowtype;
  v_name text := btrim(coalesce(p_name, ''));
  v_description text := btrim(coalesce(p_description, ''));
begin
  select * into v_team
  from public.teams
  where id = p_team_id
  for update;

  if not found then
    raise exception using errcode = 'P0001', message = 'Team not found.';
  end if;

  if v_team.leader_id <> p_actor_id then
    raise exception using errcode = 'P0001', message = 'Only the team leader can edit team details.';
  end if;

  if char_length(v_name) < 3 or char_length(v_name) > 50 then
    raise exception using errcode = 'P0001', message = 'Team name must be between 3 and 50 characters.';
  end if;

  if char_length(v_description) > 300 then
    raise exception using errcode = 'P0001', message = 'Team description must be 300 characters or fewer.';
  end if;

  if exists (
    select 1 from public.teams
    where event_id = v_team.event_id
      and lower(name) = lower(v_name)
      and id <> p_team_id
  ) then
    raise exception using errcode = '23505', message = 'A team with that name already exists for this event.';
  end if;

  begin
    update public.teams
    set name = v_name, description = v_description
    where id = p_team_id
    returning * into v_team;
  exception
    when unique_violation then
      raise exception using errcode = '23505', message = 'A team with that name already exists for this event.';
  end;

  return v_team;
end;
$$;

revoke all on function public.update_team(uuid, uuid, text, text) from public;
grant execute on function public.update_team(uuid, uuid, text, text) to service_role;

-- Ask PostgREST to pick up the new functions immediately.
notify pgrst, 'reload schema';