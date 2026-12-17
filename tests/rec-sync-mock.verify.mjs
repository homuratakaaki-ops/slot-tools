import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import '../js/rec-sync-projection.js';
import {root,session,date,realFunctions,actualDefinitions} from './rec-sync-support.mjs';
import {makeLarge} from './fixtures/rec-sync/large.mjs';
import {browserHarness,artifacts} from './fixtures/rec-sync/browser.mjs';
import {MockGoogle} from './fixtures/rec-sync/mock-google.mjs';
const P=globalThis.RecSyncProjection;
function fixture(n=1,events=2,entries=1){return {sessions:Array.from({length:n},(_,i)=>session({id:'s-'+i,events:Array.from({length:events},(_,j)=>({id:'e-'+i+'-'+j,at:date,type:'rare',rareKey:'cherry'}))})),entries:Array.from({length:entries},(_,i)=>({id:'entry-'+i,kind:'slot',date:'2026-01-02',machine:'架空',cashIn:1000,cashOut:2000,deposit:0,withdraw:0})),stores:[],cur:null,exportedAt:date};}
async function openPage(h){const page=await h.context.newPage();await page.goto(h.origin+'/tools/rec/sync.html');await page.waitForFunction(()=>window.RecSyncClient&&document.querySelector('#status').textContent!=='準備中');return page;}
async function registerUI(page){await page.locator('#consent').check();await page.locator('#connect').click();await page.locator('#connect').click();await page.waitForFunction(()=>{const s=document.querySelector('#status').textContent;return s==='登録しました'||s.startsWith('停止');});return page.evaluate(()=>RecSyncClient.getMeta('registration'));}
async function seed(page,copy=fixture()){
  const projection=P.project(copy,realFunctions(copy.entries));
  await page.evaluate(({copy,projection})=>RecSyncClient.makeJob(copy,projection),{copy,projection});
  await page.reload();await page.waitForFunction(()=>document.querySelector('#preflight').textContent.includes('バイト'));
}
async function run(page){if(await page.locator('#connect').innerText()==='Googleに接続')await page.locator('#connect').click();await page.locator('#connect').click();await page.waitForFunction(()=>{const s=document.querySelector('#status').textContent;return s.startsWith('停止')||s.includes('世代')||s==='登録しました';});return page.locator('#status').innerText();}
async function setup(){const mock=new MockGoogle(),h=await browserHarness({mock,android:true}),page=await openPage(h);const r=await registerUI(page);assert.ok(r,await page.locator('#detail').innerText());return {mock,h,page,r};}
async function verifyNoExternal(h){assert.deepEqual(h.blocked,[]);assert.deepEqual(h.errors,[]);for(const page of h.context.pages())assert.deepEqual(await page.evaluate(()=>window.__rejections),[]);console.log('EXTERNAL_REQUESTS_BLOCKED',h.blocked.length);}
async function snapshotUI(page,label){for(const width of [360,390]){await page.setViewportSize({width,height:844});await page.screenshot({path:path.join(artifacts,'rec-sync-'+label+'-'+width+'.png')});const metrics=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,buttons:[...document.querySelectorAll('button')].filter(b=>!b.hidden).map(b=>{const r=b.getBoundingClientRect();return {id:b.id,h:r.height,x:r.x,right:r.right};})}));assert.ok(metrics.scroll<=width,JSON.stringify(metrics));assert.ok(metrics.buttons.every(b=>b.h>=44&&b.x>=0&&b.right<=width),JSON.stringify(metrics));fs.writeFileSync(path.join(artifacts,'rec-sync-layout-'+label+'-'+width+'.json'),JSON.stringify(metrics,null,2));}}
async function waitHeld(mock){const until=Date.now()+10000;while(!mock.hold?.reached){assert.ok(Date.now()<until,'fake API hold reached');await new Promise(resolve=>setTimeout(resolve,5));}}

