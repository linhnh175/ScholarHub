# Contributing to ScholarHub

Thank you for your interest in contributing. ScholarHub is built contract-first — the OpenAPI spec is the single source of truth. Please read this guide before opening a pull request.

---

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Pull Request Process](#pull-request-process)
- [Commit Messages](#commit-messages)
- [API Changes](#api-changes)
- [Database Changes](#database-changes)
- [Style Guide](#style-guide)

---

## Code of Conduct

This project follows the [Contributor Covenant Code of Conduct](CODE_OF_CONDUCT.md). By participating you agree to uphold it.

---

## Getting Started

1. **Fork** the repository and clone your fork
2. Install dependencies: `pnpm install`
3. Copy environment config: `cp .env.example .env` and fill in `DATABASE_URL`
4. Push the schema: `pnpm --filter @workspace/db run push`
5. Start the API server: `pnpm --filter @workspace/api-server run dev`
6. Start the frontend: `pnpm --filter @workspace/scholarhub run dev`

---

## Development Workflow

```
feature branch → PR → review → merge to main
```

1. Create a branch from `main`: `git checkout -b feat/my-feature`
2. Make your changes
3. Run `pnpm run typecheck` — it must pass with zero errors
4. Push and open a pull request against `main`

---

## Pull Request Process

- Fill in the [PR template](.github/PULL_REQUEST_TEMPLATE.md) completely
- All CI checks must pass (lint, typecheck, build)
- At least one review approval is required before merging
- Keep PRs focused — one feature or fix per PR
- Squash commits on merge

---

## Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add deadline reminder banner to dashboard
fix: correct gpa type cast in profile route
docs: add API documentation for applications endpoint
chore: bump drizzle-orm to 0.44
```

Types: `feat`, `fix`, `docs`, `chore`, `refactor`, `perf`, `test`, `ci`

---

## API Changes

ScholarHub uses a **contract-first** API design. The OpenAPI spec at `lib/api-spec/openapi.yaml` is the single source of truth.

**Never** edit generated files in `lib/api-client-react/src/generated/` or `lib/api-zod/src/generated/` directly.

Required steps for any API change:

1. Edit `lib/api-spec/openapi.yaml`
2. Run `pnpm --filter @workspace/api-spec run codegen`
3. Update the route handler in `artifacts/api-server/src/routes/`
4. Run `pnpm run typecheck` to verify

---

## Database Changes

1. Edit the schema file in `lib/db/src/schema/`
2. Run `pnpm --filter @workspace/db run push` (dev only — applies changes directly)
3. For production: generate and review a migration before applying

**Never** use `drizzle-kit push` against a production database without a migration review.

---

## Style Guide

- **TypeScript**: strict mode, no `any` except where required with a comment
- **Logging**: use `req.log` in route handlers, the `logger` singleton elsewhere — never `console.log`
- **Components**: one component per file, PascalCase filenames
- **API routes**: one file per resource in `artifacts/api-server/src/routes/`
- **Translations**: all user-facing strings go through `useTranslation()` — add keys to both `en.ts` and `vi.ts`
- **Imports**: use `@workspace/*` aliases for cross-package imports, `@/` for within an artifact
