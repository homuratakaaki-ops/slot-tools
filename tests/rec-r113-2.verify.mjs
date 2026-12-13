// node --test tests/rec-r113-2.verify.mjs — R113-2 real UI checks
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {harness,root} from './rec-tokyoghoul.verify.mjs';

const page='/tools/rec/r113-2-test.html';
const source=fs.readFileSync(path.join(root,'tools/rec/index.html'),'utf8');
const h=await harness({[page]:source},'r113-2');
const {ev,button,click,input,width}=h,results=[];
const state=()=>ev('return structuredClone(__rec.S.cur)');
const grid=label=>button(label,'#gridRows');
async function test(id,fn){
  try{await fn();assert.deepEqual(await ev('return __errs'),[]);results.push({id,ok:true});console.log('PASS '+id)}
  catch(e){results.push({id,ok:false,error:e.stack});console.error('FAIL '+id+' '+e.stack);await h.snapshot('FAIL-'+id)}
}
const cond=(stockView='total')=>({id:'c20',kind:'slot',lend:46,exchPer1000:52,exch:19.23,label:'20スロ',replayUnit:50,replayLimit:{mode:'none',value:null},stockView});
function accountData(amount=2000,stockView='total'){
  const c=cond(stockView),events=amount===null?[]:[{id:'balance-a-c20',type:'balanceSet',storeId:'a',condId:'c20',dayKey:'2026-12-01',amount,at:'2026-12-01T00:00:00+09:00',createdAt:'2026-12-01T00:00:00+09:00',updatedAt:'2026-12-01T00:00:00+09:00',status:'active',verified:true,edits:[]}];
  return {sessions:[],cur:null,settings:{lend:46,tagList:[]},stores:[{id:'a',name:'A店',conds:[c]}],entries:[],ledger:{ver:1,events,quarantine:[]}};
}
async function startGeneric(stock=null){
  await h.seed(page,undefined,'slot-tools-rec');
  await input('#stMachine','汎用試験');await input('#stShop','試験店');await input('#stDai','123');await input('#stMedal',100);
  if(stock!==null)await input('#stStock',stock);
  await click('#stStart');assert.equal((await state()).machineId,'generic');
}
async function startAccount(amount=2000,stockView='total'){
  await h.seed(page,accountData(amount,stockView),'slot-tools-rec');
  await click('#stAccount');await button('A店','#shBody');if(await ev('return document.querySelector("#sheet").classList.contains("open")'))await button('20スロ','#shBody');
  await input('#stMachine','汎用試験');await click('#stStart');
  const c=await state();assert.equal(c.machineId,'generic');assert.equal(c.storeId,'a');assert.equal(c.condId,'c20');
}
async function startVivy(pt=85){
  await h.seed(page,undefined,'slot-tools-rec');await button('ViVY','#scSetup');
  await input('#stRealG',120);await input('#stLcdG',98);await input('[data-setup-field="c3"] input',2);
  await input('[data-setup-field="pt"] input',pt);await click('#stStart');assert.equal((await state()).vPt,pt);
}
const stockText=()=>ev('return [...document.querySelectorAll("#shBody .hint")].find(x=>x.textContent.includes("貯メダル残高"))?.textContent||""');
async function chooseRare(label){await grid('レア役');await button(label,'#shBody')}

