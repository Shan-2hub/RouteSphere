import { q, pool } from './db.js';
const schema = `
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE IF NOT EXISTS users (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
 password_hash TEXT NOT NULL, role TEXT NOT NULL CHECK(role IN ('fleet_admin','dispatcher','driver','warehouse_operator','customer')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS refresh_tokens (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 token_hash TEXT NOT NULL UNIQUE, expires_at TIMESTAMPTZ NOT NULL, revoked_at TIMESTAMPTZ, created_at TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE IF NOT EXISTS drivers (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name TEXT NOT NULL, phone TEXT, license_number TEXT UNIQUE,
 status TEXT NOT NULL DEFAULT 'available' CHECK(status IN ('available','on_route','off_duty')), created_at TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE IF NOT EXISTS vehicles (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), registration TEXT NOT NULL UNIQUE, type TEXT NOT NULL,
 capacity_kg NUMERIC NOT NULL CHECK(capacity_kg > 0), status TEXT NOT NULL DEFAULT 'available' CHECK(status IN ('available','assigned','maintenance')),
 last_service_date DATE, created_at TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE IF NOT EXISTS shipments (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), tracking_code TEXT NOT NULL UNIQUE,
 customer_name TEXT NOT NULL, customer_email TEXT, origin TEXT NOT NULL, destination TEXT NOT NULL,
 weight_kg NUMERIC NOT NULL CHECK(weight_kg > 0), status TEXT NOT NULL DEFAULT 'created'
 CHECK(status IN ('created','allocated','picked_up','in_transit','out_for_delivery','delivered','failed','cancelled')),
 priority TEXT NOT NULL DEFAULT 'standard' CHECK(priority IN ('standard','express','urgent')),
 driver_id UUID REFERENCES drivers(id), vehicle_id UUID REFERENCES vehicles(id),
 expected_delivery TIMESTAMPTZ, created_by UUID REFERENCES users(id), created_at TIMESTAMPTZ DEFAULT now(), updated_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS shipments_status_idx ON shipments(status);
CREATE INDEX IF NOT EXISTS shipments_created_idx ON shipments(created_at DESC);
CREATE TABLE IF NOT EXISTS gps_events (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), event_key TEXT NOT NULL UNIQUE,
 shipment_id UUID NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
 latitude DOUBLE PRECISION NOT NULL CHECK(latitude BETWEEN -90 AND 90),
 longitude DOUBLE PRECISION NOT NULL CHECK(longitude BETWEEN -180 AND 180),
 recorded_at TIMESTAMPTZ NOT NULL, received_at TIMESTAMPTZ DEFAULT now(), source TEXT NOT NULL DEFAULT 'simulator'
);
CREATE INDEX IF NOT EXISTS gps_ship_time_idx ON gps_events(shipment_id, recorded_at DESC);
CREATE TABLE IF NOT EXISTS latest_positions (
 shipment_id UUID PRIMARY KEY REFERENCES shipments(id) ON DELETE CASCADE,
 latitude DOUBLE PRECISION NOT NULL, longitude DOUBLE PRECISION NOT NULL, recorded_at TIMESTAMPTZ NOT NULL,
 event_id UUID REFERENCES gps_events(id)
);
CREATE TABLE IF NOT EXISTS delivery_proofs (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), shipment_id UUID NOT NULL REFERENCES shipments(id),
 received_by TEXT NOT NULL, notes TEXT, photo_reference TEXT, delivered_at TIMESTAMPTZ DEFAULT now(), created_by UUID REFERENCES users(id)
);
CREATE TABLE IF NOT EXISTS maintenance (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), vehicle_id UUID NOT NULL REFERENCES vehicles(id),
 description TEXT NOT NULL, scheduled_at TIMESTAMPTZ NOT NULL, completed_at TIMESTAMPTZ, cost NUMERIC CHECK(cost >= 0),
 status TEXT NOT NULL DEFAULT 'scheduled' CHECK(status IN ('scheduled','in_progress','completed'))
);
CREATE TABLE IF NOT EXISTS notifications (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), shipment_id UUID REFERENCES shipments(id), channel TEXT NOT NULL,
 recipient TEXT NOT NULL, message TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'queued',
 created_at TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE IF NOT EXISTS approvals (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), requested_by UUID NOT NULL REFERENCES users(id),
 action_type TEXT NOT NULL, payload JSONB NOT NULL, status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
 reviewed_by UUID REFERENCES users(id), reviewed_at TIMESTAMPTZ, idempotency_key TEXT NOT NULL UNIQUE, created_at TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE IF NOT EXISTS audit_events (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), actor_id UUID REFERENCES users(id), action TEXT NOT NULL,
 entity_type TEXT NOT NULL, entity_id TEXT, metadata JSONB NOT NULL DEFAULT '{}', created_at TIMESTAMPTZ DEFAULT now()
);
`;
try { await q('CREATE SCHEMA IF NOT EXISTS routesphere'); await q(schema); console.log('RouteSphere schema migrated'); }
finally { await pool.end(); }
