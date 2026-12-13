import {zeroCycle,assertParity} from './rec-parity.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {harness,root} from './rec-tokyoghoul.verify.mjs';
import {buildTestPage} from './rec-tokyoghoul-build-test-page.mjs';
const source=fs.readFileSync(path.join(root,'tools/rec/index.html'),'utf8');
let baseline=execFileSync('git',['-c','safe.directory='+root,'show','f00eae2:tools/rec/index.html'],{encoding:'utf8',maxBuffer:8e6});
// Serve every baseline script from its actual f00eae2 contents, not today's JS.
const baselineDir=path.join(root,'scratchpad/banchobd-baseline');
for(const match of [...baseline.matchAll(/src="\.\.\/\.\.\/([^"?]+)([^"]*)"/g)]){const file=match[1],target=path.join(baselineDir,file);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,execFileSync('git',['-c','safe.directory='+root,'show','f00eae2:'+file],{maxBuffer:8e6}));baseline=baseline.replace(match[0],'src="/scratchpad/banchobd-baseline/'+file+'"')}
process.env.CHECKER_ARTIFACTS=process.env.BANCHOBD_SHOTS||path.join(root,'scratchpad/banchobd-rec-shots');
const page='/tools/rec/banchobd-test.html',base='/base/tools/rec/banchobd-test.html',missing='/tools/rec/banchobd-missing.html';
const h=await harness({[page]:buildTestPage(source,'f00eae2'),[base]:buildTestPage(baseline,'f00eae2'),[missing]:buildTestPage(source.replace('defs/banchobd.js?','defs/missing-banchobd.js?'),'f00eae2')},'banchobd');
const {ev,click,button,input,field,seed}=h,results=[];
const state=()=>ev('return structuredClone(__rec.S.cur)');
const grid=l=>button(l,'#gridRows');
const reload=async()=>{await h.open('/empty');await h.open(page)};
async function test(id,fn){try{await fn();assert.deepEqual(await ev('return __errs'),[]);results.push({id,ok:true});console.log('PASS '+id)}catch(e){results.push({id,ok:false,error:e.stack});console.error('FAIL '+id+' '+e.stack);await h.snapshot('FAIL-'+id)}}
async function pad(selector,value){await click(selector);await click('#kpClear');for(const n of String(value))await button(n,'#kpKeys');await click('#kpOk')}
// 7a5a375 routes the cycle field to the calculator. Points still use the keypad.
async function cycle(value){
 await click('#stFields [data-setup-field="c3"] input');
 for(const n of String(value))await button(n,'#calcKeys');
 await click('#calcOk');
}
async function start({pt=80,c3=1,url=page,name='押忍！番長番付'}={}){await seed(url);await button(name,'#scSetup');await input('#stRealG',300);await input('#stLcdG',120);if(name==='押忍！番長番付'){await cycle(c3);if(pt!==null)await pad('[data-setup-field="pt"] input',pt)}await click('#stStart');assert.ok(await state())}
async function hit(label='漢磨きチャレンジ'){await grid('当選');await button(label);await button('当選を記録')}
async function fail({g=140,pt=95,real=330}={}){await grid((await state()).hit.label+' 終了');await button('失敗');await button('赤');await pad('[data-field=lcdG]',g);await pad('[data-field=bPt]',pt);await pad('[data-field=realG]',real);await button('失敗を記録')}
async function undoReload(){await click('#bUndo');const before=await state();await reload();assert.deepEqual(await state(),before)}
async function end(){await grid('継続');await button('失敗');await button('記録する');await button('夕方');await pad('[data-field=realG]',50);await button('終了する')}
async function duel(event='書道',result='勝利'){await grid('対決');await button(event);await button('通常');await button(result);await button('記録する')}
const on=()=>ev('return [...document.querySelectorAll("#shBody button.on")].map(b=>b.childNodes[0].textContent)');
const triple=async()=>{const c=await state();return [c.realG,c.lcdG,c.bPt,c.c3]};
try{
await test('B01',async()=>{await start();assert.deepEqual(await triple(),[300,120,80,1]);assert.equal(await ev('return document.querySelector("#cRealG").getClientRects().length'),0);assert.equal(await ev('return document.querySelector("#bPtButton b").textContent'),'80')});
await test('B02',async()=>{await start();await click('[data-step="10"]');await button('ポイント +2','#bPtSteps');assert.deepEqual(await triple(),[310,130,92,1]);await click('#bStepUndo');assert.deepEqual(await triple(),[310,130,90,1]);await click('#bStepUndo');assert.deepEqual(await triple(),[300,120,80,1]);await reload();assert.deepEqual(await triple(),[300,120,80,1])});
await test('B03',async()=>{await start();await grid('レア役');await button('弱🍒');assert.deepEqual(await triple(),[300,120,89,1]);assert.equal((await state()).events.at(-1).pt,89);await undoReload();assert.deepEqual(await triple(),[300,120,80,1])});
await test('B04',async()=>{await start({pt:null});await click('[data-step="5"]');assert.deepEqual(await triple(),[305,125,null,1]);assert.equal(await ev('return document.querySelector("#bPtButton b").textContent'),'—')});
await test('B05',async()=>{await start();await grid('番番ゾーン');await click('[data-step="5"]');await grid('番番ゾーン 終了');await pad('[data-field=endPt]',168);await button('鍛錬あるのみ！（轟）');await button('記録する');let c=await state();assert.equal(c.bPt,168);assert.equal(c.bZone,null);assert.match(c.events.at(-1).text,/80→168（\+88）/);assert.equal(c.events.at(-1).sel.voice,'todorokiDefault');await undoReload();c=await state();assert.equal(c.bZone.pt,80);assert.equal(c.bPt,85)});
await test('B06',async()=>{await start();await grid('規定到達');await button('記録する');assert.equal((await state()).bZen,'reached');await grid('前兆ステージ');await button('前兆ステージへ');assert.equal((await state()).bZen,'stage');await grid('前兆 失敗');const c=await state();assert.equal(c.bZen,null);assert.deepEqual(c.events.slice(-3).map(e=>e.extra),['規定到達','前兆ステージ','前兆失敗'])});
await test('B07',async()=>{await start();await grid('規定到達');await button('記録する');await grid('番番ゾーン');await grid('当選');assert.ok((await on()).includes('規定pt'));await button('漢磨きチャレンジ');await button('当選を記録');const c=await state();assert.equal(c.bZone,null);assert.equal(c.bZen,null);assert.equal(c.events.at(-1).trig,'規定pt')});
await test('B08',async()=>{await start();await hit();assert.equal(await ev('return document.querySelector("[data-step]").getClientRects().length'),0);assert.equal(await ev('return document.querySelector("#bPtSteps").getClientRects().length'),0);await grid('レア役');await button('弱🍒');assert.equal((await state()).bPt,80)});
await test('B09',async()=>{await start();await hit();await grid('漢磨きチャレンジ 終了');await button('失敗');assert.equal(await ev('return document.querySelector("[data-field=lcdG]").value'),'');assert.equal(await ev('return document.querySelector("[data-field=bPt]").value'),'');await pad('[data-field=realG]',330);await button('失敗を記録');assert.equal((await state()).mode,'cz')});
await test('B10',async()=>{await start();await hit();await fail();assert.deepEqual(await triple(),[330,140,95,2]);await undoReload();assert.deepEqual(await triple(),[300,120,80,1]);assert.equal((await state()).mode,'cz')});
await test('B11',async()=>{await start();await hit('漢磨きバトル');await grid('漢磨きバトル 終了');await button('成功');assert.equal((await state()).mode,'at');assert.equal((await state()).hit.label,'AT');assert.equal((await state()).c3,1)});
await test('B12',async()=>{await start();await hit('AT');await duel();assert.equal((await state()).events.at(-1).sel.opponent,'チャッピー');await grid('チャージ結果');assert.ok((await on()).includes('ビクトリーチャージ'));assert.match(await ev('return document.querySelector("#shBody").textContent'),/初期金パネル/);await button('記録する');assert.equal((await state()).events.at(-1).add,null)});
await test('B13',async()=>{await start();await hit('AT');await grid('継続');await button('成功');await button('記録する');await duel('書道','敗北');await grid('チャージ結果');assert.ok((await on()).includes('ライバルボーナス'));assert.doesNotMatch(await ev('return document.querySelector("#shBody").textContent'),/初期金パネル/)});
await test('B14',async()=>{await start();await hit('AT');for(const [trig,result] of [['500枚','突入せず'],['1000枚','成功']]){await grid('CCC・上位');await button('CCCジャッジメント');await button(trig);await button(result);await button('記録する')}assert.equal((await state()).events.filter(e=>e.extra==='CCC').length,2);assert.equal((await state()).bUpper,true);assert.match(await ev('return document.querySelector("#badges").textContent'),/上位AT中/)});
await test('B15',async()=>{await start();await hit('上位AT');await end();assert.deepEqual(await triple(),[50,0,0,0]);assert.equal((await state()).bUpper,false);const events=(await state()).events;assert.equal(events.findLast(e=>e.extra==='継続').op,events.findLast(e=>e.type==='hitEnd').op);await undoReload();assert.equal((await state()).mode,'at');assert.equal((await state()).bUpper,true);assert.deepEqual(await triple(),[300,120,80,1])});
await test('B16',async()=>{await start();await hit('AT');await end();for(let i=0;i<6;i++)await click('[data-step="10"]');await grid('当選');assert.ok((await on()).includes('引き戻し'))});
await test('B17',async()=>{await start();await hit('AT');await end();for(let i=0;i<8;i++)await click('[data-step="10"]');await grid('当選');assert.deepEqual(await on(),[])});
await test('B18',async()=>{await start();await hit('AT');await end();await hit();await fail({g:30});await grid('当選');assert.deepEqual(await on(),[])});
await test('B19',async()=>{await start();await grid('示唆');await button('番記者モード');await button('宗次郎');await button('赤');await button('あり');await button('記録する');await grid('示唆');await button('規定ポイント');await button('岩運び（100pt以内）');await grid('示唆');await button('ステージ');await button('駄菓子屋');await button('記録する');const c=await state();assert.equal(c.events.length,3);assert.deepEqual(c.events[0].sel,{mode:'soujiro',color:'赤',machiko:'あり'});assert.equal(c.events[1].sel.card,'rock100');assert.deepEqual(c.events[2].sel,{stage:'dagashi',kind:'move'});assert.equal(c.stage,'駄菓子屋')});
await test('B20',async()=>{await start();await grid('番番ゾーン');await grid('規定到達');await button('記録する');const c=await state();await click('#hdMenu');await button('ノートを開く');await click('#nExpJson');const json=await ev('return document.querySelector("#shBody textarea").value');assert.deepEqual(JSON.parse(json).cur,c);await seed(page);await click('#hdMenu');await button('ノートを開く');await click('#nImpOpen');await input('#shBody textarea',json);await button('取り込む');const restored=await ev('return __rec.S.sessions.at(-1)');for(const key of ['bZone','bZen','bPt','bUpper','realG','lcdG','c3','events'])assert.deepEqual(restored[key],c[key],key);await reload();assert.equal(await ev('return __rec.S.sessions.at(-1).bPt'),80)});
await test('B21',async()=>{for(const mode of ['zone','zen','upper']){await start();if(mode==='zone')await grid('番番ゾーン');if(mode==='zen'){await grid('規定到達');await button('前兆ステージから記録')}if(mode==='upper')await hit('上位AT');const c=await state();await reload();assert.deepEqual(await state(),c)}});
await test('B22',async()=>{const deterministic=await h.send('Page.addScriptToEvaluateOnNewDocument',{source:"{const NativeDate=Date;globalThis.Date=class extends NativeDate{constructor(...a){super(...(a.length?a:['2026-12-08T00:00:00.000Z']))}static now(){return 1796688000000}};let n=123456;Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)}"});const comparisons=[];for(const name of ['ViVY','東京喰種','からくりサーカス2','汎用']){const outputs=[];for(const url of [base,page]){await seed(url);if(name==='汎用')await input('#stMachine','架空の比較台');else await button(name,'#scSetup');if(url===page && name==='汎用')await zeroCycle(click,button);await click('#stStart');await click('[data-step="5"]');await grid('メモ');await input('#shBody textarea','比較');await button('記録する');outputs.push(await ev('return {json:__rec.toEnvelope(__rec.S.cur),native:structuredClone(__rec.S.cur),ui:[".cnts","#badges","#gridRows"].map(q=>document.querySelector(q).outerHTML)}'))}const clean=x=>{if(Array.isArray(x))return x.map(clean);if(x&&typeof x==='object')return Object.fromEntries(Object.entries(x).filter(([k])=>!['sessionId','at','t','startAt','endAt','startedAt','endedAt','updatedAt','exportedAt','generatedAt'].includes(k)).map(([k,v])=>[k,clean(v)]));return x};assertParity(clean(outputs[1]),clean(outputs[0]),name);comparisons.push({name,equal:true})}fs.writeFileSync(path.join(h.artifacts,'B22.json'),JSON.stringify(comparisons,null,2));await h.send('Page.removeScriptToEvaluateOnNewDocument',{identifier:deterministic.identifier})});
await test('B23',async()=>{await seed(missing);assert.equal(await ev('return [...document.querySelectorAll("#stMachines button")].find(b=>b.textContent==="押忍！番長番付").disabled'),true);await button('からくりサーカス2','#scSetup');await click('#stStart');assert.equal((await state()).machineId,'karakuri2');assert.deepEqual(await ev('return __errs.filter(e=>!e.includes("missing-banchobd"))'),[])});
await test('B24',async()=>{
  for(const label of ['漢磨きチャレンジ','漢磨きバトル']){
    await start({c3:2});
    assert.deepEqual(await triple(),[300,120,80,2]);
    await hit(label);
    const afterHit=await state();
    assert.equal(afterHit.mode,'cz');
    assert.equal(afterHit.hit.label,label);
    assert.equal(afterHit.events.at(-1).type,'hitStart');
    await grid(label+' 終了');await button('成功');
    const afterSuccess=await state();
    assert.equal(afterSuccess.mode,'at');
    assert.equal(afterSuccess.hit.label,'AT');
    const czEnd=afterSuccess.events.findLast(e=>e.type==='hitEnd');
    const atStart=afterSuccess.events.at(-1);
    assert.ok(czEnd);
    assert.equal(czEnd.hit,label);
    assert.equal(atStart.type,'hitStart');
    assert.equal(atStart.hit,'AT');
    assert.ok(czEnd.op!=null);
    assert.equal(czEnd.op,atStart.op);
    const assertRestored=async()=>{
      const restored=await state();
      assert.equal(restored.mode,'cz');
      assert.deepEqual(restored.hit,afterHit.hit);
      for(const key of ['realG','lcdG','bPt','c3'])assert.equal(restored[key],afterHit[key],label+' '+key);
      assert.equal(restored.events.at(-1).type,'hitStart');
      assert.deepEqual(restored.events,afterHit.events);
    };
    await click('#bUndo');await assertRestored();
    await reload();await assertRestored();
  }
});
await test('counter-correction-and-independent-undo',async()=>{await start();await pad('#bPtButton',105);assert.equal((await state()).events.at(-1).prevPt,80);await grid('メモ');await input('#shBody textarea','独立したメモ');await button('記録する');await undoReload();assert.equal((await state()).bPt,105);await undoReload();assert.equal((await state()).bPt,80);await pad('[data-cnt=lcdG]',150);assert.deepEqual(await triple(),[330,150,80,1]);await click('#bStepUndo');assert.deepEqual(await triple(),[300,120,80,1])});
await test('color-replacement-upper-and-cancel',async()=>{await start();await hit();await grid('後半の色');await button('赤');await grid('後半の色 赤');await button('青');await click('#bUndo');assert.equal((await state()).events.find(e=>e.extra==='後半の色').sel.color,'赤');await start();await hit('上位AT');await grid('対決');await button('サッカー');await button('鏡');await button('勝利');await button('記録する');assert.equal((await state()).events.at(-1).sel.opponent,'鏡');await grid('レア役');await button('弁当');assert.equal((await state()).bPt,80);await grid('継続');await button('失敗');await button('記録する');await click('#shClose');await grid('メモ');await input('#shBody textarea','終了をキャンセル');await button('記録する');assert.equal((await state()).events.filter(e=>e.extra==='継続').length,0);assert.equal((await state()).mode,'at')});
await test('definition-failure-preserves-storage',async()=>{await start();await grid('番番ゾーン');const c=await state();await seed(missing,{sessions:[],cur:c,settings:{lend:46},stores:[]});assert.match(await ev('return document.body.textContent'),/機種の定義を読み込めませんでした/);assert.deepEqual(await ev('return JSON.parse(localStorage.getItem("slot-tools-rec-tg-test")).cur'),c)});
await test('setup-and-session-switch-cleanup',async()=>{await seed(page);await button('押忍！番長番付','#scSetup');await click('#stMachineChange');await button('東京喰種','#scSetup');assert.equal(await ev('return document.querySelector("#stLcdG").previousElementSibling.textContent'),'開始 液晶G');assert.equal(await ev('return document.querySelector("#stLcdG").readOnly'),false);await start();await click('#bUtil');await button('やめる・記録する');await input('#shBody input',0);await button('終了する');await click('#hdMenu');await button('新しく打ち始める');await button('からくりサーカス2','#scSetup');await click('#stStart');assert.equal(await ev('return document.querySelector("#bPtButton")'),null);assert.ok(await ev('return document.querySelector("#cRealG").getClientRects().length>0'));assert.equal(await ev('return document.querySelector("#cLcdWrap span").textContent'),'液晶G')});
await test('import-types-and-unknown-fields',async()=>{await start();assert.equal(await ev('const c=structuredClone(__rec.S.cur);c.bPt="80";return __rec.validSession(c)'),false);assert.equal(await ev('const c=structuredClone(__rec.S.cur);c.bUpper=null;return __rec.validSession(c)'),false);assert.equal(await ev('const c=structuredClone(__rec.S.cur);c.future={value:1};return __rec.validSession(c)'),true)});
await test('small-viewport-measurement',async()=>{await h.send('Emulation.setDeviceMetricsOverride',{width:360,height:530,deviceScaleFactor:1,mobile:true});await start();const measurements=await ev('return {width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,controls:[...document.querySelectorAll("#gridRows button,#bPtSteps button,.cnts button")].filter(e=>e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {text:e.textContent,x:r.x,y:r.y,width:r.width,height:r.height,font:s.fontSize,bottom:r.bottom}})}');assert.equal(measurements.width,360);assert.equal(measurements.height,530);assert.ok(measurements.scrollWidth<=360);fs.writeFileSync(path.join(h.artifacts,'360x530-dimensions.json'),JSON.stringify(measurements,null,2));await h.width(390)});
// Required viewport snapshots, captured from real button flows.
await test('screenshots',async()=>{for(const width of [360,390]){await h.width(width);await start();const shot=async n=>{for(let i=0;i<16&&await ev('return document.querySelector("#toast").classList.contains("on")');i++)await new Promise(r=>setTimeout(r,100));await h.snapshot(width+'-'+n)};await shot('normal');await grid('番番ゾーン');await shot('zone');await grid('規定到達');await button('記録する');await shot('reached');await grid('前兆ステージ');await button('前兆ステージへ');await shot('zen');await grid('レア役');await shot('rare');await click('#shClose');await grid('示唆');await shot('hint');await click('#shClose');await hit();await shot('cz');await grid('漢磨きチャレンジ 終了');await button('失敗');await shot('cz-fail');await start();await hit('AT');await shot('at');await duel();await grid('チャージ結果');await shot('charge');await click('#shClose');await grid('対決');await shot('duel');await click('#shClose');await end();await grid('当選');await shot('hit-return');await click('#shClose');await hit('上位AT');await shot('upper');await grid('継続');await button('失敗');await button('記録する');await shot('at-end');await seed(page);await button('押忍！番長番付','#scSetup');await shot('setup')}});
}finally{fs.writeFileSync(path.join(h.artifacts,'results.json'),JSON.stringify(results,null,2));await h.close()}
console.log(`${results.filter(r=>r.ok).length}/${results.length} passed`);if(results.some(r=>!r.ok))process.exitCode=1;
