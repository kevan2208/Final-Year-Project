create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  monthly_income numeric not null default 0,
  income_type text not null default 'Fixed',
  tuition_fees numeric not null default 0,
  mandatory_academic_costs numeric not null default 0,
  living_situation text not null,
  accommodation_cost numeric not null default 0,
  utilities_budget numeric not null default 0,
  food_budget numeric not null default 0,
  transport_budget numeric not null default 0,
  savings_goal_percent numeric not null default 0,
  semester_period text not null,
  semester_phase text not null default 'Regular weeks',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.profiles add column if not exists income_type text not null default 'Fixed';
alter table public.profiles add column if not exists mandatory_academic_costs numeric not null default 0;
alter table public.profiles add column if not exists accommodation_cost numeric not null default 0;
alter table public.profiles add column if not exists utilities_budget numeric not null default 0;
alter table public.profiles add column if not exists semester_phase text not null default 'Regular weeks';
alter table public.profiles add column if not exists preferred_budget_cycle text not null default 'monthly';
alter table public.profiles add column if not exists preferred_currency text not null default 'MUR';
alter table public.profiles add column if not exists reminder_preference text not null default 'weekly';
alter table public.profiles add column if not exists notification_alerts boolean not null default true;

create or replace function public.set_profiles_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;

create trigger set_profiles_updated_at
before update on public.profiles
for each row
execute function public.set_profiles_updated_at();

alter table public.profiles enable row level security;

create policy "Users can view their own profile"
on public.profiles
for select
using (auth.uid() = user_id);

create policy "Users can insert their own profile"
on public.profiles
for insert
with check (auth.uid() = user_id);

create policy "Users can update their own profile"
on public.profiles
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