test('S3 CSP/SRI/noindex and dedicated URL restrictions; preflight makes zero external requests',async()=>{
  const html=fs.readFileSync(path.join(root,'tools/rec/sync.html'),'utf8');assert.match(html,/noindex/);assert.match(html,/script-src 'self' https:\/\/accounts.google.com\/gsi\/client;/);assert.ok(!html.includes('unsafe-eval'));assert.ok(!html.includes('analytics'));
  for(const file of ['sync-client.js','sync-transport.js'])assert.ok(html.includes('src="'+file+'" integrity="sha384-'+createHash('sha384').update(fs.readFileSync(path.join(root,'tools/rec',file))).digest('base64')+'"'));
  const {mock,h,page}=await setup();
  try{
    await seed(page);const calls=mock.log.length;await snapshotUI(page,'preflight');assert.equal(mock.log.length,calls);
    await page.goto(h.origin+'/tools/rec/sync.html?unexpected=1');assert.equal(await page.locator('#status').innerText(),'正規の同期ページから開いてください');assert.equal(await page.locator('#connect').isDisabled(),true);assert.equal(mock.log.length,calls);
    await page.goto(h.origin+'/empty');await page.setContent('<iframe src="'+h.origin+'/tools/rec/sync.html"></iframe>');await page.frameLocator('iframe').locator('#status').filter({hasText:'正規の同期ページ'}).waitFor();assert.equal(mock.log.length,calls);
    await verifyNoExternal(h);
  }finally{await h.close();}
});

test('S3 complete real UI flow and 45-cell equality; same content does not create candidate or timestamp',async()=>{
  const {mock,h,page,r}=await setup();
  try{
    await seed(page);assert.match(await run(page),/第1世代を確定/);await snapshotUI(page,'complete');
    const jobs=await page.evaluate(()=>RecSyncClient.jobs()),job=jobs[0];assert.equal(job.rows.X[1][1],null);assert.equal(job.rows.X[2][1],null);assert.equal(job.record.length,45);
    const book=mock.books.get(r.sheetId);await page.evaluate(({book,record})=>RecSyncClient.verifyRecord(book,record),{book,record:job.record});
    const x=book.sheets.find(s=>s.properties.title==='G000001_X');assert.equal(x.data[0].rowData[1].values[1].userEnteredValue.numberValue,1);assert.equal(x.data[0].rowData[2].values[1].userEnteredValue.stringValue,job.candidateAt);
    const raw=mock.files.get(job.rawId);assert.equal(raw.raw,job.raw);
    const writes=mock.writes(),copy=fixture();copy.exportedAt='2026-02-01T00:00:00.000Z';await seed(page,copy);assert.match(await run(page),/変更はありません/);assert.equal(mock.writes(),writes);
    const same=(await page.evaluate(()=>RecSyncClient.jobs())).find(j=>j.unchanged);assert.equal(same.candidateAt,undefined);assert.equal(same.candidates,undefined);
    await verifyNoExternal(h);
  }finally{await h.close();}
});

for(const when of ['before','after'])test('S3 analysis creation '+when+': attempt recovery, no automatic duplicate',async()=>{
  const mock=new MockGoogle(),h=await browserHarness({mock,android:true});
  try{
    const page=await openPage(h);mock.fail('analysisCreate',when);let r=await registerUI(page);
    if(when==='before'){
      assert.equal(r,undefined);assert.equal(mock.books.size,0);assert.equal(mock.pauses.reduce((a,b)=>a+b,0),300000);assert.equal(await page.locator('#recreate').isVisible(),true);
      const pending=await page.evaluate(()=>RecSyncClient.getMeta('registering'));await page.locator('#recreate').click();await run(page);r=await page.evaluate(()=>RecSyncClient.getMeta('registration'));assert.ok(r);const changed=await page.evaluate(()=>RecSyncClient.getMeta('registering'));assert.notEqual(changed.sheetPending.attemptId,pending.sheetPending.attemptId);
    }else assert.ok(r);
    assert.equal(mock.books.size,1);assert.equal([...mock.files.values()].filter(f=>f.appProperties.stRecKind==='folder').length,1);
    await verifyNoExternal(h);
  }finally{await h.close();}
});

