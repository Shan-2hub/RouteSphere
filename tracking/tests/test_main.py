from fastapi.testclient import TestClient
from app.main import app
client = TestClient(app)
def test_health():
    assert client.get('/health').json()['status'] == 'ok'
def test_route_capacity():
    r=client.post('/routes/optimize',json={'origin_latitude':13.08,'origin_longitude':80.27,'capacity_kg':10,'stops':[{'shipment_id':'s1','latitude':13.1,'longitude':80.3,'weight_kg':5}]})
    assert r.status_code==200 and r.json()['stops'][0]['shipment_id']=='s1'
def test_capacity_rejected():
    r=client.post('/routes/optimize',json={'origin_latitude':13.08,'origin_longitude':80.27,'capacity_kg':1,'stops':[{'shipment_id':'s1','latitude':13.1,'longitude':80.3,'weight_kg':5}]})
    assert r.status_code==422
def test_invalid_coordinate():
    r=client.post('/routes/optimize',json={'origin_latitude':120,'origin_longitude':80,'capacity_kg':10,'stops':[{'shipment_id':'s1','latitude':13.1,'longitude':80.3,'weight_kg':5}]})
    assert r.status_code==422
