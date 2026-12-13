function oldMenu(){return ev('return ["/base/tools/rec/vivy-test.html"].includes(location.pathname)')}
// CDP harness shared with the Tokyo Ghoul regression suite; no npm dependencies.
import {zeroCycle,assertParity} from './rec-parity.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
import {harness,root} from './rec-tokyoghoul.verify.mjs';
const page='/tools/rec/vivy-test.html',base='/base/tools/rec/vivy-test.html';
const source=fs.readFileSync(path.join(root,'tools/rec/index.html'),'utf8');
const baseline=execFileSync('git',['-c','safe.directory='+root,'show','edc67e3:tools/rec/index.html'],{cwd:root,encoding:'utf8',maxBuffer:8e6});
// v0.6 changes only the duel reward selector and suggestion menu decorations.
const tgDefinition=(html,end)=>{if(html.includes(',tokyoghoul:window.')){const box={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'js/defs/tokyoghoul.js'),'utf8'),box);const start=html.indexOf('const MACHINES=');return JSON.parse(JSON.stringify(vm.runInNewContext(html.slice(start,html.indexOf('\n};',start)+3)+';MACHINES.tokyoghoul',box)))}return JSON.parse(JSON.stringify(vm.runInNewContext('('+html.slice(html.indexOf(',tokyoghoul:')+12,html.indexOf(end,html.indexOf(',tokyoghoul:')))+')')))};
const tgCurrent=tgDefinition(source,'\n  ,vivy:'),tgBase=tgDefinition(baseline,'\n};');
assert.equal(tgCurrent.atExtras[0].rewardSelect.key,'bites');
assert.equal(tgCurrent.atExtras[0].nums[0].label,'獲得枚数');
delete tgCurrent.atExtras[0].rewardSelect;
tgCurrent.atExtras[0].nums[0].label=tgBase.atExtras[0].nums[0].label;
tgCurrent.atExtras[0].nums[0].showWhen=tgBase.atExtras[0].nums[0].showWhen;
assert.equal(tgCurrent.extras[0].memo,false);tgCurrent.extras[0].memo=tgBase.extras[0].memo;
tgCurrent.extras[0].items.forEach(it=>it.groups.forEach(g=>g.options.forEach(o=>{delete o.hl;delete o.hc})));
assert.equal(tgCurrent.edCards.style,'cards');
delete tgCurrent.edCards.style;
tgCurrent.edCards.cats.forEach(o=>{delete o.tone});
assert.equal(tgCurrent.edCards.cats.find(o=>o.k==='edBlueS').names,'亜門・篠原・滝澤・真戸（暁・呉緒）・丸手');
tgCurrent.edCards.cats.find(o=>o.k==='edBlueS').names=tgBase.edCards.cats.find(o=>o.k==='edBlueS').names;
for(const key of ['rareFixHidden','resetJudge','hitMarks','kiteiChoices','rareSection','hitTriggersBy','rareButtonSub','hintLabelOnly','hanbetsuScreen'])delete tgCurrent[key];
tgCurrent.hitKiteiG=tgBase.hitKiteiG;
for(const key of ['seatState','prevCzKiteiG'])tgCurrent.setup[tgCurrent.setup.findIndex(f=>f.key===key)]=tgBase.setup.find(f=>f.key===key);
tgCurrent.hitTriggers=tgBase.hitTriggers;
tgCurrent.hits.find(h=>h.label==='AT').grid=tgBase.hits.find(h=>h.label==='AT').grid;
delete tgCurrent.hits.find(h=>h.label==='AT').overPick;
const withoutPresentation=value=>JSON.parse(JSON.stringify(value,(key,item)=>['wrap','disp','dispSub','stepSubs','stepLabels'].includes(key)?undefined:item));
assert.deepEqual(withoutPresentation(tgCurrent),withoutPresentation(tgBase),'Tokyo Ghoul definition is unchanged outside the v0.6 reward/menu, v0.7 ED presentation and hanbetsu-1 fields');

