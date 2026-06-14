# ScholarHub

> The Airbnb for Scholarships — helping students worldwide discover, save, and track scholarship opportunities.

ScholarHub is a full-stack scholarship and study abroad aggregator platform. Students can search and filter thousands of scholarship listings, build an application tracker, save favourites, set deadline reminders, and read curated resources — all in a single, beautifully designed interface.

---

## Problem

International students waste hundreds of hours crawling dozens of disconnected websites to find scholarships. Critical deadlines are missed. Opportunities go unfound. There is no single, well-designed platform that aggregates, tracks, and personalises the scholarship discovery experience.

## Solution

ScholarHub aggregates scholarship data, enables community submissions, and provides students with a personal application tracker — complete with deadline reminders, AI-ready recommendation hooks, and a multilingual interface (EN/VI).

---

## Target Users

| Segment | Need |
|---|---|
| Undergraduate / postgraduate students | Discover and track scholarships |
| Study-abroad applicants | Find country-specific funding |
| University advisors | Recommend verified opportunities |
| Scholarship providers | Submit and manage listings |

---

## Key Features

- **Scholarship Search & Filter** — country, degree level, funding type, category, deadline
- **Application Tracker** — kanban-style status pipeline (Wishlist → Applied → Interview → Accepted/Rejected)
- **Deadline Reminders** — per-scholarship date picker with dashboard alert banners
- **Saved Scholarships** — bookmark listings for later review
- **Community Submissions** — users submit new scholarships; admins review and approve
- **Student Profile** — completion score, preferred countries/fields, GPA
- **AI Recommendations** — endpoint-ready hook for personalised suggestions
- **Admin Dashboard** — platform stats (recharts), submission queue, user management
- **Blog / Resources** — markdown-rendered articles with category filter
- **Multilingual** — English + Vietnamese via i18next; language persists in localStorage
- **Command Palette** — `⌘K` real-time search across scholarships, countries, pages
- **Dark Mode** — full theme support via next-themes

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, shadcn/ui, framer-motion, recharts |
| Routing | wouter |
| State / Data | TanStack Query (React Query) |
| i18n | i18next, react-i18next |
| API | Express 5, Node.js 24 |
| Database | PostgreSQL + Drizzle ORM |
| Validation | Zod v4, drizzle-zod |
| API Contract | OpenAPI 3.1 → Orval codegen (hooks + Zod schemas) |
| Build | esbuild (API), Vite (frontend) |
| Monorepo | pnpm workspaces |
| Language | TypeScript 5.9 (strict) |

---

## Screenshots

> _Add screenshots here after deployment_

| Home | Scholarships | Dashboard |
|---|---|---|
| ![Home](docs/screenshots/home.png) | ![Scholarships](docs/screenshots/scholarships.png) | ![Dashboard](docs/screenshots/dashboard.png) |

---

## Architecture Overview

```
scholarhub/
├── artifacts/
│   ├── api-server/          # Express 5 REST API (port 8080, proxied at /api)
│   └── scholarhub/          # React + Vite frontend (port 23912, proxied at /)
├── lib/
│   ├── api-spec/            # OpenAPI 3.1 spec — single source of truth
│   ├── api-client-react/    # Orval-generated TanStack Query hooks
│   ├── api-zod/             # Orval-generated Zod validation schemas
│   └── db/                  # Drizzle ORM schema + client
└── scripts/                 # Utility scripts
```

The API contract is **OpenAPI-first**: `lib/api-spec/openapi.yaml` drives both the client hooks (via Orval → TanStack Query) and the server validation (via Orval → Zod). No types are manually duplicated.

---

## Installation

### Prerequisites

- Node.js ≥ 24
- pnpm ≥ 9
- PostgreSQL ≥ 15

```bash
# Install pnpm if needed
npm install -g pnpm

# Clone the repository
git clone https://github.com/your-org/scholarhub.git
cd scholarhub

# Install all workspace dependencies
pnpm install
```

---

## Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `SESSION_SECRET` | ✅ | Secret for session signing |
| `PORT` | auto | API server port (set by workflow runner) |
| `NODE_ENV` | auto | `development` or `production` |

See `.env.example` for a full reference. Never commit `.env` to version control.

---

## Local Development

```bash
# 1. Push DB schema (first time or after schema changes)
pnpm --filter @workspace/db run push

# 2. Start the API server
pnpm --filter @workspace/api-server run dev

# 3. Start the frontend (in a new terminal)
pnpm --filter @workspace/scholarhub run dev

# After any OpenAPI spec change, regenerate client code
pnpm --filter @workspace/api-spec run codegen

# TypeScript check (whole monorepo)
pnpm run typecheck
```

The frontend proxies all `/api` requests to the API server automatically via the shared reverse proxy.

---

## Deployment

ScholarHub is designed to run as two separate services behind a shared reverse proxy:

| Service | Path prefix | Notes |
|---|---|---|
| `artifacts/scholarhub` | `/` | Vite SPA build, served as static files |
| `artifacts/api-server` | `/api` | Express server, Node.js runtime |

### Replit Deploy

Click **Publish** in the Replit workspace. The platform builds both services, provisions TLS, and exposes them under a `.replit.app` domain.

### Manual Deploy

```bash
# Build everything
pnpm run build

# API server: serve with node
node artifacts/api-server/dist/index.js

# Frontend: serve dist/ with any static file server (nginx, Caddy, etc.)
```

Set all required environment variables in your hosting environment before starting the API server.

---

## Folder Structure

```
scholarhub/
├── artifacts/
│   ├── api-server/
│   │   └── src/
│   │       ├── routes/          # One file per resource (scholarships, applications, …)
│   │       ├── lib/logger.ts    # Pino logger singleton
│   │       ├── app.ts           # Express app setup
│   │       └── index.ts         # Server entry point
│   └── scholarhub/
│       └── src/
│           ├── components/      # Shared UI components (navbar, command-palette, …)
│           ├── components/ui/   # shadcn/ui primitives
│           ├── hooks/           # Custom React hooks
│           ├── lib/             # Utilities (i18n setup, utils)
│           ├── locales/         # i18n translation keys (en.ts, vi.ts)
│           ├── pages/           # One file per route
│           ├── App.tsx          # Root router
│           ├── index.css        # Tailwind theme (Oxford Blue primary)
│           └── main.tsx         # Vite entry point
├── lib/
│   ├── api-spec/
│   │   └── openapi.yaml         # OpenAPI 3.1 spec (source of truth)
│   ├── api-client-react/
│   │   └── src/generated/api.ts # Generated TanStack Query hooks
│   ├── api-zod/
│   │   └── src/generated/api.ts # Generated Zod schemas
│   └── db/
│       ├── src/schema/          # Drizzle table definitions (10 tables)
│       └── drizzle.config.ts    # Drizzle Kit config
├── scripts/src/                 # Utility scripts
├── .env.example
├── ARCHITECTURE_RULES.md
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
├── pnpm-workspace.yaml
├── tsconfig.base.json
└── tsconfig.json
```

---

## Roadmap

See [`docs/PRODUCT_ROADMAP.md`](docs/PRODUCT_ROADMAP.md) for the full phased plan.

| Phase | Status | Highlights |
|---|---|---|
| Phase 1 — MVP | ✅ Done | All core pages, tracker, reminders, admin |
| Phase 2 — Auth & Growth | 🔜 Next | Real user accounts, OAuth, email notifications |
| Phase 3 — Monetization | 🔜 Planned | Premium profiles, featured listings |
| Phase 4 — AI Engine | 🔜 Planned | Personalised recommendation ML model |
| Phase 5 — Crawler | 🔜 Planned | Automated scholarship data ingestion |

---

## Contributing

See [`CONTRIBUTING.md`](CONTRIBUTING.md) for guidelines on submitting issues and pull requests.

## License

MIT — see `LICENSE`.
