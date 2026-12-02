import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import '../js/day-rules.js';
const {matches:m,eventsFor,specialDaysFor}=globalThis.DayRules;
test('five kinds, absent dates, fifth week and leap years',()=>{
  const cases=[
    [{kind:'date',date:'2026-12-05'},['2026-12-05'],['2026-12-06']],
    [{kind:'monthlyDays',days:[11,22]},['2026-02-22','2026-12-11'],['2026-12-12']],
    [{kind:'monthlyDays',days:[31]},['2026-01-31'],['2026-02-28','2026-02-31','2026-04-30']],
    [{kind:'monthlyNthWeekday',n:3,weekday:6},['2026-12-19'],['2026-12-12','2026-12-20']],
    [{kind:'monthlyNthWeekday',n:5,weekday:6},['2026-01-31'],['2026-02-28','2026-02-31']],
    [{kind:'dayDigit',digits:[0]},['2026-12-10','2026-12-20','2026-12-30'],['2026-12-01']],
    [{kind:'yearly',month:7,day:7},['2025-07-07','2026-07-07'],['2026-07-08']],
    [{kind:'yearly',month:2,day:29},['2024-02-29','2000-02-29'],['2025-02-29','1900-02-29']]
  ];
  for(const [rule,yes,no] of cases){for(const date of yes)assert.equal(m(rule,date),true,JSON.stringify({rule,date}));for(const date of no)assert.equal(m(rule,date),false,JSON.stringify({rule,date}))}
});
test('inclusive bounds, either bound alone',()=>{
  const rule={kind:'monthlyDays',days:[1,30],from:'2026-06-01',to:'2026-06-30'};
  for(const [date,want] of [['2026-05-30',false],['2026-06-01',true],['2026-06-30',true],['2026-07-01',false]])assert.equal(m(rule,date),want);
  const {to,...fromOnly}=rule,{from,...toOnly}=rule;assert.ok(m(fromOnly,'2027-01-01'));assert.ok(m(toOnly,'2025-01-01'));
});
test('invalid rules return false without throwing',()=>{
  for(const rule of [null,undefined,0,'date',{}, {kind:'unknown'}, {kind:'monthlyDays',days:[]},{kind:'monthlyDays',days:[1,32]},{kind:'monthlyDays',days:['1']},{kind:'dayDigit',digits:[-1]},{kind:'dayDigit',digits:[10]},{kind:'monthlyNthWeekday',n:6,weekday:0},{kind:'monthlyNthWeekday',n:1,weekday:7},{kind:'yearly',month:2,day:30},{kind:'yearly',month:13,day:1},{kind:'date',date:'2026-02-29'},{kind:'date',date:'2026-12-05',from:'bad'},{kind:'date',date:'2026-12-05',from:'2027-01-01',to:'2026-01-01'}])assert.equal(m(rule,'2026-12-05'),false);
  for(const date of [null,undefined,'2026-1-1','2026-04-31','0000-01-01'])assert.equal(m({kind:'monthlyDays',days:[1]},date),false);
});
test('canonical shop names, no mutation, and named special days',()=>{
  const rule={kind:'date',date:'2026-12-05'},e={id:'e',shop:'旧店名',rule,tags:['t']},s={id:'s',name:'特定日',rule},data={shopEvents:[e],specialDays:[s]},before=JSON.stringify(data),canon=n=>n==='旧店名'?'店A':n;
  assert.deepEqual(eventsFor(data,'店A','2026-12-05',canon),[e]);assert.deepEqual(eventsFor(data,'店B','2026-12-05',canon),[]);assert.deepEqual(specialDaysFor(data,'2026-12-05'),[s]);assert.equal(JSON.stringify(data),before);
});
test('UTC baseline and alternate TZ have identical civil-date results',()=>{
  const script=`import './js/day-rules.js';console.log(JSON.stringify(['2026-12-19','2026-12-18','2024-02-29'].map(d=>[DayRules.matches({kind:'monthlyNthWeekday',n:3,weekday:6},d),DayRules.matches({kind:'yearly',month:2,day:29},d)])))`;
  const run=TZ=>execFileSync(process.execPath,['--input-type=module','-e',script],{cwd:new URL('..',import.meta.url),env:{...process.env,TZ},encoding:'utf8'});
  const utc=run('UTC');assert.equal(utc.trim(),'[[true,false],[false,false],[false,true]]');for(const zone of ['Asia/Tokyo','America/Los_Angeles'])assert.equal(run(zone),utc);
});
