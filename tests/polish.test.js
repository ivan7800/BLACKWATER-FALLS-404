
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fresh,exitVehicle,blocked,normalizeDisplay,gamepadEdges,simulationSteps} from '../src/world.js';
test('simulation subdivides elapsed time and caps runaway catch-up',()=>{assert.deepEqual(simulationSteps(0),[]);assert.deepEqual(simulationSteps(NaN),[]);assert.deepEqual(simulationSteps(-1),[]);for(const n of [.016,.08,.19,4]){const steps=simulationSteps(n);assert.ok(steps.every(x=>x>0&&x<=.05));assert.ok(Math.abs(steps.reduce((a,b)=>a+b,0)-Math.min(n,.2))<1e-8);}});
test('visual preferences preserve valid modes and safe defaults',()=>{assert.deepEqual(normalizeDisplay(null),{quality:'classic',effects:true,mouse:true});assert.deepEqual(normalizeDisplay({quality:'bad',effects:false,mouse:false}),{quality:'classic',effects:false,mouse:false});assert.equal(normalizeDisplay({quality:'sharp'}).quality,'sharp');});
test('controller edges fire once and reset on disconnect',()=>{const a=gamepadEdges([],[{pressed:true},{pressed:false}]);assert.deepEqual(a.pressed,[0]);assert.deepEqual(gamepadEdges(a.current,[{pressed:true},{pressed:true}]).pressed,[1]);assert.deepEqual(gamepadEdges(a.current,[]).current,[]);});
test('vehicle exit preserves safe nearby location and does not teleport to old player',()=>{for(const heading of [0,Math.PI/2,Math.PI,4.5]){const s=fresh();s.car={x:0,z:100,heading};s.driving=true;assert.equal(exitVehicle(s),true);assert.equal(s.driving,false);assert.equal(blocked(s.player.x,s.player.z),false);assert.ok(Math.hypot(s.player.x-s.car.x,s.player.z-s.car.z)<8);}});
