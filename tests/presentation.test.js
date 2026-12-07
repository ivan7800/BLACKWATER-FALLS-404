
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fresh,collect,solveDeduction,nextDay,chapters,collectCase} from '../src/world.js';
import {availableEquipment,archiveSummary,dayTimeline,evidenceCode,evidenceType,connectionState} from '../src/presentation.js';
test('equipment catalog reflects canonical evidence and does not change saves',()=>{const s=fresh(),before=JSON.stringify(s);assert.equal(availableEquipment(s).length,4);assert.equal(JSON.stringify(s),before);collect(s,'tape');assert.equal(availableEquipment(s).length,6);assert.ok(availableEquipment(s).some(e=>e.id==='cassette'));});
test('timeline only reflects recorded decisions, never future chapter spoilers',()=>{const s=fresh();assert.deepEqual(dayTimeline(s).map(q=>q.state),['current','locked','locked','locked','locked','locked','locked']);s.ending='broadcast';s.day=2;assert.deepEqual(dayTimeline(s).map(q=>q.state),['done','current','locked','locked','locked','locked','locked']);assert.equal(dayTimeline(s)[6].date,31);});
test('archive counts stay derived from canonical fields and preserve saved state',()=>{const s=fresh(true);collect(s,'tape');s.chapterSolutions[2]=['example'];const before=JSON.stringify(s);assert.equal(archiveSummary(s).clues,1);assert.equal(archiveSummary(s).solutions,1);assert.equal(JSON.stringify(s),before);});
test('evidence identities and connections remain stable',()=>{assert.equal(evidenceCode('receipt2'),'BW / RECEIPT2');assert.equal(evidenceType('tape'),'cassette');assert.equal(evidenceType('negative'),'photo');assert.equal(evidenceType('unknown'),'document');const s=fresh(),rule={id:'time',title:'Hora'};assert.equal(connectionState(s,rule,[]).available,false);s.deductions.push('time');assert.equal(connectionState(s,rule,[1,2]).solved,true);});
