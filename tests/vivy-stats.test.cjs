'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),V=(require('../js/vivy-stats.js'),globalThis.VivyStats);
let seq=0;
const e=(type,lcdG,c3,more={})=>({type,lcdG,realG:lcdG,c3,mode:'normal',...more});
const fail=(g,n,plate=1,pt=20,prevPt=222)=>e('vZenFail',g,n,{plate,pt,prevPt});
const hit=(g,n,trig='前兆ステージ中',more={})=>e('hitStart',g,n,{mode:'at',hit:'AT',trig,...more});
const end=(g=4,realG=g,more={})=>e('hitEnd',0,1,{hit:'AT',toG:{lcdG:g,realG},...more});
const ac=(g,n=2,more={})=>e('acStart',g,n,more);
function play(events,last,opts={}){
  const id='fiction-'+(++seq),date=opts.date||'2026-12-10',start=opts.start??0,raw={machineId:'vivy',setup:{seatState:opts.kind||'reset',c3:opts.cycle||1},startLcdG:start,startRealG:start,lcdG:last,realG:last,...opts.raw};
  return {id,source:'rec',machine:'ViVY',date,startAt:date+'T10:00:00+09:00',endAt:date+'T11:00:00+09:00',raw,events,...opts.play};
}
const one=p=>V.aggregate([p]),row=a=>a.rows[0];
test('No.2＋白②、1G即ヤメ：分母外・即AC未確認',()=>{
  const a=one(play([e('acEnd',30,1,{card:'w2',result:'end'}),fail(100,2,2)],101));const r=row(a);
  assert.equal(a.follow.count,1);assert.equal(a.follow.immediate,1);assert.equal(a.follow.second.completed,0);assert.equal(r.white2,1);assert.equal(r.bHint,true);assert.equal(r.instantAc,'unknown');assert.equal(a.follow.g,1);assert.equal(a.follow.lower,0);assert.equal(a.follow.upper,1);
});
test('6GでAC・46Gで途中ヤメ、初当たりなしでもG計上',()=>{
  const a=one(play([fail(100,2),ac(106)],146));assert.equal(row(a).instantAc,'yes');assert.equal(a.follow.partial,1);assert.equal(a.follow.g,46);assert.equal(a.follow.probability,null);
});
test('2周期外れ、3周期で周期当選：下限上限一致',()=>{
  const a=one(play([fail(100,2),fail(180,3),hit(220,3)],220));assert.equal(a.follow.second.completed,1);assert.equal(a.follow.second.hits,0);assert.deepEqual(a.follow.within,{cycle:1,other:0,miss:0,untracked:0});assert.equal(a.follow.lower,1);assert.equal(a.follow.upper,1);assert.equal(a.follow.probability,120);
});
test('AC EXは通常GとATには入れる、周期分母外',()=>{
  const a=one(play([fail(90,2),ac(96),e('acEnd',120,2,{result:'at',acId:'a',exAt:2}),hit(120,2,'AC',{acId:'a',acExAt:2})],120));assert.equal(a.follow.causes.ex,1);assert.equal(a.follow.second.completed,0);assert.equal(a.follow.probability,30);assert.equal(a.follow.cycleProbability,null);assert.equal(a.follow.within.other,1);
});
test('リセット500G/AT後800Gを天井推定、ACは先に判定',()=>{
  const a=one(play([1,2,3,4].map(n=>fail(n*100,n+1)).concat(hit(500,5)),500));assert.equal(a.reset.causes.ceiling,1);assert.equal(a.reset.cycles.find(c=>c.number===5).completed,0);
  const b=one(play([hit(800,1)],800,{kind:'afterAt',start:4}));assert.equal(b.after.causes.ceiling,1);assert.equal(b.after.g,796);
  assert.equal(one(play([hit(500,1,'AC',{acExAt:1})],500)).reset.causes.ex,1);
});
test('リブート成功はAT1回、AT後の新しい区間で88G',()=>{
  const a=one(play([hit(100,1),e('revive',0,1,{mode:'at'}),end(),fail(90,2),e('memo',92,2)],92));assert.equal(a.reset.hits,1);assert.equal(a.reset.g,100);assert.equal(a.after.g,88);assert.equal(a.after.first.g,86);assert.equal(a.follow.immediate,1);assert.equal(a.rows[0].kind,'afterAt');
});
test('プレート未入力・同G直後pt修正・前値残り',()=>{
  const a=one(play([fail(80,2,null,811,811),e('pt',80,2,{pt:10})],90));assert.equal(row(a).plate,null);assert.equal(row(a).pt,10);assert.equal(row(a).ptNeedsCheck,false);assert.equal(a.plates.at(-1).count,1);
  assert.equal(row(one(play([fail(80,2,1,811,811)],90))).ptNeedsCheck,true);
});
test('規定到達中のATは周期、発展せずは周期を閉じない',()=>{
  const a=one(play([e('zenchou',20,1,{text:'規定到達 開始'}),e('zenchouEnd',25,1,{text:'規定到達 発展せず'}),hit(40,1,'規定到達中')],40));assert.equal(a.reset.first.completed,1);assert.equal(a.reset.first.hits,1);assert.equal(a.reset.first.g,40);
});
test('会話時点・日付境界・白②重複・ODカードの分離',()=>{
  const a=V.aggregate([play([e('extra',10,1,{extra:'会話演出'}),e('acEnd',20,1,{card:'w2',result:'end'}),e('acEnd',30,1,{card:'w2',result:'end'}),e('acEnd',40,1,{card:'b2',result:'end'}),fail(100,2,16),e('extra',102,2,{extra:'会話演出'})],110),play([fail(100,2,3)],110,{date:'2026-12-03'}),play([fail(100,2,11),e('extra',102,2,{extra:'会話演出'})],110)]);
  const old=a.rows.find(r=>r.date==='2026-12-03'),m=a.rows.find(r=>r.plate===16),od=a.rows.find(r=>r.plate===11);
  assert.equal(old.talk,'unknown');assert.equal(old.bStrong,true);assert.equal(m.white2,2);assert.equal(m.talk,'yes');assert.equal(m.matsumoto,true);assert.equal(m.odPlate,null);assert.deepEqual(m.odCards,['b2']);assert.equal(od.talk,'no');assert.equal(od.odPlate,'50');
  assert.equal(a.plates.reduce((n,r)=>n+r.count,0),3);
});
test('動画・重複・削除・汎用・未終了・不明・途中着席・期間',()=>{
  const p=play([hit(90,1)],90),v=play([],20,{raw:{videoReview:true}}),old=play([],20,{raw:{machineId:'generic'}}),del=play([],20,{play:{deleted:true}}),unfinished=play([],20,{play:{endAt:null}}),unk=play([hit(50,1)],50,{kind:'unknown'}),mid=play([hit(100,3)],100,{cycle:3}),before=play([],0,{date:'2026-12-01'});
  const a=V.aggregate([p,p,v,old,del,unfinished,unk,mid,before],{from:'2026-12-02'});assert.equal(a.targets,3);assert.equal(a.excluded,1);assert.equal(a.unknown,1);assert.equal(a.reset.first.completed,1);assert.equal(a.reset.hits,2);
});
test('液晶G優先、G要確認・toGなしは推計しない',()=>{
  const a=one(play([fail(100,2,1),hit(160,2,'前兆中',{realG:80}),end(4,4,{toG:undefined}),hit(30,1)],30));assert.equal(a.reset.g,160);assert.equal(a.reset.needsCheck,1);assert.equal(a.after.missingG,1);assert.equal(a.after.probability,null);assert.equal(a.after.hits,1);
});
test('周期数の修正は架空の完走を増やさない',()=>{
  const a=one(play([e('memo',20,3),hit(50,3)],50));assert.equal(a.reset.first.completed,0);assert.equal(a.reset.cycles.length,1);assert.equal(a.reset.cycles[0].number,3);assert.equal(a.reset.needsCheck,1);
});
test('開始時メモのみストック・AT着席と自AT後の選別',()=>{
  const p=play([hit(100,1),end(4,4,{note:'ストック'}),e('memo',10,1,{text:'ストック'})],30,{kind:'afterAt',start:4,raw:{startNote:'ストックあり'}});
  const a=one(p);assert.equal(a.stock.count,2);assert.equal(V.aggregate([p],{afterOrigin:'own'}).after.count,1);assert.equal(V.aggregate([p],{afterOrigin:'seat'}).after.count,1);
  const later=one(play([e('memo',20,1,{text:'ストック'})],30,{kind:'afterAt',start:4}));assert.equal(later.stock.count,0);
});
test('3周期結果4分類・10件単位・入力の不変性',()=>{
  const plays=Array.from({length:11},()=>play([fail(100,2),fail(140,3),fail(180,4)],180));const before=JSON.stringify(plays);const a=V.aggregate(plays);assert.equal(JSON.stringify(plays),before);assert.deepEqual(a.reset.batches.map(b=>b.completed),[10,1]);assert.equal(a.follow.within.miss,11);assert.equal(a.follow.lower,0);assert.equal(a.follow.upper,0);
});
test('失敗前に同じGでptを下げて直した記録は要確認にしない、上げただけなら要確認',()=>{
  const pre=(pt,prevPt)=>play([e('pt',100,1,{pt,prevPt}),fail(100,2,2,pt,pt)],120);
  assert.equal(row(one(pre(5,240))).ptNeedsCheck,false);assert.equal(row(one(pre(240,200))).ptNeedsCheck,true);
});
