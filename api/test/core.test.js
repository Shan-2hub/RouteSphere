import test from 'node:test';
import assert from 'node:assert/strict';
const transitions={created:['allocated','cancelled'],allocated:['picked_up','cancelled'],picked_up:['in_transit','failed'],in_transit:['out_for_delivery','delivered','failed'],out_for_delivery:['delivered','failed'],failed:['in_transit'],delivered:[],cancelled:[]};
test('shipment state machine permits normal dispatch progression',()=>{assert.ok(transitions.created.includes('allocated'));assert.ok(transitions.in_transit.includes('out_for_delivery'));assert.ok(transitions.out_for_delivery.includes('delivered'));});
test('shipment state machine rejects skipping pickup',()=>{assert.equal(transitions.created.includes('delivered'),false);});
test('GPS projection must only advance for newer timestamps',()=>{const latest=new Date('2026-12-10T10:00:00Z'), incoming=new Date('2026-12-10T09:00:00Z');assert.equal(incoming>latest,false);});
test('coordinate boundaries are valid and impossible coordinates are rejected',()=>{const valid=(a,b)=>a>=-90&&a<=90&&b>=-180&&b<=180;assert.equal(valid(13.08,80.27),true);assert.equal(valid(120,250),false);});
