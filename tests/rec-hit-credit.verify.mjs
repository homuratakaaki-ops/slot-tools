// node --test tests/rec-hit-credit.verify.mjs — real browser UI coverage for shared hit credit.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {harness,root} from './rec-tokyoghoul.verify.mjs';
const page='/tools/rec/hit-credit-test.html';
const source=fs.readFileSync(path.join(root,'tools/rec/index.html'),'utf8');
const h=await harness({[page]:source},'hit-credit');
const {ev,button,click,input,width}=h,results=[];
const state=()=>ev('return structuredClone(__rec.S.cur)');
const grid=label=>button(label,'#gridRows');
async function test(id,fn){try{await fn();assert.deepEqual(await ev('return __errs'),[]);results.push({id,ok:true});console.log('PASS '+id)}catch(e){results.push({id,ok:false,error:e.stack});console.error('FAIL '+id+' '+e.stack);await h.snapshot('FAIL-'+id)}}
async function start(machine){
  await h.seed(page,undefined,'slot-tools-rec');
  if(machine==='vivy')await button('ViVY','#scSetup');else if(machine==='generic')await input('#stMachine','汎用試験');else await button('東京喰種','#scSetup');
  await input('#stShop','試験店');await input('#stDai','123');await input('#stMedal',100);await click('#stStart');
  const c=await state();assert.equal(c.machineId,machine==='generic'?'generic':machine==='vivy'?'vivy':'tokyoghoul');
}
try{
  for(const machine of ['generic','tokyoghoul'])await test('hit-credit-'+machine,async()=>{
    await start(machine);await grid('当選');
    const tap=await ev('return [...document.querySelectorAll("#shBody .opts button")].filter(b=>b.getClientRects().length).map(b=>({h:b.getBoundingClientRect().height,font:parseFloat(getComputedStyle(b).fontSize)}))');
    assert.ok(tap.length&&tap.every(x=>x.h>=52&&x.h<=64&&x.font>=16),JSON.stringify(tap));
    assert.match(await ev('return document.querySelector("#shBody").textContent'),/今のクレジット/);
    if(machine==='generic'){await input('[data-field="cr"]',321);await button('AT');assert.equal(await ev('return document.querySelector("#sheet").classList.contains("open")'),false)}
    else{await button('AT直撃');await input('[data-field="cr"]',321);await button('当選を記録')}
    const c=await state(),hit=c.events.findLast(e=>e.type==='hitStart');
    assert.equal(hit.cr,321);assert.equal(c.money.credit,321);assert.equal(c.hit.label,'AT');
    await click('#bUndo');const undone=await state();assert.equal(undone.money.credit,null);assert.equal(undone.hit,null);
  });
  await test('late-replay-keeps-sheet-and-undoes-separately',async()=>{
    await start('generic');await width(360);await grid('当選');await input('[data-field="cr"]',321);
    await button('再プレイ −46枚を追加（押し忘れ）');
    let c=await state();assert.equal(c.money.replays.length,1);assert.equal(c.money.replays[0].amount,46);assert.equal(c.money.replays[0].late,true);
    assert.equal(c.events.at(-1).late,true);assert.match(c.events.at(-1).text,/押し忘れ分/);
    assert.equal(await ev('return document.querySelector("#sheet").classList.contains("open")'),true);
    const toastBox=await ev('const t=document.querySelector("#toast"),b=[...document.querySelectorAll("#shBody .opts button")].find(x=>x.textContent==="AT"),a=t.getBoundingClientRect(),r=b.getBoundingClientRect();return {top:a.top,bottom:a.bottom,buttonTop:r.top,buttonBottom:r.bottom,visible:t.classList.contains("above-sheet")}');
    assert.equal(toastBox.visible,true);assert.ok(toastBox.bottom<=toastBox.buttonTop||toastBox.top>=toastBox.buttonBottom,JSON.stringify(toastBox));
    assert.equal(await ev('return document.querySelector("[data-field=cr]").value'),'321');
    assert.match(await ev('return document.querySelector("#shBody").textContent'),/累計 46枚（1回）/);
    assert.match(await ev('return document.querySelector("#shBody").textContent'),/途中差枚の見込み \+175枚/);
    await button('AT');c=await state();assert.equal(c.hit.label,'AT');assert.equal(c.money.credit,321);
    await click('#bUndo');c=await state();assert.equal(c.money.credit,null);assert.equal(c.money.replays.length,1);
    await click('#bUndo');c=await state();assert.equal(c.money.replays.length,0);assert.equal(c.events.some(e=>e.type==='money'),false);
  });
  await test('vivy-hit-credit-two-step-and-cancel',async()=>{
    await start('vivy');const before=await state();await grid('AT当選');
    assert.equal(await ev('return document.querySelector("#sheet").classList.contains("open")'),true);
    assert.match(await ev('return document.querySelector("#shBody").textContent'),/当選契機[\s\S]*通常/);
    assert.match(await ev('return document.querySelector("#shBody").textContent'),/今のクレジット/);
    await click('#shClose');assert.deepEqual(await state(),before);
    await grid('AT当選');await input('[data-field="cr"]',246);await button('当選を記録');
    const c=await state(),hit=c.events.findLast(e=>e.type==='hitStart');assert.equal(hit.cr,246);assert.equal(c.money.credit,246);assert.equal(c.mode,'at');
    await click('#bUndo');assert.equal((await state()).mode,'normal');assert.equal((await state()).money.credit,null);
  });
}finally{fs.writeFileSync(path.join(h.artifacts,'results.json'),JSON.stringify(results,null,2));await h.close()}
if(results.some(r=>!r.ok))process.exitCode=1;
