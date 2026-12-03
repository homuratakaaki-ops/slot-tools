// rec-1202 v0.3: rendered controls, baseline event/export parity and legacy drafts.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {harness,root} from './rec-tokyoghoul.verify.mjs';
const page='/tools/rec/index.html',base='/base/tools/rec/index.html';
const source=fs.readFileSync(path.join(root,page),'utf8');
const baseline=execFileSync('git',['-c',`safe.directory=${root}`,'show','928f8db:tools/rec/index.html'],{cwd:root,encoding:'utf8',maxBuffer:8e6});
const h=await harness({[page]:source,[base]:baseline},'rec-1202');
const {ev,click,button,input}=h,results=[];
await h.send('Page.addScriptToEvaluateOnNewDocument',{source:`const RealDate=Date;window.Date=class extends RealDate{constructor(...a){super(...(a.length?a:['2026-12-03T04:00:00Z']))}static now(){return 1796270400000}};`});
const state=()=>ev('return structuredClone(__rec.S.cur)'),all=()=>ev('return structuredClone(__rec.S)');
// Existing Undo snapshots restore absent optional fields as null.
const undoState=c=>({prevStage:null,parCount:null,...c});
const grid=t=>button(t,'#gridRows'),close=()=>click('#shClose'),undo=()=>click('#bUndo');
const text=s=>ev(`return document.querySelector(${JSON.stringify(s)}).textContent`);
const fresh=()=>({sessions:[],cur:null,settings:{lend:46},stores:[]});
const seed=(data=fresh(),url=page)=>h.seed(url,data,'slot-tools-rec');
const clean=x=>Array.isArray(x)?x.map(clean):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).filter(([k])=>!['id','op','tk','sessionId','at','startAt','endAt','startedAt','endedAt','createdAt','updatedAt','exportedAt','creditAt','prevCreditAt'].includes(k)).map(([k,v])=>[k,clean(v)])):x;
async function test(id,fn){try{await fn();assert.deepEqual(await ev('return __errs'),[]);results.push({id,ok:true});console.log('PASS '+id)}catch(e){results.push({id,ok:false,error:e.stack});console.error('FAIL '+id+' '+e.stack);await h.snapshot('FAIL-'+id)}}
async function start(url=page,pt=129,machine='vivy'){
  await seed(fresh(),url);
  if(machine==='generic')await input('#stMachine','比較用汎用');else await button({vivy:'ViVY',tokyoghoul:'東京喰種',karakuri2:'からくりサーカス2'}[machine],'#scSetup');
  await input('#stRealG',120);await input('#stLcdG',98);
  if(machine==='vivy'){await input('[data-setup-field="pt"] input',pt??'');await input('[data-setup-field="c3"] input',2)}
  await click('#stStart');assert.equal((await state()).machineId,machine);
}
async function reboot(labels=[],note=''){await grid('AT終了');for(const label of labels)await button(label);if(note)await input('#shBody textarea',note);await button('リブートゾーンへ')}
async function finish(){await input('[data-field="gain"]',1500);await input('[data-field="atG"]',200);await input('[data-field="totalG"]',3000);await input('#shBody .setup input',120);await button('終了する')}
async function reload(){await h.open('/empty');await h.open(page)}
async function summary(){await click('#bHint');await button('設定示唆のまとめを見る');const t=await text('#shBody');await close();return t}
async function quit(){await click('#bUtil');await button('やめる・記録する');await input('#shBody input',300);await button('終了する')}
async function exports(){const out={};for(const id of ['nExpJson','nExpNote','nExpText']){await click('#'+id);const s=await ev('return document.querySelector("#shBody textarea").value');out[id]=id==='nExpText'?s:clean(JSON.parse(s));await close()}return out}
async function shot(name,width){
  await ev('if(document.querySelector("#toast.on"))await new Promise(r=>setTimeout(r,1500));');
  const metrics=await ev(`return {width:innerWidth,scroll:document.documentElement.scrollWidth,buttons:[...document.querySelectorAll('#sheet.open button,#scMain:not(.hide) button,#scSetup:not(.hide) button')].filter(b=>b.getClientRects().length).map(b=>{const r=b.getBoundingClientRect();return {text:b.textContent,left:r.left,right:r.right,height:r.height,scroll:b.scrollWidth,client:b.clientWidth}})}`);
  assert.equal(metrics.width,width);assert.equal(metrics.scroll,width);
  for(const b of metrics.buttons)assert.ok(b.left>=-1&&b.right<=width+1,JSON.stringify(b));
  fs.writeFileSync(path.join(h.artifacts,name+'-'+width+'.json'),JSON.stringify(metrics,null,2));await h.snapshot(name+'-'+width);
}
let fixture;
const cond={id:'c20',kind:'slot',lend:46,exchPer1000:52,exch:19.23,label:'20スロ',replayUnit:50,replayLimit:{mode:'fixed',value:500}};
const low={...cond,id:'c5',lend:200,label:'5スロ',exch:5,exchPer1000:200};
const stores=()=>[{id:'a',name:'A店',conds:[cond]},{id:'b',name:'B店',conds:[cond,low]}];
function history(storeId='a',condId='c20',day=2){return {...structuredClone(fixture),id:storeId+day,storeId,condId,cond:structuredClone(condId==='c5'?low:cond),shop:storeId==='a'?'A店':'B店',startAt:`2026-12-0${day}T01:00:00Z`,endAt:`2026-12-0${day}T02:00:00Z`,money:{...fixture.money,endMedal:300}}}
const storeData=(sessions,st=stores())=>({...fresh(),sessions,stores:st});
try{
  await test('example-1-2-3-and-undo',async()=>{
    await start();await grid('AT当選');const before=await state();
    await reboot(['エステラ','銀'],' 終了メモ ');let c=await state(),e=c.events.at(-1);
    assert.deepEqual([c.hit.phase,c.lcdG,c.vPt],['reboot',0,0]);assert.equal(e.text,'リブート 開始　終了画面：エステラ／トロフィー 銀');assert.equal(e.note,'終了メモ');
    assert.deepEqual(e.sel,{screen:'エステラ',_key_screen:'estella',trophy:'銀',_key_trophy:'silver'});assert.match(await text('#log'),/終了画面：エステラ／トロフィー 銀/);
    await undo();assert.deepEqual(await state(),undoState(before));await reboot(['エステラ','銀']);await reload();const inReboot=await state();
    assert.doesNotMatch(await summary(),/エステラ/);await grid('リブート成功');c=await state();assert.equal(c.revive,1);assert.equal(c.events.at(-1).text,'リブート成功');assert.deepEqual(c.events.at(-1).sel,inReboot.events.at(-1).sel);
    assert.equal(await ev('const e=__rec.S.cur.events;return e.at(-1).sel===e.at(-2).sel'),false);
    await undo();assert.deepEqual(await state(),inReboot);await grid('リブート成功');
    await reboot(['ビーチ']);await grid('リブート失敗');assert.match(await text('#shBody'),/終了画面：ビーチ/);assert.doesNotMatch(await text('#shBody'),/コパンダトロフィー|獲得枚数表示/);
    const prior=await state();await finish();c=await state();assert.equal(c.mode,'normal');assert.equal(c.events.findLast(e=>e.type==='hitEnd').sel.screen,'ビーチ');
    const sums=await ev('return __rec.recordSummary(__rec.S.cur)');fs.writeFileSync(path.join(h.artifacts,'summary.json'),JSON.stringify(sums,null,2));
    const t=await summary();assert.match(t,/エステラ：1/);assert.match(t,/ビーチ：1/);
    await undo();assert.deepEqual(await state(),prior);await reload();assert.deepEqual(await state(),prior);
  });
  await test('example-4-empty-and-example-5-dismiss',async()=>{
    await start();await grid('AT当選');const before=await state();await grid('AT終了');await button('エステラ');await close();assert.deepEqual(await state(),before);
    await grid('AT終了');await button('銀');await click('#sheet');assert.deepEqual(await state(),before);
    await reboot();assert.deepEqual((await state()).events.at(-1).sel,{});assert.equal((await state()).events.at(-1).text,'リブート 開始');assert.equal(Object.hasOwn((await state()).events.at(-1),'note'),false);
    await grid('リブート失敗');assert.match(await text('#shBody'),/終了画面：未入力/);await finish();assert.deepEqual((await state()).events.findLast(e=>e.type==='hitEnd').sel,{});
  });
  for(const labels of [[],['銀'],['エステラ','銀','411'],['ビーチ','411']])await test('hitEnd-baseline-'+(labels.join('-')||'empty'),async()=>{
    const out=[];
    for(const url of [base,page]){await start(url);if(url===base){const data=await all();data.cur.rare.bellCommon={n:0,hit:0,nMission:0,nPending:0};await seed(data,url)}await grid('AT当選');if(url===base){await grid('リブート');await grid('リブート失敗');for(const l of labels)await button(l)}else{await reboot(labels);await grid('リブート失敗')}
      await finish();out.push(clean((await state()).events.findLast(e=>e.type==='hitEnd')))}
    assert.deepEqual(out[1],out[0]);fs.writeFileSync(path.join(h.artifacts,'hitEnd-'+(labels.join('-')||'empty')+'.json'),JSON.stringify(out,null,2));
  });
  await test('legacy-draft-success-fail-and-current-at-scope',async()=>{
    await start(base);await grid('AT当選');await grid('リブート');const legacy=await all();await seed(legacy);await grid('リブート失敗');assert.match(await text('#shBody'),/AT終了画面.*コパンダトロフィー.*獲得枚数表示/s);await close();await grid('リブート成功');assert.equal(Object.hasOwn((await state()).events.at(-1),'sel'),false);
    await seed(legacy);await grid('リブート失敗');await button('エステラ');await finish();await grid('AT当選');await reboot(['ビーチ']);const next=await all();delete next.cur.events.at(-1).sel;await seed(next);await grid('リブート成功');assert.equal(Object.hasOwn((await state()).events.at(-1),'sel'),false);
    await reboot(['銀']);assert.equal((await state()).events.at(-1).text,'リブート 開始　トロフィー 銀');await grid('リブート失敗');assert.equal(await text('#shBody > .hint:first-child'),'トロフィー 銀');
  });
  await test('battle-add',async()=>{await start();await grid('AT当選');const before=await state();await grid('バトル');const labels=await ev('return [...document.querySelectorAll("#shBody .opts")].at(-1).querySelectorAll("button").length');assert.equal(labels,10);await button('垣谷');await button('勝利');await button('上乗せ');await button('記録する');const e=(await state()).events.at(-1);assert.equal(e.sel.reward,'上乗せ');assert.equal(e.sel._key_reward,'add');assert.equal(e.text,'バトル　垣谷、勝利、上乗せ');await undo();assert.deepEqual(await state(),undoState(before));await grid('特化ゾーン');assert.doesNotMatch(await text('#shBody'),/上乗せ/);await close()});
  await test('conversation-stage-rare',async()=>{
    await start();const before=await state();await grid('示唆');await button('会話演出が出た');const e=(await state()).events.at(-1);assert.equal(e.type,'extra');assert.equal(e.extra,'会話演出');assert.deepEqual(e.sel,{});assert.deepEqual([e.realG,e.lcdG,e.c3,e.pt],[120,98,2,129]);assert.equal(e.plate,null);assert.match(await text('#log'),/会話演出/);assert.match(await summary(),/会話演出：1/);await undo();assert.deepEqual(await state(),undoState(before));
    await grid('示唆');await button('サンライズ');assert.equal((await state()).stage,'サンライズ');assert.equal((await state()).events.at(-1).sel._key_stage,'sunrise');assert.equal(await text('.stg'),'サンライズ');await undo();assert.deepEqual(await state(),undoState(before));
    for(const [label,key] of [['中段🔔','bell'],['共通🔔','bellCommon']]){await grid('レア役');await button(label);assert.equal((await state()).events.at(-1).rareKey,key);await undo();assert.equal((await state()).rare[key].n,0)}
    await start(base);await grid('レア役');await button('ベル');const old=await all();old.cur.rare.bell.n=1;await seed(old);assert.equal((await state()).events.at(-1).text,old.cur.events.at(-1).text);assert.match(await summary(),/中段🔔/);
  });
  for(const mode of ['normal','zen','ac'])await test('pt-steps-'+mode,async()=>{
    await start();if(mode==='zen'){await grid('前兆');await button('前兆')}if(mode==='ac'){await grid('AC');await button('ACを始める')}
    for(const n of [1,3,5,10]){const c=await state();await click(`[data-step="${n}"]`);assert.deepEqual([(await state()).realG,(await state()).lcdG,(await state()).vPt],[c.realG+n,c.lcdG+n,c.vPt+n]);await reload();await click('#bStepUndo');assert.deepEqual(await state(),c)}
  });
  for(const mode of ['normal','zen','zen-stage','ac'])await test('conversation-entry-'+mode,async()=>{const present=[];for(const url of [base,page]){await start(url);if(mode==='ac'){await grid('AC');await button('ACを始める')}else if(mode.startsWith('zen')){await grid('前兆');await button(mode==='zen'?'前兆':'前兆ステージ')}const label=url===base?'ステージ':'示唆';present.push(await ev('return [...document.querySelectorAll("#gridRows button")].some(b=>b.getClientRects().length&&b.textContent==='+JSON.stringify(label)+')'));if(url===page&&present.at(-1)){const c=await state();await grid('示唆');await button('会話演出が出た');assert.equal((await state()).events.at(-1).extra,'会話演出');await undo();assert.deepEqual(await state(),undoState(c))}}assert.equal(present[1],present[0],mode)});
  await test('pt-empty-direct-and-legacy-steps',async()=>{
    await start(page,null);await click('[data-step="3"]');assert.equal((await state()).vPt,null);assert.equal((await state())._steps.at(-1),3);await click('#bStepUndo');assert.equal((await state()).vPt,null);
    await start();for(const k of ['realG','lcdG']){await click(`[data-cnt="${k}"]`);await click('#kpClear');await button('2','#kpKeys');await button('0','#kpKeys');await button('0','#kpKeys');await click('#kpOk');assert.equal((await state()).vPt,129);await click('#bStepUndo');assert.equal((await state()).vPt,129)}
    await start(base);await click('[data-step="3"]');const old=await all();await seed(old);await click('#bStepUndo');assert.deepEqual([(await state()).realG,(await state()).lcdG,(await state()).vPt],[120,98,129]);
  });
  for(const machine of ['tokyoghoul','karakuri2','generic'])await test('other-machine-parity-'+machine,async()=>{
    const out=[];for(const url of [base,page]){await start(url,129,machine);await click('[data-step="3"]');assert.equal((await state())._steps.at(-1),3);assert.equal(Object.hasOwn(await state(),'vPt'),false);await click('#bStepUndo');await grid('レア役');await button(machine==='generic'?'🍒':'弱🍒');await grid('当選');await button(machine==='generic'?'AT':'AT直撃');if(machine!=='generic')await button('当選を記録');if(machine==='karakuri2')await button('記録する');await grid('AT 終了');await button(machine==='karakuri2'?'幕間チャンスへ（AT後）':'終了する');await quit();out.push({saved:clean(await all()),exports:await exports()})}assert.deepEqual(out[1],out[0]);
  });
  await test('previous-store-examples-and-clear',async()=>{
    await start(page,129,'generic');await quit();fixture=(await all()).sessions[0];
    await seed(storeData([]));assert.equal(await ev('return !!document.querySelector("#stPrevious")'),false);
    await seed(storeData([history()]));assert.equal(await text('#stPrevious'),'前回：A店');await click('#stPrevious');assert.equal(await ev('return document.querySelector("#stPrevious")'),null);assert.equal(await ev('return document.querySelector("#stShop").value'),'A店');assert.equal(await ev('return document.querySelector("#stLend").value'),'46');await click('#stAccount');await button('店舗を選ばずに始める');assert.equal(await text('#stPrevious'),'前回：A店');
    await seed(storeData([history('a','c20',1),history('b','c5',2)]));assert.equal(await text('#stPrevious'),'前回：B店／5スロ');await click('#stPrevious');assert.equal(await ev('return document.querySelector("#stLend").value'),'200');
    await seed(storeData([history('a','c20',1),history('b','c5',2)],[stores()[0]]));assert.equal(await text('#stPrevious'),'前回：A店');
    await seed(storeData([history('b','removed')]));await click('#stPrevious');assert.equal(await text('#shTitle'),'スロットの条件');await button('5スロ');assert.equal(await ev('return document.querySelector("#stLend").value'),'200');
    const old=history();delete old.storeId;old.shop='Ａ 店';await seed(storeData([old]));assert.equal(await text('#stPrevious'),'前回：A店');
    await seed(storeData([history()], [{...stores()[0],conds:[]}]));assert.equal(await ev('return !!document.querySelector("#stPrevious")'),false);
  });
  await test('previous-store-same-as-picker',async()=>{
    const out=[];for(const shortcut of [false,true]){await seed(storeData([history('b','c5',3)]));if(shortcut)await click('#stPrevious');else{await click('#stAccount');await button('B店');await button('5スロ')}out.push({fields:await ev('return ["stShop","stLend","stMedal"].map(id=>document.getElementById(id).value)'),ledger:(await all()).ledger});}assert.deepEqual(clean(out[1]),clean(out[0]));assert.equal(out[1].fields[2],'300');
  });
  await test('previous-store-long-label',async()=>{const st=stores();st[1].name='とても長い店舗名称の表示確認用の店';st[1].conds[1].label='とても長いスロット条件名称';for(const width of [360,390]){await h.width(width);await seed(storeData([history('b','c5')],st));const m=await ev('const b=document.querySelector("#stPrevious"),r=b.getBoundingClientRect(),s=getComputedStyle(b);return {left:r.left,right:r.right,height:r.height,overflow:s.textOverflow,whiteSpace:s.whiteSpace}');assert.ok(m.left>=0&&m.right<=width&&m.height>=44);assert.equal(m.overflow,'ellipsis');assert.equal(m.whiteSpace,'nowrap');await shot('after-setup-long',width)}});
  for(const width of [360,390])await test('screens-'+width,async()=>{
    await h.width(width);
    for(const url of [base,page]){const version=url===base?'before':'after';await start(url);await grid('AT当選');await shot(version+'-at',width);if(url===base){await grid('リブート');await shot(version+'-reboot',width);await grid('リブート失敗');await shot(version+'-at-end',width);await close()}else{await grid('AT終了');await shot(version+'-end-screen',width);await button('リブートゾーンへ');await shot(version+'-reboot',width);await grid('リブート失敗');await shot(version+'-at-end',width);await close()}
      await start(url);await grid('AT当選');await grid('バトル');await shot(version+'-battle',width);await close();await start(url);await grid(url===base?'ステージ':'示唆');await shot(version+'-hints',width);await close();await grid('レア役');await shot(version+'-rare',width);await close();
      for(const exists of [false,true]){await seed(storeData(exists?[history('b','c5')]:[]),url);await shot(version+'-setup-'+(exists?'previous':'empty'),width);if(url===page&&exists){const dims=await ev('return [...document.querySelectorAll("#stAccountSlot button")].map(b=>{const r=b.getBoundingClientRect();return {w:r.width,h:r.height}})');assert.equal(dims.length,2);assert.equal(dims[0].w,dims[1].w);assert.ok(dims.every(d=>d.h>=44))}}
    }
  });
  for(const width of [360,390])await test('battle-text-fit-'+width,async()=>{await h.width(width);const out=[];for(const url of [base,page]){await start(url);await grid('AT当選');await grid('バトル');out.push(await ev('const body=document.querySelector("#shBody"),buttons=[...body.querySelectorAll(".opts")].at(-1).querySelectorAll("button"),measure=b=>({label:b.textContent,scroll:b.scrollWidth,client:b.clientWidth});return {overflow:[...buttons].filter(b=>b.scrollWidth>b.clientWidth).map(measure).sort((a,b)=>a.label.localeCompare(b.label)),add:[...buttons].filter(b=>b.textContent==="上乗せ").map(measure),sheet:{scroll:body.scrollWidth,client:body.clientWidth}}'))}fs.writeFileSync(path.join(h.artifacts,'battle-text-fit-'+width+'.json'),JSON.stringify({baseline:out[0],current:out[1]},null,2));assert.deepEqual(out[1].overflow,out[0].overflow);assert.equal(out[1].add.length,1);assert.ok(out[1].add[0].scroll<=out[1].add[0].client);for(const r of out)assert.ok(r.sheet.scroll<=r.sheet.client)});
}finally{fs.writeFileSync(path.join(h.artifacts,'results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify({pass:results.filter(r=>r.ok).length,fail:results.filter(r=>!r.ok).length,artifacts:h.artifacts}));await h.close()}
if(results.some(r=>!r.ok))process.exitCode=1;
