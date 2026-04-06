-- RPM Life Command Centre — Supabase Schema
-- Run this in the Supabase SQL Editor to create all tables

-- Categories
create table if not exists categories (
  id text primary key,
  name text not null,
  icon text,
  result text,
  purpose text,
  horizon text check (horizon in ('urgent', 'important', 'sequence', 'protect')),
  status text default 'amber' check (status in ('red', 'amber', 'green')),
  sort_order integer default 0,
  updated_at timestamp with time zone default now()
);

-- MAP Actions
create table if not exists map_actions (
  id text primary key,
  category_id text references categories(id) on delete cascade,
  action_text text not null,
  sort_order integer default 0,
  is_starred boolean default false
);

-- Daily Check-ins
create table if not exists daily_checkins (
  id uuid primary key default gen_random_uuid(),
  date date unique not null,
  result_focus text,
  purpose text,
  action1 text,
  action2 text,
  action3 text,
  action1_done boolean default false,
  action2_done boolean default false,
  action3_done boolean default false,
  energy_score integer check (energy_score between 1 and 5),
  carry_forward text,
  claude_morning_response text,
  evening_completed boolean default false,
  evening_moved_forward text,
  evening_blockers text,
  evening_carry_forward text,
  claude_evening_response text,
  created_at timestamp with time zone default now()
);

-- Config (key-value store)
create table if not exists config (
  key text primary key,
  value text
);

-- Enable Row Level Security (open for now — single user app)
alter table categories enable row level security;
alter table map_actions enable row level security;
alter table daily_checkins enable row level security;
alter table config enable row level security;

-- Allow all operations (single user, no auth)
create policy "Allow all on categories" on categories for all using (true) with check (true);
create policy "Allow all on map_actions" on map_actions for all using (true) with check (true);
create policy "Allow all on daily_checkins" on daily_checkins for all using (true) with check (true);
create policy "Allow all on config" on config for all using (true) with check (true);
