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
