import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {root,session,date} from './rec-sync-support.mjs';
import {browserHarness,artifacts,storageSnapshot,importFixture} from './fixtures/rec-sync/browser.mjs';

// Fault injection only in served test HTML; no production test hooks or save edits.
const instrument=`window.__gate={
 get ready(){return !storageStarting&&!flushBusy},get state(){return S},get generation(){return saveGen},get stale(){return staleShown},
 set(name,value){switch(name){case 'idbMode':idbMode=value;break;case 'loadBroken':loadBroken=value;break;case 'staleShown':staleShown=value;break;case 'storageStarting':storageStarting=value;break;case 'definitionBlocked':definitionBlocked=value;break;case 'saveOK':saveOK=value;break;case 'flushBusy':flushBusy=value;break;case 'outbox':outbox=value;break;default:throw Error(name);}},
 export(){return {sessions:S.sessions,cur:S.cur||null,entries:S.entries,stores:S.stores,ledger:S.ledger,storageKey:KEY,tagList:S.settings.tagList,...(Object.hasOwn(S.settings,'areaOrder')?{areaOrder:S.settings.areaOrder}:{})};}
};`;
const fixture={sessions:[session({id:'b'}),session({id:'a',startAt:'2026-01-01T00:00:00.000Z'})],cur:null,entries:[],stores:[]};
fixture.entries=['entry-b','entry-a'].map(id=>({id,kind:'slot',date:'2026-01-02',machine:'架空',cashIn:1000,cashOut:2000,withdraw:0,deposit:0}));
fixture.sessions.forEach(s=>{s.money.spends.forEach(x=>x.at=date);s.money.replays.forEach(x=>x.at=date);});
async function ready(h,registered=true){
  const page=await h.context.newPage();await page.goto(h.origin+'/tools/rec/index.html');await page.waitForFunction(()=>window.__gate.ready);
  await importFixture(page,fixture);
  if(registered)await page.evaluate(()=>localStorage.setItem('slot-tools-rec-sync:registered','11111111-1111-4111-8111-111111111111'));
  await page.locator('#hdMenu').click();if(registered)await page.waitForFunction(()=>window.RecSyncClient);
  if(registered){await page.evaluate(()=>RecSyncClient.putMeta('registration',{datasetId:'11111111-1111-4111-8111-111111111111',writerId:'22222222-2222-4222-8222-222222222222',ownerHash:'a'.repeat(64),folderId:'folder',sheetId:'sheet',registeredAt:new Date().toISOString(),env:'prod'}));await page.locator('#hdMenu').click();await page.locator('#hdMenu').click();await page.locator('#recSyncStart').waitFor();}
  return page;
}
async function jobCount(page){return page.evaluate(async()=> (await RecSyncClient.jobs()).length);}
async function stop(page){await page.locator('#recSyncStart').click();await page.waitForFunction(()=>{const t=document.querySelector('#recSyncStatus')?.textContent;return __gate.stale||t&&t!=='保存状態を確認しています';});assert.equal(await jobCount(page),0);}

