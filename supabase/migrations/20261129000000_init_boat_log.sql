-- MYBOYS Boat Log Initial Migration
-- Tables: boats, boat_members, maintenance_schedules, log_entries, maintenance_items
-- Includes full Row Level Security (RLS) and storage policies

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Boats Table
create table if not exists public.boats (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    fuel_capacity_liters numeric(6,2) not null default 270.00 check (fuel_capacity_liters > 0),
    pumpout_interval_days integer not null default 20 check (pumpout_interval_days > 0),
    timezone text not null default 'Europe/Istanbul',
    created_at timestamptz not null default now()
);

-- 2. Boat Members Table
create table if not exists public.boat_members (
    id uuid primary key default gen_random_uuid(),
    boat_id uuid not null references public.boats(id) on delete cascade,
    user_id uuid not null references auth.users(id) on delete cascade,
    role text not null check (role in ('owner', 'member')) default 'owner',
    created_at timestamptz not null default now(),
    unique (boat_id, user_id)
);

-- 3. Maintenance Schedules Table
create table if not exists public.maintenance_schedules (
    id uuid primary key default gen_random_uuid(),
    boat_id uuid not null references public.boats(id) on delete cascade,
    name text not null,
    interval_type text not null check (interval_type in ('hours', 'months')),
    interval_value numeric not null check (interval_value > 0),
    initial_reading numeric(8,2),
    initial_date date,
    created_at timestamptz not null default now(),
    unique (boat_id, id) -- needed for composite foreign key constraint
);

-- 4. Log Entries Table
create table if not exists public.log_entries (
    id uuid primary key default gen_random_uuid(),
    boat_id uuid not null references public.boats(id) on delete cascade,
    created_by uuid not null references auth.users(id),
    kind text not null check (kind in ('checkin', 'refill', 'pumpout', 'maintenance')),
    event_date date not null,
    created_at timestamptz not null default now(),
    engine_hours numeric(8,2) check (engine_hours is null or engine_hours >= 0),
    fuel_left_liters numeric(6,2) check (fuel_left_liters is null or (fuel_left_liters >= 0 and fuel_left_liters <= 270)),
    fuel_added_liters numeric(6,2) check (fuel_added_liters is null or fuel_added_liters >= 0),
    tank_status text check (tank_status is null or tank_status in ('ok', 'soon', 'needed')),
    schedule_id uuid,
    job_name text,
    receipt_path text,
    constraint fk_schedule foreign key (boat_id, schedule_id) references public.maintenance_schedules(boat_id, id) on delete set null,
    constraint chk_checkin check (
        kind != 'checkin' or (
            engine_hours is not null and
            fuel_left_liters is not null and
            tank_status is not null
        )
    ),
    constraint chk_refill check (
        kind != 'refill' or (
            fuel_left_liters is not null and
            fuel_added_liters is not null and
            fuel_left_liters >= fuel_added_liters and
            fuel_left_liters <= 270
        )
    ),
    constraint chk_pumpout check (
        kind != 'pumpout' or (
            tank_status = 'ok'
        )
    ),
    constraint chk_maintenance check (
        kind != 'maintenance' or (
            schedule_id is not null or (job_name is not null and char_length(trim(job_name)) > 0)
        )
    )
);

-- 5. Maintenance Items Table
create table if not exists public.maintenance_items (
    id uuid primary key default gen_random_uuid(),
    entry_id uuid not null references public.log_entries(id) on delete cascade,
    description text not null,
    sort_order integer not null default 0,
    created_at timestamptz not null default now()
);

-- Indexes for performance
create index if not exists idx_boat_members_user on public.boat_members(user_id, boat_id);
create index if not exists idx_log_entries_boat_date on public.log_entries(boat_id, event_date desc, created_at desc);
create index if not exists idx_log_entries_kind on public.log_entries(boat_id, kind);
create index if not exists idx_maintenance_items_entry on public.maintenance_items(entry_id, sort_order);
create index if not exists idx_maintenance_schedules_boat on public.maintenance_schedules(boat_id);

-- Enable Row Level Security (RLS) on all tables
alter table public.boats enable row level security;
alter table public.boat_members enable row level security;
alter table public.maintenance_schedules enable row level security;
alter table public.log_entries enable row level security;
alter table public.maintenance_items enable row level security;

-- Helper functions for RLS checks (SECURITY DEFINER to avoid recursion)
create or replace function public.is_boat_member(target_boat_id uuid)
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1
    from public.boat_members
    where boat_id = target_boat_id
      and user_id = auth.uid()
  );
$$;

