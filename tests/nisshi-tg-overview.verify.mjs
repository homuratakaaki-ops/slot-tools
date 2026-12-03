import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
import {harness,root} from './rec-tokyoghoul.verify.mjs';

const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const base=f=>execFileSync('git',['-c','safe.directory='+root,'show','e4add79:'+f],{encoding:'utf8'});
const load=s=>{const c={};vm.runInNewContext(s,c);return c.PlayStats};
const api=load(read('js/play-stats.js')),oldApi=load(base('js/play-stats.js'));
const plain=v=>JSON.parse(JSON.stringify(v));
const adapter='<script>\n(()=>{const S={},storageStarting=false,flushBusy=false,save=null,render=null,showSetup=null,showNote=null,toEnvelope=null,validSession=null,fixSession=null,profit=null,MACHINES={},recordSummary=null,edTotals=null;\n})();\n</script>';
const baselineHtml=f=>base(f).replace(/src="[^\"]*play-stats\.js\?v=[^\"]*"/, 'src="data:text/javascript;base64,'+Buffer.from(base('js/play-stats.js')).toString('base64')+'"');
const current='/tools/nisshi/index.html',old='/base/tools/nisshi/index.html',rec='/tools/rec/index.html',oldRec='/base/tools/rec/index.html';
const h=await harness({[old]:baselineHtml('tools/nisshi/index.html').replaceAll('\n})();\n</script>','\n})(); \n</script>')+adapter,[rec]:read('tools/rec/index.html'),[oldRec]:baselineHtml('tools/rec/index.html')},'nisshi-tg-overview');
const {ev,send,click,input}=h,results=[],screens='C:/Users/homur/Downloads/nisshi-tg-overview-compare';
fs.mkdirSync(screens,{recursive:true});
const wait=async condition=>{for(let i=0;i<250;i++){if(await ev('return '+condition).catch(()=>false))return;await new Promise(r=>setTimeout(r,25))}throw Error(condition)};
async function open(url=current){await h.open('/empty');const origin=await ev('return location.origin');await send('Page.navigate',{url:origin+url});await wait('typeof db!=="undefined"&&!!db&&!!document.querySelector("#app button")')}
async function settings(url=current){await open(url);await click('[data-page=settings]')}
async function preview(data){await ev(`const dt=new DataTransfer();dt.items.add(new File([${JSON.stringify(JSON.stringify(data))}],'fictional-overview.json',{type:'application/json'}));const e=document.querySelector('#confirmed-file');e.files=dt.files;e.dispatchEvent(new Event('change',{bubbles:true}));`);await wait('!!document.querySelector("#confirmed-preview")||!!document.querySelector("#confirmed-settings [role=alert]")')}
async function save(){await click('#confirmed-save');await wait('!document.querySelector("#confirmed-preview")&&!busy')}
async function filter(key,value){if(await ev('return document.querySelector("[data-filter-toggle]").getAttribute("aria-expanded")==="false"'))await click('[data-filter-toggle]');if(key==='machine')await input('#machine-search',value);const q='[data-filter="'+key+'"]';for(const v of await ev(`return [...document.querySelectorAll('${q}')].filter(e=>e.checked).map(e=>e.value)`))if(v!==value)await click(q+'[value='+JSON.stringify(v)+']');if(value&&!await ev(`return [...document.querySelectorAll('${q}')].some(e=>e.checked&&e.value===${JSON.stringify(value)})`))await click(q+'[value='+JSON.stringify(value)+']')}
async function analyze(url=current,machine='L東京喰種'){await open(url);await click('[data-page=analysis]');await filter('machine',machine)}
const cards=()=>ev('return document.querySelector(".stats-cards").innerText');
const stored=()=>ev('return await readStores(Object.keys(STORE_KEYS))');
const fixed=()=>ev('return metaValue("statsConfirmed",{})');
async function seed(data,plays=[]){if(!plays.length)plays=data.session_data.map((r,i)=>({...session,id:'fictional-menu-'+i,machineId:'generic',mid:undefined,shop:r.storeNormalized,startAt:r.original.startedAt}));await open();await ev(`await mutate(d=>{d.plays=${JSON.stringify(plays)}.map(s=>recPlay(s,'rec'));putMeta(d,'startDate','2020-01-01');putMeta(d,'statsConfirmed',{});putMeta(d,'minorThreshold',0)})`);await settings();await preview(data);await save()}
function row(i,g,medal,seconds=null){const startedAt='2026-11-10T01:00:00.000Z';return {sessionId:'fictional-overview-'+i,storeNormalized:'架空検証店・月',original:{startedAt,...(seconds===null?{}:{endedAt:new Date(Date.parse(startedAt)+seconds*1000).toISOString()})},normalG_estimated:g,cz_awards:0,normalCZ_awards:0,normalCZ_success:0,upperCZ_awards:0,upperCZ_success:0,at_awards:0,calculated_delta_medals:medal,arima_judgment_success:0,arima_judgment_failure:0,arima_judgment_failure_inferred:0}}
const split=(total,n,i)=>Math.floor(total/n)+(i<total%n?1:0);
const data={session_data:Array.from({length:138},(_,i)=>row(i,split(27985,138,i),i<117?split(24382,117,i):split(3220,21,i-117),i<117?split(185832,117,i):null))};
const timed={session_data:data.session_data.slice(0,117)};
const session={id:'fictional-overview-0',machine:'L東京喰種',mid:'s0001',machineId:'tokyoghoul',shop:'架空検証店・月',startAt:'2026-11-10T01:00:00.000Z',endAt:'2026-11-10T02:00:00.000Z',startRealG:0,realG:100,lend:46,money:{startMedal:0,endMedal:100,spends:[],replays:[]},setup:{},events:[]};
async function shot(name,selector){await ev('await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');const clip=await ev(`const e=document.querySelector(${JSON.stringify(selector)}),r=e.getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:1}`);const png=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip});fs.writeFileSync(path.join(screens,name+'.png'),Buffer.from(png.data,'base64'));assert.ok(await ev('return document.documentElement.scrollWidth<=innerWidth'))}
async function compareShots(name,j){await seed(j);for(const url of [old,current])for(const width of [360,390]){await h.width(width);await analyze(url);await shot(name+'-'+(url===old?'before':'after')+'-'+width,'.stats-cards')}}
async function test(id,fn){try{await fn();assert.deepEqual(await ev('return __errs'),[]);results.push({id,status:'PASS'});console.log('PASS '+id)}catch(e){results.push({id,status:'FAIL',error:e.stack});console.error('FAIL '+id+' '+e.stack)}fs.writeFileSync(path.join(h.artifacts,'results.json'),JSON.stringify(results,null,2))}
try{
  await test('5-1',async()=>{
    const imported=api.importConfirmed(data),a=api.aggregate([],undefined,imported.rows);
    const oldImported=plain(oldApi.importConfirmed(data));
    for(const k of Object.keys(oldImported.totals))assert.deepEqual(plain(imported.totals[k]),oldImported.totals[k],k);
    assert.deepEqual(plain(imported.rows).map(({startAt,endAt,...r})=>r),oldImported.rows);
    assert.equal(a.confirmed,138);assert.equal(a.normalG,27985);assert.equal(a.medalTotal,27602);
    assert.equal(Math.round(a.normalG*50/31),45137);assert.equal(Math.round((a.normalG*50/31+a.medalTotal)/4),18185);assert.equal(a.machineRate.toFixed(1),'119.9');
    const before=plain(oldApi.aggregate([],undefined,oldApi.importConfirmed(data).rows)),after=plain(a);for(const k of Object.keys(before))assert.deepEqual(after[k],before[k],k);
    await seed(data);await analyze();assert.match(await cards(),/138台/);assert.match(await cards(),/27,602枚/);assert.match(await cards(),/119\.9%/);assert.equal(await ev('return document.querySelector("[data-stat=machine-rate]").parentElement.classList.contains("positive")'),true);
  });
  await test('5-2',async()=>{
    const imported=api.importConfirmed(timed),a=api.aggregate([],undefined,imported.rows);assert.equal(imported.totals.playCount,117);assert.equal(imported.totals.playSeconds,185832);assert.equal(a.playSeconds/3600,51.62);assert.equal(a.playMedal,24382);assert.equal(a.playCount,117);assert.equal(a.playMissing,0);assert.equal(Math.round(a.playMedal/(a.playSeconds/3600)),472);
    await seed(timed);await analyze();assert.match(await cards(),/時給 472枚\/h ／稼働 51\.6時間/);assert.doesNotMatch(await cards(),/時刻のない|平均|確定/);
    await compareShots('timed',timed);
    for(const url of [old,current])for(const width of [360,390]){await h.width(width);await settings(url);await preview(timed);if(url===current)assert.match(await ev('return document.querySelector("#confirmed-preview").innerText'),/時刻あり 117台／117台[\s\S]*稼働時間の合計 51\.6時間/);await shot('preview-'+(url===old?'before':'after')+'-'+width,'#confirmed-settings')}
  });
  await test('5-3',async()=>{
    const j={session_data:[row(0,100,100)]},r=api.importConfirmed(j);assert.deepEqual(plain(r.errors),[]);assert.equal(Object.hasOwn(r.rows[0],'startAt'),false);
    await seed(j);await analyze();assert.match(await cards(),/時給 — ／稼働 0時間（時刻のない 1台を除く）/);
    await compareShots('missing-time',data);
    const p={source:'rec',sourceId:session.id,raw:session,events:[],startAt:session.startAt,endAt:session.endAt};
    assert.equal(api.aggregate([p],undefined,r.rows).playSeconds,3600);
    const replacement=api.importConfirmed({session_data:[row(0,100,-100,1800)]}).rows;
    const a=api.aggregate([p],undefined,replacement);assert.equal(a.playSeconds,1800);assert.equal(a.playMedal,-100);assert.equal(a.playCount,1);
    for(const endAt of [null,'bad',p.startAt,'2026-11-09T01:00:00Z'])assert.equal(api.aggregate([{...p,endAt}]).playMissing,1);
    const noMedal={...p,raw:{...session,money:{}}};assert.equal(api.aggregate([noMedal]).playCount,0);assert.equal(api.aggregate([noMedal]).playMissing,0);
  });
  await test('5-4',async()=>{
    await seed(timed);await settings();const before=await fixed();
    // null は「終了時刻なし」として読む（仕様 §1：無い台はエラーにしない。tests/play-stats.test.mjs で確認）
    for(const endedAt of ['2026-11-10T00:00:00Z','2026-11-10T01:00:00Z','bad','']){const j={session_data:[row(0,100,100,60)]};j.session_data[0].original.endedAt=endedAt;assert.deepEqual(plain(api.importConfirmed(j).errors),['1台目：終了時刻が読み取れません']);await preview(j);assert.equal(await ev('return !!document.querySelector("#confirmed-save")'),false);assert.equal(await ev('return document.querySelector("#confirmed-settings [role=alert]").textContent'),'1台目：終了時刻が読み取れません');assert.deepEqual(await fixed(),before)}
  });
  await test('5-5',async()=>{
    const a=row(0,100,100,3600),b=row(1,200,-100,7200);b.storeNormalized='架空検証店・星';b.original={startedAt:'2026-10-10T01:00:00Z',endedAt:'2026-10-10T03:00:00Z'};
    await seed({session_data:[a,b]});await analyze();assert.match(await cards(),/時給 0枚\/h ／稼働 3\.0時間/);assert.match(await cards(),/100\.0%/);assert.doesNotMatch(await ev('return document.querySelector("[data-stat=machine-rate]").parentElement.className'),/positive|negative/);
    await filter('month','2026-10');assert.match(await cards(),/時給 -50枚\/h ／稼働 2\.0時間/);assert.match(await cards(),new RegExp(api.aggregate([],undefined,api.importConfirmed({session_data:[b]}).rows).machineRate.toFixed(1).replace('.','\\.')+'%'));assert.equal(await ev('return document.querySelector("[data-stat=machine-rate]").parentElement.classList.contains("negative")'),true);
    await filter('month','');await filter('shop','架空検証店・月');assert.match(await cards(),/時給 100枚\/h ／稼働 1\.0時間/);
  });
  await test('5-6',async()=>{
    const j={session_data:[row(0,1,-100,3600)]};assert.equal(api.aggregate([],undefined,api.importConfirmed(j).rows).machineRate,null);assert.equal(api.aggregate([]).machineRate,null);assert.equal(api.aggregate([], {...api.defs.tokyoghoul,coinG:undefined},api.importConfirmed(timed).rows).machineRate,null);
    const pair=[{sessionId:'fictional-a',normalG:100,medalDiff:100},{sessionId:'fictional-b',normalG:null,medalDiff:10000},{sessionId:'fictional-c',normalG:10000,medalDiff:null}];assert.equal(api.aggregate([],undefined,pair).machineRate,api.aggregate([],undefined,pair.slice(0,1)).machineRate);
    await compareShots('rate-unavailable',j);assert.equal(await ev('return document.querySelector("[data-stat=machine-rate]").textContent'),'—');assert.doesNotMatch(await ev('return document.querySelector("[data-stat=machine-rate]").parentElement.className'),/positive|negative/);
  });
  await test('5-7',async()=>{
    await seed({session_data:[row(0,100,200,1800)]},[session]);await analyze();assert.match(await cards(),/時給 400枚\/h ／稼働 0\.5時間/);
    await settings();await preview({session_data:[row(0,100,200,7200)]});await save();await analyze();assert.match(await cards(),/時給 100枚\/h ／稼働 2\.0時間/);
    await settings();await click('#confirmed-remove');await wait('!document.querySelector("#confirmed-remove")');await analyze();assert.match(await cards(),/時給 100枚\/h ／稼働 1\.0時間/);
    await settings();await preview({session_data:[row(0,100,200)]});await save();await analyze();assert.match(await cards(),/時給 200枚\/h ／稼働 1\.0時間/);
    await settings();await preview({session_data:[row(0,100,-12345,3600)]});await save();await analyze();assert.match(await cards(),/時給 -12,345枚\/h/);
    assert.deepEqual((await fixed()).tokyoghoul[session.id].startAt,'2026-11-10T01:00:00.000Z');
    assert.deepEqual((await fixed()).tokyoghoul[session.id].endAt,'2026-11-10T02:00:00.000Z');
    const envelope={sessionId:'fictional-envelope',payloadVer:'rec-1',startedAt:session.startAt,endedAt:session.endAt,storeName:session.shop,invest:0,payout:100,payload:{machine:'L東京喰種',structVer:1,machineDef:'tokyoghoul',events:[],startRealG:0,endRealG:100,endMedal:100}};
    await ev(`await mutate(d=>{d.plays=[envelopePlay(${JSON.stringify(envelope)})];putMeta(d,'statsConfirmed',{})})`);await analyze();assert.match(await cards(),/時給 100枚\/h ／稼働 1\.0時間/);
  });
  await test('5-8',async()=>{
    const comparisons=[];
    for(const url of [oldRec,rec]){
      await h.seed(url,{sessions:[session],cur:null,settings:{lend:46},stores:[],entries:[]},'slot-tools-rec');
      const before=await ev('return localStorage.getItem("slot-tools-rec")');
      await click('#hdMenu');await h.button('ノートを開く');await click('#nList details summary');
      const summary=await ev('return document.querySelector("#nList").innerText');await h.button('設定判別まとめ','#nList');
      const hanbetsu=await ev('return document.querySelector("#scHanbetsu").innerText');
      assert.equal(await ev('return localStorage.getItem("slot-tools-rec")'),before);comparisons.push({summary,hanbetsu,saved:JSON.parse(before)});
    }
    assert.deepEqual(comparisons[1],comparisons[0]);fs.writeFileSync(path.join(h.artifacts,'5-8-baseline.json'),JSON.stringify(comparisons,null,2));
  });
  await test('5-9',async()=>{
    await open();await ev(`await mutate(d=>{d.plays=[recPlay(${JSON.stringify({...session,id:'fictional-other',machine:'架空検証機種',machineId:'generic',mid:undefined})},'rec')];putMeta(d,'statsConfirmed',{})})`);
    const comparisons=[];for(const url of [old,current]){await open(url);const before=await stored(),home=await ev('return document.querySelector("#app").innerText');await analyze(url,'架空検証機種');const analysis=await ev('return document.querySelector("#app").innerText');await open(url);await click('[data-page=history]');const history=await ev('return document.querySelector("#app").innerText');assert.deepEqual(await stored(),before);comparisons.push({home,analysis,history,saved:before})}assert.deepEqual(comparisons[1],comparisons[0]);fs.writeFileSync(path.join(h.artifacts,'5-9-baseline.json'),JSON.stringify(comparisons,null,2));
  });
}finally{await h.close()}
if(results.some(r=>r.status==='FAIL'))process.exitCode=1;
