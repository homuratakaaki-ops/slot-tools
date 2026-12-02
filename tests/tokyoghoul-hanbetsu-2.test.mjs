import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import '../js/play-stats.js';
import '../js/defs/tokyoghoul.js';
const stats=globalThis.PlayStats;
const html=fs.readFileSync(new URL('../tools/rec/index.html',import.meta.url),'utf8');
// Evaluate only the literal machine definitions, never the application or storage.
const start=html.indexOf('const MACHINES='),defsEnd=html.indexOf('\n};',start)+3;
const def=vm.runInNewContext(html.slice(start,defsEnd)+';MACHINES.tokyoghoul',{window:{SlotToolsDefs:globalThis.SlotToolsDefs}});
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

test('otherHints uses menu definitions, merges sessions, excludes setting hints and never exports',()=>{
  const menu=def.extras.find(x=>x.type==='menu'&&x.label==='示唆'),extended=structuredClone(def);
  extended.extras.find(x=>x.type==='menu'&&x.label==='示唆').items.push({kind:'future',label:'追加項目',groups:[{key:'v',options:[{k:'futureKey',l:'追加選択肢'}]}]});
  const extra=(kind,key,label)=>({type:'extra',extra:'示唆',sel:{kind,key,label}});
  const events=[extra('eyecatch','ec_kaneki'),extra('inviteG','ivg_dinner'),extra('inviteSet','enjoy'),extra('future','futureKey'),{type:'extra',extra:'アイキャッチ',sel:{v:'金木研',_key_v:'ec_kaneki'}},{type:'extra',extra:'ゲーム数前兆',sel:{v:menu.items.find(x=>x.kind==='zenchouG').groups[0].options[0].l}},extra('unknown','ec_kaneki'),{type:'extra',extra:'無関係',sel:{kind:'eyecatch',key:'ec_kaneki'}}];
  const before=JSON.stringify(events),r=stats.tgHanbetsu([s(events),s([extra('eyecatch',undefined,'金木研')])],extended);
  assert.equal(r.otherHints.find(x=>x.label==='アイキャッチ').counts['金木研'],3);
  assert.equal(r.otherHints.find(x=>x.label==='招待状（規定G数示唆）').counts['今夜のディナーを楽しもう'],1);
  assert.equal(r.otherHints.find(x=>x.label==='追加項目').counts['追加選択肢'],1);
  assert.equal(Object.values(r.otherHints.find(x=>x.label==='ゲーム数前兆').counts)[0],1);
  assert.ok(!r.otherHints.some(x=>x.label==='招待状（設定示唆）'));assert.equal(r.hints.invites.enjoy,1);
  assert.ok(!Object.hasOwn(stats.tgCheckerState(r),'otherHints'));assert.equal(JSON.stringify(events),before);
  assert.ok(stats.tgHanbetsu([],def).otherHints.every(x=>Object.keys(x.counts).length===0));
});

test('probabilities exclude inconsistent sessions but preserve all counts',()=>{
  const good=s([hit(100),end('レミニセンス'),hit(200,'レア役',{hit:'大喰いの利世'}),end('大喰いの利世'),hit(300,'レア役',{hit:'AT'})]);
  const bad={...s([hit(50),end('レミニセンス'),hit(20,'レア役',{hit:'AT'})]),startRealG:100};
  assert.equal(stats.extract({source:'rec',raw:bad,events:bad.events}).normalG,null);
  const before=JSON.stringify([good,bad]),r=stats.tgHanbetsu([good,bad],def);
  assert.deepEqual(r.probabilities,{cz:600,upperCz:600,at:600});assert.equal(r.probabilityExcluded,1);
  assert.deepEqual(r.counts,{cz:2,upperCz:1,at:2});assert.equal(JSON.stringify([good,bad]),before);
  const all=stats.tgHanbetsu([bad],def);assert.deepEqual(all.probabilities,{cz:null,upperCz:null,at:null});assert.equal(all.probabilityExcluded,1);
  for(const rows of [[],[s([],100)]]){const empty=stats.tgHanbetsu(rows,def);assert.deepEqual(empty.probabilities,{cz:null,upperCz:null,at:null});assert.equal(empty.probabilityExcluded,0)}
  const rows=[good,s([hit(50)]),s([],150)],sum=stats.aggregate(rows.map(raw=>({source:'rec',raw,events:raw.events})));
  const valid=stats.tgHanbetsu(rows,def);assert.deepEqual(valid.probabilities,{cz:400,upperCz:800,at:800});
  assert.deepEqual(valid.probabilities,{cz:sum.probabilities['レミニセンス'],upperCz:sum.probabilities['大喰いの利世'],at:sum.probabilities.at});
  const {probabilities,probabilityExcluded,...legacy}=r;assert.deepEqual(stats.tgCheckerState(r),stats.tgCheckerState(legacy));
});

