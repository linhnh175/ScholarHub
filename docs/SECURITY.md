# Security

## Current Security Posture

ScholarHub MVP is in **demo mode** — there is no real authentication. This document describes both the current state and the requirements for a production-grade security posture.

---

## Authentication (Current — Demo Mode)

- `userId` is passed as a query param or request body field
- Any caller can impersonate any `userId`
- **This is intentional for the MVP demo; it MUST be replaced before handling real user data**

### Phase 2 Migration Plan

Replace demo auth with one of:
- **Replit Auth** (OpenID Connect PKCE) — zero-config within Replit
- **Clerk** — managed auth with social logins, email magic links

After migration:
- All mutating routes must verify the authenticated user's ID matches the `userId` in the request
- Route-level ownership checks: `WHERE user_id = req.user.id`
- Admin routes require `role === "admin"` check

---

## Input Validation

All route handlers validate request bodies and URL parameters using **Zod schemas** generated from the OpenAPI spec:

```typescript
const parsed = CreateApplicationBody.safeParse(req.body);
if (!parsed.success) {
  res.status(400).json({ error: parsed.error.message });
  return;
}
```

**Rules:**
- Never access `req.body` fields directly without parsing
- Never pass `req.body` directly to Drizzle `.insert()` or `.set()` — always use `parsed.data`
- URL params are also parsed: `UpdateApplicationParams.safeParse({ id: parseInt(raw, 10) })`

---

## SQL Injection

All database queries use **Drizzle ORM's query builder** — no raw SQL strings are constructed with user input. Drizzle parameterises all queries.

```typescript
// Safe: Drizzle parameterises this
await db.select().from(scholarshipsTable).where(eq(scholarshipsTable.id, id));

// NEVER do this
await db.execute(sql`SELECT * FROM scholarships WHERE id = ${req.params.id}`);
```

---

## Secrets Management

- All secrets are stored in environment variables, never in source code
- `.env` is git-ignored
- `.env.example` contains no real values — only placeholder descriptions
- In production, use the hosting platform's secret manager (Replit Secrets)
- `SESSION_SECRET` must be a random 32-char+ string; rotate if compromised

---

## CORS

Current CORS config allows all origins (`*`) in development. **Before production:**

```typescript
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(",") ?? [],
  credentials: true,
}));
```

Set `ALLOWED_ORIGINS` to your production domain(s).

---

## Rate Limiting (Missing — Required for Production)

No rate limiting is implemented. Before production, add:

```bash
pnpm add --filter @workspace/api-server express-rate-limit
```

Apply globally for API protection and more aggressively on auth and submission endpoints.

---

## OWASP Top 10 Assessment

| Risk | Status | Notes |
|---|---|---|
| A01 Broken Access Control | ⚠️ Critical gap | No auth — any user can read/write any userId's data |
| A02 Cryptographic Failures | ✅ N/A | No passwords stored; SESSION_SECRET via env |
| A03 Injection | ✅ Mitigated | Drizzle ORM parameterises all queries |
| A04 Insecure Design | ⚠️ Partial | Demo auth is by design; needs Phase 2 |
| A05 Security Misconfiguration | ⚠️ Partial | CORS is open; no rate limiting |
| A06 Vulnerable Components | 🔲 Unscanned | Run `pnpm audit` before production |
| A07 Auth & Session Failures | ⚠️ Critical gap | No real sessions |
| A08 Software Integrity Failures | ✅ pnpm lockfile committed | |
| A09 Logging & Monitoring | ✅ Partial | Pino structured logging on API; no alerting yet |
| A10 SSRF | ✅ N/A | No server-side URL fetching |

### Priority Fixes Before Production

1. **Implement real authentication** (Phase 2) — blocks A01 and A07
2. **Add rate limiting** — blocks brute force and scraping
3. **Restrict CORS** to known origins
4. **Run `pnpm audit`** and patch any high/critical vulnerabilities
5. **Add `helmet`** middleware for HTTP security headers

---

## Content Security Policy

Not yet configured. Add via `helmet`:

```typescript
import helmet from "helmet";
app.use(helmet());
```

---

## Data Privacy

- No personal data is stored beyond what the user explicitly provides in their profile
- Email addresses from newsletter subscriptions are not shared
- No third-party analytics or tracking scripts in the current MVP
- Before GDPR-relevant markets: add cookie consent banner and privacy policy page
