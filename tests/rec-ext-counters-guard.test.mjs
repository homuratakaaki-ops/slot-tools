import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const statement='d.ext?.counters?.(RecAPI);';

test('rec: counters uses exactly one optional call guard',()=>{
  const html=read('tools/rec/index.html');
  assert.ok(!html.includes('d.ext?.counters(RecAPI)'));
  assert.equal(html.split(statement).length-1,1);
});

test('rec: optional counters is skipped when absent and called once with RecAPI when present',()=>{
  const run=new Function('d','RecAPI',statement);
  const RecAPI={};
  assert.doesNotThrow(()=>run({ext:{onHitStart(){}}},RecAPI));
  assert.doesNotThrow(()=>run({},RecAPI));
  const calls=[];
  const counters=(...args)=>calls.push(args);
  run({ext:{counters}},RecAPI);
  assert.equal(calls.length,1);
  assert.equal(calls[0].length,1);
  assert.equal(calls[0][0],RecAPI);
});