for(const label of ['rawCreate','block6','commit'])for(const when of ['before','after'])test('S3 '+label+' '+when+': stop, read back, resume exact generation',async()=>{
  const {mock,h,page,r}=await setup();
  try{
    const persisted=[];mock.observe=async(source,service,path,method,body)=>{if(service==='sheets'&&body?.requests?.some(r=>r.addSheet?.properties.title.startsWith('G')))persisted.push(await source.frame.evaluate(async()=> (await RecSyncClient.jobs()).find(j=>j.stage!=='完了')));};
    await seed(page);mock.blocks=0;mock.fail(label,when);assert.match(await run(page),/停止/);
    const job=(await page.evaluate(()=>RecSyncClient.jobs()))[0],firstAt=job.candidateAt,firstGen=job.gen;
    if(label==='commit'&&when==='after')assert.equal(mock.latest()[1],1);else assert.equal(mock.latest(),undefined);
    if(label==='block6'){
      assert.ok(firstAt);assert.equal(firstGen,1);assert.equal(job.rows.X[1][1],null);assert.equal(job.rows.X[2][1],null);
      const firstAdd=mock.log.findIndex(l=>l.label==='candidate');assert.ok(firstAdd>=0);
      await snapshotUI(page,'stopped-'+when);
    }
    await page.reload();await page.waitForFunction(()=>window.RecSyncClient&&document.querySelector('#preflight').textContent.includes('バイト'));
    assert.match(await run(page),/第1世代を確定/);
    const done=(await page.evaluate(()=>RecSyncClient.jobs()))[0];assert.equal(done.gen,firstGen);
    if(firstAt){assert.equal(done.candidateAt,firstAt);const x=mock.books.get(r.sheetId).sheets.find(s=>s.properties.title==='G000001_X');assert.equal(x.data[0].rowData[2].values[1].userEnteredValue.stringValue,firstAt);}
    assert.ok(persisted.length);assert.ok(persisted.every(j=>j.candidateAt===done.candidateAt&&j.gen===done.gen&&j.rows.X[1][1]===null&&j.rows.X[2][1]===null));
    assert.equal([...mock.files.values()].filter(f=>f.appProperties.stRecKind==='raw').length,1);
    assert.equal(mock.books.get(r.sheetId).sheets.filter(s=>s.properties.title.startsWith('COMMIT_')).length,1);
    await page.evaluate(({book,record})=>RecSyncClient.verifyRecord(book,record),{book:mock.books.get(r.sheetId),record:done.record});
    // An accepted block is not written again when its response was lost.
    if(label==='block6'&&when==='after')assert.equal(mock.log.filter(l=>l.service==='sheets'&&l.method==='POST'&&l.body.requests.length===1&&l.body.requests[0].updateCells).length,6);
    await verifyNoExternal(h);
  }finally{await h.close();}
});

test('S3 candidate add response loss persists generation and time before add, and safe stop preserves previous generation',async()=>{
  const {mock,h,page,r}=await setup();
  try{
    await seed(page);assert.match(await run(page),/第1世代/);const previous=mock.latest();
    await seed(page,fixture(2));mock.fail('candidate','after');assert.match(await run(page),/停止/);assert.deepEqual(mock.latest(),previous);
    const job=(await page.evaluate(()=>RecSyncClient.jobs())).find(j=>j.stage!=='完了');assert.ok(job.candidateAt);assert.equal(job.gen,2);
    await run(page);assert.equal(mock.latest()[1],2);assert.ok(mock.books.get(r.sheetId).sheets.some(s=>s.properties.title==='G000001_T'));
    await seed(page,fixture(3));mock.hold={label:'candidate'};const running=run(page);await page.waitForFunction(()=>document.querySelector('#status').textContent==='原本確認済み');
    // Wait until the local fake API is holding the request, then request a safe stop.
    await waitHeld(mock);await page.locator('#stop').click();mock.hold.release();mock.hold=null;assert.match(await running,/停止/);assert.equal(mock.latest()[1],2);
    assert.match(await run(page),/第3世代/);await verifyNoExternal(h);
  }finally{await h.close();}
});

