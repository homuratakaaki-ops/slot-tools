import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import '../js/play-stats.js';
const PS=globalThis.PlayStats;
const fixtures=JSON.parse(fs.readFileSync(new URL('./fixtures/tokyoghoul-stats-2-synthetic.json',import.meta.url),'utf8'));
const play=s=>({id:'rec:'+s.id,source:'rec',sourceId:s.id,date:'2026-11-28',machine:s.machine,raw:structuredClone(s),events:structuredClone(s.events)});
const p=id=>play(fixtures[id]),x=id=>PS.extract(p(id)),R='レミニセンス',Z='大喰いの利世';
test('P1 previous G excluded',()=>assert.equal(x('P1').normalG,80));
test('P2 CZ fail and quit',()=>{const r=x('P2');assert.equal(r.normalG,242);assert.equal(r.cz[R].failure,1);assert.equal(r.at,0)});
test('P3 successive normal intervals',()=>{const r=x('P3');assert.equal(r.normalG,147);assert.equal(r.cz[R].failure,1);assert.equal(r.cz[Z].success,1);assert.equal(r.at,2);assert.equal(r.atCauses['利世経由'],1);assert.equal(r.atCauses['引き戻し'],1)});
test('P4 judgement return G',()=>{const r=x('P4');assert.equal(r.normalG,124);assert.equal(r.judge.failure,1);assert.equal(r.afterJudgeCz,1)});
test('P5 chained AT excludes death god',()=>{const r=x('P5');assert.equal(r.ep,1);assert.equal(r.at,1);assert.equal(r.atCauses['EP経由'],1);assert.equal(r.normalG,10);assert.equal(r.estimated,false)});
test('P6 old return estimated',()=>{const r=x('P6');assert.equal(r.normalG,242);assert.equal(r.estimated,true)});
test('P7 correction does not add games',()=>{assert.equal(x('P7').normalG,83);assert.equal(x('P7').corrected,true)});
test('P8 inconsistent G excluded only from probabilities',()=>{const r=x('P8');assert.equal(r.normalG,null);assert.equal(r.inconsistent,true);assert.equal(r.cz[R].count,1);const a=PS.aggregate([p('P2'),p('P8')]);assert.equal(a.cz.total.count,2);assert.equal(a.probabilities.total,242)});
test('P9 real medal difference',()=>{assert.equal(x('P2').medalDiff,54);const r=p('P2');r.raw.cond={lend:50};assert.equal(PS.extract(r).medalDiff,50)});
test('P10 unknown medal difference',()=>{const r=p('P2');delete r.raw.money.endMedal;assert.equal(PS.extract(r).medalDiff,null);r.raw.money.endMedal=100;delete r.raw.lend;assert.equal(PS.extract(r).medalDiff,null)});
test('P11 unfinished CZ unknown',()=>{assert.equal(x('P1').cz[R].unknown,1);assert.equal(x('P1').normalG,80)});
test('P12 zero included in win denominator',()=>{const rows=[54,0,-100].map((n,i)=>{const r=p('P2');r.sourceId=String(i);r.raw.money={endMedal:100,startMedal:100-n};return r});const a=PS.aggregate(rows);assert.equal(a.wins,1);assert.equal(a.medalCount,3);assert.equal(a.winRate,1/3);assert.equal(a.medalAverage.toFixed(1),'-15.3')});
test('P13 empty denominators',()=>{const a=PS.aggregate([]);assert.equal(a.probabilities.total,null);assert.equal(a.cz.total.rate,null);assert.equal(a.medalAverage,null)});
test('P14 grouped CZ and next',()=>{const r=PS.czRows([p('P14')]);assert.equal(r.groups[0].failure,1);assert.equal(r.groups[1].kiteiG,100);assert.equal(r.groups[1].count,1);assert.deepEqual([r.next[0].to.hit,r.next[0].to.trig,r.next[0].to.kiteiG,r.next[0].to.lcdG],[Z,'規定G数',100,120]);assert.equal(r.details[0].lcdG,550)});
test('P15 previous seat CZ',()=>{const r=PS.czRows([p('P15')]).next[0];assert.equal(r.beforeSeat,true);assert.equal(r.from.kiteiG,200);assert.equal(r.to.hit,R)});
test('P16 fixes override setup and visibility cascades',()=>{const r=p('P2');r.raw.setup={lastHit:'unknown'};r.statsFix={lastHit:'czFail',prevCzTrig:'レア役'};assert.equal(PS.effectiveSetup(r).prevCzTrig,'レア役');r.statsFix.lastHit='atEnd';assert.equal(PS.effectiveSetup(r).prevCzTrig,undefined)});
test('P17 explicit null remains empty',()=>{const r=p('P15');r.statsFix={prevCzKiteiG:null};assert.equal(PS.effectiveSetup(r).prevCzKiteiG,null);assert.equal(r.raw.setup.prevCzKiteiG,200)});
test('P18 generic and ledger excluded',()=>{const r=p('P2');r.raw.machineId='generic';const ledger={...r,source:'ledger'};assert.equal(PS.defFor(r),null);assert.equal(PS.defFor(ledger),null);assert.equal(PS.aggregate([r,ledger]).excluded,2)});
test('P19 confirmed overrides automatic session',()=>{const r=p('P2'),confirmed={...PS.extract(r),normalG:999,machineId:'tokyoghoul'};const a=PS.aggregate([r],PS.defs.tokyoghoul,[confirmed]);assert.equal(a.automatic,0);assert.equal(a.confirmed,1);assert.equal(a.normalG,999);assert.equal(PS.czRows([r],PS.defs.tokyoghoul,[confirmed]).details.length,0)});
test('same-operation handoffs never open normal intervals',()=>{const r=p('P3');r.events[3]={...r.events[3],mode:'normal',op:'success'};r.events[4].op='success';assert.equal(PS.extract(r).normalG,147);assert.equal(PS.extract(r).estimated,false)});
test('pure functions do not mutate input',()=>{const r=p('P15'),before=structuredClone(r);PS.extract(r);PS.aggregate([r]);PS.czRows([r]);assert.deepEqual(r,before)});
test('all defined AT causes and unknown fallback',()=>{for(const [trig,label] of Object.entries(PS.defs.tokyoghoul.atCauses)){const r=p('P2');r.events=[{type:'hitStart',hit:'AT',realG:100,trig}];assert.equal(PS.extract(r).atCauses[label],1)}});
test('confirmed storage map replaces generic once',()=>{const r=p('P2'),fixed=PS.extract(r);r.raw.machineId='generic';const a=PS.aggregate([r],PS.defs.tokyoghoul,{tokyoghoul:{P2:fixed}});assert.equal(a.confirmed,1);assert.equal(a.excluded,0);assert.equal(a.normalG,242)});
test('quit interval starts at return G',()=>{const r=p('P2');r.events[1].toG.realG=13;assert.equal(PS.czRows([r]).next[0].to.normalG,122)});
test('setup fields and trigger options match rec definition',()=>{
  const box={window:{}};vm.runInNewContext(fs.readFileSync(new URL('../js/defs/tokyoghoul.js',import.meta.url),'utf8'),box);
  const html=fs.readFileSync(new URL('../tools/rec/index.html',import.meta.url),'utf8'),start=html.indexOf('const MACHINES=');
  const def=vm.runInNewContext(html.slice(start,html.indexOf('\n};',start)+3)+';MACHINES.tokyoghoul',box);
  const setup=def.setup;
  const triggers=def.hitTriggers;
  assert.deepEqual(JSON.parse(JSON.stringify(setup)),PS.defs.tokyoghoul.setup);assert.deepEqual(JSON.parse(JSON.stringify(triggers)),PS.defs.tokyoghoul.hitTriggers);
});

