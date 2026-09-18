# TARIX MASTER

TARIX MASTER is an Uzbek-language History National Certificate preparation SaaS. This repository now contains a scalable monorepo foundation: React/Vite client, Express/Prisma API, PostgreSQL schema, secure cookie authentication, server-side PRO checks, admin question management, exact 45-question publication validation, payment approval workflow, notifications, audit logs, and a Rasch-result storage boundary.

## Architecture

`client` is a responsive, CDN-compatible React/Vite SPA. `server` is a stateless Express API. PostgreSQL is the source of truth; Prisma provides parameterized queries and migrations. Redis is reserved for cache, rate-limit counters, and background work. A future Python Rasch worker can consume submitted attempt events and write validated `RaschResult` records—percentage is never substituted for ability estimation.

The API is designed for horizontal replicas behind a reverse proxy. Keep sessions in signed HTTP-only cookies, terminate TLS at the proxy, use PostgreSQL pooling, cache public catalog endpoints, and move email, Rasch calculation, exports, and media processing to workers.

## Local development

```bash
cp .env.example .env
 docker compose up -d
npm install
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

Client: `http://localhost:5173` API: `http://localhost:4000`.

Production commands:

```bash
npm run build
npm run start
```

## Environment and admin setup

Never commit `.env`. Set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_INITIAL_PIN` in the deployment secret manager. The seed creates the initial `SUPER_ADMIN` and marks it for credential rotation. The email is not returned as a frontend secret and credentials are never exposed by the API. Change the temporary password/PIN before production use.

Set `FRONTEND_URL=https://tarix.master.uz` and `API_URL=https://api.tarix.master.uz` (or the chosen same-origin reverse-proxy path). Configure SMTP variables for verification, password reset, payment, expiry, and announcement messages. Secrets for future Click/Payme/Uzum adapters belong only in the server environment.

## Database

`server/prisma/schema.prisma` includes users/roles, courses, lessons, videos, questions/options, tests, attempts/answers/written evaluation, results/Rasch results, plans/subscriptions/payments, bookmarks, achievements, study plans, notifications, AI conversations, audit logs, and settings. Run `npm run db:migrate` for a migration and `npm run db:seed` for plans/admin.

Questions are database records, not React data. Admin APIs paginate questions and validate all question types. Mock publication enforces positions 1–32 `SINGLE_CHOICE`, 33–35 `MATCHING_THREE_OF_FIVE`, and 36–45 `WRITTEN_AB`; publication is rejected unless there are exactly 45 questions. Written scores remain pending until teacher/admin review.

## Payments and PRO

Plans are database-configurable and seeded at 10,000 UZS/1 day and 50,000 UZS/30 days. Payment requests are PENDING until an admin approves them; approval runs a transaction that updates payment status, activates subscription, calculates expiry, and creates a notification. Every PRO decision must be made from the server-side subscription query. Provider integrations should implement a common adapter (`createPayment`, `verifyWebhook`, `refund`) and official signed webhooks; no fake provider is included.

## Security

Helmet, CORS allow-listing, signed HTTP-only cookies, bcrypt password hashing, rate limits, Zod validation, role checks, Prisma parameterization, bounded JSON payloads, audit logging, and generic production errors are included. Add CSRF tokens if deploying cross-site cookie flows, object-storage signed uploads for receipts, antivirus/content checks, centralized logs, and a WAF in production. Do not expose shell access or secrets in admin UI.

## Domain/deployment

Create an A/AAAA or CNAME record for `tarix.master.uz` to the frontend/reverse proxy and an API record if separate. Terminate HTTPS with a managed certificate. Proxy `/api` to the API service, serve the client static build through a CDN, and use a managed PostgreSQL/Redis service. Set secure cookies only behind HTTPS. Add `sitemap.xml`, `robots.txt`, and the canonical metadata in `client/index.html` before launch.

Use at least two stateless API replicas, PostgreSQL connection pooling, indexed pagination, Redis caching for published catalogs, compressed responses, object storage/CDN for videos, and a queue for mail, exports, and Rasch jobs. Monitor p95 latency, error rates, database pool saturation, Redis health, queue depth, active attempts, and payment events.

## Backups and operations

Use managed PostgreSQL point-in-time recovery plus daily encrypted logical backups retained according to policy. A typical backup is `pg_dump --format=custom "$DATABASE_URL" > backup.dump`; restore only in a controlled environment and test recovery monthly. Admin system health should expose status/uptime and backup metadata, never arbitrary database commands.

## Next production integrations

The current foundation deliberately keeps email delivery, AI provider calls, media storage, CSV import/export, background workers, WebSocket/SSE announcements, and the complete Rasch numerical estimator behind clear server boundaries. Implement these as authenticated, audited modules—not browser/localStorage features. Before launch, add integration tests for registration, reset/verification, the complete 45-question attempt lifecycle, written scoring, payment approval/idempotency, role boundaries, and subscription expiry.
