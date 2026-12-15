'use strict';
const assert=require('node:assert/strict');
const {vegasClock,parseTime,classify,matchesTime}=require('../assets/shows-tonight.js');
assert.equal(parseTime('12 AM'),0);assert.equal(parseTime('12 PM'),720);assert.equal(parseTime('7:30 PM'),1170);assert.equal(parseTime('TBD'),null);
const now=new Date('2026-12-12T05:30:00Z');
const today=vegasClock(now,0),tomorrow=vegasClock(now,1);
assert.equal(today.weekday,'Friday');assert.equal(today.minute,1290);assert.equal(tomorrow.weekday,'Saturday');assert.equal(tomorrow.minute,-1);
assert.equal(vegasClock(new Date('2027-03-14T10:30:00Z'),0).minute,210);
const regular={verification:'verified_spotlight',spotlight:{schedule_variable:false,schedule_days:{Friday:['7 PM','11 PM'],Saturday:['6 PM']}}};
assert.deepEqual(classify(regular,today).times.map(t=>t.label),['7 PM','11 PM']);
assert.deepEqual(classify(regular,tomorrow).times.map(t=>t.label),['6 PM']);
assert.equal(classify({...regular,price_source:'Sin City Seats'},today).kind,'uncertain');
assert.equal(classify({...regular,spotlight:{...regular.spotlight,schedule_variable:true}},today).kind,'uncertain');
assert.equal(classify({...regular,spotlight:{schedule_variable:false,schedule_days:{Friday:['TBD']}}},today).kind,'uncertain');
assert.equal(matchesTime({minute:1260},'evening'),false);assert.equal(matchesTime({minute:1260},'late'),true);
console.log('Tonight schedule tests passed.');

// Exhaustive date-specific schedules override weekly recurrence in both Tonight components.
const {explicitTimes,vegasDate}=require('../assets/tonight-strip.js');
const finale=require('../data/show-database.json').records.find(r=>r.slug==='rupauls-drag-race-live');
for(let n=14;n<=31;n++){
 const key='2026-12-'+n;
 const clock=vegasClock(new Date(key+'T20:00:00Z'),0);
 const stripClock=vegasDate(new Date(key+'T20:00:00Z'));
 const expected=n===14||n>=26?['9:30 PM']:[];
 assert.equal(clock.dateKey,key);assert.equal(stripClock.dateKey,key);
 assert.deepEqual(classify(finale,clock).times.map(t=>t.label),expected);
 assert.deepEqual(explicitTimes(finale,stripClock.dateKey),expected);
}
const midnight=new Date('2027-01-01T08:01:00Z');
assert.deepEqual(classify(finale,vegasClock(midnight,0)).times,[]);
assert.deepEqual(explicitTimes(finale,vegasDate(midnight).dateKey),[]);
assert.deepEqual(classify(finale,vegasClock(new Date('2026-12-31T23:00:00Z'),1)).times,[]);
assert.deepEqual(classify(finale,vegasClock(new Date('2026-12-26T07:59:00Z'),0)).times,[]);
assert.equal(vegasDate(new Date('2026-12-26T07:59:00Z')).dateKey,'2026-12-25');
assert.equal(explicitTimes(regular,today.dateKey),null);
console.log('Finale date overrides and Vegas midnight tests passed.');

// Holiday overrides fall back to the weekly schedule on unlisted dates.
const records=require('../data/show-database.json').records;
const rouge=records.find(r=>r.slug==='rouge'),vegas=records.find(r=>r.slug==='vegas-the-show'),mind=records.find(r=>r.slug==='mind2mind');
for(const day of [23,25,26,27]){const date=new Date('2026-12-'+day+'T20:00:00Z');assert.deepEqual(classify(rouge,vegasClock(date,0)).times.map(t=>t.label),['8:30 PM','10:30 PM']);assert.deepEqual(explicitTimes(rouge,vegasDate(date).dateKey),['8:30 PM','10:30 PM']);}
assert.deepEqual(classify(rouge,vegasClock(new Date('2026-12-22T20:00:00Z'),0)).times.map(t=>t.label),['9 PM']);
assert.deepEqual(classify(rouge,vegasClock(new Date('2026-12-31T20:00:00Z'),0)).times,[]);
assert.deepEqual(classify(vegas,vegasClock(new Date('2026-12-25T20:00:00Z'),0)).times.map(t=>t.label),['7 PM']);
assert.deepEqual(classify(mind,vegasClock(new Date('2027-02-02T20:00:00Z'),0)).times.map(t=>t.label),['8 PM']);
assert.deepEqual(classify(mind,vegasClock(new Date('2027-02-05T20:00:00Z'),0)).times,[]);
console.log('Holiday exceptions and residency end-date tests passed.');
