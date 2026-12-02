import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import '../js/play-stats.js';
import '../js/defs/tokyoghoul.js';
import '../js/tg-hanbetsu-view.js';
const P=globalThis.PlayStats,def=globalThis.TgHanbetsuView.definition;
const session=(events,seatState='resetConfirmed')=>({startAt:'2026-12-10T00:00:00Z',startRealG:0,realG:0,setup:{seatState},events});
const hit=(hit='レミニセンス',trig='レア役')=>({type:'hitStart',hit,trig,realG:100,lcdG:100});
const end=(hit='レミニセンス',result='失敗',extra={})=>({type:'hitEnd',hit,result,mode:'normal',toG:{realG:0},...extra});
const events=[hit(),end(),hit(),end(),hit(),end('レミニセンス','成功'),hit('AT','レミニセンス'),end('AT','',{sel:{trophy:'金'},totalG:1024}),hit(),end()];
test('segment includes first AT award row, R? and resetNoAt; preserves original result context',()=>{
  for(const state of ['resetConfirmed','resetGuess','resetNoAt']){
    const s=session(events,state),before=JSON.stringify(s),r=P.tgHanbetsu([s],def,{segment:'reset'}),a=P.tgHanbetsu([s],def,{segment:'after'});
    assert.deepEqual(r.counts,{cz:3,upperCz:0,at:1});assert.equal(r.hitHistory.at(-1).hit,'AT');assert.equal(r.czRate['レミニセンス'].success,1);
    assert.deepEqual(a.counts,{cz:1,upperCz:0,at:0});assert.equal(r.trophyHistory.length,0);assert.equal(a.trophyHistory.length,1);
    assert.deepEqual(r.probabilities,{cz:null,upperCz:null,at:null});assert.equal(r.rates.cz100.reach,0);assert.equal(JSON.stringify(s),before);
  }
});
test('kept, unknown and unentered sessions belong entirely to after; no AT reset session remains reset',()=>{
  for(const state of ['keepConfirmed','unknown',undefined]){const s=session(events);s.setup={seatState:state};assert.equal(P.tgHanbetsu([s],def,{segment:'reset'}).counts.cz,0);assert.equal(P.tgHanbetsu([s],def,{segment:'after'}).counts.cz,4)}
  assert.equal(P.tgHanbetsu([session([hit(),end()])],def,{segment:'reset'}).counts.cz,1);
  assert.equal(P.tgHanbetsu([session([hit(),end()])],def,{segment:'after'}).counts.cz,0);
});
test('all and omitted are identical, prefix/API compatibility, definitions match rec',()=>{
  const rows=[session(events),session(events,'keepConfirmed')];assert.deepEqual(P.tgHanbetsu(rows,def,{segment:'all'}),P.tgHanbetsu(rows,def));
  const html=fs.readFileSync(new URL('../tools/rec/index.html',import.meta.url),'utf8'),start=html.indexOf('const MACHINES='),d=vm.runInNewContext(html.slice(start,html.indexOf('\n};',start)+3)+';MACHINES.tokyoghoul',{window:{SlotToolsDefs:globalThis.SlotToolsDefs}});
  assert.deepEqual(JSON.parse(JSON.stringify(P.tgHanbetsu(rows,d))),JSON.parse(JSON.stringify(P.tgHanbetsu(rows,def))));
});
test('trophy bands 999/1000, unseen, unentered, missing total and empty intermediate band',()=>{
  const trophy=(label,g)=>end('AT','',{sel:label?{trophy:label}:{},totalG:g});
  const rows=[session([trophy('銅',999),trophy('金',1000),trophy('なし',1500),trophy('見逃した',1800),trophy(null,1900),trophy('銅',null),trophy('黒',3000)],'keepConfirmed')],before=JSON.stringify(rows),r=P.tgTrophyBands(rows,def);
  assert.equal(r.bands.length,4);assert.deepEqual(r.bands.map(b=>[b.confirmed,b.appeared,b.rate]),[[1,1,1],[2,1,0.5],[0,0,null],[1,1,1]]);assert.equal(r.missing,1);assert.equal(r.bands[1].types.gold,1);assert.equal(JSON.stringify(rows),before);
  assert.equal(P.tgTrophyBands(rows,def,{segment:'reset'}).bands.length,0);
  assert.equal(P.tgTrophyBands([session(events)],def,{segment:'reset'}).bands.length,0);assert.equal(P.tgTrophyBands([session(events)],def,{segment:'after'}).bands[1].confirmed,1);
});
test('ED counts retain corrections and follow their original phase event',()=>{
  const s=session([...events.slice(0,7),{type:'phase',edId:'ed1'},...events.slice(7)]);s.edRuns=[{id:'ed1',counts:{edWhiteW:2}}];
  assert.equal(P.tgHanbetsu([s],def,{segment:'reset'}).hints.edCards.edWhiteW,0);assert.equal(P.tgHanbetsu([s],def,{segment:'after'}).hints.edCards.edWhiteW,2);
});

test('unseen and unentered totals do not extend trophy bands',()=>{
 const rows=[session([end('AT','',{sel:{trophy:'なし'},totalG:1000}),end('AT','',{sel:{trophy:'見逃した'},totalG:9000}),end('AT','',{totalG:12000})])];
 assert.equal(P.tgTrophyBands(rows,def).bands.length,2);
 assert.equal(P.tgTrophyBands([session(rows[0].events.slice(1))],def).bands.length,0);
});
test('edRunsMissing counts records without the field, never empty ED arrays; leaves source untouched',()=>{
 const rows=[session([]),{...session([]),edRuns:[]},{...session([]),edRuns:[{counts:{edWhiteW:2}}]}],before=JSON.stringify(rows);
 for(const segment of ['all','reset','after'])assert.equal(P.tgHanbetsu(rows,def,{segment}).edRunsMissing,1);
 assert.equal(P.tgHanbetsu(rows.slice(1),def).edRunsMissing,0);assert.equal(P.tgHanbetsu([],def).edRunsMissing,0);assert.equal(JSON.stringify(rows),before);
});
