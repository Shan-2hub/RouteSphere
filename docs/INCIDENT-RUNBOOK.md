# Incident simulation and recovery runbook
1. Capture `/health` for API and tracking service and preserve request IDs from logs.
2. Simulate tracking-service outage by stopping the `tracking` container. Verify core shipment listing and account login still work.
3. Attempt route optimization and record the controlled failure; no shipment record should be mutated.
4. Restore tracking with `docker compose up -d tracking`; recheck `/health` and rerun the route test.
5. Simulate duplicate GPS delivery by submitting the same `event_key` twice. The second request must report duplicate and not create a second event.
6. Submit an older `recorded_at` after a newer event. Verify history is retained while latest position remains at the newer timestamp.
7. Record impact, root cause, recovery, and regression tests in the assessment evidence.
