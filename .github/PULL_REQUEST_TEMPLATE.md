## Summary

<!-- One paragraph describing what this PR changes and why. -->

## Type of Change

- [ ] Bug fix (non-breaking change that fixes an issue)
- [ ] New feature (non-breaking change that adds functionality)
- [ ] Breaking change (fix or feature that would cause existing functionality to break)
- [ ] Refactor (no functional change, code quality improvement)
- [ ] Documentation / chore

## Changes Made

<!-- List the specific files/components changed and what was done. -->

- 
- 
- 

## API Changes

- [ ] No API changes
- [ ] Modified existing endpoint (describe below)
- [ ] Added new endpoint (OpenAPI spec updated + codegen run)
- [ ] Removed endpoint

<!-- If API changed, describe: -->

## Database Changes

- [ ] No schema changes
- [ ] Schema changed — `pnpm --filter @workspace/db run push` run locally
- [ ] Migration file created for production

## Testing

- [ ] `pnpm run typecheck` passes with zero errors
- [ ] Manually tested the affected pages/routes
- [ ] Tested in both light and dark mode
- [ ] Tested with both EN and VI language settings

## Screenshots / Recordings

<!-- For UI changes, include before/after screenshots. -->

## Checklist

- [ ] Code follows the conventions in `ARCHITECTURE_RULES.md`
- [ ] All user-facing strings added to both `en.ts` and `vi.ts`
- [ ] No `console.log` in server code (use `req.log` / `logger`)
- [ ] No secrets or `.env` values committed
- [ ] Generated files (`lib/api-client-react/src/generated/`, `lib/api-zod/src/generated/`) not hand-edited
- [ ] PR title follows Conventional Commits format (`feat:`, `fix:`, `docs:`, etc.)