test('S3 five generations, retain all markers/manual/orphan tabs; old delayed commit rejected atomically',async()=>{
  const {mock,h,page,r}=await setup();
  try{
    const book=mock.books.get(r.sheetId);book.sheets.push(mock.newSheet(800,'手動の表',2,3),mock.newSheet(801,'G000999_T',3,2));
    let oldBatch;
    for(let gen=1;gen<=5;gen++){await seed(page,fixture(gen));assert.match(await run(page),new RegExp('第'+gen+'世代'));if(gen===2)oldBatch=structuredClone(mock.log.filter(l=>l.label==='commit').at(-1));}
    const titles=mock.books.get(r.sheetId).sheets.map(s=>s.properties.title);
    assert.equal(titles.filter(t=>/^COMMIT_/.test(t)).length,5);assert.ok(titles.includes('手動の表')&&titles.includes('G000999_T'));
    for(let gen=1;gen<=5;gen++)for(const tab of ['T','E','S','M','P','X'])assert.equal(titles.includes('G'+String(gen).padStart(6,'0')+'_'+tab),gen>=3);
    const before=mock.snapshot();await assert.rejects(mock.request(oldBatch.service,oldBatch.path,oldBatch.method,oldBatch.body),e=>e.status===400);assert.equal(mock.snapshot(),before);
    assert.equal([...mock.files.values()].filter(f=>f.appProperties.stRecKind==='raw').length,5);
    const deleted=mock.log.filter(l=>l.label==='cleanup').flatMap(l=>l.body.requests.map(r=>r.deleteSheet.sheetId));assert.equal(deleted.length,12);assert.ok(!deleted.includes(800)&&!deleted.includes(801)&&deleted.every(id=>id<1000000000||id>1000999999));
    await page.reload();await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('第5世代'));assert.equal(await page.locator('#connect').isDisabled(),true);
    await snapshotUI(page,'retained');await verifyNoExternal(h);
  }finally{await h.close();}
});

test('S3 read-side detects marker, dimensions, digest mismatches and duplicate commit invalidates whole batch',async()=>{
  const {mock,h,page,r}=await setup();
  try{
    await seed(page);await run(page);const book=structuredClone(mock.books.get(r.sheetId)),record=mock.latest();
    for(const fault of ['marker','dimensions','digest']){
      const changed=structuredClone(book),s=changed.sheets.find(s=>s.properties.sheetId===(fault==='marker'?1000000001:record[15]));
      if(fault==='dimensions')s.properties.gridProperties.rowCount++;else s.data[0].rowData[0].values[0]={userEnteredValue:{stringValue:'tampered'}};
      const error=await page.evaluate(async({book,record})=>{try{await RecSyncClient.verifyRecord(book,record);return null;}catch(e){return e.message;}},{book:changed,record});assert.ok(error,fault);
      mock.books.set(r.sheetId,changed);await seed(page);const writes=mock.writes();assert.match(await run(page),/停止/);assert.equal(mock.writes(),writes);await snapshotUI(page,'read-mismatch-'+fault);
      await page.evaluate(async()=>{for(const j of (await RecSyncClient.jobs()).filter(j=>j.stage!=='完了'))await RecSyncClient.transaction('jobs','readwrite',s=>s.delete(j.jobId));});
      await seed(page,fixture(2));assert.match(await run(page),/停止/);assert.equal(mock.writes(),writes);
      mock.books.set(r.sheetId,structuredClone(book));await page.evaluate(async()=>{for(const j of (await RecSyncClient.jobs()).filter(j=>j.stage!=='完了'))await RecSyncClient.transaction('jobs','readwrite',s=>s.delete(j.jobId));});
    }
    const commit=mock.log.find(l=>l.label==='commit'),before=mock.snapshot();await assert.rejects(mock.request(commit.service,commit.path,commit.method,commit.body),e=>e.status===400);assert.equal(mock.snapshot(),before);
    await verifyNoExternal(h);
  }finally{await h.close();}
});

