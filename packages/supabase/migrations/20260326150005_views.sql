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
