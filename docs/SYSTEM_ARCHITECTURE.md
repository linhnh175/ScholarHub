# System Architecture

## Overview

ScholarHub is a pnpm monorepo containing two deployable artifacts and four shared libraries, running behind a shared reverse proxy.

```
Browser
  │
  ▼
Shared Reverse Proxy (localhost:80 / *.replit.app)
  ├── /       → scholarhub frontend  (Vite SPA, port 23912)
  └── /api    → api-server           (Express 5, port 8080)
               │
               ▼
           PostgreSQL
```

---

## Frontend Architecture

```
artifacts/scholarhub/src/
├── main.tsx              # Vite entry, QueryClientProvider, ThemeProvider, I18nextProvider
├── App.tsx               # wouter Router, route table, ⌘K CommandPalette
├── index.css             # Tailwind theme (Oxford Blue --primary, Playfair Display font)
│
├── pages/                # One component per route
│   ├── home.tsx          # Hero, stats, featured, categories, destinations, blog preview
│   ├── scholarships.tsx  # Search + filter + paginated results
│   ├── scholarship-detail.tsx  # Full info, sidebar actions (apply/save/track/remind)
│   ├── countries.tsx     # Country grid
│   ├── country-detail.tsx # Per-country scholarship list
│   ├── blog.tsx          # Article listing with category filter
│   ├── blog-post.tsx     # Markdown-rendered article
│   ├── dashboard.tsx     # Application tracker + saved + reminder banners
│   ├── profile.tsx       # Profile editor, completion score, AI recommendations
│   ├── submit.tsx        # Community scholarship submission form
│   └── admin.tsx         # Stats, recharts, submission queue, user table
│
├── components/
│   ├── navbar.tsx        # Top nav with theme switcher, language switcher, ⌘K trigger
│   ├── command-palette.tsx  # ⌘K dialog: scholarship search + country nav + page shortcuts
│   └── deadline-reminders.tsx  # Banner component + localStorage reminder helpers
│
├── components/ui/        # shadcn/ui primitives (do not modify)
│
├── locales/
│   ├── en.ts             # English translation keys
│   └── vi.ts             # Vietnamese translation keys
│
└── lib/
    ├── i18n.ts           # i18next setup; language persists in "scholarhub-lang" localStorage key
    └── utils.ts          # cn() Tailwind merge helper
```

### Data Flow

```
Page component
  → useXxx() hook (from @workspace/api-client-react)
  → customFetch() (relative URL /api/...)
  → Shared proxy routes to api-server
  → Route handler validates (Zod) → queries DB (Drizzle)
  → JSON response
  → TanStack Query caches + returns to component
```

---

## Backend Architecture

```
artifacts/api-server/src/
├── index.ts      # HTTP server, binds PORT env var
├── app.ts        # Express app, global middleware (CORS, json, pino-http)
├── lib/
│   └── logger.ts # Pino singleton logger
└── routes/
    ├── index.ts          # Mounts all routers under /api
    ├── health.ts         # GET /api/healthz
    ├── scholarships.ts   # CRUD + search + featured + deadline-soon + similar
    ├── categories.ts     # CRUD categories
    ├── countries.ts      # CRUD countries + top-destinations
    ├── universities.ts   # CRUD universities
    ├── saved.ts          # Save / list / remove saved scholarships
    ├── applications.ts   # Application tracker CRUD
    ├── profile.ts        # Student profile get/update + recommendations
    ├── blog.ts           # Blog post CRUD
    ├── newsletter.ts     # Newsletter subscription
    ├── submissions.ts    # Community submission + admin review
    ├── stats.ts          # Public platform stats
    └── admin.ts          # Admin stats + user list
```

### Request Lifecycle

```
HTTP Request
  → pino-http (structured logging)
  → Express router match
  → Zod safeParse (body / params / query)
  → Drizzle query (parameterised — no raw SQL)
  → JSON response
```

---

## API Contract Flow

```mermaid
flowchart LR
    A[lib/api-spec/openapi.yaml] -->|pnpm codegen| B[lib/api-client-react/src/generated/api.ts]
    A -->|pnpm codegen| C[lib/api-zod/src/generated/api.ts]
    B -->|imported by| D[Frontend pages/components]
    C -->|imported by| E[API route handlers]
```

The spec is edited by hand; generated files are **never** hand-edited.

---

## Database Design

See [`DATABASE_SCHEMA.md`](DATABASE_SCHEMA.md) for full table definitions.

```
countries ─────────────────────────────────────────────┐
universities ──────────────────────────────────────────┤
categories ─────────────────────────────────────────── scholarships
                                                        │
saved_scholarships ← scholarships                      │
applications       ← scholarships                      │
student_profiles (independent)                         │
blog_posts (independent)                               │
newsletter_subscribers (independent)                   │
submissions (independent)                              │
```

---

## Authentication (Current — Demo Mode)

There is **no real authentication system** in the current MVP.

- `userId` is read from `localStorage.getItem("userId") || "user-1"`
- No session management, no JWT, no OAuth
- The single demo user is seeded as `user-1: Alex Johnson`
- All API routes accept `userId` as a query param or request body field with no verification

**Phase 2 will replace this with Replit Auth or Clerk** — see `ARCHITECTURE_RULES.md` §8.

---

## Proxy & Port Routing

| Artifact | Env var `PORT` | Proxy path |
|---|---|---|
| `api-server` | 8080 | `/api` |
| `scholarhub` | 23912 | `/` |

Paths are **not rewritten** — each service must handle its full base path.