test('S4 diff: single isolated addition and UI version only; original index bytes preserved',()=>{
  const current=fs.readFileSync(path.join(root,'tools/rec/index.html'),'utf8');
  const original=execFileSync('git',['show','bcf92a93de610738d75091701b9c87e7777d814a:tools/rec/index.html'],{cwd:root,encoding:'utf8'});
  const stripped=current.replace(/\n\n\/\* R107-B295: isolated sync entry[\s\S]*?\/\* End R107-B295 sync entry\. \*\//,'').replace('UI R114-B','UI R113-D');
  assert.equal(stripped,original);
  assert.ok(!current.includes('sync-transport.js'));assert.ok(!current.includes('accounts.google.com'));
});

test('S4 every gate refuses before copy, two widths, storage read-only, unregistered hidden',async()=>{
  const h=await browserHarness({instrument,syncPlaceholder:true});const results=[];
  try{
    let page=await ready(h,false);assert.equal(await page.locator('#recSyncStart').count(),0);await page.close();
    const cases=[['idbMode',false],['loadBroken','broken'],['staleShown',true],['storageStarting',true],['definitionBlocked',true],['saveOK',false],['flushBusy',true],['outbox',{put:[{id:'pending'}],del:[]}],['outbox',{put:[],del:['pending']}]];
    for(const [name,value] of cases){
      console.log("GATE_CASE",name);page=await ready(h);await page.evaluate(([name,value])=>__gate.set(name,value),[name,value]);const before=await storageSnapshot(page);await stop(page);assert.equal(await storageSnapshot(page),before,name);results.push(name);
      await page.close();
    }
    for(const bad of ['not-json','generation','put','del']){
      page=await ready(h);await page.evaluate(bad=>{const d=JSON.parse(localStorage.getItem('slot-tools-rec'));if(bad==='generation')d.gen++;if(bad==='put')d.outbox.put=[{id:'x'}];if(bad==='del')d.outbox.del=['x'];localStorage.setItem('slot-tools-rec',bad==='not-json'?'{broken':JSON.stringify(d));},bad);
      const before=await storageSnapshot(page);await stop(page);assert.equal(await storageSnapshot(page),before);results.push('localStorage '+bad);
      // Remove the fault before closing to keep other cases independent.
      await h.context.clearCookies();await page.evaluate(()=>localStorage.clear());await page.close();
    }
    page=await ready(h);await page.evaluate(()=>RecSyncClient.putJob({jobId:'unfinished',stage:'固定済み'}));const before=await storageSnapshot(page);
    await page.locator('#recSyncStart').click();await page.waitForFunction(()=>document.querySelector('#recSyncStatus').textContent.includes('前回'));assert.equal(await jobCount(page),1);assert.equal(await storageSnapshot(page),before);
    for(const width of [360,390]){await page.setViewportSize({width,height:844});await page.screenshot({path:path.join(artifacts,'rec-sync-gate-blocked-'+width+'.png')});const r=await page.locator('#recSyncStart').boundingBox();assert.ok(r.height>=44&&r.x+r.width<=width);}
    await page.evaluate(()=>RecSyncClient.transaction('jobs','readwrite',s=>s.clear()));await page.close();
    page=await ready(h);await page.evaluate(()=>Object.defineProperty(navigator,'locks',{value:undefined,configurable:true}));const noLocks=await storageSnapshot(page);await stop(page);assert.equal(await storageSnapshot(page),noLocks);results.push('locks unavailable');await page.close();
    page=await ready(h);await page.evaluate(()=>RecStore.commit('slot-tools-rec',{put:[],del:[]},__gate.generation+1));const snap=await storageSnapshot(page);await stop(page);assert.equal(await storageSnapshot(page),snap);results.push('newer meta');
    assert.deepEqual(h.blocked,[]);assert.deepEqual(h.errors,[]);
    console.log('S4_GATE_REJECTIONS',results.length+1,'EXTERNAL_REQUESTS_BLOCKED',h.blocked.length);
  }finally{await h.close();}
});

test('S4 localStorage changes during disk comparison abort without undoing the independent change',async()=>{
  const h=await browserHarness({instrument,syncPlaceholder:true});
  try{
    const page=await ready(h),before=JSON.parse(await storageSnapshot(page));
    await page.evaluate(()=>{const read=RecStore.getAll;RecStore.getAll=async name=>{const rows=await read(name),d=JSON.parse(localStorage.getItem('slot-tools-rec'));d.externalChange=true;localStorage.setItem('slot-tools-rec',JSON.stringify(d));return rows;};});
    await stop(page);assert.match(await page.locator('#recSyncStatus').innerText(),/更新/);
    const expected=JSON.parse(before.ls['slot-tools-rec']);expected.externalChange=true;before.ls['slot-tools-rec']=JSON.stringify(expected);
    assert.equal(await storageSnapshot(page),JSON.stringify(before));assert.deepEqual(h.blocked,[]);assert.deepEqual(h.errors,[]);console.log('S4_DISK_READ_RACE','PASS','EXTERNAL_REQUESTS_BLOCKED',h.blocked.length);
  }finally{await h.close();}
});

test('S4 successful copy: older meta accepted, export identity, all existing storage unchanged, no upgrade',async()=>{
  const h=await browserHarness({instrument,syncPlaceholder:true});
  try{
    const page=await ready(h);await page.evaluate(async()=>{const db=await RecStore.open('slot-tools-rec');await new Promise((resolve,reject)=>{const tx=db.transaction('meta','readwrite');tx.objectStore('meta').put({key:'gen',gen:0});tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);});db.close();window.__upgrades=[];__gate.state.sessions.reverse();});
    await page.evaluate(()=>__gate.state.entries.reverse());
    const expected=await page.evaluate(()=>JSON.stringify(__gate.export(),null,2)),before=await storageSnapshot(page),upgradesBefore=h.upgrades.length;
    for(const width of [360,390]){await page.setViewportSize({width,height:844});await page.screenshot({path:path.join(artifacts,'rec-sync-entry-'+width+'.png')});}
    await page.locator('#recSyncStart').click();await page.waitForURL('**/sync.html');
    assert.equal(await storageSnapshot(page),before);
    await page.addScriptTag({url:h.origin+'/tools/rec/sync-client.js'});
    const jobs=await page.evaluate(()=>RecSyncClient.jobs());assert.equal(jobs.length,1);const job=jobs[0],copy=JSON.parse(job.raw);delete copy.exportedAt;
    assert.equal(JSON.stringify(copy,null,2),expected);assert.deepEqual(copy.sessions.map(s=>s.id),['b','a']);
    assert.equal(job.rawBytes,Buffer.byteLength(job.raw));assert.equal(job.rows.X[1][1],null);assert.equal(job.rows.X[2][1],null);
    assert.deepEqual(h.upgrades.slice(upgradesBefore).filter(args=>args[0]==='slot-tools-rec'),[]);
    assert.deepEqual(h.blocked,[]);assert.deepEqual(h.errors,[]);console.log('S4_COPY_STORAGE_BYTES_EQUAL',before.length,'EXTERNAL_REQUESTS_BLOCKED',h.blocked.length);
  }finally{await h.close();}
});

