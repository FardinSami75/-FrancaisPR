-- FrançaisPR schema. All tables are prefixed fpr_ so they can live beside other apps
-- in the same Supabase project. Every row belongs to one user and is protected by RLS.

create table if not exists public.fpr_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  exam text not null default 'TEF' check (exam in ('TEF', 'TCF')),
  start_date date not null default current_date,
  target_date date not null default (current_date + interval '1 year'),
  english_clb int[] not null default '{9,9,9,9}',
  has_spouse boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.fpr_unit_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  unit int not null check (unit between 1 and 52),
  status text not null default 'started' check (status in ('started', 'completed', 'skipped')),
  best_score real,
  attempts int not null default 0,
  weak text,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, unit)
);

create table if not exists public.fpr_lessons (
  user_id uuid not null references auth.users (id) on delete cascade,
  unit int not null check (unit between 1 and 52),
  content jsonb not null,
  created_at timestamptz not null default now(),
  primary key (user_id, unit)
);

create table if not exists public.fpr_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  key text not null,
  front text not null,
  en text not null,
  bn text not null default '',
  ipa text not null default '',
  bn_phon text not null default '',
  emoji text not null default '',
  ex_fr text,
  ex_en text,
  tag text,
  unit int,
  ease real not null default 2.5,
  interval_days real not null default 0,
  reps int not null default 0,
  lapses int not null default 0,
  due_at timestamptz not null default now(),
  last_reviewed timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, key)
);
create index if not exists fpr_cards_due_idx on public.fpr_cards (user_id, due_at);

create table if not exists public.fpr_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  skill text not null check (skill in ('listening', 'reading', 'writing', 'speaking')),
  exam text not null,
  label text,
  nclc real not null,
  detail jsonb,
  created_at timestamptz not null default now()
);
create index if not exists fpr_attempts_user_idx on public.fpr_attempts (user_id, created_at desc);

create table if not exists public.fpr_sound_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  sound_id text not null,
  correct int not null default 0,
  total int not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, sound_id)
);

create table if not exists public.fpr_ai_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null default current_date,
  calls int not null default 0,
  primary key (user_id, day)
);

alter table public.fpr_profiles enable row level security;
alter table public.fpr_unit_progress enable row level security;
alter table public.fpr_lessons enable row level security;
alter table public.fpr_cards enable row level security;
alter table public.fpr_attempts enable row level security;
alter table public.fpr_sound_progress enable row level security;
alter table public.fpr_ai_usage enable row level security;

do $$
declare t text;
begin
  foreach t in array array['fpr_profiles', 'fpr_unit_progress', 'fpr_lessons', 'fpr_cards', 'fpr_attempts', 'fpr_sound_progress']
  loop
    execute format('drop policy if exists %I on public.%I', t || '_owner', t);
    execute format(
      'create policy %I on public.%I for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)',
      t || '_owner', t);
  end loop;
end $$;

-- Usage rows are written only by the Edge Function (service role); users may read their own.
drop policy if exists fpr_ai_usage_read on public.fpr_ai_usage;
create policy fpr_ai_usage_read on public.fpr_ai_usage for select to authenticated
  using ((select auth.uid()) = user_id);

create or replace function public.fpr_bump_usage(p_user uuid)
returns int
language sql
security definer
set search_path = ''
as $$
  insert into public.fpr_ai_usage (user_id, day, calls)
  values (p_user, current_date, 1)
  on conflict (user_id, day) do update set calls = public.fpr_ai_usage.calls + 1
  returning calls;
$$;
revoke all on function public.fpr_bump_usage(uuid) from public, anon, authenticated;
grant execute on function public.fpr_bump_usage(uuid) to service_role;
