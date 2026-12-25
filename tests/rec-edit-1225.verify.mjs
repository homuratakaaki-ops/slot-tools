// node --test tests/rec-edit-1225.verify.mjs — REC-EDIT-1225 記録を直す（並び・曖昧の印・旧記録）
import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';
import {harness,root} from './rec-tokyoghoul.verify.mjs';
const page='/tools/rec/e.html',h=await harness({[page]:fs.readFileSync(path.join(root,'tools/rec/index.html'),'utf8')},'edit1225');
const {ev,button,click,input,width}=h;let bad=0;
const T=async(n,f)=>{try{await f();assert.deepEqual(await ev('return __errs'),[]);console.log('PASS',n)}catch(e){bad++;console.log('FAIL',n,e.message.slice(0,600));await h.snapshot('FAIL-'+n)}};
const start=async m=>{await h.seed(page,undefined,'slot-tools-rec');await input('#stMachine',m);await click('#stStart');if(!(await ev('return !!__rec.S.cur')))await click('#stStart')};
const put=(o)=>ev(`const c=__rec.S.cur;c.events.push(Object.assign({id:'x1',at:c.startAt,type:'memo',text:'弱チェ 123/45G',realG:123,lcdG:45},${JSON.stringify(o)}));__rec.save();__rec.render()`);
const get=()=>ev(`return structuredClone(__rec.S.cur.events.find(e=>e.id==='x1'))`);
const row=()=>ev(`return [...document.querySelectorAll('#log .lg')].find(r=>r.textContent.includes('弱チェ')||r.textContent.includes('改'))`+`?.innerText.replace(/\\s+/g,' ')`);
const open=()=>ev(`[...document.querySelectorAll('#log .lg')].find(r=>r.textContent.includes('弱チェ')||r.textContent.includes('改')).click()`);
const save=()=>button('直す','#shFoot');
try{
await start('ViVY');console.log('machine',await ev('return __rec.S.cur?.machineId'));
for(const [n,t,g] of [['none',0,0],['text',1,0],['g',0,1],['both',1,1]])await T('new-'+n,async()=>{
  await ev(`__rec.S.cur.events=__rec.S.cur.events.filter(e=>e.id!=='x1')`);await put({});await open();
  assert.equal(await ev(`return !!document.querySelector('[data-unc=old]')`),false);
  if(t)await click('[data-unc=text]');if(g)await click('[data-unc=g]');await save();
  const e=await get();assert.equal(!!e.uncertain,!!(t||g));assert.deepEqual(e.uncertainAt||{}, {...(t?{text:true}:{}),...(g?{g:true}:{})});
  assert.equal(e.realG,123);assert.equal(e.lcdG,45);assert.equal(e.text,'弱チェ 123/45G');
  const r=await row();console.log('  row:',r);
  await open();assert.deepEqual(await ev(`return [...document.querySelectorAll('.ee-unc')].map(b=>b.classList.contains('on'))`),[!!t,!!g]);await click('#shClose');
});
await T('legacy keep on memo-only',async()=>{await ev(`__rec.S.cur.events=__rec.S.cur.events.filter(e=>e.id!=='x1')`);await put({uncertain:true,note:'n',tags:['a']});const b=await get();console.log('  row:',await row());
  await open();await ev(`document.querySelector('#shBody textarea').value='改 本文'`);await save();const e=await get();delete e.edited;assert.deepEqual(e,{...b,text:'改 本文'})});
await T('legacy place then clear returns',async()=>{await open();await click('[data-unc=g]');assert.equal(await ev(`return document.querySelector('[data-unc=old]').disabled`),true);await click('[data-unc=g]');await save();assert.equal((await get()).uncertain,true);assert.equal((await get()).uncertainAt,undefined);
  await open();await click('[data-unc=g]');await save();assert.deepEqual((await get()).uncertainAt,{g:true});await open();assert.equal(await ev(`return !!document.querySelector('[data-unc=old]')`),false);await click('[data-unc=g]');await save();assert.equal((await get()).uncertain,undefined)});
await T('link + G text rewrite with g flag',async()=>{await ev(`__rec.S.cur.events=__rec.S.cur.events.filter(e=>e.id!=='x1')`);await put({uncertain:true,uncertainAt:{g:true}});await open();const n=`.ee-two input`;await input(n,130);await save();const e=await get();assert.equal(e.lcdG,52);assert.equal(e.text,'弱チェ 130/52G');
  await open();await button('実Gと液晶Gを一緒に動かす','#shBody');await input(n,140);await save();assert.equal((await get()).lcdG,52)});
await T('reload keeps',async()=>{const e=await get();await h.open(page);assert.deepEqual(await get(),e)});
for(const w of [320,360,390]){await width(w);for(const leg of [0,1])await T('layout-'+w+(leg?'-legacy':''),async()=>{
  await ev(`__rec.S.cur.events=__rec.S.cur.events.filter(e=>e.id!=='x1')`);await put(leg?{uncertain:true}:{uncertain:true,uncertainAt:{g:true}});await open();await new Promise(r=>setTimeout(r,250));
  const m=await ev(`const b=document.querySelector('#shBody'),q=s=>b.querySelector(s).getBoundingClientRect();const i=[...b.querySelectorAll('.ee-two input')].map(x=>x.getBoundingClientRect());return {over:b.scrollWidth-b.clientWidth,doc:document.documentElement.scrollWidth-innerWidth,scroll:b.scrollTop,ta:q('textarea').top,bt:b.getBoundingClientRect().top,sameRow:i[0].top===i[1].top,w:i.map(r=>Math.round(r.width)),unc:[...b.querySelectorAll('.ee-unc')].map(x=>x.getBoundingClientRect().height),bodyH:b.clientHeight}`);console.log('  ',JSON.stringify(m));
  assert.ok(m.over<=0&&m.doc<=0&&m.scroll===0&&m.sameRow);await h.snapshot('L'+w+(leg?'o':''));await click('#shClose')})}
await width(360);await h.snapshot('log');
await start('ハイビリターン30');await T('no lcd',async()=>{await put({lcdG:undefined,text:'弱チェ'});await open();await new Promise(r=>setTimeout(r,250));console.log('  lcd?',await ev(`return __rec.MACHINES[__rec.S.cur.machineId].lcdG`),await ev(`return [...document.querySelectorAll('.ee-two input')].map(x=>x.getBoundingClientRect().width)`));await h.snapshot('nolcd')});
}finally{console.log(h.artifacts,'bad',bad);await h.close()}
process.exit(bad?1:0)
