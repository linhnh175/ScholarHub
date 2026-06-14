# ScholarHub

A full-stack scholarship and study abroad aggregator platform — the "Airbnb for scholarships" — helping students worldwide discover, save, and track scholarship opportunities.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm --filter @workspace/scholarhub run dev` — run the frontend (port 23912, proxied at `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS, shadcn/ui, framer-motion, recharts, wouter
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for all API contracts)
- `lib/db/src/schema/` — Drizzle ORM schema (10 tables)
- `lib/api-client-react/src/generated/api.ts` — generated React Query hooks
- `lib/api-zod/src/generated/api.ts` — generated Zod schemas
- `artifacts/api-server/src/routes/` — Express route handlers (one file per resource)
- `artifacts/scholarhub/src/pages/` — React page components
- `artifacts/scholarhub/src/index.css` — Tailwind theme (Oxford Blue primary)

## Architecture decisions

- Contract-first API: OpenAPI spec drives both client hooks (Orval) and server validation (Zod schemas)
- No auth system: userId is `localStorage.getItem("userId") || "user-1"` — demo mode only
- `DELETE /saved/:id` uses saved record ID (not scholarshipId) to avoid TS collision
- DB schema uses `varchar` for dates (applicationDeadline) to avoid timezone issues
- `enrichScholarship` helper is intentionally duplicated across route files (clarity > DRY)

## Product

- **Home** (`/`) — Hero with search, platform stats, featured scholarships, category browse, top destinations, blog previews, newsletter
- **Scholarships** (`/scholarships`) — Full search + filter (country, degree, funding type, category), paginated results
- **Scholarship Detail** (`/scholarships/:id`) — Full info, eligibility, coverage, similar scholarships
- **Destinations** (`/countries`, `/countries/:id`) — Country grid + per-country scholarship list
- **Resources** (`/blog`, `/blog/:slug`) — Blog articles with category filter
- **Dashboard** (`/dashboard`) — Application tracker (status updates) + saved scholarships
- **Profile** (`/profile/:userId`) — Profile editor, completion score, AI recommendations
- **Submit** (`/submit`) — Community scholarship submission form
- **Admin** (`/admin`) — Stats cards, recharts, pending submissions review, users table

## Seeded Data

- 10 countries, 8 categories, 14 universities
- 12 scholarships (Fulbright, Gates Cambridge, Chevening, DAAD, Australia Awards, MEXT, Erasmus, Swedish Institute, Harvard Kennedy, Oxford Clarendon, CSC, Vanier)
- 5 blog posts
- 1 demo student profile (user-1: Alex Johnson)

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Run `pnpm --filter @workspace/api-spec run codegen` after any OpenAPI spec changes before editing frontend code
- Run `pnpm --filter @workspace/db run push` after any schema changes
- API server must be running for frontend to show real data
- `pnpm run typecheck` (not `build`) to verify artifact TypeScript

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
