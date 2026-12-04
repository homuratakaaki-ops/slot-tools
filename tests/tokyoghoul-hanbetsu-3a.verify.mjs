import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
import {harness,root} from './rec-tokyoghoul.verify.mjs';
const rec='/tools/rec/index.html',oldRec='/base/tools/rec/index.html',diary='/tools/nisshi/index.html',oldDiary='/base/tools/nisshi/index.html';
const base=file=>execFileSync('git',['-c','safe.directory='+root,'show','e6daf02:'+file],{encoding:'utf8'});
const adapter='<script>\n(()=>{const S={},storageStarting=false,flushBusy=false,save=null,render=null,showSetup=null,showNote=null,toEnvelope=null,validSession=null,fixSession=null,profit=null,MACHINES={},recordSummary=null,edTotals=null;\n})();\n</script>';
const h=await harness({['/tools/nisshi/']:fs.readFileSync(path.join(root,diary),'utf8').replaceAll('\n})();\n</script>','\n})(); \n</script>')+adapter,[rec]:fs.readFileSync(path.join(root,rec),'utf8'),[oldRec]:base('tools/rec/index.html'),[oldDiary]:base('tools/nisshi/index.html').replaceAll('\n})();\n</script>','\n})(); \n</script>')+adapter},'hanbetsu-3a');
const {ev,click,input,button,send}=h,results=[],shots=process.env.TG_HANBETSU3A_SHOTS||path.join(root,'scratchpad/tokyoghoul-hanbetsu-3a-compare');fs.mkdirSync(shots,{recursive:true});
const shotPrefix='addition-'+Date.now()+'-';
await send('Page.addScriptToEvaluateOnNewDocument',{source:"window.__writes=[];for(const [proto,methods] of [[Storage.prototype,['setItem','removeItem','clear']],[IDBObjectStore.prototype,['put','add','delete','clear']],[IDBDatabase.prototype,['createObjectStore','deleteObjectStore']]])for(const method of methods){const original=proto[method];proto[method]=function(...args){__writes.push(method);return original.apply(this,args)}};const RealDate=Date;window.Date=class extends RealDate{constructor(...a){super(...(a.length?a:['2026-12-02T12:00:00Z']))}static now(){return 1796212800000}};"});
const wait=async code=>{for(let i=0;i<200;i++){if(await ev('return '+code).catch(()=>false))return;await new Promise(r=>setTimeout(r,30))}throw Error('wait '+code)};
async function navigate(url){await h.open('/empty');const origin=await ev('return location.origin');await send('Page.navigate',{url:origin+url});await wait('typeof db!=="undefined"&&!!db&&!!document.querySelector("#app button")')}
async function analyze(url=diary,machine='L東京喰種'){await navigate(url);await click('[data-page=analysis]');await click('[data-filter-toggle]');if(machine){await input('#machine-search',machine);await click('[data-filter=machine][value='+JSON.stringify(machine)+']')}await click('[data-filter-toggle]')}
const tab=key=>click('[data-stats-tab='+key+']'),text=()=>ev('return document.querySelector("#tg-stats").innerText');
async function filter(key,value){if(!await ev('return !!document.querySelector("[data-filter='+key+']")'))await click('[data-filter-toggle]');await click('[data-filter='+key+'][value='+JSON.stringify(value)+']')}
async function hb(key,value){if(!await ev('return document.querySelector("[data-hb-conditions]").open'))await click('[data-hb-conditions]>summary');const sel='[data-hb-filter='+key+']';if(await ev('return document.querySelector('+JSON.stringify(sel)+')?.type==="checkbox"'))await click(sel+'[value='+JSON.stringify(String(value))+']');else await input(sel,value)}
const unit=key=>click('[data-hb-unit='+key+']'),groups=()=>ev('return [...document.querySelectorAll(".hb-list tbody tr")].map(r=>r.innerText)');
const fresh=()=>({sessions:[],cur:null,settings:{lend:46},stores:[],entries:[],ledger:{ver:1,events:[],quarantine:[]}});
async function settle(){await wait('__rec.ready')}
async function reloadGuard(){await ev('window.__beforeGuardReload=true');await click('#missingDefinition button');await wait('!window.__beforeGuardReload&&!!window.__rec?.ready')}
async function storage(){return ev(`const data={local:Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])),dbs:[]};for(const info of (await indexedDB.databases()).sort((a,b)=>a.name.localeCompare(b.name))){const db=await new Promise((r,j)=>{const q=indexedDB.open(info.name);q.onsuccess=()=>r(q.result);q.onerror=j}),stores={};for(const name of [...db.objectStoreNames]){stores[name]=await new Promise((r,j)=>{const store=db.transaction(name,'readonly').objectStore(name),q=store.getAll(),keys=store.getAllKeys();keys.onsuccess=()=>r({keys:keys.result,values:q.result});q.onerror=j;keys.onerror=j})}db.close();data.dbs.push({name:info.name,version:info.version,stores})}return JSON.stringify(data)`) }
async function test(id,fn){try{await fn();assert.deepEqual(await ev('return __errs'),[]);results.push({id,ok:true});console.log('PASS '+id)}catch(e){results.push({id,ok:false,error:e.stack});console.error('FAIL '+id+' '+e.stack);await h.snapshot('FAIL-'+id)}}
async function shot(name,selector){await ev('await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');const clip=await ev(`const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:1}`);const image=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip});fs.writeFileSync(path.join(shots,shotPrefix+name+'.png'),Buffer.from(image.data,'base64'))}
let fixture,rows,recText;
const hit=(hit='レミニセンス',trig='レア役')=>({type:'hitStart',hit,trig,realG:100,lcdG:100});
const end=(hit='レミニセンス',result='失敗',extra={})=>({type:'hitEnd',hit,result,mode:'normal',toG:{realG:0,lcdG:0},...extra});
const events=[hit(),end(),hit(),end(),hit(),end('レミニセンス','成功'),hit('AT','レミニセンス'),{type:'phase',edId:'ed1'},end('AT','',{sel:{trophy:'金'},keys:{trophy:'gold'},totalG:1024}),hit(),end(),end('AT','',{sel:{trophy:'なし'},totalG:1500}),end('AT','',{sel:{trophy:'見逃した'},totalG:1800}),end('AT','',{sel:{trophy:'銅'},keys:{trophy:'bronze'}})];
async function seedRec(url=rec){await h.seed(url,{...fresh(),cur:fixture},'slot-tools-rec');await settle();await click('#bHint')}
async function importRows(){await navigate(diary);await ev(`const i=document.querySelector('#file-import'),dt=new DataTransfer();dt.items.add(new File([${JSON.stringify(JSON.stringify({sessions:rows.map(s=>({...s,endAt:s.startAt})),entries:[]}))}],'3a.json',{type:'application/json'}));i.files=dt.files;i.dispatchEvent(new Event('change'));`);await wait('document.querySelector("#preview").open&&!document.querySelector("#import-confirm").disabled');await click('#import-confirm');await wait('!document.querySelector("#preview").open')}
async function all(){await analyze();await tab('hanbetsu')}
try{
  await h.seed(rec,fresh(),'slot-tools-rec');await button('東京喰種','#stMachines');await input('#stShop','店A');await input('#stDai','100');await click('#stStart');await settle();fixture=await ev('return structuredClone(__rec.S.cur)');
  fixture={...fixture,edRuns:[{id:'ed1',startedAt:'2026-12-10T03:07:00Z',counts:{edWhiteW:2,edGold4:1}}],id:'3a-a10',shop:'店A',dai:'100',startAt:'2026-12-10T03:00:00Z',realG:0,startRealG:0,setup:{...fixture.setup,seatState:'resetConfirmed'},events:events.map((e,i)=>({...e,id:'e'+i,at:'2026-12-10T03:'+String(i).padStart(2,'0')+':00Z',text:e.type}))};
  rows=[fixture,{...fixture,id:'3a-a20',startAt:'2026-12-20T03:00:00Z',events:[hit(),end()],setup:{seatState:'keepConfirmed'},dai:'101'},{...fixture,id:'3a-b10',shop:'店B',events:[hit(),end()],setup:{seatState:'keepConfirmed'}},{...fixture,id:'3a-sat',startAt:'2026-12-12T03:00:00Z',events:[],dai:null},{...fixture,id:'3a-nov',startAt:'2026-11-10T03:00:00Z',events:[],dai:'102'},{...fixture,id:'3a-other',machineId:'generic',machine:'架空機種',mid:undefined,events:[]}];
  await test('V2',async()=>{
    const dom=[];for(const url of [oldRec,rec]){await seedRec(url);const before=await storage();await ev('document.querySelectorAll("#scHanbetsu details>summary").forEach(x=>x.click());document.querySelectorAll("#scHanbetsu .hb-toggle").forEach(x=>x.click())');dom.push(await ev('const c=document.querySelector("#scHanbetsu").cloneNode(true);[...c.querySelectorAll("button")].filter(b=>b.textContent==="過去データ分析（稼働日誌）").forEach(b=>b.remove());return c.innerHTML'));
      await click('#scHanbetsu .hb-output');const output=await ev('return document.querySelector("#shBody textarea").value');if(recText)assert.equal(output,recText);recText=output;await click('#shClose');assert.equal(await storage(),before);
      for(const width of [360,390]){await h.width(width);const height=await ev('return document.querySelector("#scHanbetsu").scrollHeight');await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await shot((url===rec?'rec-after':'rec-before')+'-'+width,'#scHanbetsu');await h.width(width)}
    }assert.equal(dom[0],dom[1]);
  });
  await test('A1-definition',async()=>{
    const html=execFileSync('git',['-c','safe.directory='+root,'show','04b2046:tools/rec/index.html'],{encoding:'utf8'}),start=html.indexOf('const MACHINES=');
    const old=vm.runInNewContext(html.slice(start,html.indexOf('\n};',start)+3)+';MACHINES.tokyoghoul');
    const withoutPresentation=value=>JSON.parse(JSON.stringify(value,(key,item)=>['wrap','disp','dispSub','stepSubs','stepLabels'].includes(key)?undefined:item));
    assert.equal(JSON.stringify(withoutPresentation(await ev('return __rec.MACHINES.tokyoghoul'))),JSON.stringify(withoutPresentation(old)));
    assert.equal(await ev('return __rec.MACHINES.tokyoghoul===SlotToolsDefs.tokyoghoul&&TgHanbetsuView.definition===SlotToolsDefs.tokyoghoul'),true);
  });
  await test('A1-storage-export',async()=>{
    const exports=[],stored=[];
    for(const url of [oldRec,rec]){await seedRec(url);await click('#scHanbetsu .hb-back');await click('#hdMenu');await button('ノートを開く');await click('#nExpJson');exports.push(await ev('return document.querySelector("#shBody textarea").value'));stored.push(await storage());await click('#shClose')}
    assert.equal(exports[0],exports[1]);assert.equal(stored[0],stored[1]);
  });
  await importRows();
  await test('V1',async()=>{for(const machine of ['架空機種','L東京喰種']){const surfaces=[];for(const url of [oldDiary,diary]){await analyze(url,machine);const before=await storage();const data=[];if(machine==='L東京喰種')for(const key of ['overview','detail','history']){await tab(key);data.push(await ev('return document.querySelector(".stats-content").innerHTML'))}data.push(await ev('return [...document.querySelectorAll("#app>.table-wrap")].map(x=>x.innerHTML).join("\\n")'));assert.equal(await storage(),before);surfaces.push(data)}if(machine==='L東京喰種'){const replacements=[["<small>平均 <span data-stat=\"average\">—</span> ／<span data-stat=\"medal-count\">確定 0台</span></small>","<small>時給 — ／稼働 0時間</small>"],["<div class=\"panel\"><div>勝率</div><strong class=\"stats-value \"><span data-stat=\"wins\">—</span></strong></div>","<div class=\"panel\"><div>機械割（推定）</div><strong class=\"stats-value \"><span data-stat=\"machine-rate\">—</span></strong><small>31G/50枚・純増4.0枚で推定</small></div>"]];for(const [before,after] of replacements){assert.ok(surfaces[0][0].includes(before));assert.ok(surfaces[1][0].includes(after));surfaces[0][0]=surfaces[0][0].replace(before,after)}}assert.deepEqual(surfaces[0],surfaces[1])}});
  await test('V3',async()=>{await all();const before=await storage();await hb('days',10);await hb('digits',0);await hb('segment','reset');await unit('shop');await tab('overview');await tab('hanbetsu');await hb('days',10);await hb('digits',0);await hb('segment','all');assert.equal(await storage(),before)});
  await test('T1',async()=>{await all();await filter('shop','店A');await filter('month','2026-12');await hb('digits',0);await unit('date');const g=await groups();assert.equal(g.length,2);assert.match(g.join(' '),/2026-12-10/);assert.match(g.join(' '),/2026-12-20/)});
  await test('T2',async()=>{await all();await filter('month','2026-12');await hb('from','2026-12-01');await hb('to','2026-12-15');await unit('date');const g=await groups();assert.equal(g.length,2);assert.match(g.join(' '),/2026-12-10/);assert.match(g.join(' '),/2026-12-12/)});
  await test('T3',async()=>{await all();await hb('weekdays',6);await unit('date');const g=await groups();assert.equal(g.length,1);assert.match(g[0],/2026-12-12/)});
  await test('T4',async()=>{await all();await unit('dai');const g=await groups();assert.ok(g.some(x=>x.includes('店A ／ 100')));assert.ok(g.some(x=>x.includes('店B ／ 100')));assert.ok(g.some(x=>x.includes('台番号なし')))});
  await test('T5',async()=>{await all();await click('[data-hb-conditions]>summary');assert.equal(await ev('return !!document.querySelector("[data-hb-filter=dai]")'),false);await filter('shop','店A');assert.equal(await ev('return !!document.querySelector("[data-hb-filter=dai]")'),true)});
  await test('T6',async()=>{await all();await hb('segment','reset');const counts=await ev('return document.querySelector(".hb-counts").innerText');assert.match(counts,/3回/);assert.match(counts,/1回/);assert.match(counts,/区間指定中は確率を出しません/);assert.doesNotMatch(counts,/1\//);assert.match(await text(),/リセット区間は対象外/)});
  await test('T7',async()=>{await all();await filter('shop','店A');await hb('segment','after');assert.equal(await ev('return document.querySelector(".hb-counts .hb-small").textContent'),'2回')});
  await test('T8',async()=>{await all();await filter('shop','店A');await hb('dai','100');const actual=await ev('return [...document.querySelectorAll(".hb-counts .hb-card,[data-hb-rate]")].map(x=>x.textContent)');await seedRec();assert.deepEqual(await ev('return [...document.querySelectorAll(".hb-counts .hb-card,[data-hb-rate]")].map(x=>x.textContent)'),actual)});
  await test('T9',async()=>{await all();const row=await ev('return document.querySelector("[data-hb-band=\\"1000\\"]").innerText');assert.match(row,/2\s+1\s+50.0%/);assert.match(await text(),/総回転数の入っていない回：確認1回/);await click('[data-hb-band-toggle="1000"]');assert.match(await text(),/金 1回/)});
  await test('T10',async()=>{await all();await hb('digits',0);await unit('dai');const before=await groups();await click('[data-hb-group]');assert.ok(await ev('return !!document.querySelector(".hb-view .hb-counts")'));await click('[data-hb-back]');assert.deepEqual(await groups(),before);assert.equal(await ev('return document.querySelector("[data-hb-unit=dai]").getAttribute("aria-pressed")'),'true')});
  await test('T11',async()=>{await navigate(diary);const s={sessionId:'3a-manual',date:'2026-12-10',shop:'店A',machineId:'tokyoghoul',normalG:100,at:1,cz:{'レミニセンス':{count:99,success:0,failure:99,unknown:0},'大喰いの利世':{count:0,success:0,failure:0,unknown:0}},setup:{}};await ev(`await mutate(d=>putMeta(d,'statsConfirmed',{tokyoghoul:{'3a-manual':${JSON.stringify(s)}}}));`);await all();assert.match(await text(),/手集計の1台は含みません/);assert.doesNotMatch(await ev('return document.querySelector(".hb-counts").innerText'),/99回/)});
  await test('T12',async()=>{await navigate(diary);await ev(`await mutate(d=>{const p=d.plays.find(p=>p.sourceId==='3a-a10');p.raw.realG=0;p.events=[{type:'hitStart',hit:'AT',trig:'レア役',realG:0,lcdG:0}];p.raw.events=p.events});`);await analyze();await filter('shop','店A');await click('[data-stats-toggle]');await click('[data-stats-filter=seatState][value=resetConfirmed]');assert.equal(await ev('return document.querySelector("[data-stat=at]").textContent'),'―');await importRows()});
  await test('T13',async()=>{await seedRec();await button('過去データ分析（稼働日誌）','#scHanbetsu');await wait('!!document.querySelector("[data-hb-unit=dai]")');assert.equal(await ev('return location.search'),'');assert.equal(await ev('return document.querySelector("[data-stats-tab=hanbetsu]").getAttribute("aria-pressed")'),'true');assert.equal(await ev('return document.querySelector("[data-hb-unit=dai]").getAttribute("aria-pressed")'),'true');const g=await groups();assert.equal(g.length,1);assert.match(g[0],/店A ／ 100/)});
  await test('T14',async()=>{await all();await filter('shop','店A');await hb('dai','100');await click('.hb-view .hb-output');assert.equal(await ev('return document.querySelector("[aria-label=テキスト出力]").value'),recText);await click('[data-hb-close]')});
  await test('A4-ED-note',async()=>{
    await all();assert.doesNotMatch(await text(),/EDの内訳が無い記録/);
    await ev("await mutate(d=>{delete d.plays.find(p=>p.sourceId==='3a-a10').raw.edRuns})");await all();await click('[data-hb-hints=edCards]>summary');
    assert.match(await ev('return document.querySelector("[data-hb-hints=edCards]").innerText'),/EDの内訳が無い記録1件/);
    await importRows();await all();assert.doesNotMatch(await text(),/EDの内訳が無い記録/);
  });
  await test('A2-calendar',async()=>{
    const evidence=[];
    for(const width of [360,390]){await h.width(width);await all();await click('[data-hb-conditions]>summary');
      const layout=await ev('return ["days","digits"].map(key=>{const labels=[...document.querySelectorAll(".hb-filter-"+key+" label")];return {key,rects:labels.map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right}})}})');
      for(const {key,rects} of layout){const cols=key==='days'?7:5;assert.equal(rects.filter(r=>r.y===rects[0].y).length,cols);for(const r of rects){assert.ok(r.width>=44&&r.height>=44,JSON.stringify(r));assert.ok(r.x>=0&&r.right<=width,JSON.stringify(r))}for(let i=cols;i<rects.length;i++)assert.ok(rects[i].y>rects[i-cols].y)}
      assert.ok(await ev('return document.documentElement.scrollWidth<=innerWidth'));await shot('conditions-'+width,'#tg-hanbetsu');evidence.push({width,layout});
    }fs.writeFileSync(path.join(shots,shotPrefix+'calendar.json'),JSON.stringify(evidence,null,2));
  });
  await test('A1-missing-definition',async()=>{
    await send('Network.enable');await send('Network.setBlockedURLs',{urls:['*js/defs/tokyoghoul.js*']});
    try{
      await h.seed(rec,fresh(),'slot-tools-rec');assert.equal(await ev('return [...document.querySelectorAll("#stMachines button")].find(b=>b.textContent==="東京喰種").disabled'),true);assert.match(await ev('return document.querySelector("#stMachines").innerText'),/機種の定義を読み込めませんでした/);
      await input('#stMachine','東京喰種');assert.equal(await ev('return [...document.querySelectorAll("#stCandidates button")].filter(b=>b.textContent.includes("東京喰種")).every(b=>b.disabled)'),true);await click('#stStart');assert.equal(await ev('return __rec.S.cur'),null);assert.match(await ev('return document.querySelector("#scSetup").innerText'),/機種の定義を読み込めませんでした/);
      await all();assert.match(await text(),/機種の定義を読み込めませんでした/);
    }finally{await send('Network.setBlockedURLs',{urls:[]})}
  });
  await test('A5-rec-storage-guard',async()=>{
    for(const mode of ['cur','cur-no-idb','local-note','idb-note','outbox']){
      await h.open('/empty');
      await ev('localStorage.clear();await new Promise((r,j)=>{const q=indexedDB.deleteDatabase("slot-tools-rec");q.onsuccess=r;q.onerror=j})');
      const ended={...fixture,endAt:'2026-12-10T08:00:00Z'},data={...fresh(),cur:mode.startsWith('cur')?fixture:null,sessions:mode==='local-note'?[ended]:[]};
      if(mode==='outbox'){delete data.sessions;Object.assign(data,{gen:0,version:3,sessionsIn:'idb',outbox:{put:[ended],del:[]}})}
      await ev('localStorage.setItem("slot-tools-rec",'+JSON.stringify(JSON.stringify(data))+');localStorage.setItem("unrelated"," keep bytes ")');
      // 版1のDBを安全確認で更新しない。無関係ストアも比較する。
      if(mode!=='cur-no-idb')await ev('await new Promise((r,j)=>{const q=indexedDB.open("slot-tools-rec",1);q.onupgradeneeded=()=>{q.result.createObjectStore("sessions",{keyPath:"id"});q.result.createObjectStore("sentinel")};q.onerror=j;q.onsuccess=()=>{const d=q.result,t=d.transaction(["sessions","sentinel"],"readwrite");t.objectStore("sentinel").put({keep:"unchanged"},"key");'+(mode==='idb-note'?'t.objectStore("sessions").put('+JSON.stringify(ended)+');':'')+'t.oncomplete=()=>{d.close();r()};t.onerror=j}})');
      const before=await storage();
      await send('Network.setBlockedURLs',{urls:['*js/defs/tokyoghoul.js*']});
      try{
        await h.open(rec);await settle();assert.equal(await storage(),before);assert.deepEqual(await ev('return __writes'),[]);
        assert.equal(await ev('return document.body.innerText.trim()'),'機種の定義を読み込めませんでした。再読み込みしてください\n\n再読み込み');
        assert.equal(await ev('return [...document.querySelectorAll("button,a,input,select,textarea")].filter(e=>e.getClientRects().length).length'),1);
        await ev('document.dispatchEvent(new Event("visibilitychange"));window.dispatchEvent(new StorageEvent("storage",{key:"slot-tools-rec",newValue:JSON.stringify({gen:999})}))');assert.equal(await storage(),before);assert.deepEqual(await ev('return __writes'),[]);await h.snapshot('A5-'+mode);
        await reloadGuard();assert.equal(await storage(),before);assert.deepEqual(await ev('return __writes'),[]);
      }finally{await send('Network.setBlockedURLs',{urls:[]})}
      await reloadGuard();await wait('!!window.SlotToolsDefs?.tokyoghoul&&__rec.ready');
      if(mode.startsWith('cur')){assert.equal(await ev('return __rec.S.cur.machineId'),'tokyoghoul');await click('#bHint')}
      else{await click('#hdMenu');await button('ノートを開く');await click('#nList details>summary');await button('設定判別まとめ','#nList')}
      assert.ok(await ev('return document.querySelector("#scHanbetsu").getClientRects().length>0'));
    }
  });
  await test('A5-other-machine',async()=>{
    await send('Network.setBlockedURLs',{urls:['*js/defs/tokyoghoul.js*']});
    try{await h.seed(rec,fresh(),'slot-tools-rec');await input('#stMachine','架空機種');await click('#stStart');await settle();assert.equal(await ev('return __rec.S.cur.machineId'),'generic');await button('メモ','#gridRows');await input('#shBody textarea','定義なしでも記録');await button('記録する');assert.match(await ev('return document.querySelector("#log").innerText'),/定義なしでも記録/);assert.match(await ev('return localStorage.getItem("slot-tools-rec")'),/定義なしでも記録/)}finally{await send('Network.setBlockedURLs',{urls:[]})}
  });
  for(const legacy of [false,true])await test('A5-diary-storage-guard'+(legacy?'-legacy':''),async()=>{
    await importRows();await h.open('/empty');
    if(legacy){
      const saved=JSON.parse(await storage()).dbs.find(d=>d.name==='slot-tools-nisshi').stores;
      await ev('await new Promise((r,j)=>{const q=indexedDB.deleteDatabase("slot-tools-nisshi");q.onsuccess=r;q.onerror=j});const saved='+JSON.stringify(saved)+';await new Promise((r,j)=>{const q=indexedDB.open("slot-tools-nisshi",1);q.onupgradeneeded=()=>{for(const [name,keyPath] of Object.entries({plays:"id",days:"date",stores:"id",tagDefs:"id",imports:"id",meta:"key"})){const s=q.result.createObjectStore(name,{keyPath});for(const row of saved[name].values)s.put(row)}};q.onerror=j;q.onsuccess=()=>{q.result.close();r()}})');
    }
    // 起動時の既定値補完も永続化しないことを確かめる。
    await ev('const q=indexedDB.open("slot-tools-nisshi");await new Promise((r,j)=>{q.onerror=j;q.onsuccess=()=>{const d=q.result,t=d.transaction("meta","readwrite");t.objectStore("meta").delete("aimSeeded");t.oncomplete=()=>{d.close();r()};t.onerror=j}})');
    const before=await storage();await send('Network.setBlockedURLs',{urls:['*js/defs/tokyoghoul.js*']});
    try{await all();assert.match(await text(),/機種の定義を読み込めませんでした。再読み込みしてください/);assert.equal(await storage(),before);
      for(const key of ['overview','detail','history','hanbetsu']){await tab(key);assert.equal(await storage(),before)}
      assert.deepEqual(await ev('return __writes'),[]);
      if(!legacy)await ev('try{await mutate(d=>{d.plays.find(p=>p.raw.machineId==="tokyoghoul").diary="blocked"});throw Error("write allowed")}catch(e){if(e.message!==missingDefinitionMessage)throw e}');assert.equal(await storage(),before);
      await ev('const i=document.querySelector("#file-import"),dt=new DataTransfer();dt.items.add(new File(['+JSON.stringify(JSON.stringify({sessions:[{...fixture,endAt:fixture.startAt}],entries:[]}))+'],"guard.json",{type:"application/json"}));i.files=dt.files;i.dispatchEvent(new Event("change"))');
      await wait('document.querySelector("#notice").textContent.includes("機種の定義を読み込めませんでした")');assert.equal(await storage(),before);
    }finally{await send('Network.setBlockedURLs',{urls:[]})}
  });
  await test('T15',async()=>{const measurements=[];for(const width of [360,390]){await h.width(width);await all();await click('[data-hb-conditions]>summary');for(const key of ['all','shop','dai','date']){await unit(key);if(!await ev('return [...document.querySelectorAll("[data-hb-band-toggle]")].find(x=>x.dataset.hbBandToggle==="1000").getAttribute("aria-expanded")==="true"'))await click('[data-hb-band-toggle="1000"]');await ev('document.querySelectorAll(".hb-view details>summary").forEach(x=>x.click())');await shot('diary-'+key+'-'+width,'#tg-hanbetsu');const m=await ev('const s=document.querySelector("#tg-hanbetsu");return {width:innerWidth,scroll:document.documentElement.scrollWidth,small:[...s.querySelectorAll("button,summary,input:not([type=checkbox]),select,.filter-checks label")].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().height<44).map(e=>e.outerHTML),table:s.querySelector(".hb-list")?{wrap:s.querySelector(".hb-list").parentElement.clientWidth,scroll:s.querySelector(".hb-list").parentElement.scrollWidth,sticky:getComputedStyle(s.querySelector(".hb-list th")).position}:null}');assert.ok(m.scroll<=width);assert.deepEqual(m.small,[]);if(m.table){assert.ok(m.table.scroll>m.table.wrap);assert.equal(m.table.sticky,'sticky')}measurements.push(m)}}fs.writeFileSync(path.join(shots,'measurements.json'),JSON.stringify(measurements,null,2))});
}finally{fs.writeFileSync(path.join(shots,'results.json'),JSON.stringify(results,null,2));await h.close()}
if(results.some(r=>!r.ok))process.exitCode=1;