const expose=s=>s.replace('\n})();\n</script>','\nwindow.__v={doImport,toChecker,sendToChecker};\n})();\n</script>');
const h=await harness({[page]:expose(source),[base]:expose(baseline)},'regression');
const {ev,click,button,input,field}=h,results=[];
const state=()=>ev('return structuredClone(__rec.S.cur)');
const grid=s=>button(s,'#gridRows'),close=()=>click('#shClose'),undo=()=>click('#bUndo');
const value=(label,v)=>input('[data-vivy-field="'+label+'"]',v);
async function start(pt=85){await h.seed(page,undefined,'slot-tools-rec');await button('ViVY','#scSetup');await input('#stRealG',120);await input('#stLcdG',98);await input('[data-setup-field="c3"] input',2);if(pt!==null)await input('[data-setup-field="pt"] input',pt);await click('#stStart');assert.equal((await state()).mid,'s0041');}
async function reloadUndo(){await undo();const before=await state();await h.open('/empty');await h.open(page);assert.deepEqual(await state(),before);}
async function ac(){await grid('AC');await button('青');await button('ACを始める');}
async function zen(stage=false){await grid('規定到達');await button(stage?'アーカイブモード':'規定到達');}
async function at(){await grid('AT当選');if(await ev('return document.querySelector("#sheet").classList.contains("open")'))await button('当選を記録');}
async function endSheet(){await grid('AT終了');await button('リブートゾーンへ');await grid('リブート失敗');}
async function quit(){await click('#bUtil');await button((await oldMenu())?'やめる（終了して記録する）':'やめる・記録する');await input('#shBody input',0);await button('終了する');}
async function test(id,fn){try{await fn();assert.deepEqual(await ev('return __errs'),[]);results.push({id,ok:true});console.log('PASS '+id)}catch(e){results.push({id,ok:false,error:e.stack});console.error('FAIL '+id+' '+e.stack);await h.snapshot('FAIL-'+id);}}
try{
 await test('V32-seat-without-prev-kitei',async()=>{
  await h.seed(page,undefined,'slot-tools-rec');await button('ViVY','#scSetup');
  assert.doesNotMatch(await ev('return document.querySelector("#scSetup").textContent'),/前回の規定pt/);
  assert.equal(await ev('return document.querySelectorAll("[data-setup-field=prevKiteiPt]").length'),0);
  assert.equal(await ev('return [...document.querySelectorAll("[data-setup-field=stage] button")].find(b=>b.textContent==="ゾディアック・サインズ・フェス").textContent'),'ゾディアック・サインズ・フェス');
 });
 await test('V33-legacy-prev-kitei-roundtrip',async()=>{
  await start();const legacy=await state();legacy.setup.prevKiteiPt=222;
  await h.seed(page,{sessions:[],cur:legacy,settings:{lend:46},stores:[]},'slot-tools-rec');
  await h.open('/empty');await h.open(page);
  assert.deepEqual(await state(),legacy);
  assert.equal(await ev('return __rec.validSession(__rec.S.cur)'),true);
  await quit();await click('#nExpJson');
  const raw=await ev('return document.querySelector("#shBody textarea").value');
  assert.equal(JSON.parse(raw).sessions[0].setup.prevKiteiPt,222);await close();
  await h.seed(page,undefined,'slot-tools-rec');await click('#hdMenu');await button('ノートを開く');
  await click('#nImpOpen');await input('#shBody textarea',raw);await button('取り込む');
  assert.equal(await ev('return __rec.S.sessions.length'),1);
  assert.equal(await ev('return __rec.S.sessions[0].setup.prevKiteiPt'),222);
 });
 await test('V35-legacy-prev-kitei-edit-roundtrip',async()=>{
  await start();await quit();
  const legacy=await ev('return structuredClone(__rec.S.sessions[0])');
  legacy.setup.prevKiteiPt=222;assert.ok(legacy.endAt);
  for(const editSeat of [false,true]){
   await h.seed(page,{sessions:[legacy],cur:null,settings:{lend:46},stores:[]},'slot-tools-rec');
   await click('#hdMenu');await button('ノートを開く');
   await button('打ち始め・終了の情報を直す','#nList');
   if(editSeat)await button('Lv2','[data-setup-edit] [data-setup-field="henkan"]');
   else{
    const selector=await ev(`const label=[...document.querySelectorAll('#shBody .lbl')].find(e=>e.textContent==='終わりのメモ');label.nextElementSibling.id='legacyEndNote';return '#legacyEndNote'`);
    await input(selector,'旧記録のメモを修正');
   }
   await button('この内容で直す');
   await h.open('/empty');await h.open(page);
   await click('#hdMenu');await button('ノートを開く');await click('#nExpJson');
   const saved=JSON.parse(await ev('return document.querySelector("#shBody textarea").value')).sessions[0];
   assert.equal(saved.setup.prevKiteiPt,222);
   assert.deepEqual(saved.setup,{...legacy.setup,...(editSeat?{henkan:'lv2'}:{})});
   assert.equal(saved.endNote,editSeat?legacy.endNote:'旧記録のメモを修正');
   await close();
  }
 });
 await test('V34-stage-short-display',async()=>{
  await h.width(360);await start();await grid('示唆');
  const metrics=await ev(`return [...document.querySelectorAll('#shBody .opts button')].map(b=>{const r=document.createRange();r.selectNodeContents(b);const wraps=[...b.querySelectorAll('span.pop-wrap')].map(s=>{const range=document.createRange();range.selectNodeContents(s);return {text:s.textContent,lines:range.getClientRects().length}});return {text:b.textContent,lines:new Set([...b.childNodes].flatMap(n=>{const range=document.createRange();range.selectNodeContents(n);return [...range.getClientRects()].filter(r=>r.height>0).map(r=>r.top)})).size,wraps,scroll:b.scrollWidth,width:b.clientWidth}})`);
  assert.deepEqual(metrics.map(m=>m.text),['ニーアランド','サンライズ','メタルフロート','ゾディアック…','アラヤシキ展望台']);
  assert.deepEqual(metrics.map(m=>m.wraps.map(w=>w.text)),[[],[],['メタル','フロート'],[],['アラヤシキ','展望台']]);
  for(const m of metrics){if(m.wraps.length){assert.ok(m.lines>=1&&m.lines<=2,JSON.stringify(m));for(const w of m.wraps)assert.equal(w.lines,1,JSON.stringify(m));}else assert.equal(m.lines,1,JSON.stringify(m));assert.ok(m.scroll<=m.width,JSON.stringify(m));}
  console.log('V34 360px '+JSON.stringify(metrics));
  await button('ゾディアック…');const c=await state(),e=c.events.at(-1);
  assert.equal(await ev('return document.querySelector(".stg").textContent'),'ゾディアック…');
  assert.equal(c.stage,'ゾディアック・サインズ・フェス');assert.equal(e.text,'ステージ：ゾディアック・サインズ・フェス');
  assert.equal(e.sel.stage,c.stage);assert.equal(e.sel._key_stage,'zodiac');
  await quit();await click('#nExpJson');const raw=await ev('return document.querySelector("#shBody textarea").value');
  const exported=JSON.parse(raw).sessions[0];assert.equal(exported.stage,c.stage);assert.equal(exported.events[0].text,e.text);assert.deepEqual(exported.events[0].sel,e.sel);assert.doesNotMatch(raw,/ゾディアック…/);await close();
  await start();await grid('示唆');await button('ニーアランド');
  assert.equal(await ev('return document.querySelector(".stg").textContent'),'ニーアランド');
  assert.equal((await state()).stage,'ニーアランド');await h.width(390);
 });
 await test('V01',async()=>{await start();await click('[data-step="10"]');const c=await state();assert.deepEqual([c.realG,c.lcdG,c.vPt,c.c3],[130,108,95,2]);});
 await test('V02',async()=>{await start();await click('#vPtButton');await button('1','#kpKeys');await button('2','#kpKeys');await button('0','#kpKeys');await click('#kpOk');const c=await state();assert.deepEqual([c.realG,c.lcdG,c.vPt,c.c3],[120,98,120,2]);assert.equal(c.events.at(-1).text,'pt 85→120');await reloadUndo();assert.equal((await state()).vPt,85);});
 await test('V03',async()=>{await start(null);assert.equal((await state()).vPt,null);assert.equal(await ev('return document.querySelector("#vPtButton b").textContent'),'—');});
 await test('V03-clear-seat-pt',async()=>{await h.seed(page,undefined,'slot-tools-rec');await button('ViVY','#scSetup');await input('[data-setup-field="pt"] input',85);await click('[data-setup-field="pt"] input');await click('#kpClear');await click('#kpOk');await click('#stStart');assert.equal((await state()).vPt,null);assert.equal((await state()).c3,1);});
 await test('V04',async()=>{await start();await grid('レア役');await button('変換');await button('Lv2');assert.equal((await state()).events.length,0);assert.equal(await ev('return new Set([...document.querySelectorAll("#shBody .opts")[1].children].map(b=>b.getBoundingClientRect().top)).size'),1);assert.equal(await ev('return document.querySelectorAll("#shBody .on").length'),2);assert.equal(await ev('return document.querySelector("#sheet").classList.contains("open")'),true);});
 await test('V05',async()=>{await button('強🍒');let c=await state();assert.equal(c.events.length,1);assert.deepEqual(c.events[0].aux,{how:'henkan',henkan:'lv2'});await grid('レア役');assert.equal(await ev('return document.querySelectorAll("#shBody .on").length'),0);assert.equal(await ev('return document.querySelector("#shBody").textContent.includes("回数を直す")'),false);await close();});
 await test('V06',async()=>{await start();await ac();const c=await state();assert.equal(c.vAc.sets,1);assert.equal(c.vAc.lamp,'blue');assert.deepEqual([c.realG,c.lcdG],[120,98]);});
 await test('V07',async()=>{await grid('EX（未）');assert.equal((await state()).vAc.exAt,1);assert.match(await ev('return document.querySelector("#gridRows").textContent'),/EX 1セット目/);});
 await test('V07-reassign-cancel',async()=>{await grid('＋1セット（今 1）');await grid('EX 1セット目');const c=await state();assert.equal(c.vAc.exAt,2);assert.equal(c.events.at(-1).prevExAt,1);await reloadUndo();assert.equal((await state()).vAc.exAt,1);const before=await state();await grid('AC終了');await value('pt',999);await close();assert.deepEqual(await state(),before);await grid('メモ');await input('#shBody textarea','AC中のメモ');await button('記録する');await reloadUndo();assert.deepEqual(await state(),before);});
 await test('V08',async()=>{await start();await ac();for(let n=1;n<=3;n++)await grid('＋1セット（今 '+n+'）');await grid('EX（未）');await grid('＋1セット（今 4）');assert.deepEqual([(await state()).vAc.sets,(await state()).vAc.exAt],[5,4]);});
 await test('V09',async()=>{await reloadUndo();assert.equal((await state()).vAc.sets,4);await reloadUndo();assert.equal((await state()).vAc.exAt,null);});
 await test('V10',async()=>{await start();await ac();for(let i=0;i<3;i++)await click('[data-step="10"]');await grid('AC終了');await value('液晶G',133);await button('記録する');const c=await state();assert.deepEqual([c.realG,c.lcdG,c.vAc],[155,133,null]);assert.equal(c.events.at(-1).card,null);assert.equal(c.events.at(-1).result,'end');});
 await test('V11',async()=>{await start();await ac();await grid('EX（未）');await at();const c=await state(),[a,b]=c.events.slice(-2);assert.equal(c.mode,'at');assert.equal(a.result,'at');assert.equal(a.op,b.op);assert.equal(b.trig,'AC');assert.equal(b.acExAt,1);await reloadUndo();assert.equal((await state()).vAc.exAt,1);assert.equal((await state()).mode,'normal');});
 await test('V12',async()=>{await start();await zen();await grid('アーカイブモード');assert.equal((await state()).zenchou,1);assert.deepEqual([(await state()).c3,(await state()).vPt],[2,85]);assert.equal(await ev('return document.querySelector("#sheet").classList.contains("open")'),false);});
 await test('V13',async()=>{await start();await zen(true);assert.equal((await state()).zenchou,1);assert.equal((await state()).events.length,1);});
 await test('V14',async()=>{await start();await zen();await grid('規定到達 発展せず');const c=await state();assert.deepEqual([c.zenchou,c.c3,c.vPt],[false,2,85]);});
 await test('V15',async()=>{await start();await zen();await ac();const c=await state();assert.equal(c.events.at(-2).op,c.events.at(-1).op);assert.deepEqual([c.zenchou,c.c3,c.vPt],[false,2,85]);await reloadUndo();assert.equal((await state()).zenchou,0);assert.equal((await state()).vAc,null);});
 await test('V16',async()=>{await start();await zen(true);assert.equal(await ev('return [...document.querySelectorAll("#gridRows button")].find(b=>b.textContent==="AC").disabled'),true);const before=await state();await grid('AC');assert.deepEqual(await state(),before);});
 await test('V17',async()=>{await start();await zen(true);await grid('アーカイブモード 失敗');await button('No.6');await value('pt',20);await button('記録する');const c=await state();assert.deepEqual([c.c3,c.vPlate,c.vPt,c.zenchou],[3,6,20,false]);assert.equal(c.events.at(-2).op,c.events.at(-1).op);assert.equal(c.events[0].pt,85);await reloadUndo();assert.deepEqual([(await state()).c3,(await state()).vPlate,(await state()).vPt,(await state()).zenchou],[2,null,85,1]);});
 await test('V18',async()=>{await at();const c=await state();assert.equal(c.c3,2);assert.equal(c.events.at(-1).zenFrom,'前兆ステージ');assert.equal(c.events.at(-1).trig,'前兆ステージ中');assert.equal(c.mode,'at');});
 await test('V19',async()=>{await grid('バトル');await button('K5');await button('勝利');await button('マツモトチャンス');await button('記録する');const c=await state(),e=c.events.at(-1);assert.equal(e.extra,'バトル');assert.equal(e.sel._key_opponent,'k5');assert.equal(e.sel._key_reward,'matsumotoChance');assert.equal(c.hit.phase,null);});
 await test('V20',async()=>{await start();await at();await grid('EDキャラ');await click('[data-ed-plus="vivy"]');await click('[data-ed-plus="three"]');await close();await grid('EDキャラ');assert.equal((await state()).edRuns.length,1);assert.deepEqual((await state()).edRuns[0].counts,{vivy:1,three:1});await close();await undo();assert.deepEqual((await state()).edRuns,[]);await grid('EDキャラ');await close();await endSheet();await input('#shBody .setup input',5);await button('終了する');assert.equal((await state()).events.filter(e=>e.type==='edSum').length,1);await at();await grid('EDキャラ');assert.equal((await state()).edRuns.length,2);await close();});
 await test('V21',async()=>{await start();await at();await grid('AT終了');await button('クマ');await button('銀');await button('2161');await value('獲得枚数（終了画面の表示）',2161);await button('リブートゾーンへ');const c=await state();assert.deepEqual([c.lcdG,c.vPt,c.hit.phase],[0,0,'reboot']);assert.match(await ev('return document.querySelector("#gridRows").textContent'),/リブート成功.*リブート失敗/);});
 await test('V22',async()=>{const hit=(await state()).hit;await grid('リブート成功');assert.equal((await state()).revive,1);assert.equal((await state()).hit.at,hit.at);assert.equal((await state()).events.filter(e=>e.type==='hitStart').length,1);await reloadUndo();assert.equal((await state()).hit.phase,'reboot');});
 await test('V23',async()=>{await grid('リブート失敗');await button('終了する');assert.equal((await state()).mode,'at');assert.equal(await ev('return document.querySelector("#toast").textContent'),'データカウンタのG数を入れてください');});
 await test('V24',async()=>{await field('totalG',3000);await input('#shBody .setup input',5);await button('終了する');const c=await state(),e=c.events.findLast(e=>e.type==='hitEnd');assert.deepEqual([c.mode,c.realG,c.lcdG,c.vPt,c.c3,c.vPlate],['normal',5,4,1,1,null]);assert.equal(e.gain,2161);assert.equal(e.totalG,3000);assert.equal(e.sel._key_screen,'bear');assert.equal(e.sel._key_trophy,'silver');assert.equal(e.sel._key_payout,'p2161');});
 await test('V25',async()=>{await start();await at();await grid('AT終了');await button('リブートゾーンへ');const before=await state();await grid('リブート失敗');await close();assert.deepEqual(await state(),before);});
 await test('V26',async()=>{assert.equal(await ev('return document.querySelector("[data-step]").getClientRects().length'),0);});
 await test('V27',async()=>{await start();await ac();await quit();const saved=await ev('return structuredClone(__rec.S.sessions[0])');await click('#nExpJson');const raw=await ev('return document.querySelector("#shBody textarea").value');await close();await click('#nImpOpen');await input('#shBody textarea',raw);await button('取り込む');assert.equal(await ev('return __rec.S.sessions.length'),1);assert.equal(await ev(`return __rec.validSession(${JSON.stringify(saved)})`),true);for(const broken of [{...saved,vAc:{...saved.vAc,sets:0}},{...saved,vPt:-1},{...saved,vPlate:19}])assert.equal(await ev(`return __rec.validSession(${JSON.stringify(broken)})`),false);assert.deepEqual(await ev('return __rec.S.sessions[0].vAc'),saved.vAc);await click('#nExpNote');const envelope=JSON.parse(await ev('return document.querySelector("#shBody textarea").value'))[0];assert.equal(envelope.schemaVer,2);assert.equal(envelope.payload.structVer,1);assert.equal(envelope.payload.machineDef,'vivy');assert.equal(envelope.payload.events.at(-1).pt,85);await close();const bad={...saved,id:'broken-vivy',vAc:{...saved.vAc,sets:0}};await click('#nImpOpen');await input('#shBody textarea',JSON.stringify({sessions:[bad]}));await button('取り込む');assert.equal(await ev('return __rec.S.sessions.length'),1);});
 await test('V28',async()=>{await ev('__rec.showNote()');assert.match(await ev('return document.querySelector("#nList").textContent'),/Vivy 設定判別を開く/);assert.equal(await ev('return document.querySelector("#nList").textContent.includes("設定判別チェッカーへ送る")'),false);const before=await ev('return JSON.stringify(localStorage)');assert.equal(await ev('return __v.toChecker(__rec.S.sessions[0])'),null);await ev('__v.sendToChecker(__rec.S.sessions[0])');assert.equal(await ev('return JSON.stringify(localStorage)'),before);await start();await click('#bHint');assert.match(await ev('return document.querySelector("#shBody").textContent'),/Vivy 設定判別を開く/);assert.doesNotMatch(await ev('return document.querySelector("#shBody").textContent'),/送る/);await close();});
 await test('V29',async()=>{
  async function journey(url,machine){await h.seed(url,undefined,'slot-tools-rec');await ev('let n=0;Math.random=()=>++n/10000;Date.now=()=>1795900000000;');if(machine==='generic')await input('#stMachine','比較用汎用');else await button(machine==='tokyoghoul'?'東京喰種':'からくりサーカス2','#scSetup');if(url===page && machine==='generic')await zeroCycle(click,button);await click('#stStart');await grid('レア役');await button(machine==='tokyoghoul'?'弱🍒':machine==='karakuri2'?'弱🍒':'🍒');await grid('当選');await button(machine==='tokyoghoul'?'AT直撃':machine==='karakuri2'?'AT直撃':'AT');if(machine!=='generic')await button('当選を記録');if(machine==='karakuri2')await button('記録する');await grid('AT 終了');await button(machine==='karakuri2'?'幕間チャンスへ（AT後）':'終了する');await undo();await click(url===base?'#bUtil':'#hdMenu');await button('ノートを開く');await click('#nExpJson');return JSON.parse(await ev('return document.querySelector("#shBody textarea").value'));}
  const normalize=x=>Array.isArray(x)?x.map(normalize):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).filter(([k])=>!['sessionId','at','startAt','endAt','updatedAt','createdAt','startedAt','exportedAt'].includes(k)).map(([k,v])=>[k,normalize(v)])):x;
  for(const m of ['tokyoghoul','karakuri2','generic']){const old=normalize(await journey(base,m)),current=normalize(await journey(page,m));assertParity(current,old,m);assert.doesNotMatch(JSON.stringify(current),/"vPt"|"vPlate"|"vAc"|"pt"|"plate"/);console.log('V29 JSON parity: '+m);}
 });
 await test('V30',async()=>{await h.seed(base,undefined,'slot-tools-rec');await input('#stMachine','ViVY');await click('#stStart');await h.open('/empty');await h.open(base);const old=await state();assert.equal(old.machineId,'generic');await h.open('/empty');await h.open(page);assert.deepEqual(await state(),old);assert.equal((await state()).vPt,undefined);});
 await test('V19-zone-options-order',async()=>{
  await start();await at();
  const expected=['エピソードボーナス','ヴィヴィボーナス','フローライトアイズストライク','その他'];
  for(const action of ['特化ゾーン','バトル']){
   await grid(action);
   const labels=await ev('return [...document.querySelectorAll("#shBody button")].filter(b=>b.getClientRects().length).map(b=>b.textContent)');
   const first=labels.indexOf(expected[0]);assert.ok(first>=0,action);
   assert.deepEqual(labels.slice(first,first+expected.length),expected,action);
   for(const label of expected)assert.equal(labels.filter(x=>x===label).length,1,action+' '+label);
   await close();
  }
 });
 await test('V22-reboot-success-fes',async()=>{
  await start();await at();const before=await state(),count=before.events.filter(e=>e.type==='hitStart').length;
  assert.equal(count,1);assert.ok(before.hit.at);
  await grid('AT終了');await button('リブートゾーンへ');await grid('リブート成功');
  await grid('特化ゾーン');await button('フローライトアイズストライク');await button('記録する');
  const c=await state(),e=c.events.at(-1);
  assert.equal(c.events.filter(e=>e.type==='hitStart').length,count);
  assert.equal(c.hit.at,before.hit.at);assert.equal(c.mode,'at');assert.equal(c.hit.phase,null);
  assert.equal(e.type,'extra');assert.equal(e.extra,'特化ゾーン');assert.equal(e.sel._key_zone,'fes');
 });
 await test('V31',async()=>{
  const dir=process.env.VIVY_SCREENSHOTS_DIR||h.artifacts;fs.mkdirSync(dir,{recursive:true});
  // 機種選択ボタンは既存機種と同じ35px寸法のため、高さ44pxの検査だけから除外する。
  async function shot(w,name){const metrics=await ev(`const visible=[...document.querySelectorAll('#scMain button,#sheet.open button,#scSetup button')].filter(b=>b.getClientRects().length);return {width:innerWidth,scroll:document.documentElement.scrollWidth,short:visible.filter(b=>!b.closest('#stMachines')&&b.getBoundingClientRect().height<43.9).map(b=>({text:b.textContent,h:b.getBoundingClientRect().height})),overflow:visible.filter(b=>b.getBoundingClientRect().right>innerWidth+1||b.getBoundingClientRect().left< -1).map(b=>b.textContent)}`);assert.equal(metrics.width,w);assert.equal(metrics.scroll,w);assert.deepEqual(metrics.short,[]);assert.deepEqual(metrics.overflow,[]);const r=await h.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(dir,w+'-'+name+'.png'),Buffer.from(r.data,'base64'));}
  for(const w of [360,390]){await h.width(w);await start();await shot(w,'normal');await h.send('Emulation.setDeviceMetricsOverride',{width:w,height:720,deviceScaleFactor:1,mobile:true});const fit=await ev('return {g:document.querySelector("#cLcdWrap").getBoundingClientRect().bottom,grid:document.querySelector("#gridRows").getBoundingClientRect().bottom,steps:document.querySelector("#bStepUndo").getBoundingClientRect().bottom}');assert.ok(Math.max(...Object.values(fit))<=720,JSON.stringify(fit));console.log('V31 720px '+w+' '+JSON.stringify(fit));await h.width(w);await zen();await shot(w,'zen');await grid('アーカイブモード');await shot(w,'zen-stage');await grid('アーカイブモード 失敗');await shot(w,'plates');await close();await start();await ac();await grid('EX（未）');await shot(w,'ac');await grid('レア役');await button('変換');await button('Lv2');await shot(w,'rare');await close();await at();await shot(w,'at');await grid('AT終了');await button('リブートゾーンへ');await shot(w,'reboot');await grid('リブート失敗');await shot(w,'at-end');await close();await h.seed(page,undefined,'slot-tools-rec');await button('ViVY','#scSetup');await shot(w,'setup');}
 });
}finally{fs.writeFileSync(path.join(h.artifacts,'results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify({pass:results.filter(r=>r.ok).length,fail:results.filter(r=>!r.ok).length,artifacts:h.artifacts}));await h.close();}
if(results.some(r=>!r.ok))process.exitCode=1;