for(const reason of ['unregistered','writer','owner','parent','test-env','test-key','shared','permission'])test('S3 '+reason+' refuses all writes',async()=>{
  const {mock,h,page,r}=await setup();
  try{
    if(reason==='parent'){await seed(page);await run(page);}
    await seed(page,fixture(2));
    if(reason==='unregistered')await page.evaluate(()=>RecSyncClient.transaction('meta','readwrite',s=>s.delete('registration')));
    if(reason==='writer')await page.evaluate(async()=>{const r=await RecSyncClient.getMeta('registration');r.writerId='33333333-3333-4333-8333-333333333333';await RecSyncClient.putMeta('registration',r);});
    if(reason==='owner')await page.evaluate(async()=>{const r=await RecSyncClient.getMeta('registration');r.ownerHash='f'.repeat(64);await RecSyncClient.putMeta('registration',r);});
    if(reason==='parent')await page.evaluate(async()=>{const j=(await RecSyncClient.jobs()).find(j=>j.stage!=='完了');j.parentGen=0;j.parentGenKey=null;await RecSyncClient.putJob(j);});
    if(reason==='test-env')mock.files.get(r.folderId).appProperties.stRecEnv='test';
    if(reason==='test-key')mock.files.get(r.folderId).appProperties.r107B299='forbidden';
    if(reason==='shared')mock.files.get(r.sheetId).shared=true;
    if(reason==='permission')mock.files.get(r.sheetId).permissions.push({id:'outsider',type:'user',role:'reader'});
    const writes=mock.writes(),previous=mock.latest();assert.match(await run(page),/停止/);assert.equal(mock.writes(),writes);assert.deepEqual(mock.latest(),previous);await verifyNoExternal(h);
  }finally{await h.close();}
});

test('S3 registered PC and same-device two sync tabs: zero writes from rejected page',async()=>{
  const {mock,h,page,r}=await setup();
  try{
    await seed(page);const other=await openPage(h);await other.locator('#connect').click();
    mock.hold={label:'rawCreate'};const running=run(page);await waitHeld(mock);
    const calls=mock.log.length;assert.match(await run(other),/停止/);assert.match(await other.locator('#detail').innerText(),/別のタブで同期中/);assert.equal(mock.log.length,calls);
    const rec=await h.context.newPage();await rec.goto(h.origin+'/tools/rec/index.html');await rec.waitForFunction(()=>!document.body.inert);await rec.locator('#hdMenu').click();await rec.locator('#recSyncStart').click();await rec.waitForFunction(()=>document.querySelector('#recSyncStatus').textContent==='別のタブで同期中です');assert.equal(mock.log.length,calls);
    mock.hold.release();mock.hold=null;assert.match(await running,/第1世代/);
    const pc=await browserHarness({mock,android:false});
    try{const p=await openPage(pc);await p.evaluate(r=>RecSyncClient.putMeta('registration',r),r);await seed(p,fixture(2));const writes=mock.writes();assert.match(await run(p),/停止/);assert.match(await p.locator('#detail').innerText(),/Android/);assert.equal(mock.writes(),writes);await verifyNoExternal(pc);}finally{await pc.close();}
    await verifyNoExternal(h);
  }finally{await h.close();}
});

for(const reason of ['capacity','raw-size','initial-near-size','initial-zero','empty-raw','events-decrease','entries-decrease','zero'])test('S3 preflight '+reason+': writes zero, previous commit unchanged',async()=>{
  const {mock,h,page,r}=await setup();
  try{
    const initial=reason.startsWith('initial');
    if(!initial){await seed(page,fixture(3,10,30));assert.match(await run(page),/第1世代/);}
    let copy=fixture(3,10,30);if(reason==='capacity')copy.sessions[0].expected=123;
    if(reason==='events-decrease')copy=fixture(3,1,30);
    if(reason==='entries-decrease')copy=fixture(3,10,1);
    if(reason==='zero'||reason==='initial-zero')copy=fixture(0,0,0);
    if(reason==='raw-size')copy.extra='x'.repeat(4500001);
    if(reason==='initial-near-size')copy=makeLarge(actualDefinitions());
    await seed(page,copy);
    if(reason==='empty-raw')await page.evaluate(async()=>{const j=(await RecSyncClient.jobs()).find(j=>j.stage!=='完了');j.raw='';j.rawBytes=0;j.rawSha256=await RecSyncClient.sha('');await RecSyncClient.putJob(j);});
    if(reason==='capacity')mock.books.get(r.sheetId).sheets.push(mock.newSheet(999,'大きな手動タブ',9000000,1));
    const writes=mock.writes(),previous=mock.latest();assert.match(await run(page),/停止/);assert.equal(mock.writes(),writes);assert.deepEqual(mock.latest(),previous);
    if(reason==='initial-near-size'){const job=(await page.evaluate(()=>RecSyncClient.jobs())).find(j=>j.stage!=='完了');assert.equal(job.rawBytes,3833135);assert.match(await page.locator('#detail').innerText(),/3MB/);console.log('LARGE_INITIAL_PREFLIGHT',JSON.stringify({rawBytes:job.rawBytes,googleWrites:mock.writes()-writes}));}
    if(['events-decrease','entries-decrease','zero'].includes(reason)){
      assert.equal(await page.locator('#confirmDecrease').isVisible(),true);await snapshotUI(page,'decrease-'+reason);await page.locator('#confirmDecrease').click();assert.match(await run(page),/第2世代/);
    }
    await verifyNoExternal(h);
  }finally{await h.close();}
});

