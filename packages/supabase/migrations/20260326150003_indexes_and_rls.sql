-- 003_indexes_and_rls.sql
-- Índices de performance e Row Level Security

-- ============================================================
-- ÍNDICES
-- ============================================================
create index idx_transactions_user_date on transactions(user_id, date desc);
create index idx_transactions_user_category on transactions(user_id, category_id);
create index idx_appointments_user_start on appointments(user_id, start_at);
create index idx_insights_user_created on insights(user_id, created_at desc);
create index idx_transactions_description_trgm on transactions using gin(description gin_trgm_ops);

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
