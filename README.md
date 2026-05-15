# SOMET ERP

Modern workflow-first ERP for SOMET, built with Next.js App Router, TypeScript, Tailwind CSS, Supabase Auth/Postgres/Storage, Server Actions, and Route Handlers.

## Setup

1. Copy `.env.example` to `.env`.
2. Fill Supabase project values.
3. Run database migrations from `supabase/migrations` in order.
4. Install dependencies with `npm.cmd install`.
5. Run `npm.cmd run setup:storage`.
6. Set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_FULL_NAME` in `.env`.
7. Run `npm.cmd run bootstrap:admin`.
8. Start locally with `npm.cmd run dev`.
9. Open `http://127.0.0.1:3000/login`.

## Architecture

- `src/app`: routes, layouts, route handlers, and server actions.
- `src/modules`: feature-specific screens and orchestration.
- `src/services`: server-side business rules.
- `src/repositories`: database access wrappers.
- `src/server`: Supabase, auth, and RBAC utilities.
- `src/components`: reusable enterprise UI components.
- `src/validations`: Zod schemas.

Legacy public tables are preserved. New normalized v2 tables are prefixed with `erp_`.

## Verification

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd run verify:supabase
npx.cmd opennextjs-cloudflare build
```

Manual workflow acceptance is tracked in `docs/acceptance-checklist.md`.

## Deployment

Cloudflare deployment uses OpenNext:

```powershell
npm.cmd run preview
npm.cmd run deploy
```

OpenNext can build on Windows, but the adapter recommends WSL/Linux for runtime preview and CI stability. Configure the same `.env` values in Cloudflare before deploying.
