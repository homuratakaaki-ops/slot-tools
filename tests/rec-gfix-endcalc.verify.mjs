// node tests/rec-gfix-endcalc.verify.mjs — rendered UI through the shared CDP harness.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {harness,root} from './rec-tokyoghoul.verify.mjs';
const page='/tools/rec/index.html';
const h=await harness({[page]:fs.readFileSync(path.join(root,page),'utf8')},'gfix-endcalc');
const {ev,click,button,input,send,snapshot}=h,results=[];
const state=()=>ev('return structuredClone(__rec.S.cur)');
const text=s=>ev(`return document.querySelector(${JSON.stringify(s)}).textContent`);
const value=()=>ev('return document.querySelector("#shBody input").value');
const visible=s=>ev(`return !!document.querySelector(${JSON.stringify(s)}).getClientRects().length`);
async function start(){
  await h.seed(page,{sessions:[],cur:null,settings:{lend:46},stores:[],entries:[],ledger:{ver:1,events:[],quarantine:[]}},'slot-tools-rec');
  await input('#stMachine','汎用試験');await input('#stRealG',40);await input('#stLcdG',50);await click('#stStart');
  if(!(await state()))await click('#stStart');
  assert.equal(await ev('return __rec.MACHINES[__rec.S.cur.machineId].lcdG'),true);
}
async function digits(expr,scope){for(const k of expr)await button(k,scope)}
async function gfix(){await click('[data-cnt="realG"]');await click('#kpClear');await digits('72','#kpKeys');await click('#kpOk')}
async function finish(){await click('#bUtil');await button('やめる（終了して記録する）')}
async function sum(){await click('#shBody input');await digits('800＋728','#calcKeys');await click('#calcOk')}
async function test(id,fn){try{await fn();assert.deepEqual(await ev('return __errs'),[]);results.push({id,ok:true});console.log('PASS '+id)}catch(e){results.push({id,ok:false,error:e.stack});console.error('FAIL '+id+' '+e.stack);await snapshot('FAIL-'+id)}}
let original;
try{
  await test('G1',async()=>{await start();original=await state();await gfix();assert.equal(await ev('return document.querySelector("#shBody .opts .on").firstChild.textContent'),'差を保つ');await button('液晶Gも入力する');assert.equal(await text('#kpTitle'),'液晶G（実Gは 72）');assert.equal(await text('#kpDisp'),'0');await digits('70','#kpKeys');await click('#kpOk');const s=await state();assert.equal(s.realG,72);assert.equal(s.lcdG,70);assert.match(await text('#log'),/G数を直した：.* → 実72\/液晶70/)});
  await test('G2',async()=>{await click('#bUndo');const s=await state();assert.equal(s.realG,original.realG);assert.equal(s.lcdG,original.lcdG)});
  await test('G3',async()=>{await start();const before=await state();await gfix();await button('液晶Gも入力する');await digits('99','#kpKeys');await click('#kpX');assert.deepEqual(await state(),before)});
  await test('G4',async()=>{for(const [label,lcd] of [['差を保つ',82],['液晶は変えない',50]]){await start();await gfix();await button(label);assert.equal((await state()).realG,72);assert.equal((await state()).lcdG,lcd)}});
  await test('G-negative',async()=>{await start();await gfix();await button('液晶Gも入力する');await digits('-1','#kpKeys');await click('#kpOk');assert.equal((await state()).lcdG,0)});
  await test('G-preserved',async()=>{await start();await gfix();await button('液晶Gも入力する');await digits('70','#kpKeys');await click('#kpOk');await click('#bMinus');await click('#bUndo');assert.equal((await state()).realG,72);assert.equal((await state()).lcdG,70);assert.match(await text('#log'),/実72\/液晶70/)});
  await test('E1',async()=>{await start();await finish();assert.equal(await ev('return document.querySelector("#shBody input").inputMode'),'none');assert.equal(await ev('return document.querySelector("#shBody input").readOnly'),false);await ev('document.querySelector("#shBody input").focus()');assert.equal(await ev('return document.querySelector("#calc").classList.contains("open")'),false);await click('#shBody input');assert.equal(await text('#calcTitle'),'終了時の持ちメダル');assert.equal(await text('#calcPrevious'),'前回 未入力');assert.equal(await visible('#calcUnset'),false);await click('#calcX')});
  await test('E2',async()=>{await start();await click('#bCredit');await digits('123','#calcKeys');await click('#calcOk');await finish();const before=await state();await sum();assert.equal(await value(),'1528');assert.match(await text('#shBody'),/差枚 \+1,528枚 ／ 収支 \+33,217円/);assert.deepEqual(await state(),before);await click('#shBody input');assert.equal(await text('#calcPrevious'),'前回 1528');await click('#calcRecall');assert.equal(await text('#calcExpr'),'1528');await click('#calcX')});
  await test('E3',async()=>{const before=await state();for(const cancel of ['#calcX','#calc','#calcOk']){await click('#shBody input');if(cancel!=='#calcOk')await digits('9','#calcKeys');await click(cancel);assert.equal(await value(),'1528');assert.deepEqual(await state(),before)}});
  await test('E4',async()=>{await button('終了する');assert.equal(await state(),null);assert.equal(await ev('return __rec.S.sessions.at(-1).money.endMedal'),1528);await h.open('/empty');await h.open(page);assert.equal(await ev('return __rec.S.sessions.at(-1).money.endMedal'),1528)});
  await test('E5',async()=>{for(const credit of [null,0,123]){await start();if(credit!==null){await click('#bCredit');await digits(String(credit),'#calcKeys');await click('#calcOk')}await finish();await sum();await click('#shClose');await click('#bCredit');assert.equal(await text('#calcTitle'),'クレジット');assert.equal(await visible('#calcUnset'),credit!==null);if(credit===null)assert.equal(await text('#calcPrevious'),'前回 未入力');else assert.match(await text('#calcPrevious'),new RegExp('前回 '+credit+'（\\d\\d:\\d\\d）'));await digits('5','#calcKeys');await click('#calcOk');assert.equal((await state()).money.credit,5);await click('#bCredit');await click('#calcUnset');assert.equal((await state()).money.credit,null)}});
  await test('E6',async()=>{for(const width of [360,390]){await send('Emulation.setDeviceMetricsOverride',{width,height:530,deviceScaleFactor:1,mobile:true});await start();await finish();for(const name of ['finish','calc','gfix']){if(name==='calc')await click('#shBody input');if(name==='gfix'){await click('#calcX');await click('#shClose');await gfix()}const selector=name==='calc'?'#calc .pane':'#sheet .pane';const dims=await ev(`const e=document.querySelector(${JSON.stringify(selector)}),r=e.getBoundingClientRect();return {width:innerWidth,scroll:document.documentElement.scrollWidth,left:r.left,right:r.right,overflow:e.scrollWidth>e.clientWidth}`);assert.equal(dims.width,width);assert.ok(dims.scroll<=width&&dims.left>=0&&dims.right<=width&&!dims.overflow,JSON.stringify(dims));console.log('E6 '+name+' '+JSON.stringify(dims));await snapshot('E6-'+name+'-'+width)}}});
}finally{fs.writeFileSync(path.join(h.artifacts,'results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify({pass:results.filter(r=>r.ok).length,fail:results.filter(r=>!r.ok).length,artifacts:h.artifacts}));await h.close()}
if(results.some(r=>!r.ok))process.exitCode=1;
