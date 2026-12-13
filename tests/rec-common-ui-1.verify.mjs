function oldMenu(){return ev('return ["/tools/rec/ui1-before.html"].includes(location.pathname)')}
// All mutations in the comparison journeys use rendered controls, never app functions.
import {zeroCycle,assertParity} from './rec-parity.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {harness,root} from './rec-tokyoghoul.verify.mjs';
const current='/tools/rec/index.html',before='/tools/rec/ui1-before.html';
const baseline=execFileSync('git',['-c',`safe.directory=${root.replaceAll('\\','/')}`,'show','587e006:tools/rec/index.html'],{cwd:root,encoding:'utf8'});
const h=await harness({[current]:fs.readFileSync(path.join(root,current),'utf8'),[before]:baseline},'common-ui-1');
const {ev,click,button,input}=h,results=[];
const shots=process.env.REC_UI1_SHOTS||h.artifacts;
fs.mkdirSync(shots,{recursive:true});
// Fix the clock so text exports remain comparable too; IDs alone are normalized.
await h.send('Page.addScriptToEvaluateOnNewDocument',{source:`const RealDate=Date;window.Date=class extends RealDate{constructor(...a){super(...(a.length?a:['2026-11-30T13:05:00+09:00']))}static now(){return 1796011500000}};`});
const machines=['generic','karakuri2','hibireturn','tokyoghoul','vivy'];
const labels={karakuri2:'からくりサーカス2',hibireturn:'ハイビリターン30',tokyoghoul:'東京喰種',vivy:'ViVY'};
const grid=s=>button(s,'#gridRows'),close=()=>click('#shClose');
const text=s=>ev(`return document.querySelector(${JSON.stringify(s)}).textContent`);
const state=()=>ev('return structuredClone({cur:__rec.S.cur,sessions:__rec.S.sessions})');
function normalize(v){
  if(Array.isArray(v))return v.map(normalize);
  if(v&&typeof v==='object')return Object.fromEntries(Object.entries(v).filter(([k])=>!['id','op','tk','sessionId','edId','at','startAt','endAt','startedAt','endedAt','createdAt','updatedAt','exportedAt','creditAt','prevCreditAt'].includes(k)).map(([k,x])=>[k,normalize(x)]));
  return v;
}
// rec-1202で意図した新カウンタ・リブート開始の選択情報だけを現行Vivyから除き、他の保存値は完全比較する。
function normalizeVivy1202(v){
  if(Array.isArray(v))return v.map(normalizeVivy1202);
  if(v&&typeof v==='object'){const out=Object.fromEntries(Object.entries(v).map(([k,x])=>[k,normalizeVivy1202(x)]));if(out.rare)delete out.rare.bellCommon;if(out.type==='phase'&&out.phase==='reboot'){delete out.gain;delete out.sel;delete out.tags;delete out.keys;if(typeof out.text==='string')out.text=out.text.replace(/　(?:獲得 [\d,]+枚(?:／.*)?|終了画面：.*)$/,'')}return out}
  if(typeof v==='string'&&/^[{[]/.test(v)){try{const data=JSON.parse(v),indent=v.match(/\n( +)\S/)?.[1];return JSON.stringify(normalizeVivy1202(data),null,indent)}catch{}}
  return typeof v==='string'?v.replace(/(リブート 開始)　獲得 [\d,]+枚/g,'$1'):v;
}
async function test(id,fn){try{await fn();assert.deepEqual(await ev('return __errs'),[]);results.push({id,ok:true});console.log('PASS '+id)}catch(e){results.push({id,ok:false,error:e.stack});console.error('FAIL '+id+' '+e.stack);await h.snapshot('FAIL-'+id)}}
async function start(machine='generic',url=current,shop='',dai='',parity=false){
  await h.seed(url,undefined,'slot-tools-rec');
  if(machine==='generic')await input('#stMachine','汎用試験');else await button(labels[machine],'#scSetup');
  await input('#stShop',shop);await input('#stDai',dai);await input('#stMedal',100);
  if(parity && url===current && machine==='generic')await zeroCycle(click,button);
  await click('#stStart');
  assert.equal((await state()).cur.machineId,machine);
}
async function rare(machine,strong=false){
  await grid('レア役');
  if(machine==='generic'&&strong)await button('強');
  await button(machine==='generic'?'🍒':machine==='hibireturn'?'🍒チェリー':'弱🍒');
}
const hitConfirm=()=>ev('return document.querySelector("#shFoot")?.innerText.includes("当選を記録")||false');
async function hit(machine,upper=false){
  if(machine==='vivy'){await grid('AT当選');const twoStep=await hitConfirm();if(twoStep)await button('当選を記録','#shFoot');return twoStep}
  await grid('当選');await button(machine==='generic'?'AT':machine==='hibireturn'?'BIG':upper?'上位AT':'AT直撃');
  if(machine!=='generic')await button('当選を記録');
  if(machine==='karakuri2'&&!upper)await button('記録する');
}
async function end(machine,twoStep=false){
  if(machine==='vivy'){if(!twoStep)await grid('リブート');else{await grid('AT終了');await input('[data-vivy-field="獲得枚数（終了画面の表示）"]',1500);await button('リブートゾーンへ');}await grid('リブート失敗');if(!twoStep)await input('[data-field="gain"]',1500);await input('[data-vivy-field="pt"]',1);await input('#shBody .setup input',5);await button('終了する');return}
  const c=(await state()).cur;await grid(c.hit.label+' 終了');
  if(machine==='hibireturn')await button('白');
  await button(machine==='karakuri2'?'幕間チャンスへ（AT後）':machine==='hibireturn'?'終了する（32G中へ）':'終了する');
}
async function quit(){await click('#bUtil');await button((await oldMenu())?'やめる（終了して記録する）':'やめる・記録する');await input('#shBody input',350);await button('終了する');assert.equal((await state()).cur,null)}
async function output(id){await click('#'+id);const v=await ev('return document.querySelector("#shBody textarea").value');await close();return id==='nExpText'?v:normalize(JSON.parse(v))}
async function journey(machine,url){
  await start(machine,url,'試験店','123',true);const states=[];
  const capture=async()=>states.push(normalize(await state()));
  await capture();await rare(machine);await capture();
  if(machine==='generic'){await rare(machine,true);await capture()}
  await click('#bUndo');await capture();await rare(machine,machine==='generic');await capture();
  await click('[data-step="10"]');await capture();await click('#bStepUndo');await capture();
  await click('#bMinus');await capture();await click('#bDeposit');await button('+5,000');await capture();
  await click('#bReplay');await capture();await click('#bCredit');for(const n of ['2','5','0'])await button(n,'#calcKeys');await click('#calcOk');await capture();
  const twoStep=await hit(machine);await capture();await end(machine,twoStep);await capture();
  await h.open('/empty');await h.open(url);await capture();await quit();await capture();
  const out={states,text:await output('nExpText'),json:await output('nExpJson'),note:await output('nExpNote')};
  assert.deepEqual(await ev('return __errs'),[]);return out;
}
async function dimensions(){
  const d=await ev(`const rect=n=>{const r=n.getBoundingClientRect();return {w:r.width,h:r.height,scroll:n.scrollWidth,client:n.clientWidth,nowrap:getComputedStyle(n).whiteSpace,text:n.textContent}};return {width:innerWidth,scroll:document.documentElement.scrollWidth,values:[...document.querySelectorAll('.mpill b')].map(rect),headers:['hdTitle','hdSub'].map(id=>rect(document.getElementById(id))),undo:rect(document.getElementById('bUndo'))}`);
  assert.ok(d.scroll<=d.width,JSON.stringify(d));assert.equal(d.values.length,6);
  for(const v of [...d.values,...d.headers]){assert.ok(v.scroll<=v.client,JSON.stringify(v));assert.equal(v.nowrap,'nowrap')}
  assert.ok(d.undo.w>=120&&d.undo.h>=44,JSON.stringify(d.undo));return d;
}
async function screenshot(machine,screen,width,version){
  await ev('window.scrollTo(0,0);');const shot=await h.send('Page.captureScreenshot',{format:'png'});
  fs.writeFileSync(path.join(shots,`rec-common-ui-1_${machine}_${screen}_${width}_${version}.png`),Buffer.from(shot.data,'base64'));
}
try{
  for(const machine of machines)await test('parity-'+machine,async()=>assertParity(machine==='vivy'?normalizeVivy1202(await journey(machine,current)):await journey(machine,current),await journey(machine,before)));
  for(const machine of machines)await test('removed-'+machine,async()=>{
    await start(machine);assert.equal(await ev('return document.querySelectorAll("#rareCounts,#scMain .rc,#scMain .rcv,#scMain .sw").length'),0);
    assert.doesNotMatch(await text('#scMain'),/表示\s*[弱強]/);await rare(machine);const twoStep=await hit(machine);assert.equal(await ev('return document.querySelectorAll("#rareCounts,#scMain .sw").length'),0);await end(machine,twoStep);assert.equal(await ev('return document.querySelectorAll("#rareCounts,#scMain .sw").length'),0);
  });
  await test('example-1',async()=>{
    await start();await rare('generic',true);assert.match(await text('#log'),/強🍒（1回目）/);
    assert.equal(await ev('return document.querySelectorAll("#rareCounts").length'),0);
    await click('#bHint');await button('設定示唆のまとめを見る');assert.deepEqual(await ev('return [...document.querySelectorAll("#shBody .note")].flatMap(n=>n.textContent.split("　／　")).map(t=>t.split("：")).find(([label])=>label==="強🍒")'),['強🍒','1']);await close();
  });
  await test('money-panel-background',async()=>{
    await start();const styles=await ev('const p=document.querySelector("#scMain .mrow"),probe=document.createElement("div");probe.style.backgroundColor="var(--panel)";probe.style.borderColor="var(--line)";document.body.append(probe);const expected=getComputedStyle(probe),s=getComputedStyle(p),result={background:s.backgroundColor,panel:expected.backgroundColor,border:s.borderWidth,line:expected.borderColor,cells:[...p.children].map(n=>{const c=getComputedStyle(n);return {left:c.borderLeftWidth,top:c.borderTopWidth,leftColor:c.borderLeftColor,topColor:c.borderTopColor}})};probe.remove();return result');
    assert.equal(styles.background,styles.panel);assert.equal(styles.border,'0px');
    assert.deepEqual(styles.cells.map(c=>[c.left,c.top]),[['0px','0px'],['1px','0px'],['1px','0px'],['0px','1px'],['1px','1px'],['1px','1px']]);
    for(const c of styles.cells){if(c.left==='1px')assert.equal(c.leftColor,styles.line);if(c.top==='1px')assert.equal(c.topColor,styles.line)}
  });
  await test('example-2',async()=>{await start();await rare('generic',true);await click('#bUndo');assert.equal((await state()).cur.rare.cherry.s,0);assert.doesNotMatch(await text('#log'),/強🍒（1回目）/)});
  await test('example-3',async()=>{await start();const c=(await state()).cur;await click('[data-step="10"]');assert.deepEqual([(await state()).cur.realG,(await state()).cur.lcdG],[c.realG+10,c.lcdG+10]);await click('#bStepUndo');assert.deepEqual([(await state()).cur.realG,(await state()).cur.lcdG],[c.realG,c.lcdG])});
  await test('example-4',async()=>{await start('karakuri2');await hit('karakuri2');assert.equal(await text('#badges .badge:nth-child(2)'),'SHOW TIME復活 0');await grid('AT 終了');await button('SHOW TIME復活した（AT継続）');assert.equal(await text('#badges .badge:first-child'),'AT中');assert.equal(await ev('return document.querySelector("#badges .badge").classList.contains("hit")'),true);assert.equal(await text('#badges .badge:nth-child(2)'),'SHOW TIME復活 1');const c=await state();await click('#badges .badge:nth-child(2)');assert.deepEqual(await state(),c)});
  await test('example-5',async()=>{await start('karakuri2');await hit('karakuri2',true);assert.equal(await ev('return document.querySelectorAll("#rareCounts").length'),0);assert.match(await text('#badges'),/🍉/);assert.doesNotMatch(await text('#badges'),/SHOW TIME復活/)});
  await test('example-6',async()=>{await start('hibireturn');await rare('hibireturn');assert.match(await text('#gridRows'),/🍒チェリー\s*1/);assert.equal(await ev('return document.querySelectorAll("#rareCounts").length'),0)});
  await test('example-7',async()=>{await start();assert.equal(await text('#mStockBalance'),'—');assert.equal(await text('#mRep'),'0枚')});
  await test('example-8',async()=>{await start();await click('#bDiffCell');assert.equal(await text('#calcTitle'),'クレジット');assert.equal(await ev('return document.querySelector("#calc").classList.contains("open")'),true);await click('#calcX')});
  await test('example-9',async()=>{await start();assert.equal(await text('#hdSub'),'13:05〜')});
  await test('header-and-money-entrypoints',async()=>{
    await start('generic',current,'試験店','123');assert.equal(await text('#hdTitle'),'汎用試験');assert.equal(await text('#hdSub'),'試験店 123番 ・ 13:05〜');
    const sheets=[];for(const id of ['bStock','bStockCell']){await click('#'+id);sheets.push(await text('#sheet'));await close()}assert.equal(sheets[0],sheets[1]);
    for(const label of ['ノートを開く','店舗・貯玉管理']){await click('#hdMenu');await button(label);assert.equal(await ev('return document.querySelector("#hdSub").getClientRects().length'),0);await click('#hdMenu');await button((await oldMenu())?'記録に戻る':'実戦画面に戻る');assert.equal(await text('#hdSub'),'試験店 123番 ・ 13:05〜')}
    await click('#bUtil');await button((await oldMenu())?'打ち始めの情報を直す':'打ち始めの情報');await ev(`document.querySelectorAll('#shBody input')[2].id='ui1Shop'`);await input('#ui1Shop','変更店');await button('この内容で直す');assert.equal(await text('#hdSub'),'変更店 123番 ・ 13:05〜');assert.equal(await text('#hdTitle'),'汎用試験');
    await quit();assert.equal(await ev('return document.querySelector("#hdSub").getClientRects().length'),0);await click('#hdMenu');await button('新しく打ち始める');assert.equal(await ev('return document.querySelector("#hdSub").getClientRects().length'),0);
  });
  await test('badge-state-colors',async()=>{
    await start();assert.equal(await ev('return document.querySelector("#badges .badge").className'),'badge on');
    await grid('当選');await button('CZ');assert.equal(await ev('return document.querySelector("#badges .badge").className'),'badge par');
    await start('tokyoghoul');await grid('前兆');await button('前兆ステージ');assert.equal(await ev('return document.querySelector("#badges .badge").className'),'badge zen');
    const data=await ev('return structuredClone(__rec.S)');
    for(const mode of ['at','cz']){data.cur.mode=mode;data.cur.hit=null;await h.seed(current,data,'slot-tools-rec');assert.equal(await ev('return document.querySelector("#badges .badge").className'),'badge '+(mode==='at'?'hit':'par'))}
  });
  await test('money-large-values',async()=>{
    await start();const data=await ev('return structuredClone(__rec.S)');
    Object.assign(data.cur.money,{stockStart:99999999,credit:12345678,deposits:[{at:data.cur.startAt,amount:99999999}],spends:[{at:data.cur.startAt,amount:12345678}],replays:[{at:data.cur.startAt,amount:1234567}]});
    for(const width of [360,390]){await h.width(width);await h.seed(current,data,'slot-tools-rec');await dimensions();const styles=await ev('return [...document.querySelectorAll(".mpill b")].map(n=>({font:parseFloat(getComputedStyle(n).fontSize),overflow:getComputedStyle(n).textOverflow}))');assert.ok(styles.every(s=>s.font>=10&&s.overflow!=="ellipsis"))}
  });
  await test('money-chevron-360',async()=>{
    await start();const data=await ev('return structuredClone(__rec.S)');const t0=data.cur.startAt,t1=new Date(Date.parse(t0)+60000).toISOString();
    Object.assign(data.cur.money,{stockStart:9999999,startMedal:9999999,credit:0,creditAt:t0,replays:[],spends:[{at:t1,amount:1000}]});
    await h.width(360);await h.seed(current,data,'slot-tools-rec');
    assert.equal(await text('#mStockBalance'),'9,999,999枚');assert.equal(await text('#mDiff'),'-9,999,999※');
    const cells=await ev(`return ['#mStockBalance','#mDiff'].map(s=>{const b=document.querySelector(s),v=b.parentElement,r=b.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(b);const rects=[...range.getClientRects()];return {s,lines:rects.length,textRight:Math.max(...rects.map(x=>x.right)),chevronLeft:r.right+parseFloat(getComputedStyle(v).columnGap||0),after:getComputedStyle(v,'::after').content,scroll:b.scrollWidth,client:b.clientWidth}})`);
    fs.writeFileSync(path.join(h.artifacts,'money-chevron-360.json'),JSON.stringify(cells,null,2));await h.snapshot('money-chevron-360');
    for(const c of cells){assert.equal(c.after,'"›"',JSON.stringify(c));assert.equal(c.lines,1,JSON.stringify(c));assert.ok(c.scroll<=c.client,JSON.stringify(c));assert.ok(c.textRight<=c.chevronLeft,JSON.stringify(c))}
  });
  for(const width of [360,390]){
    for(const machine of machines)await test('layout-'+machine+'-'+width,async()=>{await h.width(width);await start(machine);const d=await dimensions();fs.writeFileSync(path.join(h.artifacts,`layout-${machine}-${width}.json`),JSON.stringify(d,null,2))});
    for(const [machine,screen] of [['generic','normal'],['generic','at'],['karakuri2','showtime'],['tokyoghoul','normal'],['vivy','normal']])await test('shots-'+machine+'-'+screen+'-'+width,async()=>{
      for(const [url,version] of [[before,'before'],[current,'after']]){await h.width(width);await start(machine,url,'試験店','123');if(screen!=='normal')await hit(machine);if(version==='after')await dimensions();await screenshot(machine,screen,width,version)}
    });
  }
}finally{
  fs.writeFileSync(path.join(h.artifacts,'results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify({pass:results.filter(r=>r.ok).length,fail:results.filter(r=>!r.ok).length,artifacts:h.artifacts,shots}));await h.close();
}
if(results.some(r=>!r.ok))process.exitCode=1;