try{
  await test('S1 unlinked stock decreases with forgotten replay',async()=>{
    await startGeneric(1200);await grid('当選');
    assert.equal(await stockText(),'貯メダル残高 1,200枚');
    await button('再プレイ −46枚を追加（押し忘れ）','#shBody');
    assert.equal(await stockText(),'貯メダル残高 1,154枚');
    assert.equal(await ev('return document.querySelector("#mStockBalance").textContent'),'1,154枚');
  });
  await test('S1 linked account balance matches main and updates on replay',async()=>{
    await startAccount(2000);await grid('当選');
    assert.equal(await stockText(),'貯メダル残高 2,000枚');
    await button('再プレイ −50枚を追加（押し忘れ）','#shBody');
    assert.equal(await stockText(),'貯メダル残高 1,950枚');
    assert.equal(await ev('return document.querySelector("#mStockBalance").textContent'),'1,950枚');
  });
  await test('S2 unknown labels for missing balances',async()=>{
    await startAccount(null);await grid('当選');assert.equal(await stockText(),'貯メダル残高 未登録');await click('#shClose');
    await startGeneric(null);await grid('当選');assert.equal(await stockText(),'貯メダル残高 未入力');
  });
  await test('S3 payable display includes total and negative uses main color',async()=>{
    await startAccount(1234,'payable');await grid('当選');
    assert.equal(await stockText(),'貯メダル残高 1,200枚（総数 1,234）');
    await click('#shClose');await startAccount(50);
    await ev('const c=__rec.S.cur;c.money.replays.push({at:new Date().toISOString(),amount:100,tk:"negative-test"});__rec.render()');
    await grid('当選');
    const colors=await ev('const s=[...document.querySelectorAll("#shBody .hint")].find(x=>x.textContent.includes("貯メダル残高"));return [getComputedStyle(s).color,getComputedStyle(document.querySelector("#mStockBalance")).color]');
    assert.equal(colors[0],colors[1]);assert.notEqual(colors[0],'');
  });
  await test('S4 generic hit remains one tap and exposes balance row',async()=>{
    await startAccount(2000);await grid('当選');
    assert.equal(await stockText(),'貯メダル残高 2,000枚');
    await input('[data-field="cr"]',321);await button('AT','#shBody');
    assert.equal(await ev('return document.querySelector("#sheet").classList.contains("open")'),false);
    const c=await state();assert.equal(c.hit.label,'AT');assert.equal(c.money.credit,321);
  });
  await test('S5 balance row fits 360px and 530px at 16px+',async()=>{
    for(const w of [360,530]){await startGeneric(1234567);await width(w);await grid('当選');
      const d=await ev('const e=[...document.querySelectorAll("#shBody .hint")].find(x=>x.textContent.includes("貯メダル残高")),r=e.getBoundingClientRect();return {font:parseFloat(getComputedStyle(e).fontSize),left:r.left,right:r.right,width:innerWidth,scroll:document.documentElement.scrollWidth}');
      assert.ok(d.font>=16,JSON.stringify(d));assert.ok(d.left>=0&&d.right<=w&&d.scroll<=w,JSON.stringify(d));
    }
  });
  await test('P1 three excluded roles keep log without adding points',async()=>{
    for(const [label,key] of [['マツモト揃い','matsumoto'],['中段🔔','bell'],['共通🔔','bellCommon']]){
      await startVivy(85);await chooseRare(label);const c=await state();
      assert.equal(c.vPt,85,label);assert.equal(c.events.at(-1).type,'rare');assert.equal(c.events.at(-1).rareKey,key);
    }
  });
  await test('P2 weak cherry and confirmed role retain plus nine and undo',async()=>{
    await startVivy(85);await chooseRare('弱🍒');assert.equal((await state()).vPt,94);
    await click('#bUndo');assert.equal((await state()).vPt,85);
    await chooseRare('確定役');const c=await state();assert.equal(c.vPt,94);assert.equal(c.events.at(-1).rareKey,'kakutei');
  });
  await test('P3 AT rare remains without point addition',async()=>{
    await startVivy(85);await grid('AT当選');await button('当選を記録','#shFoot');
    const before=(await state()).vPt;await chooseRare('弱🍒');const c=await state();
    assert.equal(c.mode,'at');assert.equal(c.vPt,before);assert.equal(c.events.at(-1).rareKey,'cherryW');
  });
}finally{fs.writeFileSync(path.join(h.artifacts,'results.json'),JSON.stringify(results,null,2));await h.close()}
if(results.some(r=>!r.ok))process.exitCode=1;
