# AGENTS.md — Coding Agent Instructions

> Land Development Feasibility/Risk Report Web Service for Landowners.
> Monorepo: Next.js frontend + NestJS backend + shared packages.

## Tech Stack

| Layer        | Technology                                   |
|--------------|----------------------------------------------|
| Frontend     | Next.js (App Router) + TypeScript + Tailwind |
| Backend      | NestJS + TypeScript                          |
| Database     | PostgreSQL + PostGIS (via docker-compose)     |
| Job Queue    | Redis + BullMQ                               |
| File Storage | S3-compatible (local stub for dev)           |
| PDF          | Playwright (HTML-to-PDF)                     |
| Map          | VWorld API + OpenLayers                      |
| Payments     | Toss Payments                                |
| Auth         | Passwordless (email magic link)              |

## Repository Structure

```
/apps/web              # Next.js frontend
/apps/api              # NestJS backend
/packages/shared       # Shared types, utilities, constants
/infra/                # docker-compose.yml (Postgres, Redis)
/docs/                 # Product specs, data model, API spec
/prompts/              # Step-by-step implementation prompts
```

## Build & Run Commands

```bash
# Infrastructure
docker compose -f infra/docker-compose.yml up -d   # Start Postgres + Redis

# Backend (apps/api)
cd apps/api
npm install
npm run build                  # Compile NestJS
npm run start:dev              # Dev server with hot reload
npm run lint                   # ESLint
npm run format                 # Prettier

# Frontend (apps/web)
cd apps/web
npm install
npm run dev                    # Next.js dev server
npm run build                  # Production build
npm run lint                   # ESLint

# Shared packages
cd packages/shared
npm run build
```

## Test Commands

```bash
# Backend — run all tests
cd apps/api
npm test                       # Unit tests (Jest)
npm run test:e2e               # End-to-end tests

# Run a single test file
npx jest path/to/file.spec.ts
npx jest --testPathPattern="case-creation"

# Run a single test by name
npx jest -t "should create a case"

# Frontend — run all tests
cd apps/web
npm test

# Run a single test file
npx jest path/to/file.test.tsx
```

## Code Style Guidelines

### TypeScript

- Strict mode enabled (`"strict": true` in tsconfig.json).
- Prefer `interface` for object shapes exposed in APIs; use `type` for unions/intersections.
- No `any` — use `unknown` and narrow with type guards. If `any` is unavoidable, add `// eslint-disable-next-line` with a comment explaining why.
- All function parameters and return types must be explicitly typed (no implicit `any`).

### Imports & Modules

- ES Modules (`import`/`export`) everywhere — no `require()`.
- Use path aliases: `@shared/` for `packages/shared`, `@/` for app-local src.
- Order imports: (1) node built-ins, (2) external packages, (3) internal aliases, (4) relative. Blank line between groups.
- No circular imports between apps. Cross-app sharing goes through `packages/shared`.

### Naming Conventions

| Element            | Convention            | Example                        |
|--------------------|-----------------------|--------------------------------|
| Files/directories  | kebab-case            | `case-files.service.ts`        |
| Classes            | PascalCase            | `CaseFilesService`             |
| Interfaces         | PascalCase (no `I`)   | `CaseCreateDto`                |
| Functions/methods  | camelCase             | `createCase()`                 |
| Constants          | UPPER_SNAKE_CASE      | `MAX_RETRY_COUNT`              |
| DB tables          | snake_case plural     | `case_files`                   |
| DB columns         | snake_case            | `created_at`                   |
| Enum values (code) | PascalCase            | `ReportStatus.Running`         |
| Env variables      | UPPER_SNAKE_CASE      | `DATABASE_URL`                 |

### Formatting

- ESLint + Prettier enforced. Run `npm run lint` and `npm run format` before committing.
- Max line length: follow Prettier defaults (typically 80-100).
- Use trailing commas in multiline objects/arrays.
- Semicolons required.
- Single quotes for strings.

### Error Handling

- All external API calls MUST have: timeout, retry with backoff, circuit breaker.
- Cache last successful external API result; if a call fails, serve stale data with a "stale" indicator.
- Async jobs (report generation) use max 3 retries tracked via `reports.status` (`queued/running/success/failed`) and `error_message`.
- Payment flows use idempotency keys to prevent duplicate processing.
- All API responses include `request_id` (generated server-side via middleware).
- DB query errors must include `request_id` in log output.
- Never expose internal error details or file paths to clients.

### Logging & Observability

- Use pino (or winston) as the logger — never `console.log` in production code.
- Attach `request_id` to every log entry via middleware.
- Required log events: `case_created`, `file_uploaded`, `external_api_called` (with source/latency/success), `report_job_queued`, `report_job_success`, `report_job_failed`, `report_downloaded`, `consult_requested`.
- Mask personal information (phone, email, name) in all log output.
- Payment/refund/download timestamps must be logged and retained for dispute resolution.

### Security & Privacy

- API keys and secrets: server environment variables ONLY. Never in frontend code or git.
- Sensitive files stored in S3 with presigned URLs — never serve directly.
- Case view links use non-guessable tokens (not sequential IDs in URLs).
- Admin console should have IP restriction or 2FA.
- Collect minimum personal data: name + phone required, email optional.

### Legal Disclaimers

- All reports MUST include "reference only / verification required" disclaimers.
- Reports must auto-include data source attribution and reference dates.
- Never present output as final legal or permit determinations.

## Database Conventions

- All primary keys: UUID.
- All tables include `created_at` (auto), most include `updated_at`.
- Status columns use defined enums — never free-text:
  - Orders: `created | payment_pending | paid | report_generating | report_ready | canceled | refunded`
  - Payments: `ready | done | failed | canceled`
  - Reports: `queued | running | success | failed`
- Separate case status from report status to allow re-generation/retry.
- External API responses cached in `external_snapshots` with payload hash + fetch timestamp.
- Migrations managed via TypeORM or similar — never raw DDL in production.

## API Design Rules

- REST API, documented with OpenAPI/Swagger.
- Public endpoints: `/api/public/...`
- Admin endpoints: `/api/admin/...` (authenticated)
- Health check: `GET /api/health`
- Every request/response carries `request_id`.
- All external API calls happen server-side only.

## PR & Review Checklist

- [ ] No API keys or personal data exposed to frontend
- [ ] External API calls have timeout/retry/cache
- [ ] Report generation is async with retry support
- [ ] request_id tracing works end-to-end
- [ ] Core flows have at least one e2e test
- [ ] Reports include source attribution + disclaimer
- [ ] Small, focused PR — one feature per PR
- [ ] Each feature includes: defined input/output + tests + logging