test('S4 ID missing/duplicate/content, reordered IDs, two tabs lock held through readback',async()=>{
  const h=await browserHarness({instrument,syncPlaceholder:true});
  try{
    for(const fault of ['missing','duplicate','missing-id','different','entries-duplicate','entries-missing','disk-duplicate','disk-missing','disk-missing-id','entries-disk-duplicate','cur-missing-id']){
      const page=await ready(h);
      await page.evaluate(fault=>{
        window.__lsBeforeFault=localStorage.getItem('slot-tools-rec');
        if(fault==='missing')__gate.state.sessions.pop();
        if(fault==='duplicate')__gate.state.sessions.push(__gate.state.sessions[0]);
        if(fault==='missing-id')delete __gate.state.sessions[0].id;
        if(fault==='different')__gate.state.sessions[0].machine='差異';
        if(fault==='entries-duplicate')__gate.state.entries=[{id:'same'},{id:'same'}];
        if(fault==='entries-missing')__gate.state.entries.pop();
        if(fault==='disk-duplicate'){const get=RecStore.getAll;RecStore.getAll=async name=>{const r=await get(name);return [...r,r[0]];};}
        if(fault==='disk-missing'){const get=RecStore.getAll;RecStore.getAll=async name=>(await get(name)).slice(1);}
        if(fault==='disk-missing-id'){const get=RecStore.getAll;RecStore.getAll=async name=>{const r=await get(name);delete r[0].id;return r;};}
        if(fault==='cur-missing-id'){__gate.state.cur=structuredClone(__gate.state.sessions[0]);delete __gate.state.cur.id;const raw=JSON.parse(localStorage.getItem('slot-tools-rec'));raw.cur=__gate.state.cur;localStorage.setItem('slot-tools-rec',JSON.stringify(raw));}
        if(fault==='entries-disk-duplicate'){const raw=JSON.parse(localStorage.getItem('slot-tools-rec'));raw.entries.push(raw.entries[0]);localStorage.setItem('slot-tools-rec',JSON.stringify(raw));}
      },fault);const before=await storageSnapshot(page);await stop(page);assert.equal(await storageSnapshot(page),before);await page.evaluate(()=>localStorage.setItem('slot-tools-rec',window.__lsBeforeFault));await page.close();
    }
    const a=await ready(h),b=await h.context.newPage();await b.goto(h.origin+'/tools/rec/index.html');await b.waitForFunction(()=>__gate.ready);await b.locator('#hdMenu').click();await b.locator('#recSyncStart').waitFor();
    // Controlled disk read gives another tab a chance to attempt the same lock.
    await a.evaluate(()=>{const get=RecStore.getAll;RecStore.getAll=async name=>{window.__diskWaiting=true;await new Promise(r=>window.__releaseDisk=r);return (await get(name)).reverse();};});
    await a.locator('#recSyncStart').click();await a.waitForFunction(()=>window.__diskWaiting);
    await b.locator('#recSyncStart').click();await b.waitForFunction(()=>document.querySelector('#recSyncStatus').textContent==='別のタブで同期中です');assert.equal(await jobCount(b),0);
    await a.evaluate(()=>__releaseDisk());await a.waitForURL('**/sync.html');assert.equal(await jobCount(b),1);
    assert.deepEqual(h.blocked,[]);assert.deepEqual(h.errors,[]);console.log('S4_ID_CASES',11,'TWO_TABS_ONE_JOB',1,'EXTERNAL_REQUESTS_BLOCKED',h.blocked.length);
  }finally{await h.close();}
});

