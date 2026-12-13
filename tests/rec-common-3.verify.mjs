// node tests/rec-common-3.verify.mjs — headless Chrome + CDP。成果物はOS一時フォルダ。
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {harness,root} from './rec-tokyoghoul.verify.mjs';
const page='/tools/rec/index.html',source=fs.readFileSync(path.join(root,page),'utf8');
const missing='/base/tools/rec/index.html';
const masterScript=/<script src="\.\.\/\.\.\/js\/machine-master\.js\?v=[^"]+"><\/script>/;
assert.equal((source.match(new RegExp(masterScript.source,'g'))||[]).length,1);
const missingSource=source.replace(masterScript,'');
assert.doesNotMatch(missingSource,/<script\b[^>]*\bsrc\s*=\s*["'][^"']*machine-master\.js(?:\?[^"']*)?["'][^>]*>/i);
const h=await harness({[page]:source,[missing]:missingSource},'common-3');
const {ev,click,button,input,send,snapshot}=h,results=[];
const fixtures=JSON.parse(fs.readFileSync(path.join(root,'tests/fixtures/machine-master-names-20261127.json'),'utf8'));
const fresh=()=>({sessions:[],cur:null,settings:{lend:46},stores:[],entries:[],ledger:{ver:1,events:[],quarantine:[]}});
const state=()=>ev('return structuredClone(__rec.S)');
const seed=(data=fresh(),url=page)=>h.seed(url,data,'slot-tools-rec');
const note=async()=>{if(await ev('return !document.querySelector("#scNote").classList.contains("hide")'))return;await click('#hdMenu');await button('ノートを開く')};
async function start(name,url=page){await seed(fresh(),url);await input('#stMachine',name);await click('#stStart');if(!(await state()).cur)await click('#stStart');return (await state()).cur}
async function quit(){await click('#bUtil');await button('やめる・記録する');await input('#shBody input',0);await button('終了する')}
async function edit(){await click('#nList details summary');await button('打ち始め・終了の情報を直す','#nList')}
async function importData(data){await note();await click('#nImpOpen');await input('#shBody textarea',JSON.stringify(data));await button('取り込む')}
const entry=(machine,extra={})=>({id:'entry-'+machine,date:'2026-11-27',kind:'slot',machine,cashIn:0,cashOut:0,withdraw:0,deposit:0,...extra});
let base;
async function test(id,fn){try{await fn();assert.deepEqual(await ev('return __errs'),[]);results.push({id,ok:true});console.log('PASS '+id)}catch(e){results.push({id,ok:false,error:e.stack});console.error('FAIL '+id+' '+e.stack);await snapshot('FAIL-'+id)}}
try{
  await test('M1',async()=>{await seed();const list=await ev('return MachineMaster.list');assert.equal(new Set(list.map(m=>m.mid)).size,list.length);assert.deepEqual(await ev('const keys=new Map(),bad=[];for(const m of MachineMaster.list)for(const name of [m.name,...m.aliases]){const k=m.kind+":"+MachineMaster.norm(name);if(keys.has(k)&&keys.get(k)!==m.mid)bad.push(k);keys.set(k,m.mid)}return bad'),[])});
  await test('M2',async()=>{assert.equal(fixtures.length,73);assert.deepEqual(await ev(`return ${JSON.stringify(fixtures)}.map(f=>MachineMaster.resolve(f.name,f.kind)?.name)`),fixtures.map(f=>f.expect))});
  await test('M3',async()=>{await seed();await input('#stMachine','東京');await button('L東京喰種','#stCandidates');assert.ok(await ev('return document.querySelector("#stFields").textContent.includes("リセット")'));await click('#stStart');const s=(await state()).cur;assert.deepEqual([s.mid,s.machine,s.machineId],['s0001','L東京喰種','tokyoghoul']);await seed();await button('東京喰種','#stMachines');await click('#stStart');assert.equal((await state()).cur.mid,'s0001')});
  await test('M4',async()=>{for(const [name,mid] of [['ヴァルヴレイヴ','s0007'],['ヴァルヴレイヴ2','s0006']])assert.equal((await start(name)).mid,mid);await seed();await input('#stMachine','東京');await button('L東京喰種','#stCandidates');await input('#stMachine','ヴァルヴレイヴ2');await click('#stStart');assert.equal((await state()).cur.mid,'s0006')});
  await test('M5',async()=>{const s=await start('テスト新台X');assert.equal(Object.hasOwn(s,'mid'),false);assert.deepEqual(await ev('return __confirms'),[]);await quit();base=(await state()).sessions[0];await note();assert.match(await ev('return document.querySelector("#nList").innerText'),/テスト新台X.*未登録/s);assert.equal((await state()).sessions[0].machine,'テスト新台X')});
  await test('M6',async()=>{const d=fresh();d.sessions=[base];d.entries=[entry('テスト新台X'),entry('テスト新台X',{id:'entry-pachi',kind:'pachinko'})];await seed(d);await note();await edit();await button('正式名に直す');await input('#shBody input','ラグナ');await button('ラグナドール');const s=await state();for(const r of [s.sessions[0],s.entries[0]])assert.deepEqual([r.machine,r.mid,r.machineTyped],['ラグナドール','s0027','テスト新台X']);assert.match((await ev('return __confirms')).at(-1),/同じ名前の記録が1件/);assert.deepEqual([s.entries[1].machine,s.entries[1].mid,s.entries[1].machineTyped],['テスト新台X',undefined,undefined]);assert.equal(s.sessions[0].machineId,base.machineId);await edit();await button('正式名に直す');await input('#shBody input','北斗の拳');await ev('window.__answer=false');await button('北斗の拳');await ev('window.__answer=true');assert.equal((await state()).sessions[0].machineTyped,'テスト新台X')});
  await test('M7',async()=>{await edit();await button('元の名前に戻す');const s=await state();assert.equal(s.sessions[0].machine,'テスト新台X');for(const k of ['mid','machineTyped'])assert.equal(Object.hasOwn(s.sessions[0],k),false);assert.equal(s.entries[0].mid,'s0027');await click('#nList .sess:not(details) > div');await button('元の名前に戻す');assert.equal((await state()).entries[0].machine,'テスト新台X')});
  await test('M8',async()=>{const d=fresh(),names=['東京喰種','L東京喰種','からくりサーカス','からくりサーカス2','モンスターハンターサンライズ','モンスターハンターライズ：サンブレイク'];d.sessions=names.map((machine,i)=>({...structuredClone(base),id:'old-'+i,machine}));await seed(d);const before=(await state()).sessions;await note();assert.deepEqual(await ev('return [...document.querySelectorAll("#nSum .machs button")].map(b=>b.textContent).sort()'),['全部','L東京喰種','からくりサーカス2','モンスターハンターライズ：サンブレイク'].sort());await input('#nSum input','すますろ東京');assert.deepEqual(await ev('return [...document.querySelectorAll("#nSum .machs button")].map(b=>b.textContent)'),['全部','L東京喰種']);await button('L東京喰種','#nSum');assert.equal(await ev('return document.querySelectorAll("#nList details.sess").length'),2);assert.deepEqual((await state()).sessions,before);await h.open('/empty');await h.open(page);assert.deepEqual((await state()).sessions,before)});
  await test('M9',async()=>{await seed();await note();await click('#nEntryAdd');await button('パチンコ');await input('#shBody input:not([type=date])','リコリス・リコイル');await button('eリコリス・リコイル');await button('登録する');let s=await state();assert.deepEqual([s.entries[0].mid,s.entries[0].machine],['p0003','eリコリス・リコイル']);await click('#nEntryAdd');await button('パチスロ');await input('#shBody input:not([type=date])','リコリス・リコイル');await button('登録する');s=await state();assert.equal(s.entries[1].mid,'s0005');await click('#nList .sess:not(details) > div');await button('正式名に直す');await input('#shBody input','沖縄6');await button('Pスーパー海物語IN沖縄6');assert.equal((await state()).entries[0].machineTyped,'eリコリス・リコイル')});
  await test('M10',async()=>{const d=fresh();d.sessions=[{...structuredClone(base),machine:'東京喰種',shop:null}];await seed(d);await note();await click('#nEntryAdd');await input('#shBody input[type=date]',await ev(`const d=new Date(${JSON.stringify(base.startAt)});return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')`));await input('#shBody input:not([type=date])','L東京喰種');await button('登録する');assert.equal((await state()).entries[0].linkedSessionId,base.id);assert.ok((await ev('return __confirms')).some(t=>t.includes('同じ日に「東京喰種')))});
  await test('M11',async()=>{await start('自由入力',missing);await quit();await note();await click('#nEntryAdd');await input('#shBody input:not([type=date])','自由入力2');await button('登録する');assert.equal((await state()).entries[0].machine,'自由入力2');assert.equal(Object.hasOwn((await state()).entries[0],'mid'),false);assert.ok(await ev('return document.querySelector("#nList").innerText.includes("自由入力")'))});
  await test('M12',async()=>{const d=fresh();d.sessions=[{...structuredClone(base),machine:'ラグナドール',mid:'s0027',machineTyped:'テスト新台X'}];d.entries=[entry('ラグナドール',{mid:'s0027',machineTyped:'テスト新台X'})];await seed(d);await note();await click('#nExpJson');const exported=await ev('return JSON.parse(document.querySelector("#shBody textarea").value)');await seed();await importData(exported);const s=await state();assert.deepEqual(s.sessions,exported.sessions);assert.deepEqual(s.entries,exported.entries);await click('#nExpNote');assert.equal(await ev('return JSON.parse(document.querySelector("#shBody textarea").value)[0].payload.mid'),'s0027')});
  await test('M13',async()=>{for(const k of ['mid','machineTyped']){await seed();await importData({sessions:[{...structuredClone(base),[k]:123}],entries:[entry('テスト',{[k]:123})]});assert.equal((await state()).sessions.length,0);assert.equal((await state()).entries.length,0)}});
  await test('M14',async()=>{
    await h.open('/empty');const origin=await ev('return location.origin');await send('Page.navigate',{url:origin+'/tools/nisshi/index.html'});
    for(let i=0;i<200;i++){if(await ev('return typeof db!=="undefined"&&!!db&&document.querySelector("#app button")').catch(()=>false))break;await new Promise(r=>setTimeout(r,30))}
    const d=[{...structuredClone(base),id:'old',machine:'東京喰種'},{...structuredClone(base),id:'new',machine:'L東京喰種',mid:'s0001'}];
    await ev(`await mutate(data=>{data.plays=${JSON.stringify(d)}.map(s=>recPlay(s,'rec'));data.aliases=[];data.meta=NisshiSchema.normalize({}).meta;});window.__before=JSON.stringify(rawPlays);`);
    assert.equal(await ev('return new Set(plays.map(p=>p.machine)).size'),1);
    assert.equal(await ev('return plays[0].machine'),'L東京喰種');
    await click('[data-page="analysis"]');assert.match(await ev('return document.querySelector("#app").innerText'),/L東京喰種/);await snapshot('M14-grouped');
    await ev(`await mutate(data=>data.aliases.push({id:'alias',kind:'machine',from:'東京喰種',to:'本人の代表名'}));`);
    assert.deepEqual(await ev('return [...new Set(plays.map(p=>p.machine))]'),['本人の代表名']);
    assert.equal(await ev('return JSON.stringify(rawPlays)===__before'),true);
    assert.equal(await ev(`return ledgerPlay(${JSON.stringify(entry('リコリス・リコイル',{kind:'pachinko',mid:'p0003'}))}).mid`),'p0003');
    assert.equal(await ev(`return envelopePlay({schema:'slot-session',sessionId:'env',payloadVer:'rec-3',startedAt:${JSON.stringify(base.startAt)},endedAt:${JSON.stringify(base.endAt)},payload:{machine:'東京喰種',mid:'s0001'}}).mid`),'s0001');
    await ev(`await mutate(data=>{data.aliases=[];putMeta(data,'notSameName',[{kind:'machine',a:'東京喰種',b:'L東京喰種'}])});`);
    assert.equal(await ev('return new Set(plays.map(p=>p.machine)).size'),2);
  });
  await test('M16',async()=>{const fixed={...structuredClone(base),machine:'ラグナドール',mid:'s0027',machineTyped:'テスト新台X'};const d=fresh();d.sessions=[fixed];d.entries=[entry('ラグナドール',{mid:'s0027',machineTyped:'テスト新台X'})];await seed(d);await note();
    const pick=r=>[r.machine,r.mid,r.machineTyped];const v2=await ev('return MachineMaster.byMid("s0006").name');
    await edit();await button('この内容で直す');assert.deepEqual(pick((await state()).sessions[0]),['ラグナドール','s0027','テスト新台X']);
    await edit();await input('#shBody input','ヴァルヴレイヴ2');await button('この内容で直す');assert.deepEqual(pick((await state()).sessions[0]),[v2,'s0006',undefined]);
    await edit();await input('#shBody input','テスト新台Y');await button('この内容で直す');assert.deepEqual(pick((await state()).sessions[0]),['テスト新台Y',undefined,undefined]);
    const openEntry=()=>ev('[...document.querySelectorAll("#nList span.sm")].find(x=>x.textContent==="簡易").parentElement.click()');
    await openEntry();await button('この内容で直す');assert.deepEqual(pick((await state()).entries[0]),['ラグナドール','s0027','テスト新台X']);
    await openEntry();await input('#shBody input:not([type=date])','テスト新台Z');await button('この内容で直す');assert.deepEqual(pick((await state()).entries[0]),['テスト新台Z',undefined,undefined])});
  await test('M15',async()=>{for(const width of [360,390]){await send('Emulation.setDeviceMetricsOverride',{width,height:530,deviceScaleFactor:1,mobile:true});await seed();await input('#stMachine','モン');const check=async label=>{const dims=await ev('return [...document.querySelectorAll(".machine-candidates button")].filter(b=>b.getClientRects().length).map(b=>{const r=b.getBoundingClientRect();return {left:r.left,right:r.right,height:r.height,overflow:b.scrollWidth>b.clientWidth}})');assert.ok(dims.length);assert.ok(dims.every(r=>r.left>=0&&r.right<=width&&r.height>=44&&!r.overflow),JSON.stringify(dims));assert.ok(await ev('return document.documentElement.scrollWidth<=innerWidth'));console.log(label+' '+JSON.stringify(dims));await snapshot(label)};await check('M15-start-'+width);await note();await click('#nEntryAdd');await input('#shBody input:not([type=date])','モン');await check('M15-entry-'+width)}});
}finally{fs.writeFileSync(path.join(h.artifacts,'results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify({pass:results.filter(r=>r.ok).length,fail:results.filter(r=>!r.ok).length,artifacts:h.artifacts}));await h.close()}
if(results.some(r=>!r.ok))process.exitCode=1;