test('S3 capacity warning includes retained markers, exact grids, candidate and HISTORY growth',async()=>{
  const {mock,h,page,r}=await setup();
  try{
    mock.books.get(r.sheetId).sheets.push(mock.newSheet(888,'大きな手動タブ',7000000,1));await seed(page);assert.match(await run(page),/第1世代/);assert.match(await page.locator('#detail').innerText(),/7割/);
    const job=(await page.evaluate(()=>RecSyncClient.jobs()))[0];const cells=Object.values(job.rows).reduce((n,rows)=>n+rows.length*rows[0].length,0);assert.equal(job.capacity,7000000+9+90+45+cells+90);await verifyNoExternal(h);
  }finally{await h.close();}
});

test('S3 rendered state gallery: registration, raw, candidates, commit, cleanup at 360/390',async()=>{
  const mock=new MockGoogle(),h=await browserHarness({mock,android:true});
  try{
    const page=await openPage(h);page.setDefaultTimeout(20000);await snapshotUI(page,'unregistered');
    mock.hold={label:'folderCreate'};const registration=registerUI(page);await waitHeld(mock);await snapshotUI(page,'registering');mock.hold.release();mock.hold=null;assert.ok(await registration);
    for(let i=1;i<=3;i++){await seed(page,fixture(i));await run(page);}
    await seed(page,fixture(4));mock.blocks=0;mock.hold={label:'rawCreate'};const running=run(page);
    const phases=[['rawCreate','raw-saving'],['candidate','raw-verified'],['block1','candidate-writing'],['commit','commit-ready'],['cleanup','committed']];
    const observed=[];
    for(let i=0;i<phases.length;i++){
      await waitHeld(mock);observed.push({phase:phases[i][1],status:await page.locator('#status').innerText()});assert.ok(!(await page.locator('#next').innerText()).includes('本人確認ボタン'));await snapshotUI(page,phases[i][1]);
      const held=mock.hold;mock.hold=i+1<phases.length?{label:phases[i+1][0]}:null;held.release();
    }
    assert.match(await running,/第4世代/);fs.writeFileSync(path.join(artifacts,'rec-sync-state-gallery.json'),JSON.stringify(observed,null,2));await verifyNoExternal(h);
  }finally{await h.close();}
});

test('S3 registration refuses existing prod files including trash; folder/init response loss resumes',async()=>{
  for(const label of ['existing','trashed','folderCreate','initialize']){
    const mock=new MockGoogle(),h=await browserHarness({mock,android:true});
    try{
      const page=await openPage(h);
      if(label==='existing'||label==='trashed')mock.files.set('old',mock.owned({id:'old',trashed:label==='trashed',appProperties:{stRecSync:'v1',stRecEnv:'prod'}}));
      if(label==='trashed')mock.files.get('old').trashed=true;
      if(label==='folderCreate'||label==='initialize')mock.fail(label,'after');
      const r=await registerUI(page);assert.equal(r,undefined);
      if(label==='existing'||label==='trashed')assert.equal(mock.writes(),0);
      else{await run(page);assert.ok(await page.evaluate(()=>RecSyncClient.getMeta('registration')));assert.equal(mock.books.size,1);assert.equal([...mock.files.values()].filter(f=>f.appProperties.stRecKind==='folder').length,1);}
      await verifyNoExternal(h);
    }finally{await h.close();}
  }
});

