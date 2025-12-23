-- Supabase schema + seed for pods
-- Run this in Supabase SQL Editor

-- Create table
create extension if not exists pgcrypto;
create table if not exists public.pods (
  id text primary key,
  name text not null,
  model text not null check (model in ('Framery 1','Framery Meet','Framery Duo','Framery Grp')),
  capacity integer not null check (capacity >= 0),
  status text not null check (status in ('available','cleaning','reserved','out_of_order')),
  features text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- Enable RLS and allow public read (anon) -- adjust as needed
alter table public.pods enable row level security;

-- If policy already exists, drop it before recreating (safe re-run)
do $$
begin
  if exists(select 1 from pg_policies where schemaname='public' and tablename='pods' and policyname='Allow read for anon') then
    drop policy "Allow read for anon" on public.pods;
  end if;
end $$;

create policy "Allow read for anon"
  on public.pods
  for select
  to anon
  using (true);

-- Seed data (idempotent upserts)
insert into public.pods (id, name, model, capacity, status, features) values
  ('pod-1','Pod A','Framery Duo',2,'available', '{"Ventilation","Lighting","4K Screen"}'),
  ('pod-2','Pod B','Framery 1',1,'cleaning', '{"Ventilation","Lighting","Soundproofing"}'),
  ('pod-3','Pod C','Framery Duo',2,'reserved', '{"Ventilation","Lighting","Adjustable Desk"}'),
  ('pod-4','Pod D','Framery Grp',4,'available', '{"Ventilation","Lighting","Soundproofing","Adjustable Desk"}'),
  ('pod-5','Pod E','Framery Meet',6,'out_of_order', '{"Ventilation","Lighting","Whiteboard","Presence Sensor"}'),
  ('pod-6','Pod F','Framery Duo',2,'available', '{"Ventilation","Lighting","4K Screen","Power Outlets"}'),
  ('pod-7','Pod G','Framery 1',1,'reserved', '{"Ventilation","Lighting","Adjustable Desk","Soundproofing"}')
  on conflict (id) do update set
    name = excluded.name,
    model = excluded.model,
    capacity = excluded.capacity,
    status = excluded.status,
    features = excluded.features;

-- Bookings schema
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  pod_id text not null references public.pods(id) on delete cascade,
  user_id uuid, -- optional: integrate with auth.users
  start_time timestamptz not null,
  end_time timestamptz not null,
  created_at timestamptz not null default now(),
  constraint chk_time_order check (end_time > start_time)
);

alter table public.bookings enable row level security;

-- Allow public read of pods & bookings; restrict write to service role
do $$
begin
  if exists(select 1 from pg_policies where schemaname='public' and tablename='bookings' and policyname='Allow read for anon bookings') then
    drop policy "Allow read for anon bookings" on public.bookings;
  end if;
end $$;

create policy "Allow read for anon bookings"
  on public.bookings
  for select
  to anon
  using (true);

-- Prevent overlapping bookings per pod via constraint
create or replace function public.is_booking_slot_free(pod text, start_ts timestamptz, end_ts timestamptz)
returns boolean language sql stable as $$
  select not exists (
    select 1 from public.bookings b
    where b.pod_id = pod
      and tstzrange(b.start_time, b.end_time, '[)') && tstzrange(start_ts, end_ts, '[)')
  );
$$;

-- Helper function to upsert booking with overlap check
create or replace function public.create_booking(
  pod text,
  start_ts timestamptz,
  end_ts timestamptz,
  uid uuid default null
)
returns uuid language plpgsql as $$
declare
  bid uuid;
begin
  if not public.is_booking_slot_free(pod, start_ts, end_ts) then
    raise exception 'Slot overlaps with existing booking';
  end if;
  insert into public.bookings(pod_id, start_time, end_time, user_id)
  values (pod, start_ts, end_ts, uid)
  returning id into bid;
  return bid;
end;
$$;