create or replace function public.is_boat_owner(target_boat_id uuid)
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1
    from public.boat_members
    where boat_id = target_boat_id
      and user_id = auth.uid()
      and role = 'owner'
  );
$$;

-- RLS: Boats
create policy "Boat members can view boat"
  on public.boats for select
  using (public.is_boat_member(id));

create policy "Boat owners can update boat"
  on public.boats for update
  using (public.is_boat_owner(id));

-- RLS: Boat Members
create policy "Boat members can view membership"
  on public.boat_members for select
  using (public.is_boat_member(boat_id));

create policy "Boat owners can manage membership"
  on public.boat_members for all
  using (public.is_boat_owner(boat_id))
  with check (public.is_boat_owner(boat_id));

-- RLS: Maintenance Schedules
create policy "Boat members can view schedules"
  on public.maintenance_schedules for select
  using (public.is_boat_member(boat_id));

create policy "Boat members can manage schedules"
  on public.maintenance_schedules for all
  using (public.is_boat_member(boat_id))
  with check (public.is_boat_member(boat_id));

-- RLS: Log Entries
create policy "Boat members can view log entries"
  on public.log_entries for select
  using (public.is_boat_member(boat_id));

create policy "Boat members can create log entries"
  on public.log_entries for insert
  with check (public.is_boat_member(boat_id) and created_by = auth.uid());

create policy "Entry authors or boat members can update log entries"
  on public.log_entries for update
  using (public.is_boat_member(boat_id));

create policy "Boat members can delete log entries"
  on public.log_entries for delete
  using (public.is_boat_member(boat_id));

-- RLS: Maintenance Items
create policy "Boat members can view maintenance items"
  on public.maintenance_items for select
  using (
    exists (
      select 1 from public.log_entries
      where log_entries.id = maintenance_items.entry_id
        and public.is_boat_member(log_entries.boat_id)
    )
  );

create policy "Boat members can insert maintenance items"
  on public.maintenance_items for insert
  with check (
    exists (
      select 1 from public.log_entries
      where log_entries.id = maintenance_items.entry_id
        and public.is_boat_member(log_entries.boat_id)
    )
  );

create policy "Boat members can delete maintenance items"
  on public.maintenance_items for delete
  using (
    exists (
      select 1 from public.log_entries
      where log_entries.id = maintenance_items.entry_id
        and public.is_boat_member(log_entries.boat_id)
    )
  );

-- View or function to fetch user emails/display names safely for history
create or replace view public.v_log_entries as
select 
  e.*,
  coalesce(u.raw_user_meta_data->>'full_name', split_part(u.email, '@', 1), 'Co-owner') as author_name,
  u.email as author_email
from public.log_entries e
left join auth.users u on e.created_by = u.id;

-- 6. Storage Bucket Configuration for Receipts
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'receipts',
  'receipts',
  false,
  8388608, -- 8 MB
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = false,
  file_size_limit = 8388608,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

-- Storage RLS policies for receipts bucket
-- Path format: {boat_id}/{entry_id}/{filename}
create policy "Boat members can view receipts"
  on storage.objects for select
  using (
    bucket_id = 'receipts'
    and public.is_boat_member((storage.foldername(name))[1]::uuid)
  );

create policy "Boat members can upload receipts"
  on storage.objects for insert
  with check (
    bucket_id = 'receipts'
    and public.is_boat_member((storage.foldername(name))[1]::uuid)
  );

create policy "Boat members can delete receipts"
  on storage.objects for delete
  using (
    bucket_id = 'receipts'
    and public.is_boat_member((storage.foldername(name))[1]::uuid)
  );

-- Seed function / trigger to initialize the first boat if none exists
create or replace function public.claim_or_create_initial_boat(boat_name text default 'MYBOYS')
returns uuid
language plpgsql
security definer
as $$
declare
  v_boat_id uuid;
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception 'Not authenticated';
  end if;

  -- Check if user is already a member of a boat
  select boat_id into v_boat_id
  from public.boat_members
  where user_id = v_user_id
  limit 1;

  if v_boat_id is not null then
    return v_boat_id;
  end if;

  -- Check if an existing boat exists without membership or if any boat exists
  select id into v_boat_id from public.boats limit 1;

  if v_boat_id is null then
    insert into public.boats (name, fuel_capacity_liters, pumpout_interval_days, timezone)
    values (boat_name, 270.00, 20, 'Europe/Istanbul')
    returning id into v_boat_id;
  end if;

  -- Insert user as owner of the boat
  insert into public.boat_members (boat_id, user_id, role)
  values (v_boat_id, v_user_id, 'owner')
  on conflict (boat_id, user_id) do nothing;

  return v_boat_id;
end;
$$;