test('S3 block boundaries enforce 1000 rows and encoded 2MB request size',async()=>{
  const {mock,h,page}=await setup();
  try{
    const sizes=await page.evaluate(()=>{
      const rows=Array.from({length:3001},(_,i)=>[i,'😀'.repeat(200)]),chunks=RecSyncClient.chunks(rows,77);
      return chunks.map(b=>({start:b.start,rows:b.rows.length,bytes:new TextEncoder().encode(JSON.stringify({requests:[{updateCells:{start:{sheetId:77,rowIndex:b.start,columnIndex:0},rows:b.rows.map(row=>({values:row.map(v=>({userEnteredValue:typeof v==='number'?{numberValue:v}:{stringValue:v}}))})),fields:'userEnteredValue'}}]})).length}));
    });assert.deepEqual(sizes.map(b=>b.rows),[1000,1000,1000,1]);assert.ok(sizes.every(b=>b.bytes<=2000000));
    const wide=await page.evaluate(()=>RecSyncClient.chunks(Array.from({length:1000},()=>Array(6).fill('😀'.repeat(200))),78).map(b=>({n:b.rows.length,bytes:new TextEncoder().encode(JSON.stringify({requests:[{updateCells:{start:{sheetId:78,rowIndex:b.start,columnIndex:0},rows:b.rows.map(row=>({values:row.map(v=>({userEnteredValue:{stringValue:v}}))})),fields:'userEnteredValue'}}]})).length})));assert.ok(wide.length>1&&wide.every(b=>b.n<=1000&&b.bytes<=2000000));assert.equal(wide.reduce((n,b)=>n+b.n,0),1000);
    page.setDefaultTimeout(30000);const large=fixture(1,2100,0);await seed(page,large);assert.match(await run(page),/第1世代/);
    assert.ok(mock.log.filter(l=>l.label.startsWith('block')).every(l=>l.body.requests[0].updateCells.rows.length<=1000&&Buffer.byteLength(JSON.stringify(l.body))<=2000000));await verifyNoExternal(h);
  }finally{await h.close();}
});

test('S3 NAME formula-like text and empty strings stay explicitly typed strings in all six tabs',async()=>{
  const {mock,h,page,r}=await setup();
  try{
    const copy=fixture();Object.assign(copy.sessions[0],{machine:'=SUM(1,2)😀',shop:'+架空店',dai:'@007'});Object.assign(copy.entries[0],{machine:'-架空簡易',storeName:''});copy.stores=[{id:'store-a',name:'=架空店😀',conds:[]}];
    await seed(page,copy);assert.match(await run(page),/第1世代/);
    const t=mock.books.get(r.sheetId).sheets.find(s=>s.properties.title==='G000001_T');assert.deepEqual(t.data[0].rowData[1].values[4],{userEnteredValue:{stringValue:'=SUM(1,2)😀'}});
    const m=mock.books.get(r.sheetId).sheets.find(s=>s.properties.title==='G000001_M');assert.deepEqual(m.data[0].rowData[1].values[6],{userEnteredValue:{stringValue:''}});
    assert.ok(!JSON.stringify(mock.log.filter(l=>l.service==='sheets'&&l.method==='POST')).includes('formulaValue'));await verifyNoExternal(h);
  }finally{await h.close();}
});

