# Grana.AI

Controle financeiro inteligente via WhatsApp com IA.

```
┌─────────────────────────────────────────────────────────────┐
│                       GRANA.AI                              │
│                                                             │
│  ┌──────────┐    ┌──────────┐    ┌──────────────────────┐  │
│  │ Next.js  │    │  Bot     │    │   Supabase Edge      │  │
│  │ (Vercel) │    │(Railway) │    │   Functions          │  │
│  │          │    │          │    │   - insights cron    │  │
│  │ Dashboard│    │ WhatsApp │    │   - reminders cron   │  │
│  │ Auth     │◄──►│ Webhook  │    │   - daily summary    │  │
│  │ AI Chat  │    │ Handlers │    └──────────┬───────────┘  │
│  └────┬─────┘    └────┬─────┘               │              │
│       │               │                     │              │
│       ▼               ▼                     ▼              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Supabase (PostgreSQL + Auth)            │   │
│  │  profiles │ transactions │ goals │ insights │ ...   │   │
│  └─────────────────────────────────────────────────────┘   │
│       │               │                                    │
│       ▼               ▼                                    │
│  ┌────────────┐  ┌─────────────┐  ┌──────────────────┐   │
│  │  Upstash   │  │  Claude AI  │  │  WhatsApp Cloud  │   │
│  │  Redis     │  │  (Haiku)    │  │  API             │   │
│  │  Cache +   │  │  Insights   │  │  Messages        │   │
│  │  Ratelimit │  │  Parser     │  │  Notifications   │   │
│  └────────────┘  └─────────────┘  └──────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), Tailwind CSS, Framer Motion, Recharts |
| Bot | Node.js, Express, Claude Haiku (message parser) |
| Database | Supabase (PostgreSQL + Auth + RLS + Realtime) |
| Cache | Upstash Redis (cache + rate limiting + sessions) |
| AI | Anthropic Claude (insights, chat assistant, intent parsing) |
| Deploy | Vercel (web), Railway (bot), Supabase (DB + Edge Functions) |

## Pre-requisites

- Node.js 20+
- pnpm 9+
- Supabase project ([app.supabase.com](https://app.supabase.com))
- Upstash Redis ([console.upstash.com](https://console.upstash.com))
- Anthropic API key ([console.anthropic.com](https://console.anthropic.com))
- WhatsApp Business Cloud API (optional, for bot)

## Quick Start

```bash
# 1. Install dependencies
pnpm install

# 2. Configure environment
cp .env.example .env.local
# Edit .env.local with your credentials

# 3. Apply database migrations
pnpm db:push

# 4. Generate TypeScript types from Supabase
pnpm gen:types

# 5. Start development
pnpm dev
```

This starts:
- **Web app** at `http://localhost:3000`
- **Bot** at `http://localhost:3001`

## Project Structure

```
grana-ai/
├── apps/
│   ├── web/                    # Next.js 14 — Dashboard + Auth + AI Chat
│   │   ├── src/
│   │   │   ├── actions/        # Server Actions (transactions, goals, etc.)
│   │   │   ├── app/            # App Router pages
│   │   │   ├── components/     # React components
│   │   │   ├── hooks/          # Custom hooks
│   │   │   └── lib/            # Supabase clients, utils
│   │   └── e2e/                # Playwright E2E tests
│   └── bot/                    # WhatsApp Bot — Express + Claude
│       └── src/
│           ├── handlers/       # Intent handlers (transaction, query, etc.)
│           ├── services/       # WhatsApp API, message parser, sessions
│           ├── jobs/           # Cron jobs (reminders, insights)
│           └── lib/            # Supabase admin client, Redis, logger
├── packages/
│   ├── shared/                 # Cache service, rate limiters, shared types
│   ├── supabase/               # SQL migrations, Edge Functions, DB types
│   └── ai/                     # Insights engine, LLM client
├── .github/workflows/          # CI/CD (GitHub Actions)
├── .env.example                # Environment variables template
├── turbo.json                  # Turborepo pipeline config
└── pnpm-workspace.yaml         # pnpm workspaces
```

## Environment Variables

See `.env.example` for the full list. Required:

| Variable | Where to get |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Settings → API |
| `UPSTASH_REDIS_REST_URL` | Upstash Console → REST API |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Console → REST API |
| `ANTHROPIC_API_KEY` | Anthropic Console → API Keys |
| `WHATSAPP_TOKEN` | Meta Developer Portal |
| `WHATSAPP_PHONE_ID` | Meta Developer Portal |

## Scripts

```bash
pnpm dev              # Start all apps in dev mode
pnpm build            # Build all apps
pnpm test             # Run all unit tests
pnpm lint             # Type check all packages
pnpm db:push          # Apply Supabase migrations
pnpm gen:types        # Generate DB TypeScript types

# Per-app
pnpm --filter web test:e2e     # Playwright E2E tests
pnpm --filter web test:watch   # Vitest watch mode
pnpm --filter bot test          # Bot unit tests
```

## Database Migrations

Migrations are in `packages/supabase/migrations/`:

| File | Content |
|---|---|
| `001_extensions_and_enums.sql` | uuid-ossp, pg_trgm, 10 enums |
| `002_tables.sql` | 8 tables + auto-profile trigger |
| `003_indexes_and_rls.sql` | 5 indexes + RLS policies |
| `004_seed_functions.sql` | Default categories + trigger update |
| `005_views.sql` | Aggregation views for performance |

## Deploy

| Service | Platform | Trigger |
|---|---|---|
| Web | Vercel | Auto-deploy on push to `main` |
| Bot | Railway | GitHub Action on `apps/bot/**` changes |
| Migrations | Supabase | GitHub Action on push to `main` |

## License

Private — All rights reserved.
