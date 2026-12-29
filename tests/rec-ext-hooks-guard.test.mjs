import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');

test('rec: all ext hook calls use optional call guards',()=>{
  const html=read('tools/rec/index.html');
  const calls=[...html.matchAll(/\bext(?:\?\.|\.)([A-Za-z]+)\s*(\?\.)?\(/g)];
  // 7a5a375 adds a second onCounterEdit path for the calculator.
  assert.equal(calls.length,17);
  for(const call of calls){
    assert.equal(call[2],'?.',call[1]+' must use an optional call guard');
  }
  assert.deepEqual(new Set(calls.map(call=>call[1])),new Set([
    'fix','decorate','counters','button','onCounterEdit','onStep','undoStep',
    'onRare','hitInitial','onHitStart','endInputs','validateEnd','applyEnd',
    'setupUI','onStart'
  ]));
});

test('rec: optional ext button falls back to null',()=>{
  const html=read('tools/rec/index.html');
  assert.ok(html.includes('d.ext.button?.(spec.slice(2),mkb,RecAPI)??null'));
});
