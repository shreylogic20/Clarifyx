-- ==============================================================================
-- ClarifyX Supabase Database Schema & RLS Policies
-- Execute this script in your Supabase project SQL Editor
-- ==============================================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- 1. PROFILES TABLE
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  plan_type text not null default 'free' check (plan_type in ('free', 'plus', 'pro')),
  trial_actions_left integer not null default 3 check (trial_actions_left >= 0),
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz default timezone('utc'::text, now())
);

-- Enable RLS for profiles
alter table public.profiles enable row level security;

-- Profiles Policies
create policy "Users can view own profile" 
  on public.profiles for select 
  using (auth.uid() = id);

create policy "Users can update own profile" 
  on public.profiles for update 
  using (auth.uid() = id);

create policy "Users can insert own profile" 
  on public.profiles for insert 
  with check (auth.uid() = id);

-- 2. SAVED ACTIVITIES TABLE (History items for /history and all modules)
create table if not exists public.saved_activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  module_type text not null check (module_type in ('study', 'summarizer', 'planner')),
  title text not null,
  subtitle text,
  content_json jsonb not null default '{}'::jsonb,
  meta text,
  created_at timestamptz not null default timezone('utc'::text, now())
);

-- Index for fast queries by user and date
create index if not exists idx_saved_activities_user_id on public.saved_activities(user_id);
create index if not exists idx_saved_activities_module_type on public.saved_activities(module_type);
create index if not exists idx_saved_activities_created_at on public.saved_activities(created_at desc);

-- Enable RLS for saved_activities
alter table public.saved_activities enable row level security;

-- Saved Activities Policies
create policy "Users can view own activities" 
  on public.saved_activities for select 
  using (auth.uid() = user_id);

create policy "Users can insert own activities" 
  on public.saved_activities for insert 
  with check (auth.uid() = user_id);

create policy "Users can update own activities" 
  on public.saved_activities for update 
  using (auth.uid() = user_id);

create policy "Users can delete own activities" 
  on public.saved_activities for delete 
  using (auth.uid() = user_id);

-- 3. TRIGGER TO AUTO-CREATE PROFILE ON AUTH USER SIGNUP
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, plan_type, trial_actions_left)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    'free',
    3
  )
  on conflict (id) do update
  set email = excluded.email,
      full_name = coalesce(excluded.full_name, profiles.full_name);
  return new;
end;
$$ language plpgsql security definer;

-- Drop trigger if exists and recreate
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
