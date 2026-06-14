# Architecture Rules

This file is the **source of truth** for ScholarHub's development conventions. All contributors and future changes MUST follow these rules. Deviations require an explicit decision recorded in a PR description.

---

## 1. Monorepo Structure

```
artifacts/   → deployable apps (frontend, API server)
lib/         → shared libraries (api-spec, api-client-react, api-zod, db)
scripts/     → utility scripts
```

**Rules:**
- Artifacts MUST NOT import from each other. Shared code goes in `lib/`.
- Each `lib/*` package is **composite** (`emitDeclarationOnly: true`).
- Each `artifacts/*` package is a **leaf** (no declaration emit, `tsc --noEmit` only).
- The root `tsconfig.json` references only `lib/*` packages, never artifacts.
- New shared functionality → create a new `lib/` package; do not duplicate across artifacts.

---

## 2. API Design Rules

### Contract-First

The OpenAPI spec at `lib/api-spec/openapi.yaml` is the **single source of truth** for all API contracts.

**Workflow for any API change:**
1. Edit `lib/api-spec/openapi.yaml`
2. Run `pnpm --filter @workspace/api-spec run codegen`
3. Update the route handler
4. Run `pnpm run typecheck`

**Never:**
- Hand-write types that duplicate OpenAPI schemas
- Edit generated files in `lib/api-client-react/src/generated/` or `lib/api-zod/src/generated/`
- Add routes that are not in the OpenAPI spec

### Route Organisation

- One file per resource: `artifacts/api-server/src/routes/{resource}.ts`
- Validate all inputs with generated Zod schemas (`@workspace/api-zod`)
- Validate all outputs before returning (no leaking internal fields)
- Return consistent error shape: `{ error: string }`

### Logging

- **Never** use `console.log` in server code
- Use `req.log` (Pino) inside route handlers
- Use the `logger` singleton from `lib/logger.ts` in non-request code

---

## 3. Database Conventions

- Schema files live in `lib/db/src/schema/`, one file per table
- Table names: `snake_case` plural (e.g. `scholarship_applications`)
- Column names: `snake_case`
- TypeScript property names: `camelCase` (Drizzle maps these automatically)
- Every table MUST have `createdAt` and `updatedAt` timestamps with timezone
- Foreign key references MUST be declared inline in the schema
- `applicationDeadline` uses `date` type with `mode: "string"` to avoid timezone issues
- `gpa` is stored as `numeric` (Drizzle exposes as `string`); convert to `number` at the API boundary
- After schema changes: `pnpm --filter @workspace/db run push` (dev); migration file for prod

---

## 4. Frontend Component Rules

- One component per file, PascalCase filename: `DeadlineReminderBanner.tsx`
- Pages live in `artifacts/scholarhub/src/pages/`, one file per route
- Shared UI components go in `artifacts/scholarhub/src/components/`
- shadcn/ui primitives live in `artifacts/scholarhub/src/components/ui/` — do not modify these files
- Custom hooks live in `artifacts/scholarhub/src/hooks/`
- All user-facing strings MUST use `useTranslation()` — add to both `en.ts` and `vi.ts`
- Never hard-code `userId` — always `localStorage.getItem("userId") || "user-1"`

---

## 5. Naming Conventions

| Thing | Convention | Example |
|---|---|---|
| Files (React) | PascalCase | `ScholarshipCard.tsx` |
| Files (utils/hooks) | camelCase | `useReminder.ts` |
| DB tables | snake_case plural | `saved_scholarships` |
| DB columns | snake_case | `application_deadline` |
| TS types | PascalCase | `InsertApplication` |
| API operations | camelCase | `listScholarships` |
| CSS variables | kebab-case | `--color-primary` |
| i18n keys | nested camelCase | `dashboard.status.applied` |

---

## 6. API Client Usage Rules

- **Always** use generated hooks from `@workspace/api-client-react` in frontend components
- **Always** pass `queryKey` when using `{ query: { enabled, queryKey } }` — the generated type is strict
- **Never** call `fetch()` or `axios` directly from page components
- Mutation calls use `{ id, data }` shape (not `{ params: { id }, data }`)
- Invalidation pattern: use the hook's `refetch()` or TanStack Query's `queryClient.invalidateQueries`

---

## 7. Security Rules

- **Never** commit `.env` or any file containing real secrets
- Input validation: ALL route handlers MUST call `.safeParse()` on request body and params before touching the DB
- No raw SQL — use Drizzle ORM query builder only
- No `eval()`, `new Function()`, or dynamic `require()`
- CORS is restricted to known origins in production (not `*`)
- Session secret MUST be set via environment variable, never hard-coded

---

## 8. Authentication Model (Current)

ScholarHub currently uses **demo-mode authentication**: `userId = localStorage.getItem("userId") || "user-1"`.

**When real auth is added (Phase 2):**
- Use Replit Auth or Clerk (see skill documentation)
- Replace all `localStorage.getItem("userId")` calls with an `useAuth()` hook
- Add `userId` ownership checks on every mutating route
- Never expose other users' data

---

## 9. Package Management

- Use `pnpm` only — `npm` and `yarn` are blocked
- Add dependencies to the correct package (not the workspace root)
- Runtime server deps → `dependencies`; build/type tools → `devDependencies`
- Static frontend: all deps → `devDependencies`
- If a dep is in the `pnpm-workspace.yaml` catalog, use `"catalog:"` as the version

---

## 10. CI/CD Rules

All PRs must pass:
1. `pnpm run typecheck` — zero type errors
2. Linting (Prettier + ESLint)
3. Build (`pnpm run build`)

No merge is permitted if any check fails. Typecheck is the canonical source of truth over editor/LSP state.
