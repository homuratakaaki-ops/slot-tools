// Rendered start controls and b93c945 baseline parity.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
import {harness,root} from './rec-tokyoghoul.verify.mjs';
const page='/tools/rec/index.html',base='/base/tools/rec/index.html';
const source=fs.readFileSync(path.join(root,page),'utf8');
const baseline=execFileSync('git',['-c',`safe.directory=${root}`,'show','b93c945:tools/rec/index.html'],{cwd:root,encoding:'utf8',maxBuffer:8e6});
const box={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,'js/defs/tokyoghoul.js'),'utf8'),box);
const tg=box.window.SlotToolsDefs.tokyoghoul;
const numeric=tg.setup.find(f=>f.type==='num'&&!f.showWhen);
const hidden=tg.setup.find(f=>f.type==='num'&&f.showWhen&&!f.candsKey);
assert.ok(numeric&&hidden);
const parent=tg.setup.find(f=>f.key===hidden.showWhen.key);
const shown=hidden.showWhen.in[0],off=parent.options.find(v=>!hidden.showWhen.in.includes(v));
assert.ok(off);
const h=await harness({[page]:source,[base]:baseline},'setup-retry');
const {ev,click,input,button}=h,results=[];
const state=()=>ev('return structuredClone(__rec.S.cur)');
const field=key=>`[data-setup-field="${key}"] input`;
const clean=x=>Array.isArray(x)?x.map(clean):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).filter(([k])=>!['id','op','tk','sessionId','at','startAt','endAt','startedAt','endedAt','createdAt','updatedAt','exportedAt','creditAt','prevCreditAt'].includes(k)).map(([k,v])=>[k,clean(v)])):x;
async function check(name,fn){
  try{await fn();assert.deepEqual(await ev('return __errs'),[]);results.push({name,ok:true});console.log('PASS '+name)}
  catch(e){results.push({name,ok:false,error:e.stack});console.error('FAIL '+name+' '+e.stack)}
}
async function setup(machine,url=page){
  await h.seed(url,{sessions:[],cur:null,settings:{lend:46},stores:[]},'slot-tools-rec');
  if(machine==='generic')await input('#stMachine','比較用汎用');
  else{
    const name=await ev(`return __rec.MACHINES[${JSON.stringify(machine)}].name`);
    await button(name,'#scSetup');
  }
  await input('#stRealG',120);await input('#stLcdG',98);
}
async function retry(machine,url){
  await setup(machine,url);
  const key=machine==='vivy'?'c3':numeric.key;
  const error=machine==='vivy'?'周期は1以上で入れてください':'打ち始めの項目は整数で、0以上にしてください';
  await input(field(key),machine==='vivy'?0:-1);await click('#stStart');
  assert.equal(await state(),null);
  assert.equal(await ev('return document.querySelector("#stErr").textContent'),error);
  // 7a5a375 displays an inline alert below the invalid field.
  if(url===base)assert.ok(await ev('return !!document.querySelector("#stErr").getClientRects().length'));
  else{
    const issue=await ev(`await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      const n=document.querySelector("#fieldIssue"),r=n.getBoundingClientRect(),i=n.previousElementSibling;
      return [n.getAttribute("role"),n.innerText,i.getAttribute("aria-invalid"),
        n.checkVisibility({visibilityProperty:true,opacityProperty:true}) && r.width>0 && r.height>0 && r.top>=0 && r.bottom<=innerHeight]`);
    assert.deepEqual(issue,['alert',error,'true',true]);
  }
  if(machine==='vivy'){
    // Correct through the same in-app keypad used by the player.
    await click(field(key));
    if(url===base){await click('#kpClear');await button('2','#kpKeys');await click('#kpOk')}
    else{await button('2','#calcKeys');await click('#calcOk')}
  }else await input(field(key),2);
  assert.equal(await ev(`return document.querySelector(${JSON.stringify(field(key))}).value`),'2');
  await click('#stStart');
  if(url===base){assert.equal(await state(),null);assert.equal(await ev('return document.querySelector("#stErr").textContent'),error)}
  else{const c=await state();assert.equal(c.machineId,machine);assert.equal(c.setup[key],2);if(machine==='vivy')assert.equal(c.c3,2)}
}
try{
  for(const machine of ['vivy','tokyoghoul'])await check(machine+'-invalid-correct-retry',()=>retry(machine,page));
  await check('tokyoghoul-hidden-setup-omitted',async()=>{
    await setup('tokyoghoul');
    const scope=`[data-setup-field="${parent.key}"]`;
    await button(parent.optionLabels?.[shown]??shown,scope);
    await input(field(hidden.key),123);
    assert.ok(await ev(`return !!document.querySelector(${JSON.stringify(field(hidden.key))}).getClientRects().length`));
    await button(parent.optionLabels?.[off]??off,scope);
    assert.equal(await ev(`return document.querySelector(${JSON.stringify(field(hidden.key))}).getClientRects().length`),0);
    await click('#stStart');const c=await state();assert.equal(c.machineId,'tokyoghoul');
    assert.equal(c.setup[parent.key],off);assert.equal(Object.hasOwn(c.setup,hidden.key),false);
  });
  for(const machine of ['vivy','tokyoghoul','generic','karakuri2','hibireturn'])await check('first-start-baseline-parity-'+machine,async()=>{
    const out=[];
    for(const url of [base,page]){
      await setup(machine,url);await input(field('c3'),2);
      if(machine==='vivy')await input(field('pt'),129);
      await click('#stStart');const c=await state();assert.equal(c.machineId,machine);out.push(clean(c));
      assert.deepEqual(await ev('return __errs'),[]);
    }
    assert.deepEqual(out[1],out[0]);
  });
  for(const machine of ['vivy','tokyoghoul'])await check('baseline-reproduces-'+machine+'-retry-failure',()=>retry(machine,base));
}finally{
  fs.writeFileSync(path.join(h.artifacts,'results.json'),JSON.stringify(results,null,2));
  console.log(`rec-setup-retry: ${results.filter(r=>r.ok).length} passed / ${results.filter(r=>!r.ok).length} failed`);
  console.log('artifacts: '+h.artifacts);await h.close();
}
if(results.some(r=>!r.ok))process.exitCode=1;
