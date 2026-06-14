# Code Quality Audit

An honest assessment of the ScholarHub codebase as of June 2026. The goal is to identify real technical debt before it becomes a production liability.

---

## Overall Assessment

**Grade: B+**

The codebase is clean, consistently structured, and TypeScript-strict. The contract-first API design is a genuine strength. The main weaknesses are the absence of real authentication, N+1 query patterns, and missing test coverage.

---

## Strengths

### 1. Contract-First API (Excellent)
The OpenAPI spec drives both client hooks and server validation via Orval codegen. This is an unusually disciplined approach for an MVP and eliminates an entire category of type drift bugs.

### 2. TypeScript Coverage (Excellent)
All packages use strict TypeScript with zero `any` escapes (except one intentional cast in `profile.tsx` for the gpa field, which is documented). The full monorepo typechecks cleanly.

### 3. Consistent Route Structure (Good)
Every route file follows the same pattern: parse with Zod, query with Drizzle, return JSON. Easy to review and extend.

### 4. Structured Logging (Good)
Pino is used throughout the API server. `console.log` does not appear in server code.

### 5. Shared Library Architecture (Good)
Cross-cutting concerns (DB schema, API client, Zod schemas) are properly isolated in `lib/` packages with composite TypeScript configs.

---

## Issues & Technical Debt

### Critical

#### C1 — No Authentication
**File**: Every API route  
**Problem**: `userId` is accepted from the request body/query with no verification. Any caller can read or modify any user's data.  
**Fix**: Implement Replit Auth or Clerk (Phase 2). Add ownership checks on all mutating routes.  
**Risk**: High — data isolation is completely broken in production.

---

### High

#### H1 — N+1 Query Pattern in enrichScholarship()
**Files**: `applications.ts`, `saved.ts`, `scholarships.ts`, `profile.ts`  
**Problem**: `enrichScholarship()` is duplicated across 4 route files and makes 3 separate DB round-trips per scholarship.  
**Example**: Listing 20 applications → 60+ extra queries.  
**Fix**: Replace with a single JOIN query. Extract to a shared `lib/db` utility.
```typescript
// Instead of enrichScholarship(), use:
await db.select({...}).from(scholarshipsTable)
  .leftJoin(countriesTable, eq(scholarshipsTable.countryId, countriesTable.id))
  .leftJoin(universitiesTable, ...)
  .leftJoin(categoriesTable, ...);
```

#### H2 — No Test Coverage
**Problem**: Zero unit tests, zero integration tests, zero end-to-end tests.  
**Impact**: Any refactor risks silent regressions. No CI safety net.  
**Fix**: Add Vitest for unit tests (Zod schemas, utility functions) and Supertest for route integration tests. Target 60% coverage before Phase 2 launch.

#### H3 — Application Tracker Has No Uniqueness Constraint
**File**: `lib/db/src/schema/applications.ts`  
**Problem**: A user can add the same scholarship to their tracker multiple times. The UI handles this but the DB does not enforce it.  
**Fix**: Add a unique constraint: `UNIQUE(user_id, scholarship_id)`.

#### H4 — Missing Rate Limiting
**File**: `artifacts/api-server/src/app.ts`  
**Problem**: No rate limiting on any endpoint. The submission form and newsletter endpoint are particularly vulnerable to abuse.  
**Fix**: Add `express-rate-limit` globally (100 req/min) and more strictly on write endpoints (10 req/min).

---

### Medium

#### M1 — enrichScholarship() Duplicated 4 Times
**Problem**: The same helper function is copy-pasted across route files. When the enrichment logic needs to change (e.g. adding a new JOIN), it must be updated in 4 places.  
**Fix**: Extract to `lib/db/src/helpers/enrichScholarship.ts`.

#### M2 — Hardcoded Demo Data Limits
**File**: `artifacts/api-server/src/routes/stats.ts`  
**Problem**: The "students" stat is likely hardcoded or approximated. Needs to be a real COUNT on student_profiles.

#### M3 — Approved Submissions Don't Auto-Create Scholarships
**File**: `artifacts/api-server/src/routes/submissions.ts`  
**Problem**: When an admin approves a submission, it sets `status = "approved"` but does not automatically create a scholarship record. The admin must manually create the scholarship.  
**Fix**: Add a transaction in the approval handler that inserts a row into `scholarships`.

#### M4 — Profile Recommendations Are Rule-Based
**File**: `artifacts/api-server/src/routes/profile.ts`  
**Problem**: The `/recommendations` endpoint uses simple field matching (country, degree level). It is not ML-powered and returns mediocre results for sparse profiles.  
**Fix**: Phase 4 — integrate an embedding-based similarity model.

#### M5 — Reminder Date Stored Twice
**Problem**: Reminders are stored in `localStorage` (client) AND optionally in `applications.reminderDate` (server). These can drift out of sync.  
**Fix**: Pick one source of truth. Either fully client-side (localStorage only) or fully server-side (API only, with background polling). The current dual-storage is confusing.

#### M6 — No Pagination on Admin User List
**File**: `artifacts/api-server/src/routes/admin.ts`  
**Problem**: The admin user list fetches all student profiles with no pagination limit. This will slow down as users grow.

---

### Low

#### L1 — No Error Boundaries in React
**Problem**: An unhandled throw in any page component will crash the entire app.  
**Fix**: Wrap routes in `<ErrorBoundary>` components.

#### L2 — Blog Post Rendering Uses innerHTML
**File**: `artifacts/scholarhub/src/pages/blog-post.tsx`  
**Problem**: Custom Markdown-to-HTML via regex + `dangerouslySetInnerHTML`. Adequate for admin-controlled content but would be XSS-vulnerable if user-submitted content were rendered this way.  
**Fix**: For Phase 2, replace with `react-markdown` + `rehype-sanitize`.

#### L3 — No 404 Handling for Invalid IDs
**Problem**: Navigating to `/scholarships/99999` returns a blank page, not a proper "not found" state with navigation options.

#### L4 — Vite Bundle Not Analysed
**Problem**: Bundle size has not been measured. There may be large unintentional imports (framer-motion, recharts).  
**Fix**: Run `pnpm --filter @workspace/scholarhub exec vite-bundle-visualizer` and code-split heavy routes.

---

## Summary Table

| Severity | Count | Must fix before prod? |
|---|---|---|
| Critical | 1 | Yes |
| High | 4 | Yes (H1 recommended; H2, H3, H4 required) |
| Medium | 6 | H3, H4 yes; others Phase 2 |
| Low | 4 | No — Phase 2+ |

**Minimum viable production checklist:**
- [ ] C1: Implement real authentication
- [ ] H2: Add integration tests for core routes
- [ ] H3: Add unique constraint on applications(user_id, scholarship_id)
- [ ] H4: Add rate limiting middleware
- [ ] Add DB indexes (see `DATABASE_SCHEMA.md`)
- [ ] Restrict CORS to production domain
- [ ] Run `pnpm audit` and resolve critical/high vulnerabilities
