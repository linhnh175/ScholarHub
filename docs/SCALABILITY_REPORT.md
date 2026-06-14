# Scalability Report

## Current Architecture Limits

ScholarHub MVP is a single-instance monolith (one API server, one frontend build, one PostgreSQL instance). This is appropriate for the current stage but has predictable scaling ceilings.

---

## Expected Bottlenecks

### 1. Database — N+1 Queries

The most critical performance issue in the current codebase.

Every `enrichScholarship()` call in `applications.ts`, `saved.ts`, and other routes performs **3 additional SELECT queries** (country, university, category) per scholarship. For a list of 20 applications, this is 60 extra round-trips.

```typescript
// Current: 3 queries per scholarship (N+1)
async function enrichScholarship(s) {
  const [country] = await db.select().from(countriesTable).where(...)
  const [university] = await db.select().from(universitiesTable).where(...)
  const [category] = await db.select().from(categoriesTable).where(...)
}
```

**Fix:** Replace with a single JOIN query using Drizzle's `.leftJoin()`.

### 2. Stats Queries

`GET /api/admin/stats` and `GET /api/stats` run multiple `COUNT(*)` queries on every request. At 10k+ rows these become slow.

**Fix:** Materialized view refreshed every 15 minutes.

### 3. Scholarship Search

Current full-text search uses `ILIKE '%query%'` which cannot use B-tree indexes and requires a full table scan.

**Fix at 5k scholarships:** PostgreSQL `tsvector` GIN index.  
**Fix at 50k scholarships:** Meilisearch or Typesense as a dedicated search service.

### 4. No Connection Pooling

The API server creates a direct connection pool. At high concurrency, PostgreSQL's connection limit (typically 100) becomes a bottleneck.

**Fix:** Add PgBouncer in transaction mode, or use a managed service with built-in pooling (Neon, Supabase).

### 5. No Caching Layer

Every request hits the database. Popular pages (home, featured scholarships) serve identical data to all users but recompute on every request.

**Fix:** Add Redis (or Upstash) with a 5-minute TTL for read-heavy endpoints.

---

## Scaling Tiers

### 1,000 MAU
- Current architecture handles this comfortably
- Recommended: Add the database indexes from `DATABASE_SCHEMA.md`
- Recommended: Replace N+1 enrichment with JOIN queries

### 10,000 MAU
- Add PgBouncer connection pooling
- Add Redis cache for featured/stats endpoints (5–15 min TTL)
- Replace `ILIKE` search with PostgreSQL `tsvector`
- Add CDN (Cloudflare) in front of the static frontend build
- Estimated PostgreSQL size: ~500 MB

### 100,000 MAU
- Horizontal scaling of the API server (at least 2 replicas behind a load balancer)
- Read replica for search-heavy and reporting queries
- Migrate full-text search to Meilisearch
- Separate the crawler/ingestion pipeline from the request-serving API
- Consider splitting the monorepo into independent microservices: `scholarships-api`, `user-api`, `search-api`
- Estimated PostgreSQL size: ~5 GB; consider partitioning `scholarships` by country

---

## Infrastructure Recommendations

| Component | Development | Production (10k MAU) | Production (100k MAU) |
|---|---|---|---|
| API server | Single process | 2× replicas | 4–8× replicas, auto-scale |
| Database | Shared PG | Managed PG (Neon/Supabase) | Managed PG + read replica |
| Connection pool | Direct | PgBouncer | PgBouncer cluster |
| Search | ILIKE | tsvector | Meilisearch |
| Cache | None | Redis (Upstash) | Redis cluster |
| CDN | None | Cloudflare | Cloudflare |
| Media | External URLs | R2/S3 | R2/S3 + CDN |
| Monitoring | Pino logs | Pino + Sentry | Datadog / Grafana |

---

## Frontend Performance

- **Bundle size**: Not measured yet. Vite code-splits by route automatically.
- **Images**: Currently external URLs — no optimization. Add Cloudflare Image Resizing in production.
- **Largest page**: Dashboard — loads TanStack Query data sequentially. Consider parallel prefetching.
- **Lighthouse score**: Not audited yet. Target: Performance ≥ 90, Accessibility ≥ 95.
