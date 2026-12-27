import test from 'node:test';
import assert from 'node:assert/strict';
import {wallTimeChoices} from '../src/state.ts';
import {utcOffset} from '../src/solar.ts';

const iso=(date:string,zone:string,clock:string)=>wallTimeChoices(date,zone,clock).map(at=>new Date(at).toISOString());
test('Astana winter time is interpreted in the chosen zone, not host time',()=>{
 assert.deepEqual(iso('2026-12-27','Asia/Almaty','09:15'),['2026-12-27T04:15:00.000Z']);
});
test('London spring gap is rejected rather than silently shifted',()=>{
 assert.deepEqual(iso('2026-03-29','Europe/London','01:30'),[]);
 assert.deepEqual(iso('2026-03-29','Europe/London','02:00'),['2026-03-29T01:00:00.000Z']);
});
test('London autumn repeated hour has two chronologically sorted choices',()=>{
 const choices=wallTimeChoices('2026-10-25','Europe/London','01:30');
 assert.deepEqual(choices.map(at=>new Date(at).toISOString()),['2026-10-25T00:30:00.000Z','2026-10-25T01:30:00.000Z']);
 assert.deepEqual(choices.map(at=>utcOffset(at,'Europe/London')),['+01:00','+00:00']);
});
test('Lord Howe half-hour transitions are handled without assuming 60 minutes',()=>{
 assert.deepEqual(iso('2026-04-05','Australia/Lord_Howe','01:45'),['2026-04-04T14:45:00.000Z','2026-04-04T15:15:00.000Z']);
 assert.deepEqual(iso('2026-10-04','Australia/Lord_Howe','02:15'),[]);
});
test('minutes at day boundaries stay within the selected day',()=>{
 assert.deepEqual(iso('2026-12-27','Pacific/Kiritimati','00:00'),['2026-12-26T10:00:00.000Z']);
 assert.deepEqual(iso('2026-12-27','Asia/Kathmandu','23:59'),['2026-12-27T18:14:00.000Z']);
});
test('invalid wall-time values are not interpreted',()=>{
 for(const time of ['','9:15','24:00','12:60','12:00:30','-1:00'])assert.deepEqual(wallTimeChoices('2026-12-27','UTC',time),[]);
});
