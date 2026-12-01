// Synthetic data only; rendered UI through the shared CDP harness.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import fixture from './rec-idb-sessions.fixture.cjs';
import {harness,root} from './rec-tokyoghoul.verify.mjs';

const page='/tools/rec/index.html',base='/tools/rec/base.html';
const baseline=execFileSync('git',['show','0c78dd3:tools/rec/index.html'],{cwd:root,encoding:'utf8'});
const h=await harness({[page]:fs.readFileSync(path.join(root,page),'utf8'),[base]:baseline},'pachinko-cond');
const {ev,click,button,input,snapshot}=h,results=[],guards=[];
const slot={id:'s',kind:'slot',lend:50,exchPer1000:50,exch:20,label:'合成スロット',replayUnit:50,replayLimit:{mode:'unset',value:null}};
const pachi={id:'p',kind:'pachinko',lend:250,exchPer1000:280,exch:1000/280,label:'合成パチンコ',replayUnit:250,replayLimit:{mode:'fixed',value:1000},stockView:'payable'};
function data(){
  const f=fixture(),s={...f.sessions[0],endNote:'合成記録'};
  return {sessions:[s],cur:{...structuredClone(s),id:'synthetic-current',endAt:null},settings:{lend:50},
    stores:[{id:'a',name:'架空検証店',conds:[structuredClone(slot),structuredClone(pachi)]}],
    entries:[{id:'e',kind:'slot',date:'2026-01-01',cashIn:1000,cashOut:2000,withdraw:0,deposit:0,storeName:'別の架空店',cond:null}],
    ledger:{ver:1,events:[{id:'balance',type:'balanceSet',storeId:'a',condId:'s',dayKey:'2026-01-01',amount:23000,at:'2026-01-01T00:00:00Z',createdAt:'2026-01-01T00:00:00Z',updatedAt:'2026-01-01T00:00:00Z',status:'active',verified:true,edits:[]}],quarantine:[]}};
}
const errors=async()=>assert.deepEqual(await ev('return __errs'),[]);
const protectedState=()=>ev('const {sessions,cur,entries,ledger}=__rec.S;return structuredClone({sessions,cur,entries,ledger})');
async function stock(){if(await ev('return document.querySelector("#sheet").classList.contains("open")'))await click('#shClose');if(await ev('return !document.querySelector("#scStock").classList.contains("hide")')){await click('#hdMenu');await button('ノートを開く')}await click('#hdMenu');await button((await ev('return location.pathname'))===base?'店舗・貯メダル':'店舗・貯玉管理');await ev('document.querySelectorAll(".stock-area[aria-expanded=false]").forEach(n=>n.click())');}
const amounts=()=>ev('return [...document.querySelectorAll("#scStock .stock-total,#scStock .stock-subtotal,#scStock .stock-card > .stock-row:last-child")].map(e=>e.innerText.match(/[-+−]?\\d[\\d,]*(?:\\.\\d+)?\\s*(?:円|枚)/g)||[]).filter(a=>a.length)');
let before,screenBefore;
async function seed(url=page){await errors();await h.seed(url,data(),'slot-tools-rec');await stock();before=await protectedState();screenBefore=await amounts();assert.ok(screenBefore.flat().length>0);await button('店舗設定','#scStock');await click('#shBody .lg')}
async function edit(index){await click('#shBody .lg:nth-child('+(index+1)+')')}
const add=()=>button('＋条件を追加');
const visible=async yes=>{const t=await ev('return document.querySelector("#shBody").innerText');for(const word of ['再プレイ','貯メダル'])assert.equal(t.includes(word),yes,t)};
async function fields(lend=250,ex=280){await input('#shBody > input:nth-of-type(1)',lend);await input('#shBody > input:nth-of-type(2)',ex)}
async function replay(n){await ev(`const label=[...document.querySelectorAll('#shBody .lbl')].find(e=>e.textContent.startsWith('再プレイ1回'));label.nextElementSibling.dataset.testInput='unit'`);await input('[data-test-input="unit"]',n)}
async function replaySettings(){await replay(46);await button('枚数');await ev(`const label=[...document.querySelectorAll('#shBody .lbl')].find(e=>e.textContent==='上限の枚数');label.nextElementSibling.dataset.testInput='limit'`);await input('[data-test-input="limit"]',500);await button('払い出せる枚数')}
async function guard(){await errors();assert.deepEqual(await protectedState(),before);await click('#shClose');await stock();assert.deepEqual(await amounts(),screenBefore);guards.push(true);await errors()}
async function save(isNew,index){await button(isNew?'追加する':'この内容で直す');await button('この内容で直す');await button('閉じる');const c=await ev(`return structuredClone(__rec.S.stores[0].conds[${index}])`);await guard();const url=await ev('return location.pathname');await h.open('/empty');await h.open(url);assert.equal(await ev(`return JSON.stringify(__rec.S.stores[0].conds[${index}])`),JSON.stringify(c));await errors();assert.deepEqual(await protectedState(),before);return c}
const comparable=c=>{const {id,...rest}=c;return JSON.stringify(rest)};
async function test(id,fn){try{await fn();await errors();results.push({id,ok:true});console.log('PASS '+id)}catch(e){results.push({id,ok:false,error:e.stack});console.error('FAIL '+id+' '+e.stack);await snapshot('FAIL-'+id)}}
try{
  await h.open(page);
  await test('P1',async()=>{await seed();await add();await button('パチンコ');await visible(false);await button('パチスロ');await visible(true);await button('パチンコ');await visible(false);await guard()});
  await test('P2',async()=>{for(const [index,shown] of [[1,false],[0,true]]){await seed();await edit(index);await visible(shown);await guard()}});
  await test('P3',async()=>{const out=[];for(const url of [base,page]){await seed(url);await add();await button('パチンコ');await fields();out.push(comparable(await save(true,2)))}assert.equal(out[1],out[0])});
  await test('P4',async()=>{await seed();await edit(1);await input('#shBody > input:nth-of-type(3)','修正した架空条件');const c=await save(false,1);assert.equal(c.label,'修正した架空条件');for(const k of ['replayUnit','replayLimit','stockView'])assert.deepEqual(c[k],pachi[k])});
  await test('P5',async()=>{for(const n of [46,-1]){await seed();await add();await replay(n);await button('パチンコ');await fields();const c=await save(true,2);assert.equal(c.replayUnit,null);assert.deepEqual(c.replayLimit,{mode:'unset',value:null});assert.equal(Object.hasOwn(c,'stockView'),false)}});
  await test('P6',async()=>{for(const isNew of [true,false]){const out=[];for(const url of [base,page]){await seed(url);if(isNew)await add();else await edit(0);await fields(50,50);await replaySettings();await input('#shBody > input:nth-of-type(3)','修正した架空スロット');const c=await save(isNew,isNew?2:0);assert.equal(c.replayUnit,46);assert.deepEqual(c.replayLimit,{mode:'fixed',value:500});assert.equal(c.stockView,'payable');out.push(isNew?comparable(c):JSON.stringify(c))}assert.equal(out[1],out[0])}});
  await test('P7',async()=>{assert.ok(results.filter(r=>/^P[1-6]$/.test(r.id)).every(r=>r.ok));assert.equal(guards.length,12)});
  await test('P8',async()=>{for(const width of [360,390]){await h.send('Emulation.setDeviceMetricsOverride',{width,height:530,deviceScaleFactor:1,mobile:true});await seed();await add();await button('パチンコ');await fields();await visible(false);const dims=await ev('const e=document.querySelector("#sheet .pane"),r=e.getBoundingClientRect();return {left:r.left,right:r.right,scrollWidth:e.scrollWidth,width:innerWidth}');assert.equal(dims.width,width);assert.ok(dims.left>=0&&dims.right<=width&&dims.scrollWidth<=width,JSON.stringify(dims));fs.writeFileSync(path.join(h.artifacts,'P8-'+width+'.json'),JSON.stringify(dims,null,2));await snapshot('P8-'+width);await guard()}});
}finally{fs.writeFileSync(path.join(h.artifacts,'results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify({pass:results.filter(r=>r.ok).length,fail:results.filter(r=>!r.ok).length,artifacts:h.artifacts}));await h.close()}
if(results.some(r=>!r.ok))process.exitCode=1;
