# RouteSphere
Fleet, shipment, dispatch and real-time delivery tracking platform.

## Stack
Next.js App Router + TypeScript + Tailwind, Express REST API, PostgreSQL, Redis/BullMQ, FastAPI route/tracking service, Docker Compose, OpenAPI and tests.

## Run locally
Prerequisites: Docker Desktop and Node.js 20+ (Python 3.11+ only if running FastAPI outside Docker).

1. Copy `.env.example` to `.env` and set `JWT_SECRET` to a long random secret. The compose file uses the configured local development credentials.
2. Run `docker compose up --build`.
3. Open http://localhost:3210. Register a new account. The first account becomes fleet_admin; subsequent registrations become dispatcher.
4. API docs: http://localhost:4210/api-docs. Tracking service docs: http://localhost:8210/docs.
5. `docker compose exec api npm test`
6. `docker compose exec tracking pytest -q`

Ports are intentionally isolated from other projects: web 3210, API 4210, tracking 8210, PostgreSQL 5540, Redis 6510.

## Core flows
- Sign up / sign in with JWT access token and refresh token rotation.
- Create shipments and assign drivers/vehicles.
- Driver task list and status transitions.
- GPS event ingestion with idempotency and out-of-order event preservation; latest-position projection only advances for newer timestamps.
- Route sequencing via FastAPI nearest-neighbour optimizer with capacity and delivery-window validation.
- Customer tracking by tracking code.
- Proof-of-delivery metadata, maintenance records, notifications, analytics.
- AI logistics assistant endpoint with deterministic local provider fallback; bounded workflow with read-only tools and approval-required write proposal.
- OpenAPI docs, Docker health checks, CI workflow, Postman collection, architecture and assessment map.

## Environment
All credentials and service URLs are environment-configured. Never commit `.env`. The `.env.example` contains development-only defaults and required variable names; replace secrets before deployment.

## Assessment honesty / known limits
The project is an assessment implementation and local demonstration baseline, not a certified production logistics system. Maps, geocoding, notifications and shipping labels use explicit sandbox adapters unless real provider credentials are configured. GPS uses simulated event input. ETA is a deterministic estimate, not a live traffic prediction. The local AI provider is deterministic; hosted model use requires server-side `OPENAI_API_KEY`. Proof-of-delivery stores metadata in PostgreSQL; file object storage is not configured. Redis queue is wired for notification jobs, but external delivery requires a provider adapter. Backups, DNS, cloud monitoring and real device feeds must be configured in the target environment.

## Architecture
Browser -> Next.js -> Express (auth, RBAC, business data) -> PostgreSQL.
Express -> FastAPI (route optimization, GPS processing, ETA and analytics).
Express -> Redis/BullMQ (retryable notification jobs).
FastAPI and AI helper do not own authoritative shipment data; PostgreSQL remains the system of record.

See `docs/` for architecture, data model, assessments and incident runbook.
