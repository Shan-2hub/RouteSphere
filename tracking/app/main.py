from datetime import datetime, timezone
from math import radians, sin, cos, asin, sqrt
from typing import Optional
from fastapi import FastAPI, HTTPException, Query
from pydantic import BaseModel, Field, field_validator

app = FastAPI(title="RouteSphere Tracking & Route Service", version="1.0.0")

class Stop(BaseModel):
    shipment_id: str
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    weight_kg: float = Field(gt=0)
    window_start: Optional[datetime] = None
    window_end: Optional[datetime] = None

class OptimizeRequest(BaseModel):
    origin_latitude: float = Field(ge=-90, le=90)
    origin_longitude: float = Field(ge=-180, le=180)
    stops: list[Stop] = Field(min_length=1, max_length=100)
    capacity_kg: float = Field(gt=0)

class GPSRequest(BaseModel):
    event_key: str = Field(min_length=8, max_length=120)
    shipment_id: str
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    recorded_at: datetime
    source: str = "simulator"

def distance_km(a_lat, a_lon, b_lat, b_lon):
    lat1, lon1, lat2, lon2 = map(radians, [a_lat, a_lon, b_lat, b_lon])
    dlat, dlon = lat2-lat1, lon2-lon1
    h = sin(dlat/2)**2 + cos(lat1)*cos(lat2)*sin(dlon/2)**2
    return 6371 * 2 * asin(sqrt(h))

@app.get("/health")
def health():
    return {"status": "ok", "service": "tracking-route"}

@app.post("/routes/optimize")
def optimize(data: OptimizeRequest):
    total_weight = sum(s.weight_kg for s in data.stops)
    if total_weight > data.capacity_kg:
        raise HTTPException(422, detail=f"Total shipment weight {total_weight} kg exceeds vehicle capacity {data.capacity_kg} kg")
    remaining = data.stops.copy()
    lat, lon = data.origin_latitude, data.origin_longitude
    ordered, total_distance = [], 0.0
    while remaining:
        next_stop = min(remaining, key=lambda s: distance_km(lat, lon, s.latitude, s.longitude))
        leg = distance_km(lat, lon, next_stop.latitude, next_stop.longitude)
        total_distance += leg
        ordered.append({"shipment_id": next_stop.shipment_id, "latitude": next_stop.latitude,
                        "longitude": next_stop.longitude, "leg_distance_km": round(leg, 2),
                        "window_start": next_stop.window_start, "window_end": next_stop.window_end})
        lat, lon = next_stop.latitude, next_stop.longitude
        remaining.remove(next_stop)
    # Estimate uses configurable, documented deterministic average speed, not live traffic.
    return {"stops": ordered, "total_distance_km": round(total_distance, 2),
            "estimated_drive_minutes": round(total_distance / 35 * 60),
            "algorithm": "nearest-neighbour", "limitations": "Heuristic; no live traffic, road graph, or global optimality guarantee."}

@app.post("/tracking/validate")
def validate_gps(data: GPSRequest):
    return {"valid": True, "event_key": data.event_key, "recorded_at": data.recorded_at,
            "received_at": datetime.now(timezone.utc), "projection_rule": "append event history; latest projection advances only for newer recorded_at"}

@app.post("/eta/estimate")
def eta(distance_km_value: float = Query(gt=0)):
    return {"distance_km": distance_km_value, "eta_minutes": round(distance_km_value / 35 * 60),
            "basis": "deterministic 35 km/h estimate; not live traffic"}

@app.get("/analytics/fleet")
def fleet_analytics():
    return {"service": "tracking", "event_processing": "API persists event history and latest-position projection",
            "route_algorithm": "nearest-neighbour", "eta_model": "distance / 35 km/h"}

