
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {places,roomLayouts,roomSpawn,roomEvidence,roomExit,roomBlocked,moveRoom,cameraPosition,entry,blocked,fresh,loadState} from '../src/world.js';
test('all twelve locations have a traversable central aisle',()=>{for(const p of places){assert.ok(roomLayouts[p.id]);for(let z=-5.5;z<=7.7;z+=.2)assert.equal(roomBlocked(p.id,0,z),false,p.id);assert.equal(roomBlocked(p.id,roomEvidence.x,roomEvidence.z),false);assert.equal(roomBlocked(p.id,roomExit.x,roomExit.z),false);}});
test('room collision rejects furniture, walls and unknown rooms',()=>{for(const p of places){for(const [x,z] of roomLayouts[p.id])assert.equal(roomBlocked(p.id,x,z),true);assert.equal(roomBlocked(p.id,7,0),true);assert.equal(roomBlocked(p.id,0,9),true);}assert.equal(roomBlocked('unknown',0,0),true);});
test('room movement and exit stay in bounds',()=>{for(const p of places){let q=roomSpawn();for(let i=0;i<60;i++)moveRoom(p.id,q,0,-.2);assert.ok(Math.abs(q.z-roomEvidence.z)<.01);for(let i=0;i<90;i++)moveRoom(p.id,q,0,.2);assert.ok(q.z<=8.45);}});
test('camera stops before wall or exterior obstacle',()=>{for(const site of places){let q={...entry(site),heading:Math.PI};let c=cameraPosition(q,false);assert.equal(blocked(c[0],c[2],.22),false);let i=cameraPosition(roomSpawn(),false,site.id);assert.equal(roomBlocked(site.id,i[0],i[2],.22),false);}});
test('RC1 save version and exterior coordinates remain compatible',()=>{let s=fresh();s.interior='motel';assert.deepEqual(loadState(JSON.stringify(s)),fresh());});
