-- TechKhwa PM — Full Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─────────────────────────────────────────
-- PROFILES (extends auth.users)
-- ─────────────────────────────────────────
create table if not exists profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text not null,
  full_name   text,
  avatar_url  text,
  role        text not null default 'member' check (role in ('admin', 'member', 'viewer')),
  created_at  timestamptz not null default now()
);

alter table profiles enable row level security;
create policy "Users can view all profiles"   on profiles for select using (true);
create policy "Users can update own profile"  on profiles for update using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    'admin'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- ─────────────────────────────────────────
-- WORKSPACES
-- ─────────────────────────────────────────
create table if not exists workspaces (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  slug        text not null unique,
  owner_id    uuid not null references profiles(id) on delete cascade,
  created_at  timestamptz not null default now()
);

alter table workspaces enable row level security;
create policy "Members can view workspace"   on workspaces for select using (auth.uid() = owner_id);
create policy "Owner can update workspace"   on workspaces for update using (auth.uid() = owner_id);
create policy "Owner can insert workspace"   on workspaces for insert with check (auth.uid() = owner_id);

-- ─────────────────────────────────────────
-- SPACES
-- ─────────────────────────────────────────
create table if not exists spaces (
  id            uuid primary key default uuid_generate_v4(),
  workspace_id  uuid not null references workspaces(id) on delete cascade,
  name          text not null,
  color         text not null default '#000000',
  icon          text not null default 'folder',
  position      int  not null default 0,
  created_at    timestamptz not null default now()
);

alter table spaces enable row level security;
create policy "Anyone can view spaces"   on spaces for select using (true);
create policy "Anyone can insert spaces" on spaces for insert with check (true);
create policy "Anyone can update spaces" on spaces for update using (true);
create policy "Anyone can delete spaces" on spaces for delete using (true);

-- ─────────────────────────────────────────
-- FOLDERS
-- ─────────────────────────────────────────
create table if not exists folders (
  id          uuid primary key default uuid_generate_v4(),
  space_id    uuid not null references spaces(id) on delete cascade,
  name        text not null,
  position    int  not null default 0,
  created_at  timestamptz not null default now()
);

alter table folders enable row level security;
create policy "Anyone can view folders"   on folders for select using (true);
create policy "Anyone can insert folders" on folders for insert with check (true);
create policy "Anyone can update folders" on folders for update using (true);
create policy "Anyone can delete folders" on folders for delete using (true);

-- ─────────────────────────────────────────
-- TASK LISTS
-- ─────────────────────────────────────────
create table if not exists task_lists (
  id          uuid primary key default uuid_generate_v4(),
  space_id    uuid not null references spaces(id) on delete cascade,
  folder_id   uuid references folders(id) on delete set null,
  name        text not null,
  position    int  not null default 0,
  created_at  timestamptz not null default now()
);

alter table task_lists enable row level security;
create policy "Anyone can view lists"   on task_lists for select using (true);
create policy "Anyone can insert lists" on task_lists for insert with check (true);
create policy "Anyone can update lists" on task_lists for update using (true);
create policy "Anyone can delete lists" on task_lists for delete using (true);

-- ─────────────────────────────────────────
-- TASKS
-- ─────────────────────────────────────────
create table if not exists tasks (
  id              uuid primary key default uuid_generate_v4(),
  list_id         uuid not null references task_lists(id) on delete cascade,
  parent_id       uuid references tasks(id) on delete cascade,
  title           text not null,
  description     text,
  status          text not null default 'todo'
                  check (status in ('todo','in_progress','in_review','done','cancelled')),
  priority        text not null default 'normal'
                  check (priority in ('urgent','high','normal','low','none')),
  assignee_id     uuid references profiles(id) on delete set null,
  due_date        date,
  start_date      date,
  position        int  not null default 0,
  estimated_time  int,  -- minutes
  tags            text[] not null default '{}',
  created_by      uuid not null references profiles(id),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

alter table tasks enable row level security;
create policy "Anyone can view tasks"   on tasks for select using (true);
create policy "Anyone can insert tasks" on tasks for insert with check (true);
create policy "Anyone can update tasks" on tasks for update using (true);
create policy "Anyone can delete tasks" on tasks for delete using (true);

-- Auto-update updated_at
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;
create trigger tasks_updated_at before update on tasks
  for each row execute procedure update_updated_at();

-- ─────────────────────────────────────────
-- TIME ENTRIES
-- ─────────────────────────────────────────
create table if not exists time_entries (
  id          uuid primary key default uuid_generate_v4(),
  task_id     uuid not null references tasks(id) on delete cascade,
  user_id     uuid not null references profiles(id) on delete cascade,
  duration    int  not null check (duration > 0),  -- minutes
  description text,
  logged_at   date not null default current_date,
  created_at  timestamptz not null default now()
);

alter table time_entries enable row level security;
create policy "Anyone can view time_entries"   on time_entries for select using (true);
create policy "Anyone can insert time_entries" on time_entries for insert with check (true);
create policy "Anyone can update time_entries" on time_entries for update using (true);
create policy "Anyone can delete time_entries" on time_entries for delete using (true);

-- ─────────────────────────────────────────
-- COMMENTS
-- ─────────────────────────────────────────
create table if not exists comments (
  id          uuid primary key default uuid_generate_v4(),
  task_id     uuid not null references tasks(id) on delete cascade,
  user_id     uuid not null references profiles(id) on delete cascade,
  content     text not null,
  created_at  timestamptz not null default now()
);

alter table comments enable row level security;
create policy "Anyone can view comments"   on comments for select using (true);
create policy "Anyone can insert comments" on comments for insert with check (true);
create policy "Anyone can delete comments" on comments for delete using (true);

-- ─────────────────────────────────────────
-- AUTOMATIONS
-- ─────────────────────────────────────────
create table if not exists automations (
  id              uuid primary key default uuid_generate_v4(),
  workspace_id    uuid not null references workspaces(id) on delete cascade,
  name            text not null,
  trigger_type    text not null,
  trigger_config  jsonb not null default '{}',
  action_type     text not null,
  action_config   jsonb not null default '{}',
  enabled         boolean not null default true,
  created_at      timestamptz not null default now()
);

alter table automations enable row level security;
create policy "Anyone can view automations"   on automations for select using (true);
create policy "Anyone can insert automations" on automations for insert with check (true);
create policy "Anyone can update automations" on automations for update using (true);
create policy "Anyone can delete automations" on automations for delete using (true);

-- ─────────────────────────────────────────
-- SEED: Default workspace + space for first user
-- (Run AFTER creating your first user via Auth dashboard)
-- Replace 'YOUR_USER_ID' with actual UUID from auth.users
-- ─────────────────────────────────────────
-- insert into workspaces (name, slug, owner_id) values ('TechKhwa', 'techkhwa', 'YOUR_USER_ID');
