-- 001_extensions_and_enums.sql
-- Extensões e enums do Grana.AI

-- Extensões
create extension if not exists "uuid-ossp" with schema extensions;
create extension if not exists "pg_trgm" with schema extensions;

-- Enum: planos de assinatura
create type plan_type as enum ('FREE', 'ESSENCIAL', 'COMPLETO', 'TEAM');

-- Enum: tipo de transação
create type transaction_type as enum ('INCOME', 'EXPENSE');

-- Enum: origem da transação
create type transaction_source as enum ('WHATSAPP', 'WEB', 'IMPORT');

-- Enum: tipo de categoria
create type category_type as enum ('INCOME', 'EXPENSE', 'BOTH');

-- Enum: tipo de meta
create type goal_type as enum ('SAVINGS', 'SPENDING_LIMIT');

-- Enum: status da meta
create type goal_status as enum ('ACTIVE', 'COMPLETED', 'CANCELLED');

-- Enum: origem do compromisso
create type appointment_source as enum ('WHATSAPP', 'WEB', 'GOOGLE');

-- Enum: tipo de insight
create type insight_type as enum ('TREND_ALERT', 'GOAL_PROGRESS', 'SPENDING_PATTERN', 'PROJECTION');

-- Enum: severidade do insight
create type insight_severity as enum ('INFO', 'WARNING', 'DANGER');

-- Enum: estado da sessão WhatsApp
create type whatsapp_state as enum ('IDLE', 'AWAITING_CODE', 'ACTIVE');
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
  id uuid default uuid_generate_v4() primary key,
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
  id uuid default uuid_generate_v4() primary key,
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
  id uuid default uuid_generate_v4() primary key,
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
  id uuid default uuid_generate_v4() primary key,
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
  id uuid default uuid_generate_v4() primary key,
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
  id uuid default uuid_generate_v4() primary key,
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
-- 003_indexes_and_rls.sql
-- Índices de performance e Row Level Security

-- ============================================================
-- ÍNDICES
-- ============================================================
create index idx_transactions_user_date on transactions(user_id, date desc);
create index idx_transactions_user_category on transactions(user_id, category_id);
create index idx_appointments_user_start on appointments(user_id, start_at);
create index idx_insights_user_created on insights(user_id, created_at desc);
create index idx_transactions_description_trgm on transactions using gin(description extensions.gin_trgm_ops);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

-- profiles: auth.uid() = id
alter table profiles enable row level security;

create policy "users_own_data" on profiles
  for all using (auth.uid() = id);

-- categories: auth.uid() = user_id
alter table categories enable row level security;

create policy "users_own_data" on categories
  for all using (auth.uid() = user_id);

-- transactions: auth.uid() = user_id
alter table transactions enable row level security;

create policy "users_own_data" on transactions
  for all using (auth.uid() = user_id);

-- goals: auth.uid() = user_id
alter table goals enable row level security;

create policy "users_own_data" on goals
  for all using (auth.uid() = user_id);

-- appointments: auth.uid() = user_id
alter table appointments enable row level security;

create policy "users_own_data" on appointments
  for all using (auth.uid() = user_id);

-- monthly_snapshots: auth.uid() = user_id
alter table monthly_snapshots enable row level security;

create policy "users_own_data" on monthly_snapshots
  for all using (auth.uid() = user_id);

-- insights: auth.uid() = user_id
alter table insights enable row level security;

create policy "users_own_data" on insights
  for all using (auth.uid() = user_id);

-- whatsapp_sessions: sem RLS de usuário (acesso exclusivo via service_role no bot)
alter table whatsapp_sessions enable row level security;
-- Nenhuma policy — apenas service_role (que bypassa RLS) acessa esta tabela
-- 004_seed_functions.sql
-- Função de categorias padrão e atualização do trigger

-- ============================================================
-- Função: cria categorias padrão para novos usuários
-- ============================================================
create or replace function public.create_default_categories(p_user_id uuid)
returns void
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.categories (user_id, name, icon, color, type, is_default, monthly_budget)
  values
    (p_user_id, 'Alimentação', '🛒', '#00e87a', 'EXPENSE', true, 800.00),
    (p_user_id, 'Transporte',  '🚗', '#4f9eff', 'EXPENSE', true, 400.00),
    (p_user_id, 'Moradia',     '🏠', '#a855f7', 'EXPENSE', true, 1500.00),
    (p_user_id, 'Saúde',       '💊', '#ff4f4f', 'EXPENSE', true, 300.00),
    (p_user_id, 'Lazer',       '🎭', '#ffc53d', 'EXPENSE', true, 500.00),
    (p_user_id, 'Salário',     '💼', '#00e87a', 'INCOME',  true, null),
    (p_user_id, 'Freelance',   '💻', '#4f9eff', 'INCOME',  true, null);
end;
$$;

-- ============================================================
-- Atualiza trigger handle_new_user para criar categorias padrão
-- ============================================================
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

  -- Cria categorias padrão para o novo usuário
  perform public.create_default_categories(new.id);

  return new;
end;
$$;
-- 005_views.sql
-- Views otimizadas para queries frequentes

-- ============================================================
-- View: totais mensais por categoria (para SpendingChart)
-- ============================================================
create or replace view v_monthly_category_totals as
select
  t.user_id,
  extract(year from t.date)::int as year,
  extract(month from t.date)::int as month,
  c.name as category_name,
  c.icon as category_icon,
  c.color as category_color,
  t.type as transaction_type,
  sum(t.amount) as total,
  count(*) as tx_count
from transactions t
left join categories c on c.id = t.category_id
where t.deleted_at is null
group by
  t.user_id,
  extract(year from t.date),
  extract(month from t.date),
  c.name, c.icon, c.color, t.type;

-- RLS on views: requires the underlying tables to have RLS
-- The view inherits RLS from the transactions table

-- ============================================================
-- View: resumo mensal do usuário (para KPIs rápidos)
-- ============================================================
create or replace view v_user_monthly_summary as
select
  user_id,
  extract(year from date)::int as year,
  extract(month from date)::int as month,
  sum(case when type = 'INCOME' then amount else 0 end) as total_income,
  sum(case when type = 'EXPENSE' then amount else 0 end) as total_expense,
  sum(case when type = 'INCOME' then amount else 0 end)
    - sum(case when type = 'EXPENSE' then amount else 0 end) as balance,
  count(*) as tx_count
from transactions
where deleted_at is null
group by user_id, extract(year from date), extract(month from date);