function confirmedFixture(hints){
  const r=stats.tgHanbetsu([],def);
  for(const [group,hint] of hints){
    let o=r.options[group].find(o=>o.h===hint);
    // Only 5/6 denials are absent in the real definitions; exercise them as synthetic inputs.
    if(!o){assert.ok(['設定5否定','設定6否定','設定1以外'].includes(hint));o={k:hint,l:'仮定義 '+hint,h:hint};r.options[group]=[...r.options[group],o]}
    r.hints[group][o.k]=(r.hints[group][o.k]||0)+1;
  }
  return r;
}
const labels=r=>stats.tgConfirmedSettings(r).rows.map(x=>x.hint);
const recorded=[['trophies','設定2以上濃厚'],['over','設定4以上濃厚'],['invites','設定2否定']];
test('2c confirmed 1-6 and no mutation of aggregate/checker state',()=>{
  const cases=[
    [recorded,['設定4以上濃厚'],false],
    [[...recorded,['edCards','設定5否定']],['設定4以上濃厚','設定5否定'],false],
    [[['czCards','偶数設定濃厚'],['over','設定4以上濃厚']],['偶数設定濃厚','設定4以上濃厚'],false],
    [[['over','設定6濃厚'],['edCards','設定6否定']],['設定6濃厚','設定6否定'],true],
    [[['trophies','次回トロフィー出現濃厚']],[],false],
    [[['invites','設定4否定'],['invites','設定2否定'],['screens','設定1否定'],['invites','設定3否定']],['設定1否定','設定2否定','設定3否定','設定4否定'],false]
  ];
  for(const [hints,expected,conflict] of cases){const r=confirmedFixture(hints),before=JSON.stringify(r),checker=stats.tgCheckerState(r);assert.deepEqual(labels(r),expected);assert.equal(stats.tgConfirmedSettings(r).conflict,conflict);assert.equal(JSON.stringify(r),before);assert.deepEqual(stats.tgCheckerState(r),checker)}
});
test('2c minimum cardinality, deterministic equal-range ties, grouping and annotated six',()=>{
  const r=confirmedFixture([['trophies','設定2以上濃厚'],['trophies','設定3以上濃厚'],['screens','設定4以上濃厚'],['over','設定4以上濃厚'],['over','設定4以上濃厚'],['czCards','偶数設定濃厚'],['over','設定6濃厚（993枚獲得時）']]);
  assert.deepEqual(labels(r),['設定6濃厚（993枚獲得時）']);
  r.hints.over.o1000m7=0;assert.deepEqual(labels(r),['設定4以上濃厚','偶数設定濃厚']);
  assert.deepEqual(stats.tgConfirmedSettings(r).rows[0].items,[{label:'金木＆霧嶋',count:1},{label:'456 OVER',count:2}]);
  const ties=confirmedFixture([['screens','設定6濃厚'],['over','設定6濃厚（993枚獲得時）']]);assert.deepEqual(labels(ties),['設定6濃厚']);
  const conflict=confirmedFixture([...recorded,['screens','設定6濃厚'],['edCards','設定6否定']]);assert.equal(stats.tgConfirmedSettings(conflict).rows.length,5);
  const excludes=confirmedFixture([['screens','高設定期待度UP(弱)'],['czCards','モードB以上濃厚'],['invites','設定1以外']]);assert.deepEqual(labels(excludes),[]);
  assert.deepEqual(labels(stats.tgHanbetsu([],def)),[]);
});
