-- 001_extensions_and_enums.sql
-- Extensões e enums do Grana.AI

-- Extensões
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm";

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
