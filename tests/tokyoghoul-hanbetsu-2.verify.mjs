// Real rendered acceptance; /base intentionally uses the working-tree shared JS.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {harness,root} from './rec-tokyoghoul.verify.mjs';
const page='/tools/rec/index.html',old='/base/tools/rec/index.html',missing='/tools/rec/no-checker.html';
const source=fs.readFileSync(path.join(root,page),'utf8'),base=execFileSync('git',['-c','safe.directory='+root,'show','db92498:tools/rec/index.html'],{cwd:root,encoding:'utf8'});
const pre2c='/base/tools/rec/pre2c.html',pre2cSource=execFileSync('git',['-c','safe.directory='+root,'show','f0376c5:tools/rec/index.html'],{cwd:root,encoding:'utf8'});
const shots=process.env.TG_HANBETSU2_SHOTS||path.join(root,'scratchpad/tokyoghoul-hanbetsu-2-compare');fs.mkdirSync(shots,{recursive:true});
const shotRun='2c-'+Date.now();
const h=await harness({[page]:source,[old]:base,[pre2c]:pre2cSource,[missing]:source.replace('<script src="../../checker-data/tokyo_ghoul.js?v=20261202"></script>','')},'hanbetsu-2');
const {ev,click,button,input,send}=h,results=[];
await send('Page.addScriptToEvaluateOnNewDocument',{source:`{const D=Date;window.Date=class extends D{constructor(...a){super(...(a.length?a:['2026-12-02T03:00:00.000Z']))}static now(){return 1796180400000}};let n=1;Math.random=()=>((n++*16807)%2147483647)/2147483647;let u=1;crypto.randomUUID=()=> '00000000-0000-4000-8000-'+String(u++).padStart(12,'0');crypto.getRandomValues=a=>{for(let i=0;i<a.length;i++)a[i]=(n++*31)%256;return a}}`});
const fresh=()=>({sessions:[],cur:null,settings:{lend:46},stores:[],entries:[],ledger:{ver:1,events:[],quarantine:[]}});
const text=s=>ev(`return document.querySelector(${JSON.stringify(s)}).textContent`),shown=s=>ev(`return !!document.querySelector(${JSON.stringify(s)})?.getClientRects().length`);
const cur=()=>ev('return structuredClone(__rec.S.cur)'),grid=l=>button(l,'#gridRows');
const back=()=>click('#scHanbetsu .hb-back');
const open=async()=>{await click('#bHint');assert.ok(await shown('#scHanbetsu'));assert.equal(await shown('#sheet.open'),false)};
const rate=k=>text('[data-hb-rate="'+k+'"]');
// rec-1202で意図した新カウンタ・リブート開始の選択情報だけを現行Vivyから除き、他の保存値は完全比較する。
function normalizeVivy1202(v){
  if(Array.isArray(v))return v.map(normalizeVivy1202);
  if(v&&typeof v==='object'){const out=Object.fromEntries(Object.entries(v).map(([k,x])=>[k,normalizeVivy1202(x)]));if(out.rare)delete out.rare.bellCommon;if(out.type==='phase'&&out.phase==='reboot'){delete out.gain;delete out.sel;delete out.tags;delete out.keys;if(typeof out.text==='string')out.text=out.text.replace(/　(?:獲得 [\d,]+枚(?:／.*)?|終了画面：.*)$/,'')}if(out.machineDef==='vivy'&&Array.isArray(out.logs)){
      // 振り返りノートの派生ログでも、リブート開始に追加された終了画面の末尾だけを戻す。
      out.logs.forEach(log=>{if(log.type==='memo'&&/^(?:\d+(?:\/\d+)?G　)?リブート 開始　(?:獲得 [\d,]+枚|終了画面：)/.test(log.text))log.text=log.text.replace(/　(?:獲得 [\d,]+枚(?:／.*)?|終了画面：.*)$/,'')});
    }return out}
  if(typeof v==='string'&&/^[{[]/.test(v)){try{const data=JSON.parse(v),indent=v.match(/\n( +)\S/)?.[1];return JSON.stringify(normalizeVivy1202(data),null,indent)}catch{}}
  return v;
}
async function settle(){for(let i=0;i<200;i++){if(await ev('return __rec.ready'))return;await new Promise(r=>setTimeout(r,25))}throw Error('save timeout')}
async function start(name='東京喰種',url=page){await h.seed(url,fresh(),'slot-tools-rec');if(['東京喰種','からくりサーカス2','ハイビリターン30','ViVY'].includes(name))await button(name,'#stMachines');else await input('#stMachine',name);await input('#stShop','試験店');await input('#stDai','123');await click('#stStart');await settle()}
async function test(id,fn){try{await fn();assert.deepEqual(await ev('return __errs'),[]);results.push({id,ok:true});console.log('PASS '+id)}catch(e){results.push({id,ok:false,error:e.stack});console.error('FAIL '+id+' '+e.stack);await h.snapshot('FAIL-'+id)}}
async function seedCur(c,sessions=[],url=page){await h.seed(url,{...fresh(),cur:c,sessions},'slot-tools-rec');await settle()}
let fixture;
const hit=(g=80,trig='レア役',extra={})=>({type:'hitStart',hit:'レミニセンス',trig,realG:g,lcdG:g,...extra});
const end=(name='レミニセンス',result='失敗',extra={})=>({type:'hitEnd',hit:name,result,mode:'normal',toG:{realG:0,lcdG:0},...extra});
function sample(events=[],extra={}){return {...structuredClone(fixture),events:events.map((e,i)=>({at:'2026-12-02T03:'+String(i).padStart(2,'0')+':00.000Z',text:e.type,id:'e'+i,...e})),...extra}}
async function render(events=[],extra={}){await seedCur(sample(events,extra));await open()}
async function g(value){const b=await ev('return {r:__rec.S.cur.realG,l:__rec.S.cur.lcdG||0}');await click('[data-cnt=realG]');await click('#kpClear');for(const n of String(value))await button(n,'#kpKeys');await click('#kpOk');await button('差を保つ','#shBody');{const a=await ev('return {r:__rec.S.cur.realG,l:__rec.S.cur.lcdG||0}');assert.equal(a.r,value,'実Gが入っていない');assert.equal(a.l,Math.max(0,value+b.l-b.r),'液晶Gが差を保っていない')}}
async function recordHit(){await grid('当選');await button('レミニセンス');await button('レア役');await button('当選を記録')}
async function quit(){await click('#bUtil');await button('やめる・記録する');await input('#shBody input',0);await button('終了する');await settle()}
async function note(){if(await shown('#scNote'))return;await click('#hdMenu');await button('ノートを開く')}
async function exportNote(){await note();await click('#nExpNote');const value=await ev('return document.querySelector("#shBody textarea").value');await click('#shClose');return value}
async function storage(){await settle();return ev(`const local=Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])),dbs=[];for(const info of await indexedDB.databases()){const db=await new Promise((r,j)=>{const q=indexedDB.open(info.name);q.onsuccess=()=>r(q.result);q.onerror=j}),stores={};for(const name of [...db.objectStoreNames]){stores[name]=await new Promise((r,j)=>{const q=db.transaction(name,'readonly').objectStore(name).getAll();q.onsuccess=()=>r(q.result);q.onerror=j})}db.close();dbs.push({name:info.name,stores})}return JSON.stringify({local,dbs:dbs.sort((a,b)=>a.name.localeCompare(b.name))})`)}
async function shot(name,w,full=false){
  await ev('await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');
  if(full){const height=await ev('return document.querySelector("#scHanbetsu").scrollHeight');await send('Emulation.setDeviceMetricsOverride',{width:w,height,deviceScaleFactor:1,mobile:true});await ev('document.querySelector("#scHanbetsu").scrollTop=0')}
  await ev('await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));await new Promise(r=>setTimeout(r,100))');
  const image=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(shots,shotRun+'-'+name+'-'+w+'.png'),Buffer.from(image.data,'base64'));
  if(full)await h.width(w);
}
async function measure(){assert.ok(await ev('return !!document.elementFromPoint(innerWidth-35,30)?.closest("#scHanbetsu")'),'old navigation must be covered');const m=await ev(`const s=document.querySelector('#scHanbetsu');return {width:innerWidth,scroll:s.scrollWidth,client:s.clientWidth,controls:[...s.querySelectorAll('button,summary')].filter(e=>e.getClientRects().length).map(e=>({label:e.textContent,height:e.getBoundingClientRect().height})),overflow:[...s.querySelectorAll('*')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().right>innerWidth+1).map(e=>e.textContent)}`);assert.ok(m.scroll<=m.client);assert.deepEqual(m.controls.filter(e=>e.height<44),[]);assert.deepEqual(m.overflow,[]);return m}
async function checkerComparison(){
  await button('テキスト出力','#scHanbetsu');const recText=await ev('return document.querySelector("#shBody textarea").value');
  const state=await ev('const c=__rec.S.cur;return PlayStats.tgCheckerState(PlayStats.tgHanbetsu([c],__rec.MACHINES.tokyoghoul))');
  await ev(`localStorage.setItem('tokyo-ghoul-checker-v1',${JSON.stringify(JSON.stringify(state))})`);
  await send('Page.navigate',{url:(await ev('return location.origin'))+'/tokyo-ghoul-checker.html'});
  for(let i=0;i<400;i++){if(await ev('return location.pathname==="/tokyo-ghoul-checker.html"&&!!window.CheckerEngine&&!!document.querySelector("#nav [data-p=\\"3\\"]")&&!!document.querySelector("#main")?.children.length').catch(()=>false))break;await new Promise(r=>setTimeout(r,30))}
  await click('#nav [data-p="3"]');assert.equal(await ev('return document.querySelector("#tpl").value'),recText);
}
try{
  await start();fixture=await cur();
  await test('T1',async()=>{await start();await click('#bUtil');await button('打ち始めの情報');await button('リセット推定','#shBody [data-setup-field="seatState"]');await button('この内容で直す');await click('#bUtil');await button('リセット判定');await button('リセット確認');await open();assert.match(await text('#scHanbetsu .hb-reset'),/リセット確認済み/);assert.doesNotMatch(await text('#scHanbetsu'),/resetConfirmed/)});
  await test('T2',async()=>{await render([hit(),end('レミニセンス','成功'),hit(),end(),hit()]);assert.doesNotMatch(await text('#scHanbetsu'),/CZ成功率|50\.0%1\/2回|不明1回/);assert.match(await text('.hb-counts'),/通常CZ1\/80\.03回/)});
  await test('T3',async()=>{await render();assert.match(await text('.hb-counts'),/上位CZ―0回/);assert.doesNotMatch(await text('#scHanbetsu'),/大喰いの利世未実施/)});
  await test('T4',async()=>{await render();for(const k of ['weakCherryCz','spirit33']){assert.match(await rate(k),/―未記録/);assert.doesNotMatch(await rate(k),/0\.0%/)}});
  await test('T5',async()=>{await start();for(const label of ['残り10G','残り30G','精神世界中の弱🍒ハズレ','精神世界中の弱🍒ハズレ']){await grid('レア役');await button(label)}await grid('当選');await button('レミニセンス');await button('精神世界中の弱🍒');await button('当選を記録');await open();assert.match(await rate('spirit33'),/50\.0%1\/2回/);assert.match(await rate('weakCherryCz'),/33\.3%1\/3回/)});
  await test('T6',async()=>{await render([end('AT'),hit(20,'引き戻し',{hit:'AT'})]);assert.match(await rate('atReturn'),/100\.0%1\/1回/)});
  await test('T7',async()=>{await render([end('AT','',{op:1}),hit(0,'エンディング後',{hit:'有馬ジャッジメント',op:1}),end('有馬ジャッジメント')],{realG:40});assert.match(await rate('atReturn'),/未記録/)});
  await test('T8',async()=>{await render([end('AT')],{realG:10});assert.match(await rate('atReturn'),/未記録/)});
  await test('T9',async()=>{await render([end('AT','',{totalG:1024,sel:{trophy:'金'},keys:{trophy:'gold'}}),end('AT','',{totalG:3012,sel:{trophy:'なし'},keys:{trophy:'none'}})]);assert.match(await text('[data-hb-hints="trophies"] summary'),/金×1/);assert.match(await text('#scHanbetsu table'),/1,024G金3,012Gなし/);await click('[data-hb-hints="trophies"] summary');assert.match(await text('[data-hb-hints="trophies"]'),/金1回 \(100\.0%\)/)});
  await test('T10',async()=>{await render([end('AT')]);assert.match(await text('#scHanbetsu table'),/―未入力/)});
  await test('T11',async()=>{await render([{type:'edFix',before:{edWhiteW:5},after:{edWhiteW:2}}],{edRuns:[{id:'ed1',counts:{edWhiteW:2,edGold4:1}}]});await click('[data-hb-hints="edCards"] summary');assert.match(await text('[data-hb-hints="edCards"]'),/白・弱2回 \(66\.7%\)/)});
  await test('T12',async()=>{await render([hit(310,'規定G数',{kiteiCands:[200,300]})]);assert.match(await text('[data-hb-history]'),/規定200G・300G候補/)});
  await test('T13',async()=>{await render([hit(80,'精神世界中の弱🍒'),end('AT','',{keys:{screen:'rize',trophy:'gold'}})]);await checkerComparison()});
  await test('T14',async()=>{await start();await quit();await note();await click('#nList details summary');await button('設定判別まとめ','#nList');assert.ok(await shown('#scHanbetsu'));await back();assert.ok(await shown('#scNote'));assert.equal(await ev('return document.querySelector("#nList details").open'),true)});
  await test('T15',async()=>{for(const name of ['汎用試験','からくりサーカス2','ViVY']){await start(name);await click('#bHint');assert.equal(await text('#shTitle'),'設定判別');assert.equal(await shown('#scHanbetsu'),false)}});
  await test('T16',async()=>{for(const w of [360,390]){await h.width(w);await render();await measure()}});
  await test('T17',async()=>{const a=sample([hit()],{id:'a',startAt:'2026-12-02T00:00:00Z'}),b=sample([hit(90,'レア役',{hit:'大喰いの利世'})],{id:'b',startAt:'2026-12-02T03:00:00Z'});await seedCur(b,[a,{...a,id:'wrongDay',startAt:'2026-12-01T00:00:00Z'},{...a,id:'wrongDai',dai:'999'},{...a,id:'wrongShop',shop:'別店'},{...a,id:'wrongMachine',machineId:'generic'},b]);await open();assert.match(await text('.hb-head'),/2件の記録を合算/);assert.match(await text('.hb-counts'),/通常CZ1\/170\.01回上位CZ1\/170\.01回/)});
  await test('T18',async()=>{const a=sample([hit()],{id:'a',dai:''}),b={...a,id:'b'};await seedCur(a,[b]);await open();assert.doesNotMatch(await text('.hb-head'),/合算/);assert.match(await text('.hb-counts'),/通常CZ1\/80\.01回/)});
  await test('T19',async()=>{await render([hit(100,'規定G数',{kiteiG:100}),end(),hit(200,'規定G数',{kiteiG:200})],{setup:{seatState:'resetConfirmed'}});assert.match(await rate('cz100'),/未記録/);assert.equal(await ev('return document.querySelectorAll(".hb-mark").length'),2)});
  await test('T20',async()=>{await render([hit(112,'規定G数',{kiteiG:100}),end(),hit(80,'レア役',{hit:'大喰いの利世'}),end('大喰いの利世'),hit(150)],{setup:{seatState:'keepConfirmed'}});assert.match(await rate('cz100'),/66\.7%2\/3回/);assert.match(await rate('cz100'),/規定Gで確定：1\/1回/)});
  await test('T21',async()=>{await render([],{realG:120});assert.match(await rate('cz100'),/0\.0%0\/1回/)});
  await test('T22',async()=>{await render([end('AT')],{realG:40});assert.match(await rate('atReturn'),/0\.0%0\/1回/)});
  await test('T23',async()=>{await render([hit(60,'精神世界中の弱🍒'),end('レミニセンス','成功',{keys:{czCard:'suzuya'}}),hit(0,'レミニセンス',{hit:'AT'}),end('AT','',{keys:{screen:'rize',trophy:'gold'}}),{type:'extra',extra:'精神世界',sel:{key:'g33'}},{type:'extra',extra:'精神世界',sel:{kind:'weakCherryMiss',key:'miss'}},{type:'extra',extra:'示唆',sel:{kind:'inviteSet',key:'specialNight'}},{type:'extra',extra:'獲得枚数示唆',sel:{key:'o456'}}],{edRuns:[{id:'ed1',counts:{edGold4:2}}]});await checkerComparison()});
  await test('T24',async()=>{await seedCur(sample(),[],missing);await open();assert.equal(await ev('return document.querySelectorAll("[data-hb-reference]").length'),0);await button('テキスト出力','#scHanbetsu');assert.match(await text('#toast'),/文面を作れませんでした/)});
  await test('references',async()=>{
    await render();
    const checkerSource=fs.readFileSync(path.join(root,'checker-data/tokyo_ghoul.js'),'utf8'),ctx={window:{}};
    vm.runInNewContext(checkerSource.replace('  const RATE_COUNTERS=', '  window.__rates=RATES;\n  const RATE_COUNTERS='),ctx);
    const refs=await ev('return window.CheckerConfigs.tokyo_ghoul.refRates');
    assert.deepEqual(refs,JSON.parse(JSON.stringify(ctx.window.__rates.map(([key,label,desc,ref])=>({key,label,desc,ref})))));
    for(const row of refs)assert.equal(await text('[data-hb-reference="'+row.key+'"]'),row.ref.replace('設1:','設定1：').replace('⇔設6:',' ／ 設定6：'));
    for(const invalid of [undefined,null,{},[null],[{key:'cz100',ref:'unexpected'}],[{...refs[0],ref:'unexpected'}],[{...refs[0],ref:'設1:%⇔設6:64.4%'}]]){await back();await ev('window.CheckerConfigs.tokyo_ghoul.refRates='+JSON.stringify(invalid));await open();assert.equal(await ev('return document.querySelectorAll("[data-hb-reference]").length'),0)}
  });
  await test('T25',async()=>{await start();await open();assert.match(await text('.hb-counts'),/通常CZ―0回/);await back();await g(80);await recordHit();await open();assert.match(await text('.hb-counts'),/通常CZ1\/80\.01回/)});
  await test('T33',async()=>{await start();await recordHit();await open();const cards=await ev('return [...document.querySelectorAll(".hb-counts .hb-card")].map(c=>[c.querySelector(".hb-number").textContent,c.querySelector(".hb-small").textContent])');assert.deepEqual(cards[0],['―','1回']);assert.deepEqual(cards[2],['―','0回']);assert.doesNotMatch(await text('.hb-counts'),/1\/0\.0/);assert.equal(await ev('return PlayStats.tgHanbetsu([__rec.S.cur],__rec.MACHINES.tokyoghoul).probabilities.cz'),0);await back()});
  await test('other-hints',async()=>{
    await start();await open();assert.match(await text('[data-hb-hints=other] summary'),/未記録/);assert.equal(await ev('return document.querySelector("[data-hb-hints=other]").open'),false);await back();
    for(const [item,label] of [['アイキャッチ','金木研'],['招待状（規定G数示唆）','今夜のディナーを楽しもう']]){await grid('示唆');await button(item);await button(label)}
    const recorded=await cur();await open();assert.match(await text('[data-hb-hints=other] summary'),/計2回/);await click('[data-hb-hints=other] summary');
    const body=await text('[data-hb-hints=other]');assert.match(body,/アイキャッチ.*金木研.*1回/s);assert.match(body,/招待状（規定G数示唆）.*今夜のディナーを楽しもう.*1回/s);assert.doesNotMatch(body,/eyecatch|ec_kaneki|inviteG|ivg_dinner/);
    await button('テキスト出力','#scHanbetsu');const output=await ev('return document.querySelector("#shBody textarea").value');await click('#shClose');
    await seedCur(recorded,[{...structuredClone(recorded),id:'other-second',endAt:'2026-12-02T04:00:00Z'}]);await open();assert.match(await text('[data-hb-hints=other] summary'),/計4回/);await click('[data-hb-hints=other] summary');assert.match(await text('[data-hb-hints=other]'),/金木研.*2回.*今夜のディナーを楽しもう.*2回/s);
    await render([]);await button('テキスト出力','#scHanbetsu');assert.equal(await ev('return document.querySelector("#shBody textarea").value'),output);await click('#shClose');
  });
  await test('T26',async()=>{for(const w of [360,390]){await h.width(w);await render([hit(135,'規定G数',{kiteiCands:[200,300,400,500,600]}),end('レミニセンス','失敗',{keys:{czCard:'arima'}}),hit(0,'レア役',{hit:'AT',via:'AT直撃'}),end('AT','',{keys:{trophy:'gold',screen:'anteiku'},totalG:1024}),{type:'extra',extra:'示唆',sel:{kind:'eyecatch',key:'ec_kaneki'}},{type:'extra',extra:'示唆',sel:{kind:'inviteG',key:'ivg_dinner'}},{type:'extra',extra:'示唆',sel:{kind:'inviteSet',key:'specialNight'}},{type:'extra',extra:'獲得枚数示唆',sel:{key:'o456'}}],{edRuns:[{id:'ed1',counts:{edGold4:1}}]});await measure();await shot('screen-closed',w,true);for(const k of ['screens','trophies','invites','czCards','over','edCards','other'])await click('[data-hb-hints="'+k+'"] summary');const m=await measure();fs.writeFileSync(path.join(shots,'dimensions-'+w+'.json'),JSON.stringify(m,null,2));await shot('screen-open',w,true);await button('テキスト出力','#scHanbetsu');await shot('text',w);assert.ok(await ev('return [...document.querySelectorAll("#sheet button")].filter(e=>e.getClientRects().length).every(e=>e.getBoundingClientRect().height>=44)'))}});

  await test('T27',async()=>{await render();assert.match(await rate('weakCherryCz'),/^精神世界中の弱🍒CZ当選率/);assert.match(await rate('spirit33'),/^精神世界の残り30G選択率/)});
  await test('T28',async()=>{
    const good=sample([hit(100),end(),hit(200,'レア役',{hit:'大喰いの利世'}),end('大喰いの利世'),hit(300,'レア役',{hit:'AT'})],{id:'good',startRealG:0});
    const bad=sample([hit(50),end(),hit(20,'レア役',{hit:'AT'})],{id:'bad',startRealG:100});
    await seedCur(good);await open();for(const label of ['通常CZ','上位CZ','AT初当たり'])assert.ok((await text('.hb-counts')).includes(label+'1/600.01回'));
    await seedCur(good,[bad]);await open();const cards=await ev('return [...document.querySelectorAll(".hb-counts .hb-card")].map(e=>({text:e.textContent,size:parseFloat(getComputedStyle(e.querySelector(".hb-number")).fontSize),small:parseFloat(getComputedStyle(e.querySelector(".hb-small")).fontSize)}))');
    for(const [i,n] of [2,1,2].entries()){assert.match(cards[i].text,new RegExp('1/600.0'+n+'回'));assert.match(cards[i].text,/G数が合わない記録1件は確率から除外/);assert.ok(cards[i].size>cards[i].small)}
    await seedCur(bad);await open();assert.equal(await ev('return [...document.querySelectorAll(".hb-counts .hb-number")].every(e=>e.textContent==="―")'),true);assert.match(await text('.hb-counts'),/通常CZ―1回/);
    await render();assert.match(await text('.hb-counts'),/通常CZ―0回上位CZ―0回AT初当たり―0回/);
  });
  await test('T29',async()=>{
    await render([end('AT','',{keys:{screen:'rize',trophy:'gold'}})]);await click('[data-hb-hints=screens] summary');await click('[data-hb-hints=screens] .hb-toggle');
    assert.equal(await ev('return document.querySelectorAll("#scHanbetsu .hb-strong").length'),0);
    assert.equal(await ev('return new Set([...document.querySelectorAll("[data-hb-hints=screens] .hb-hint")].map(e=>getComputedStyle(e).borderColor)).size'),1);
  });
  await test('T30',async()=>{
    const events=[end('AT','',{keys:{screen:'rize'}}),end('AT','',{keys:{screen:'kanekiKirishima'}}),{type:'extra',extra:'示唆',sel:{kind:'inviteSet',key:'enjoy'}},{type:'extra',extra:'示唆',sel:{kind:'inviteSet',key:'enjoy'}}];
    await render(events);assert.deepEqual(await ev('return [...document.querySelectorAll(".hb-confirmed strong")].map(e=>e.textContent)'),['設定4以上濃厚']);
    assert.match(await text('.hb-confirmed .hb-card'),/金木＆霧嶋 1回 ／ 存分に楽しもうじゃないか 2回/);
    assert.equal(await ev('return document.querySelectorAll(".hb-confirmed .hb-card").length'),1);
    assert.ok(await ev('return document.querySelector(".hb-confirmed").getBoundingClientRect().top<document.querySelector(".hb-counts").getBoundingClientRect().top'));
    await button('テキスト出力','#scHanbetsu');assert.doesNotMatch(await ev('return document.querySelector("#shBody textarea").value'),/確定している設定|金木＆霧嶋 1回 ／/);await click('#shClose');
    await checkerComparison();await render([end('AT','',{keys:{screen:'kaneki'}})]);assert.equal(await ev('return document.querySelector(".hb-confirmed")'),null);
  });
  await test('T31',async()=>{
    await render([end('AT','',{keys:{screen:'rize',trophy:'gold'}}),end('AT','',{keys:{screen:'kaneki',trophy:'none'}}),{type:'extra',extra:'示唆',sel:{kind:'inviteSet',key:'enjoy'}},end('レミニセンス','失敗',{keys:{czCard:'arima'}}),{type:'extra',extra:'獲得枚数示唆',sel:{key:'o456'}},{type:'extra',extra:'示唆',sel:{kind:'eyecatch',key:'ec_kaneki'}}],{edRuns:[{id:'ed1',counts:{edGold4:1}}]});
    const saved=await storage();
    for(const k of ['screens','trophies','invites','czCards','over','edCards','other']){
      const scope='[data-hb-hints='+k+']';await click(scope+' summary');
      const inspect=()=>ev('const d=document.querySelector('+JSON.stringify(scope)+');return {visible:[...d.querySelectorAll(".hb-hint")].filter(e=>e.getClientRects().length).map(e=>e.textContent),total:d.querySelectorAll(".hb-hint").length,label:d.querySelector(".hb-toggle")?.textContent,height:d.querySelector(".hb-toggle")?.getBoundingClientRect().height}');
      const before=await inspect();assert.ok(before.visible.length>0);assert.ok(before.visible.every(t=>!/(?:^|[^0-9])0回/.test(t)));assert.equal(before.label,'出ていないものも表示（'+(before.total-before.visible.length)+'件）');assert.ok(before.height>=44);
      await click(scope+' .hb-toggle');const all=await inspect();assert.equal(all.visible.length,all.total);for(const t of before.visible)assert.ok(all.visible.includes(t));assert.equal(all.label,'出ていないものを隠す');
      await click(scope+' .hb-toggle');assert.deepEqual((await inspect()).visible,before.visible);
    }
    assert.match(await text('[data-hb-hints=trophies]'),/金1回 \(100\.0%\)/);assert.equal(await storage(),saved);
    await click('[data-hb-hints=screens] .hb-toggle');await back();await open();await click('[data-hb-hints=screens] summary');assert.equal(await ev('return document.querySelector("[data-hb-hints=screens] .hb-toggle").getAttribute("aria-expanded")'),'false');
    await render();for(const k of ['screens','trophies','invites','czCards','over','edCards','other']){await click('[data-hb-hints='+k+'] summary');assert.match(await text('[data-hb-hints='+k+'] summary'),/未記録/);assert.equal(await ev('return [...document.querySelectorAll("[data-hb-hints='+k+'] .hb-hint")].filter(e=>e.getClientRects().length).length'),0)}
    const allScreens=await ev('return __rec.MACHINES.tokyoghoul.hits.find(x=>x.label==="AT").atEnd.groups.find(x=>x.key==="screen").options.map(o=>o.k)');await render(allScreens.map(screen=>end('AT','',{keys:{screen}})));assert.equal(await ev('return document.querySelector("[data-hb-hints=screens] .hb-toggle")'),null);
  });
  await test('T32',async()=>{
    for(const w of [360,390]){
      await h.width(w);await render([hit(245),end(),end('AT','',{keys:{screen:'kanekiKirishima',trophy:'gold'}}),end('AT','',{keys:{screen:'rize'}}),{type:'extra',extra:'精神世界',sel:{key:'g33'}}]);
      const topHeight=await ev('const s=document.querySelector("#scHanbetsu");return Math.ceil(document.querySelector("[data-hb-rate=cz100]").getBoundingClientRect().bottom-s.getBoundingClientRect().top+20)');
      await send('Emulation.setDeviceMetricsOverride',{width:w,height:topHeight,deviceScaleFactor:1,mobile:true});await measure();await shot('upper',w);await h.width(w);
      await click('[data-hb-hints=screens] summary');await ev('document.querySelector("[data-hb-hints=screens]").scrollIntoView({block:"start"});document.querySelector("#scHanbetsu").scrollTop-=document.querySelector(".hb-head").getBoundingClientRect().height+12');await shot('hints-recorded',w);
      await click('[data-hb-hints=screens] .hb-toggle');await ev('document.querySelector("[data-hb-hints=screens]").scrollIntoView({block:"start"});document.querySelector("#scHanbetsu").scrollTop-=document.querySelector(".hb-head").getBoundingClientRect().height+12');await shot('hints-all',w);await measure();
    }
  });
  await test('T34',async()=>{
    await render([hit(),end('レミニセンス','成功'),hit(90,'レア役',{hit:'大喰いの利世'}),end('大喰いの利世','失敗')]);
    assert.equal(await ev('return [...document.querySelectorAll("#scHanbetsu h2")].some(e=>e.textContent==="CZ成功率")'),false);
    assert.equal(await ev('return [...document.querySelectorAll("#scHanbetsu>.hb-card")].some(e=>/レミニセンス|大喰いの利世/.test(e.textContent))'),false);
    assert.deepEqual(await ev('const r=PlayStats.tgHanbetsu([__rec.S.cur],__rec.MACHINES.tokyoghoul);return [r.czRate["レミニセンス"].success,r.czRate["大喰いの利世"].failure]'),[1,1]);
  });
  // Select real options by their actual h. Missing 5/6 denials are explicitly synthetic.
  const confirmedCases=[
    [['trophies','設定2以上濃厚'],['over','設定4以上濃厚'],['invites','設定2否定']],
    [['trophies','設定2以上濃厚'],['over','設定4以上濃厚'],['invites','設定2否定'],['edCards','設定5否定']],
    [['czCards','偶数設定濃厚'],['over','設定4以上濃厚']],
    [['over','設定6濃厚'],['edCards','設定6否定']],
    [['trophies','次回トロフィー出現濃厚']],
    [['invites','設定4否定'],['invites','設定2否定'],['screens','設定1否定'],['invites','設定3否定']]
  ];
  const expectedConfirmed=[['設定4以上濃厚'],['設定4以上濃厚','設定5否定'],['偶数設定濃厚','設定4以上濃厚'],['設定6濃厚','設定6否定'],[],['設定1否定','設定2否定','設定3否定','設定4否定']];
  async function prepareConfirmed(index,url=page){
    await seedCur(sample(),[],url);
    const data=await ev('const pairs='+JSON.stringify(confirmedCases[index])+';const d=__rec.MACHINES.tokyoghoul,r=PlayStats.tgHanbetsu([],d),events=[],counts={},missing=[];for(const [group,hint] of pairs){let o=r.options[group].find(o=>o.h===hint);if(!o){if(!["設定5否定","設定6否定"].includes(hint))throw Error("Missing actual hint "+hint);missing.push(hint);o={k:"synthetic"+hint,l:"仮定義 "+hint,h:hint};d.edCards.cats.push(o)}if(group==="edCards")counts[o.k]=(counts[o.k]||0)+1;else if(group==="invites"||group==="over")events.push({type:"extra",extra:group==="over"?"獲得枚数示唆":"示唆",sel:{kind:group==="invites"?"inviteSet":undefined,key:o.k}});else events.push({type:"hitEnd",hit:group==="czCards"?"レミニセンス":"AT",mode:"normal",keys:{[({screens:"screen",trophies:"trophy",czCards:"czCard"})[group]]:o.k}})}return {events,counts,missing}');
    assert.deepEqual(data.missing,index===1?['設定5否定']:index===3?['設定6否定']:[]);
    // Persist records through the normal save path; definitions stay test-only in this page.
    await ev('Object.assign(__rec.S.cur,'+JSON.stringify(sample(data.events,{edRuns:[{id:'confirmed',counts:data.counts}]}))+');__rec.save();__rec.render()');await settle();await open();
  }
  for(let i=0;i<6;i++)await test('T'+(35+i),async()=>{
    for(const w of [360,390]){
      await h.width(w);await prepareConfirmed(i);
      assert.deepEqual(await ev('return [...document.querySelectorAll(".hb-confirmed strong")].map(e=>e.textContent)'),expectedConfirmed[i]);
      assert.equal(await ev('return !!document.querySelector(".hb-confirmed")'),i!==4);
      assert.equal((await text('#scHanbetsu')).includes('示唆が食い違っています（記録を確認してください）'),i===3);
      await measure();await shot('confirmed-'+(i+1)+(i===1||i===3?'-synthetic':''),w);
    }
  });
  await test('T41',async()=>{
    for(let i=0;i<6;i++){
      const outputs=[];
      for(const url of [pre2c,page]){await prepareConfirmed(i,url);const before=await storage();await button('テキスト出力','#scHanbetsu');outputs.push(await ev('return document.querySelector("#shBody textarea").value'));await click('#shClose');assert.equal(await storage(),before)}
      assert.equal(outputs[1],outputs[0],'pre-2c text case '+(i+1));
    }
  });
  await test('V1',async()=>{
    for(const name of ['汎用試験','からくりサーカス2','ハイビリターン30','ViVY']){
      const pair=[];
      for(const url of [old,page]){
        await start(name,url);
        if(name==='からくりサーカス2'){await grid('セリフ');await button('ピエロ：あと一歩')}
        else if(name==='ハイビリターン30'){await grid('トップランプ');await button('1回')}
        else if(name==='ViVY'){await grid('AT当選');if(url===old)await grid('リブート');else{await grid('AT終了');await button('クマ');await input('[data-vivy-field="獲得枚数（終了画面の表示）"]',2161);await button('リブートゾーンへ')}await grid('リブート失敗');await input('[data-vivy-field="pt"]',1);if(url===old)await input('[data-field=gain]',2161);await input('[data-field=totalG]',3000);if(url===old)await button('クマ');await input('#shBody .setup input',5);await button('終了する')}
        else{await grid('レア役');await button('チャンス目')}
        const otherGlobals=await ev('return Object.keys(window).filter(k=>/Checker/.test(k))');if(url===page)assert.deepEqual(otherGlobals,['CheckerConfigs']);
        await click('#bHint');const sheet=await text('#shBody');
        if(name!=='パチンコ')for(const w of [360,390]){await h.width(w);await shot('other-'+name+(url===old?'-before':'-after'),w)}
        await button('設定示唆のまとめを見る');const hints=await text('#shBody');await click('#shClose');const saved=await storage();await quit();await note();await click('#nList details summary');await button('設定示唆のまとめ','#nList');const noteHints=await text('#shBody');await click('#shClose');const json=await exportNote();pair.push({sheet,hints,noteHints,saved,json});
      }
      assert.deepEqual(name==='ViVY'?normalizeVivy1202(pair[1]):pair[1],pair[0],name);
    }
    // Pachinko is a note entry, not a rec slot session; compare its real input path.
    const pachi=[];for(const url of [old,page]){await start('汎用試験',url);await note();await click('#nEntryAdd');await button('パチンコ');await input('#shBody input:nth-of-type(2)','パチンコ試験');await input('#shBody input:nth-of-type(3)',1000);await button('登録する');await settle();assert.equal(await ev('return __rec.S.entries[0].kind'),'pachinko');const saved=await storage();await click('#nExpJson');pachi.push({saved,json:await ev('return document.querySelector("#shBody textarea").value')})}assert.deepEqual(pachi[1],pachi[0]);
  });
  await test('V2',async()=>{await start();await g(80);await recordHit();await settle();const before=await storage(),state=await ev('return JSON.stringify(__rec.S)');await open();for(const k of ['screens','trophies','invites','czCards','over','edCards'])await click('[data-hb-hints="'+k+'"] summary');await button('テキスト出力','#scHanbetsu');await click('#shClose');await back();assert.equal(await storage(),before);assert.equal(await ev('return JSON.stringify(__rec.S)'),state)});
}finally{fs.writeFileSync(path.join(shots,'results.json'),JSON.stringify(results,null,2));await h.close()}
if(results.some(r=>!r.ok))process.exitCode=1;
