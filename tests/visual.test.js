
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {visualAudit} from '../src/render.js';
import {places} from '../src/world.js';
test('all twelve locations have finite procedural geometry and distinct art profiles',()=>{let a=visualAudit();assert.equal(a.valid,true);assert.equal(a.rooms.length,12);assert.deepEqual(a.profiles,places.map(p=>p.id));assert.ok(a.worldTriangles>10000&&a.worldTriangles<150000);assert.ok(a.rooms.every(r=>r.triangles>100&&r.triangles<8000));assert.ok(new Set(a.rooms.map(r=>r.triangles)).size>3);});
test('directional light illuminates forward rather than backward',()=>{const a=visualAudit();assert.ok(a.beam[0]>0);assert.equal(a.beam[1],0);});