test('S3 actual transport boundary with synthetic OAuth/fetch: unconfigured blocks, strict scope, owner-only, memory token',async()=>{
  const source=fs.readFileSync(path.join(root,'tools/rec/sync-transport.js'),'utf8');
  function environment(client){
    const calls=[],scripts=[],handlers={};let response={access_token:'synthetic-token',scope:'https://www.googleapis.com/auth/drive.file',expires_in:60};
    const ctx={location:{origin:'https://slot-tools.jp',pathname:'/tools/rec/sync.html',search:'',hash:''},setTimeout,
      document:{querySelector:()=>client?{content:client}:null,createElement:()=>({}),head:{append:s=>{scripts.push(s.src);s.onload();}}},
      google:{accounts:{oauth2:{hasGrantedAllScopes:()=>true,initTokenClient:config=>({requestAccessToken:()=>{assert.equal(config.scope,'https://www.googleapis.com/auth/drive.file');assert.equal(config.include_granted_scopes,false);config.callback(response);}})}}},
      RecSyncClient:{sha:async value=>createHash('sha256').update(value).digest('hex')},
      fetch:async(url,options)=>{calls.push({url,options});return {ok:true,status:200,json:async()=>({user:{permissionId:'synthetic-owner'}})};},
      addEventListener:(type,handler)=>handlers[type]=handler,
      localStorage:{setItem:()=>assert.fail('authentication must not persist tokens')}
    };ctx.window=ctx;ctx.top=ctx;vm.runInNewContext(source,ctx);return {ctx,calls,scripts,handlers,setResponse:r=>response=r};
  }
  const missing=environment(null);await assert.rejects(missing.ctx.RecSyncTransport.prepare(),/設定が未確定/);assert.deepEqual(missing.calls,[]);assert.deepEqual(missing.scripts,[]);
  const e=environment('synthetic-client.apps.googleusercontent.com'),t=e.ctx.RecSyncTransport;await t.prepare();await t.authenticate();assert.equal(await t.identify(),createHash('sha256').update('synthetic-owner').digest('hex'));
  const f={ownedByMe:true,shared:false,trashed:false,owners:[{me:true,permissionId:'synthetic-owner'}],permissions:[{id:'synthetic-owner',type:'user',role:'owner'}]};assert.equal(t.ownerOnly(f),true);assert.equal(t.ownerOnly({...f,driveId:'shared-drive'}),false);assert.equal(t.ownerOnly({...f,shared:true}),false);
  assert.equal(e.calls[0].options.headers.Authorization,'Bearer synthetic-token');assert.equal(e.calls[0].options.redirect,'error');assert.equal(e.calls[0].options.credentials,'omit');
  e.handlers.pagehide();await assert.rejects(t.request('drive','/about'),/本人確認/);
  e.setResponse({access_token:'synthetic-token',scope:'unexpected',expires_in:60});await assert.rejects(t.authenticate(),/アクセス許可/);
  e.ctx.location.search='?x=1';assert.equal(t.validOrigin(),false);await assert.rejects(t.prepare(),/正規/);
  console.log('ACTUAL_TRANSPORT_SYNTHETIC_ONLY','PASS','EXTERNAL_REQUESTS_BLOCKED',0);
});

for(const mode of ['new','reserved','missing-after-start','wrong-content','wrong-id'])test('S3-R recovery '+mode,async()=>{
  const {mock,h,page}=await setup();
  try{
    await seed(page);
    const ids=()=>mock.log.filter(e=>e.path.includes('generateIds')).length;
    const before=ids();
    if(mode!=='new'){
      mock.fail('rawCreate',mode.startsWith('wrong')?'after':'before');
      assert.match(await run(page),/停止/);
      const job=(await page.evaluate(()=>RecSyncClient.jobs()))[0];
      assert.ok(job.rawId);
      if(mode==='missing-after-start')await page.evaluate(async()=>{
        const [j]=await RecSyncClient.jobs();delete j.rawId;await RecSyncClient.putJob(j);
      });
      if(mode==='wrong-content')mock.files.get(job.rawId).raw+='x';
      if(mode==='wrong-id')mock.files.get(job.rawId).id='different';
      await page.reload();await page.waitForFunction(()=>document.querySelector('#preflight').textContent.includes('バイト'));
    }
    const outcome=await run(page);
    if(['new','reserved'].includes(mode)){
      assert.match(outcome,/第1世代/);assert.equal(mock.latest()[7],(await page.evaluate(()=>RecSyncClient.jobs()))[0].rawId);
    }else{assert.match(outcome,/停止/);assert.equal(mock.latest(),undefined);}
    assert.equal(ids()-before,1);await verifyNoExternal(h);
  }finally{await h.close();}
});
test('S3 marker write failure retains registration and prevents repeated registration',async()=>{
  const mock=new MockGoogle(),h=await browserHarness({mock,android:true});
  try{
    const page=await openPage(h);
    await page.evaluate(()=>{const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){
      if(k==='slot-tools-rec-sync:registered')throw Error('quota');return set.call(this,k,v);
    };});
    assert.ok(await registerUI(page));assert.equal(await page.locator('#connect').isDisabled(),true);
    assert.match(await page.locator('#detail').innerText(),/再登録せず/);
    await page.reload();await page.getByText(/目印がありません/).waitFor();assert.equal(mock.books.size,1);
    await verifyNoExternal(h);
  }finally{await h.close();}
});
