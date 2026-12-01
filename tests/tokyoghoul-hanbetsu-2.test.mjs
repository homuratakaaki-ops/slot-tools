import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import '../js/play-stats.js';
const stats=globalThis.PlayStats;
const html=fs.readFileSync(new URL('../tools/rec/index.html',import.meta.url),'utf8');
// Evaluate only the literal machine definitions, never the application or storage.
const start=html.indexOf('const MACHINES='),defsEnd=html.indexOf('\n};',start)+3;
const def=vm.runInNewContext(html.slice(start,defsEnd)+';MACHINES.tokyoghoul');
const s=(events=[],realG=0,setup={})=>({machineId:'tokyoghoul',startAt:'2026-12-02T00:00:00Z',startRealG:0,realG,events,setup});
const hit=(realG,trig='レア役',extra={})=>({type:'hitStart',hit:'レミニセンス',trig,realG,lcdG:realG,...extra});
const end=(name='AT',extra={})=>({type:'hitEnd',hit:name,mode:'normal',...extra});
test('aggregate two sessions by counts, without mutation or cross-session trials',()=>{
  const rows=[s([hit(50,'精神世界中の弱🍒'),end('レミニセンス',{result:'成功'}),{type:'extra',extra:'精神世界',sel:{key:'g13'}}]),s([{...hit(150),hit:'大喰いの利世'},{type:'extra',extra:'精神世界',sel:{kind:'weakCherryMiss'}},{type:'extra',extra:'精神世界',sel:{key:'g33'}}])];
  const before=JSON.stringify(rows),r=stats.tgHanbetsu(rows,def);assert.equal(r.sessions,2);assert.deepEqual(r.counts,{cz:1,upperCz:1,at:0});assert.deepEqual(r.rates.weakCherryCz,{win:1,reach:2,recorded:true});assert.deepEqual(r.rates.spirit33,{win:1,reach:2,recorded:true});assert.equal(JSON.stringify(rows),before);
  assert.equal(stats.tgHanbetsu([s([end()],34),s([hit(20,'引き戻し',{hit:'AT'})])],def).rates.atReturn.reach,0);
});
test('return boundary 34 excluded / 35 failure, next hit and handoff',()=>{
  for(const [g,n] of [[34,0],[35,1]])assert.equal(stats.tgHanbetsu([s([end()],g)],def).rates.atReturn.reach,n);
  assert.deepEqual(stats.tgHanbetsu([s([end(),hit(20,'引き戻し',{hit:'AT'})])],def).rates.atReturn,{win:1,reach:1,recorded:true});
  const e=[end('AT',{op:1}),hit(0,'エンディング後',{hit:'有馬ジャッジメント',op:1}),end('有馬ジャッジメント',{result:'失敗'})];
  assert.equal(stats.tgHanbetsu([s(e,40)],def).rates.atReturn.reach,0);
});
test('100G boundaries and unfinished segments',()=>{
  for(const [g,win] of [[100,1],[101,0]]){const r=stats.tgHanbetsu([s([hit(g)])],def).rates.cz100;assert.equal(r.win,win);assert.equal(r.reach,1)}
  for(const [g,n] of [[100,0],[101,1]])assert.equal(stats.tgHanbetsu([s([],g)],def).rates.cz100.reach,n);
  assert.equal(stats.tgHanbetsu([{...s([],120),startRealG:110}],def).rates.cz100.reach,0);
  const r=stats.tgHanbetsu([s([hit(112,'規定G数',{kiteiG:100}),end('レミニセンス'),hit(80),end('レミニセンス'),hit(150)])],def).rates.cz100;
  assert.deepEqual(r,{win:2,reach:3,winFixed:1,reachFixed:1,recorded:true});
});
test('exclude reset segments including no-hit reset interval',()=>{
  for(const seatState of ['resetConfirmed','resetGuess','resetNoAt']){
    const r=stats.tgHanbetsu([s([hit(100,'規定G数',{kiteiG:100}),end('レミニセンス'),hit(200,'規定G数',{kiteiG:200})],200,{seatState})],def);assert.equal(r.rates.cz100.reach,0);
    assert.equal(stats.tgHanbetsu([s([],120,{seatState})],def).rates.cz100.reach,0);
  }
});
test('checker shape matches DEF and excludes rec-only choices',()=>{
  const sandbox={window:{}};vm.runInNewContext(fs.readFileSync(new URL('../checker-data/tokyo_ghoul.js',import.meta.url),'utf8'),sandbox);
  const r=stats.tgHanbetsu([s([end('AT',{keys:{trophy:'black',screen:'rize'}}),{type:'extra',extra:'獲得枚数示唆',sel:{key:'o456'}},hit(20,'レア役',{hit:'AT',via:'AT直撃'})])],def),state=stats.tgCheckerState(r),defaults=JSON.parse(JSON.stringify(sandbox.window.CheckerConfigs.tokyo_ghoul.defaults));
  assert.deepEqual(Object.keys(state).sort(),Object.keys(defaults).sort());for(const key of Object.keys(defaults))if(defaults[key]&&typeof defaults[key]==='object')assert.deepEqual(Object.keys(state[key]).sort(),Object.keys(defaults[key]).sort(),key);
  assert.equal(state.screens.rize,1);assert.equal(state.over.o456,1);assert.equal(state.hits.hitDirect,1);assert.equal(Object.hasOwn(state.trophies,'black'),false);
});
test('legacy labels, corrected ED totals and corresponding hit ends',()=>{
  const r=stats.tgHanbetsu([{...s([hit(10),hit(20),end('レミニセンス',{result:'成功',sel:{czCard:'鈴屋什造'}}),end('AT',{sel:{screen:'金木研',trophy:'金'},totalG:1024})]),edRuns:[{counts:{edWhiteW:2,edGold4:1}}]}],def);
  assert.deepEqual(r.czRate['レミニセンス'],{count:2,success:1,failure:0,unknown:1});assert.equal(r.hints.trophies.gold,1);assert.equal(r.hints.czCards.suzuya,1);assert.equal(r.hints.edCards.edWhiteW,2);assert.equal(r.trophyHistory[0].totalG,1024);
});
