-- 002_tables.sql
-- Tabelas do Grana.AI

-- ============================================================
-- profiles (vinculado ao auth.users do Supabase)
-- ============================================================
create table profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  name text not null,
  phone text unique,
  whatsapp_verified boolean default false,
  plan plan_type default 'FREE',
  plan_expires_at timestamptz,
  notification_preferences jsonb default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Trigger: cria profile automaticamente quando usuário se cadastra
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', 'Usuário')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- categories
-- ============================================================
create table categories (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  name text not null,
  icon text,
  color text,
  type category_type not null,
  is_default boolean default false,
  monthly_budget numeric(10,2),
  created_at timestamptz default now()
);

-- ============================================================
-- transactions
-- ============================================================
create table transactions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  type transaction_type not null,
  amount numeric(10,2) not null,
  description text,
  category_id uuid references categories(id) on delete set null,
  date date not null default current_date,
  source transaction_source default 'WEB',
  raw_message text,
  deleted_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- goals
-- ============================================================
create table goals (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  name text not null,
  icon text,
  type goal_type not null,
  target_amount numeric(10,2) not null,
  current_amount numeric(10,2) default 0,
  deadline date,
  status goal_status default 'ACTIVE',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- appointments
-- ============================================================
create table appointments (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  title text not null,
  description text,
  start_at timestamptz not null,
  end_at timestamptz,
  all_day boolean default false,
  google_event_id text,
  reminder_minutes int default 30,
  source appointment_source default 'WEB',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- monthly_snapshots
-- ============================================================
create table monthly_snapshots (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  year int not null,
  month int not null,
  total_income numeric(10,2) not null default 0,
  total_expense numeric(10,2) not null default 0,
  balance numeric(10,2) not null default 0,
  category_breakdown jsonb,
  created_at timestamptz default now(),
  unique (user_id, year, month)
);

-- ============================================================
-- insights
-- ============================================================
create table insights (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  type insight_type not null,
  title text not null,
  body text,
  severity insight_severity not null default 'INFO',
  read_at timestamptz,
  data jsonb,
  created_at timestamptz default now()
);

-- ============================================================
-- whatsapp_sessions
-- ============================================================
create table whatsapp_sessions (
  phone text primary key,
  user_id uuid references profiles(id) on delete set null,
  state whatsapp_state default 'IDLE',
  verification_code text,
  code_expires_at timestamptz,
  context jsonb,
  last_message_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