const confirmedFixture=JSON.parse(fs.readFileSync(new URL('./fixtures/tokyoghoul-confirmed-synthetic.json',import.meta.url),'utf8'));
test('T1 confirmed mapping and hand-calculated totals',()=>{
 const input=structuredClone(confirmedFixture),r=PS.importConfirmed(input,'synthetic.json');assert.deepEqual(input,confirmedFixture);assert.deepEqual(r.errors,[]);assert.equal(r.rows.length,6);
 // nisshi-tg-overview v0.1：totals に時刻あり台数・稼働秒数を足した（この fixture は original.endedAt が無いので 0）
 assert.deepEqual(r.totals,{...confirmedFixture.summary,playCount:0,playSeconds:0,summaryMismatches:[],summaryMatched:true,summaryUnchecked:[]});
 const d=new Date(input.session_data[0].original.startedAt),date=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 assert.deepEqual(r.rows[0],{sessionId:'synthetic-confirmed-0',date,shop:'架空店・森',kind:'slot',normalG:100,cz:{[R]:{count:2,success:1,failure:1,unknown:0},[Z]:{count:1,success:0,failure:1,unknown:0}},at:2,atCauses:Object.fromEntries(Object.values(PS.defs.tokyoghoul.atCauses).map(k=>[k,0])),ep:0,judge:{count:1,success:1,failure:0,unknown:0},afterJudgeCz:0,medalDiff:90,estimated:false,corrected:false,inconsistent:false,setup:{},machineId:'tokyoghoul',importSource:'synthetic.json'});
 assert.equal(r.rows[5].shop,'');assert.equal(r.rows[1].medalDiff,-40);assert.doesNotMatch(JSON.stringify(r.rows),/original|annotations|payload|推定/);
});
test('T2 invalid confirmed input is atomic',()=>{
 const mutations=[j=>delete j.session_data,j=>j.session_data.push(j.session_data[0]),j=>j.session_data[0].sessionId=' ',j=>j.session_data[0].normalG_estimated=-1,j=>j.session_data[0].normalCZ_success=3,j=>j.session_data[0].upperCZ_success=2,j=>j.session_data[0].cz_awards=9,j=>j.session_data[0].at_awards=1.5,j=>j.session_data[0].at_awards='2',j=>j.session_data[0].original.startedAt='invalid'];
 for(const mutate of mutations){const j=structuredClone(confirmedFixture);mutate(j);const r=PS.importConfirmed(j);assert.ok(r.errors.length);assert.deepEqual(r.rows,[])}
 for(const k of Object.keys(confirmedFixture.summary).filter(k=>k!=='wins')){const j=structuredClone(confirmedFixture);delete j.session_data[0][k];assert.ok(PS.importConfirmed(j).errors.length,k)}
});
// nisshi-tg-overview v0.1：original.endedAt が null の台は「終了時刻なし」として読む（エラーにしない）。空文字は読めない時刻としてエラー
test('T-endedAt null is absent, empty is an error',()=>{const j=structuredClone(confirmedFixture);j.session_data[0].original={...j.session_data[0].original,endedAt:null};let r=PS.importConfirmed(j);assert.deepEqual(r.errors,[]);assert.equal(Object.hasOwn(r.rows[0],'endAt'),false);assert.equal(r.totals.playCount,0);j.session_data[0].original.endedAt='';r=PS.importConfirmed(j);assert.deepEqual(r.errors,['1台目：終了時刻が読み取れません']);assert.deepEqual(r.rows,[])});
test('T3 summary mismatch does not discard rows',()=>{const j=structuredClone(confirmedFixture);j.summary.at_awards++;const r=PS.importConfirmed(j);assert.equal(r.rows.length,6);assert.deepEqual(r.errors,[]);assert.equal(r.totals.summaryMatched,false);assert.deepEqual(r.totals.summaryMismatches,['at_awards']);j.summary={unknown_total:5};assert.equal(PS.importConfirmed(j).totals.summaryMatched,null)});
test('T4 confirmed entries replace matching automatic sessions',()=>{const fixed=PS.importConfirmed(confirmedFixture).rows,duplicate=p('P2');duplicate.sourceId=fixed[0].sessionId;const a=PS.aggregate([duplicate,p('P2')],PS.defs.tokyoghoul,fixed);assert.equal(a.confirmed,6);assert.equal(a.automatic,1);assert.equal(a.normalG,992);assert.equal(a.at,12);assert.equal(a.cz.total.count,19);assert.equal(a.medalTotal,274);assert.equal(a.wins,4)});