test('S4 real input/Undo/export and immutable copy after input; lock retained through job readback',async()=>{
  const h=await browserHarness({instrument,syncPlaceholder:true,readbackHook:true});
  try{
    const page=await ready(h);await page.locator('#navClose').click();
    await page.locator('#hdMenu').click();await page.getByRole('button',{name:'新しく打ち始める',exact:true}).click();
    await page.locator('#stMachine').fill('架空入力');await page.locator('#stStart').click();
    await page.locator('#scMain').waitFor({state:'visible'});
    const initial=await page.evaluate(()=>__gate.state.cur.realG);
    await page.locator('[data-step="1"]').click();assert.equal(await page.evaluate(()=>__gate.state.cur.realG),(initial||0)+1);
    await page.locator('#bStepUndo').click();assert.equal(await page.evaluate(()=>__gate.state.cur.realG),initial);
    await page.waitForFunction(()=>__gate.ready);
    await page.locator('#hdMenu').click();await page.getByRole('button',{name:'ノートを開く',exact:true}).click();
    if(!await page.locator('#nExpJson').isVisible())await page.locator('#n93export > summary').click();await page.locator('#nExpJson').click();
    const normal=JSON.parse(await page.locator('#shBody textarea').inputValue());delete normal.exportedAt;
    await page.locator('#shClose').click();
    await page.locator('#hdMenu').click();await page.locator('#recSyncStart').waitFor();
    await page.evaluate(()=>{window.__beforeSyncReadback=()=>new Promise(resolve=>{window.__readbackWaiting=true;window.__releaseReadback=resolve;});});
    await page.locator('#recSyncStart').click();await page.waitForFunction(()=>window.__readbackWaiting);
    const saved=await page.evaluate(async()=> (await RecSyncClient.jobs())[0]);const copied=JSON.parse(saved.raw);delete copied.exportedAt;assert.deepEqual(copied,normal);
    const second=await h.context.newPage();await second.goto(h.origin+'/tools/rec/index.html');await second.waitForFunction(()=>__gate.ready);
    await second.locator('#hdMenu').click();await second.locator('#recSyncStart').click();await second.waitForFunction(()=>document.querySelector('#recSyncStatus').textContent==='別のタブで同期中です');
    await page.locator('#navClose').click();await page.locator('#hdMenu').click();await page.getByRole('button',{name:'実戦画面に戻る',exact:true}).click();await page.locator('[data-step="1"]').click();
    assert.equal(await page.evaluate(()=>__gate.state.cur.realG),(initial||0)+1);
    assert.equal(await page.evaluate(async()=> (await RecSyncClient.jobs())[0].raw),saved.raw);
    await page.evaluate(()=>__releaseReadback());await page.waitForURL('**/sync.html');
    assert.deepEqual(h.blocked,[]);assert.deepEqual(h.errors,[]);console.log('S4_INPUT_UNDO_EXPORT_FIXED_COPY_READBACK_LOCK','PASS','EXTERNAL_REQUESTS_BLOCKED',h.blocked.length);
  }finally{await h.close();}
});

