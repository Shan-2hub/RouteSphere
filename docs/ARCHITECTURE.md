# Architecture and data flow
- Next.js is the presentation layer; it never owns authorization decisions.
- Express is the system-of-record boundary and owns identity, shipment, fleet, GPS event persistence, proof metadata, maintenance and audit.
- PostgreSQL owns durable records. Driver/vehicle assignment uses row locks and a transaction.
- FastAPI owns stateless route sequencing, coordinate validation, deterministic ETA and processing metadata.
- Redis/BullMQ is reserved for retryable asynchronous notifications; the app remains usable when queue service is unavailable.
- AI assistant reads only shipment-status aggregates; it cannot perform writes. Write-like actions are proposals in `approvals`, requiring human review.

## GPS consistency
Every incoming GPS event is appended using a unique `event_key`. A duplicate is ignored. `latest_positions` is advanced only if the incoming `recorded_at` is newer than the projected timestamp. Late/out-of-order events remain in history and cannot move the latest projection backwards.

## ER overview
users 1—N refresh_tokens; users 1—N shipments(created_by); drivers 1—N shipments; vehicles 1—N shipments; shipments 1—N gps_events; shipments 1—1 latest_positions; shipments 1—N delivery_proofs; vehicles 1—N maintenance; shipments 1—N notifications; users 1—N approvals; users 1—N audit_events.

## Security
JWT access tokens; hashed refresh tokens with rotation/revocation; bcrypt password hashes; Zod server validation; RBAC middleware; transactional assignment; idempotency keys; safe errors and request IDs. Configure strong secrets and TLS before shared deployment.
