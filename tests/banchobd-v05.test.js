const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const path=require('node:path');
const M=require('../js/banchobd-v05-model.mjs').default;
const original=readFileSync(path.join(__dirname,'fixtures/banchobd-nana-original.txt'),'utf8');
const make=(id,data)=>{const form={...M.fresh(),...data};return {id,form,zones:M.zoneValues(form),createdAt:'2026-12-06T14:00:00.000Z'};};
const at=(id,atRoute='unknown',normalG='',extra={})=>make(id,{event:'at',atRoute,normalG,...extra});
const detail=(...args)=>({...M.emptyDetails(),...args[0]});
const find=(s,r)=>assert.match(s,r);
const no=detail({returnCheck:'no'});
test('v0.5 empty template preserves fixture exactly except the direct-hit breakdown',()=>{
  assert.equal(M.nanaTemplate([]),original.replace('■AT直撃🌈  ▶︎ 0回','■AT直撃🌈  ▶︎ 0回(番番0/特殊0/不明0)'));
});
test('v0.5 direct routes, AT ceiling excluded, return normal games included, AT interval games excluded',()=>{
  const rows=[at(1,'ceiling','100',{atG:'999'}),at(2,'banzone'),at(3,'special'),at(4,'unknown'),make(5,{event:'return',normalG:'30'})];
  const s=M.nanaTemplate(rows);
  find(s,/■AT初当たり▶︎ 4\/130/);
  find(s,/■AT直撃🌈  ▶︎ 3回\(番番1\/特殊1\/不明1\)/);
  find(s,/■AT引き戻し▶︎ 1\/1/);
});
test('v0.5 contradictory return is rejected on create, edit, delete and negative check',()=>{
  const x=at(1,'unknown','100',{atDetails:no}),y=at(2),z=make(3,{event:'return',normalG:'30'});
  const rows=[x,y,z], before=JSON.stringify(rows);
  assert.equal(M.candidateRecords([x],3,z),null);
  assert.equal(M.candidateRecords(rows,2,make(2,{event:'end'})),null);
  assert.equal(M.candidateRecords(rows,2,make(2,{event:'cz',result:'failure'})),null);
  assert.equal(M.candidateRecords(rows,2,null),null);
  assert.equal(M.candidateRecords(rows,2,at(2,'unknown','',{atDetails:no})),null);
  assert.equal(JSON.stringify(rows),before);
  find(M.nanaTemplate(rows),/■AT引き戻し▶︎ 1\/2/);
});
test('v0.5 detail counts differentiate missing results, types and round 1; initial CCC is separate',()=>{
  const d=detail({ccc:'yes',levels:[{level:1,result:'success'},{level:1,result:'failure'},{level:1,result:'pending'},{level:5,result:'pending'}],
    gold:[{charge:'shodo',initial:'yes'},{charge:'shodo',initial:'no'},{charge:'robo',initial:'no'},{charge:'robo',initial:'unknown'}],
    matches:[{round:1,value:'kagami'},{round:2,value:'kagami'},{round:3,value:'strong'},{round:4,value:'unknown'},{round:null,value:'kagami'}],impacts:2});
  const rows=[at(1,'special','',{atDetails:d,endScreen:'lightning'}),at(2,'unknown','',{atDetails:detail({ccc:'no'}),endScreen:'stars'}),make(3,{event:'cz',kind:'ccc',result:'success'}),at(4)];
  const s=M.nanaTemplate(rows);
  for(const regex of [/500枚▶︎ 1\/2/,/ﾚﾍﾞﾙ①▶︎ 1\/2回/,/ﾚﾍﾞﾙ⑤▶︎ 1回/,/書道▶︎ 1\/2・ﾛﾎﾞｺﾝ▶︎ 0\/1/,/■鏡対決選択率▶︎ 1\/2/,/■絶拳ｲﾝﾊﾟｸﾄ▶︎ 2回/,/稲妻.*▶︎ 1回/])find(s,regex);
  assert.equal(M.validDetails(d),true);
  assert.equal(M.validDetails({...d,matches:[...d.matches,{round:2,value:'strong'}]}),false);
  assert.equal(M.validDetails({...d,matches:[{round:0,value:'strong'}]}),false);
});
test('v0.5 v9 point bands, color, voices and cards use only applicable records',()=>{
  const rows=[make(1,{event:'cz',points:'310',context:'usual',color:'red',result:'success',overrides:{100:'pending',200:'skip'}}),
    make(2,{event:'cz',points:'310',context:'reset',color:'red',result:'pending'}),
    make(3,{event:'cz',points:'310',context:'after',kind:'battle',result:'failure',overrides:{300:'miss'}}),
    make(4,{event:'voice',voice:'misao',points:'310'}),make(5,{event:'card',card:'rival',normalGame:'150'})];
  const s=M.nanaTemplate(rows);
  assert.equal(s.split('\n').filter(x=>x.startsWith('200pt'))[0],'200pt▶︎ 0/0 ・300pt▶︎ 1/1');
  assert.equal(s.split('\n').filter(x=>x.startsWith('200pt'))[1],'200pt▶︎ 0/2 ・300pt▶︎ 1/2');
  for(const regex of [/応援するね！ {12}▶ 1回/,/🔴▶︎ 1\/1/,/ﾗｲﾊﾞﾙ▶︎ 1回/,/漢磨きﾊﾞﾄﾙ▶︎ 1回/])find(s,regex);
  const saved=M.encode(rows,null);
  assert.equal(Object.hasOwn(JSON.parse(saved).records[0],'zones'),false);
  const loaded=M.load(saved);
  assert.equal(loaded.error,false);
  assert.equal(M.nanaTemplate(loaded.records),s);
  assert.deepEqual(loaded.records[3].zones,{});
});
test('v0.5 r1 snapshot remains outside the AT-history and malformed data is reported',()=>{
  const raw='{ "counts": {"at":2,"returnAt":1}, "gameLog":[90,20], "atRoutes":{"1":"direct"}, "future":42 }';
  const old=M.decodeLegacy(raw);
  assert.equal(old.warning,true);
  const rows=[at(1,'ceiling','100',{atDetails:no})];
  const saved=M.load(M.encode(rows,old));
  assert.deepEqual(saved.legacy,old);
  assert.equal(M.groupByAT(saved.records).length,1);
  const s=M.nanaTemplate(saved.records,saved.legacy);
  find(s,/■AT初当たり▶︎ 3\/210/);
  find(s,/■AT引き戻し▶︎ 1\/2/);
  find(s,/■AT直撃🌈  ▶︎ 1回\(番番0\/特殊0\/不明1\)/);
  assert.equal(M.decodeLegacy('not json'),null);
  assert.equal(M.load('{}').error,true);
});