test('S4 no marker: same menu as base, no sync request, DB, error or saved data change',async()=>{
  const original=execFileSync('git',['show','bcf92a93de610738d75091701b9c87e7777d814a:tools/rec/index.html'],{cwd:root,encoding:'utf8'});
  const h=await browserHarness({instrument});
  try{
    const page=await h.context.newPage(),seen=[];
    await page.route(/sync-.*\.js/,route=>{seen.push(route.request().url());return route.abort();});
    await page.addInitScript(()=>{
      const open=indexedDB.open.bind(indexedDB);
      window.attempts=0;
      indexedDB.open=(name,...rest)=>{
        if(name==='slot-tools-rec-sync'){window.attempts++;throw Error('blocked');}
        return open(name,...rest);
      };
    });
    for(const width of [360,390]){
      await page.setViewportSize({width,height:844});
      const layouts=[];
      for(const base of [true,false]){
        const url=h.origin+'/tools/rec/index.html';
        if(base)await page.route(url,r=>r.fulfill({contentType:'text/html',body:original}),{times:1});
        await page.goto(url);await page.waitForFunction(()=>!document.body.inert);
        const before=await storageSnapshot(page);
        await page.locator('#hdMenu').click();
        layouts.push(await page.locator('.nav-card,#navMenu button').evaluateAll(nodes=>nodes.map(n=>[n.innerText,n.getBoundingClientRect().toJSON()])));
        assert.equal(await page.locator('#recSyncStatus,#recSyncStart').count(),0);
        assert.equal(await page.evaluate(()=>window.attempts),0);
        assert.equal(await page.evaluate(async()=> (await indexedDB.databases()).some(d=>d.name==='slot-tools-rec-sync')),false);
        assert.equal(await storageSnapshot(page),before);
      }
      assert.deepEqual(layouts[1],layouts[0]);
    }
    assert.deepEqual(seen,[]);assert.deepEqual(h.errors,[]);
  }finally{await h.close();}
});

test('S4 missing, empty, damaged, mismatched or unavailable registration and menu races',async()=>{
  const h=await browserHarness({instrument});
  try{
    const page=await h.context.newPage();
    await page.goto(h.origin+'/tools/rec/index.html');await page.waitForFunction(()=>__gate.ready);
    await page.evaluate(()=>localStorage.setItem('slot-tools-rec-sync:registered','11111111-1111-4111-8111-111111111111'));
    for(const mode of ['load','missing','empty','damaged','mismatch']){
      if(mode==='load')await page.route('**/sync-client.js',r=>r.abort(),{times:1});
      if(mode==='empty')await page.evaluate(async()=>{(await RecSyncClient.open()).close();});
      if(mode==='damaged')await page.evaluate(()=>RecSyncClient.putMeta('registration',{datasetId:localStorage.getItem('slot-tools-rec-sync:registered')}));
      if(mode==='mismatch')await page.evaluate(()=>RecSyncClient.putMeta('registration',{datasetId:crypto.randomUUID(),writerId:crypto.randomUUID(),folderId:'folder',sheetId:'sheet',ownerHash:'b'.repeat(64),env:'prod'}));
      await page.locator('#hdMenu').click();
      await page.getByText('同期の登録情報を読み込めません',{exact:true}).waitFor();
      assert.equal(await page.locator('#recSyncStart').count(),0);
      if(mode==='missing')assert.equal(await page.evaluate(async()=> (await indexedDB.databases()).some(d=>d.name==='slot-tools-rec-sync')),false);
      await page.locator('#navClose').click();assert.equal(await page.locator('#recSyncStatus').count(),0);
    }
    await page.evaluate(()=>{
      const click=id=>document.getElementById(id).click();
      click('hdMenu');click('navClose');localStorage.removeItem('slot-tools-rec-sync:registered');click('hdMenu');
    });
    await page.evaluate(()=>RecSyncClient.getMeta('registration'));
    assert.equal(await page.locator('#recSyncStart,#recSyncStatus').count(),0);
    assert.deepEqual(h.errors,[]);
  }finally{await h.close();}
});
