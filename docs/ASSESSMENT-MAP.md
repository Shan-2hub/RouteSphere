# Assessment evidence map (15 mandatory assessments)

| Assessment | Implementation included | Evidence / limitations |
|---|---|---|
| 01 Logistics frontend | Dispatcher dashboard, shipment list, fleet, tracking, route planning screens; auth | Responsive Next.js app; no external map tiles configured |
| 02 Logistics backend APIs | Shipment, fleet, driver, assignment, route, tracking, proof, maintenance APIs | Express routes, Zod validation, role checks |
| 03 Logistics database | Relational schema, constraints, indexes, refresh tokens, GPS history/projection | PostgreSQL migration; run integration tests against local compose |
| 04 Location and role security | JWT, role gates, driver shipment check, customer public tracking code | Resource-level checks are baseline; extend customer ownership mapping before production |
| 05 Python route optimization | Nearest-neighbour sequencing, capacity validation, distance/ETA | Heuristic, no road graph or traffic |
| 06 FastAPI tracking service | GPS validation, route, ETA, fleet analytics endpoints | API persists event history and projection; FastAPI validates/estimates |
| 07 Dispatch/event engine | Transactional driver/vehicle assignment, state machine, idempotent GPS key, approval queue | Delayed detection via dashboard query |
| 08 Integrations | Map/route sandbox, notifications queue wiring, tracking code | No external carrier/map/notification provider configured |
| 09 Docker logistics stack | UI, API, tracking, PostgreSQL, Redis containers with health checks and volume | Compose file; worker queue adapter ready, external notification worker not configured |
| 10 Git collaboration | GitHub workflow and documented branch/review practice | Repository setup and protected-branch rules must be enabled in GitHub |
| 11 CI/CD | GitHub Actions API and Python test jobs | Deployment/image publishing workflow requires hosting secrets and target registry |
| 12 Tracking/dispatch testing | State transition, GPS ordering, coordinate and route capacity tests | Add live DB concurrency tests for full evidence |
| 13 API documentation | Swagger UI, collection, route service OpenAPI | Contracts can be expanded with per-field examples |
| 14 Deployment | Docker production-like stack, health checks, HTTPS when hosted behind TLS proxy | Cloud deployment, DNS, backups, monitoring require provider configuration |
| 15 Incident simulation | Health/logging, provider fallback, idempotency, documented runbook | Perform controlled outage exercise and capture evidence |

AI extensions: authenticated aggregate-data assistant, optional hosted model boundary, deterministic local fallback, bounded proposals and human approval. The AI does not execute consequential actions. Retrieval over tenant/role-filtered document chunks and embeddings is not implemented in this baseline and must not be claimed complete.
