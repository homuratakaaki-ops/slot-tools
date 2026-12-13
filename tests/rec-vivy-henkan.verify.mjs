// node --test tests/rec-vivy-henkan.verify.mjs — rendered ViVY suggestion input.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {harness,root} from './rec-tokyoghoul.verify.mjs';
const page='/tools/rec/vivy-henkan-test.html';
const source=fs.readFileSync(path.join(root,'tools/rec/index.html'),'utf8');
const marker='\n})();\n</script>';
assert.equal(source.split(marker).length-1,1);
const exposed=source.replace(marker,'\nwindow.__testHints=summarizeHints;'+marker);
const h=await harness({[page]:exposed},'vivy-henkan');
const {ev,button,click,input,width}=h,results=[];
const state=()=>ev('return structuredClone(__rec.S.cur)');
async function test(id,fn){try{await fn();assert.deepEqual(await ev('return __errs'),[]);results.push({id,ok:true});console.log('PASS '+id)}catch(e){results.push({id,ok:false,error:e.stack});console.error('FAIL '+id+' '+e.stack);await h.snapshot('FAIL-'+id)}}
try{
  await test('conversion-lv2-button-and-summary',async()=>{
    await h.seed(page,undefined,'slot-tools-rec');await width(360);await button('ViVY','#scSetup');
    await input('#stRealG',120);await input('#stLcdG',98);await input('[data-setup-field="c3"] input',2);await input('[data-setup-field="pt"] input',85);await click('#stStart');
    await button('示唆','#gridRows');
    const labels=await ev('return [...document.querySelectorAll("#shBody button")].filter(b=>b.getClientRects().length).slice(0,2).map(b=>b.textContent)');
    assert.deepEqual(labels,['会話演出が出た','変換高確Lv2 移行']);
    const stages=await ev('return [...document.querySelectorAll("#shBody .opts button")].filter(b=>b.getClientRects().length).map(b=>({h:b.getBoundingClientRect().height,font:parseFloat(getComputedStyle(b).fontSize)}))');
    assert.ok(stages.length&&stages.every(x=>x.h>=52&&x.h<=64&&x.font>=16),JSON.stringify(stages));
    const box=await ev('const b=[...document.querySelectorAll("#shBody button")].find(x=>x.textContent==="変換高確Lv2 移行"),r=b.getBoundingClientRect();return {w:r.width,h:r.height,left:r.left,right:r.right,scroll:document.documentElement.scrollWidth,font:getComputedStyle(b).fontSize}');
    assert.equal(box.h,52);assert.equal(box.left>=0,true);assert.equal(box.right<=360,true);assert.equal(box.scroll,360);assert.equal(box.font,'16px');
    await button('変換高確Lv2 移行');const c=await state(),event=c.events.at(-1);
    assert.equal(event.type,'extra');assert.equal(event.text,'変換高確Lv2 移行');assert.equal(event.extra,'変換高確');assert.deepEqual(event.sel,{level:'Lv2',_key_level:'lv2'});
    assert.deepEqual([event.realG,event.lcdG,event.c3,event.pt],[120,98,2,85]);
    assert.equal((await ev('return __testHints(__rec.S.cur)["変換高確"]["Lv2"]')),1);
    await click('#bUndo');assert.equal((await state()).events.length,0);
  });
}finally{fs.writeFileSync(path.join(h.artifacts,'results.json'),JSON.stringify(results,null,2));await h.close()}
if(results.some(r=>!r.ok))process.exitCode=1;
