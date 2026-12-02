import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {harness,root} from './rec-tokyoghoul.verify.mjs';
import {buildTestPage} from './nisshi-build-test-page.mjs';
const diary='/tools/nisshi/index.html',rec='/tools/rec/index.html';
const adapter='<script>\n(()=>{const S={},storageStarting=false,flushBusy=false,save=null,render=null,showSetup=null,showNote=null,toEnvelope=null,validSession=null,fixSession=null,profit=null,MACHINES={},recordSummary=null,edTotals=null;\n})();\n</script>';
const adapt=s=>s.replaceAll('\n})();\n</script>','\n})(); \n</script>')+adapter;
const source=fs.readFileSync(path.join(root,diary),'utf8');
const baseline=execFileSync('git',['-c','safe.directory='+root,'show','69c016d:tools/nisshi/index.html'],{encoding:'utf8'});
const navBaseline=execFileSync('git',['-c','safe.directory='+root,'show','48d6bc0:tools/nisshi/index.html'],{encoding:'utf8'});
const baselineNav=navBaseline.match(/function nav\(\)\{return '([^']+)'\}/)[1];
const navCss=s=>s.match(/nav(?: button)?\{[^}]*\}/g);
const h=await harness({[diary]:adapt(source),'/base/tools/nisshi/index.html':adapt(baseline),[rec]:fs.readFileSync(path.join(root,rec),'utf8')},'hanbetsu-3b');
const {ev,click,input,send}=h,results=[],shots=process.env.TG_HANBETSU3B_SHOTS||path.join(root,'scratchpad/tokyoghoul-hanbetsu-3b-compare');fs.mkdirSync(shots,{recursive:true});
await send('Browser.setDownloadBehavior',{behavior:'deny'});
await send('Page.addScriptToEvaluateOnNewDocument',{source:`const RealDate=Date;window.Date=class extends RealDate{constructor(...a){super(...(a.length?a:['2026-12-03T03:00:00Z']))}static now(){return 1796266800000}};window.__exportBlob=null;const create=URL.createObjectURL;URL.createObjectURL=function(b){window.__exportBlob=b;return create.call(this,b)};`});
const wait=async code=>{for(let i=0;i<200;i++){if(await ev('return '+code).catch(()=>false))return;await new Promise(r=>setTimeout(r,30))}throw Error('wait '+code)};
async function navigate(url=diary){await h.open('/empty');await h.open(url);await wait('typeof db!=="undefined"&&!!db&&!!document.querySelector("#app button")')}
async function test(id,fn){try{await fn();assert.deepEqual(await ev('return __errs'),[]);results.push({id,ok:true});console.log('PASS '+id)}catch(e){results.push({id,ok:false,error:e.stack});console.error('FAIL '+id+' '+e.stack);await h.snapshot('FAIL-'+id)}}
const storage=()=>ev('return JSON.stringify(await readStores(Object.keys(STORE_KEYS)))');
const stored=()=>ev('return (await readStores(["meta"])).meta.find(m=>m.key==="dayTags")?.value');
async function field(selector,value){await input(selector,value);assert.equal(await ev(`return document.querySelector(${JSON.stringify(selector)}).value`),String(value))}
async function page(name){await navigate();if(name==='day-tags')await click('[data-page=settings]');await click(`[data-page="${name}"]`)}
async function add(key,name,rule,shop='店A',tags=['旧イベント日']){
  await page('day-tags');await click(`[data-dt-action=tab][data-key=${key}]`);await click('[data-dt-action=add]');
  if(key==='specialDays')await field('#edit-sheet [name=name]',name);else await field('#edit-sheet [name=shop]',shop);
  await field('#edit-sheet [name=kind]',rule.kind);
  for(const key of ['date','n','weekday','month','day','from','to'])if(rule[key]!==undefined)await field(`#edit-sheet [name=${key}]`,rule[key]);
  for(const key of ['days','digits'])for(const v of rule[key]||[])await click(`[data-dt-pick=${key}][data-value="${v}"]`);
  if(key==='shopEvents'){for(const name of tags){const id=await ev(`return dayTagsValue().eventTags.find(t=>t.name===${JSON.stringify(name)}).id`);await click(`#edit-sheet [name=tags][value="${id}"]`)}await field('#edit-sheet [name=note]',name)}
  await click('#edit-sheet button[type=submit]');await wait('!document.querySelector("#edit-sheet").open');return (await stored())[key].at(-1).id;
}
async function filter(key,id){if(!await ev('return !!document.querySelector(".analysis-conditions")'))await click('[data-filter-toggle]');if(key==='machine')await field('#machine-search',id);await click(`[data-filter=${key}][value="${id}"]`)}
const matched=()=>ev('return analysisList().map(p=>p.sourceId).sort()');
async function checkFilter(id,expected){await page('analysis');await filter('specialDay',id);assert.deepEqual(await matched(),expected.slice().sort())}
async function upload(data,restore=false){const selector=restore?'#file-restore':'#file-import';await ev(`const i=document.querySelector('${selector}'),dt=new DataTransfer();dt.items.add(new File([${JSON.stringify(JSON.stringify(data))}],'3b.json',{type:'application/json'}));i.files=dt.files;i.dispatchEvent(new Event('change'));`);await wait('document.querySelector("#preview").open&&!document.querySelector("#import-confirm").disabled');await click('#import-confirm');await wait('!document.querySelector("#preview").open')}
async function shot(name){await ev('await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');const capture=async suffix=>{const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true});fs.writeFileSync(path.join(shots,name+suffix+'.png'),Buffer.from(r.data,'base64'))};await capture('');if(await ev('const d=document.querySelector("dialog[open]");return !!d&&d.scrollHeight>d.clientHeight')){await ev('const d=document.querySelector("dialog[open]");d.scrollTop=d.scrollHeight');await capture('-bottom');await ev('document.querySelector("dialog[open]").scrollTop=0')}}
let rows,oldExport,monthly,yearly,digit,eventId;
try{
  await h.seed(rec,{sessions:[],cur:null,settings:{lend:46},stores:[],entries:[],ledger:{ver:1,events:[],quarantine:[]}},'slot-tools-rec');
  await h.button('東京喰種','#stMachines');await field('#stShop','店A');await field('#stDai','100');await click('#stStart');await wait('!!__rec.S.cur');
  const fixture=await ev('return structuredClone(__rec.S.cur)');
  const dates=['2026-12-11','2026-12-22','2026-02-22','2025-07-07','2026-07-07','2026-07-08','2026-12-10','2026-12-20','2026-12-30','2026-12-19','2026-12-12','2026-01-31','2026-02-28','2024-02-29','2025-02-28','2026-05-01','2026-06-01','2026-06-30'];
  rows=dates.map((date,i)=>({...fixture,id:date,shop:'店A',startAt:date+'T03:00:00Z',endAt:date+'T04:00:00Z',realG:100,startRealG:0,events:[],...(i===0?{machineId:'generic',machine:'架空機種',mid:undefined}:{})}));rows.push({...rows[9],id:'b-sat',shop:'店B'},{...rows[9],id:'alias-sat',shop:'旧店A'});
  await navigate();await click('[data-page=settings]');await field('[data-meta=startDate]','2024-01-01');await wait('metaValue("startDate")==="2024-01-01"');await upload({sessions:rows,entries:[]});oldExport=await ev('return {format:"slot-tools-nisshi",version:2,ver:2,...await readStores(Object.keys(STORE_KEYS))}');
  await test('V1',async()=>{
    const before=await storage(),screens=[];
    for(const url of ['/base/tools/nisshi/index.html',diary]){await navigate(url);const surfaces=[];for(const name of ['history','analysis','settings']){await click(`[data-page=${name}]`);surfaces.push(await ev('return document.querySelector("#app").innerText.replace(/特定日・イベント\\n?/,"")'));if(name==='analysis'){await click('[data-filter-toggle]');await click('[data-filter-toggle]')}await click('[data-back]')}
      await click('[data-day="2026-12-11"]');await click('[data-play]');await click('[data-back]');await click('[data-back]');screens.push(surfaces);assert.equal(await storage(),before);
    }assert.deepEqual(screens[0],screens[1]);
    await click('[data-page=settings]');await click('[data-page=day-tags]');await click('[data-dt-action=tags]');await click('#edit-sheet [data-close]');await click('[data-dt-action=add]');await click('#edit-sheet [data-close]');await click('[data-dt-action=tab][data-key=specialDays]');await click('[data-dt-action=add]');await field('#edit-sheet [name=kind]','monthlyDays');await click('[data-dt-pick=days][data-value="11"]');await click('#edit-sheet [data-close]');assert.equal(await storage(),before);assert.equal(await stored(),undefined);
  });
  await test('V2',async()=>{
    await page('history');await click('[data-play]');const editedId=await ev('return page.id');await field('textarea[data-diary=diary]','既存の記録編集');await click('[data-back]');assert.equal(await ev(`return (await readStores(['plays'])).plays.find(p=>p.id===${JSON.stringify(editedId)}).diary`),'既存の記録編集');
    await navigate();await click('[data-action=entry]');await field('#edit-sheet [name=date]','2026-12-03');await field('#edit-sheet [name=machine]','手入力機種');await click('#edit-sheet button[type=submit]');await wait('!document.querySelector("#edit-sheet").open');await upload({sessions:[rows[0]],entries:[]});
    assert.ok(await ev('return (await readStores(["plays"])).plays.every(p=>!["dayTags","eventTags","specialDays","shopEvents"].some(k=>Object.hasOwn(p,k)))'));
  });
  await test('T1',async()=>{monthly=await add('specialDays','ゾロ目の日',{kind:'monthlyDays',days:[11,22]});await checkFilter(monthly,['2026-12-11','2026-12-22','2026-02-22'])});
  await test('T2',async()=>{yearly=await add('specialDays','7月7日',{kind:'yearly',month:7,day:7});await checkFilter(yearly,['2025-07-07','2026-07-07'])});
  await test('T3',async()=>{digit=await add('specialDays','0の付く日',{kind:'dayDigit',digits:[0]});await checkFilter(digit,['2026-12-10','2026-12-20','2026-12-30','2026-06-30'])});
  await test('T4',async()=>{eventId=await add('shopEvents','来店者A',{kind:'monthlyNthWeekday',n:3,weekday:6});await page('analysis');await filter('eventTag',(await stored()).eventTags.find(t=>t.name==='旧イベント日').id);assert.deepEqual(await matched(),['2026-12-19'])});
  await test('T5',async()=>{const id=await add('specialDays','31日',{kind:'monthlyDays',days:[31]});await checkFilter(id,['2026-01-31'])});
  await test('T6',async()=>{const id=await add('specialDays','第5土曜',{kind:'monthlyNthWeekday',n:5,weekday:6});await checkFilter(id,['2026-01-31'])});
  await test('T7',async()=>{const id=await add('specialDays','閏日',{kind:'yearly',month:2,day:29});await checkFilter(id,['2024-02-29'])});
  await test('T8',async()=>{const id=await add('specialDays','期間境界',{kind:'monthlyDays',days:[1,30],from:'2026-06-01',to:'2026-06-30'});await checkFilter(id,['2026-06-01','2026-06-30'])});
  await test('T9',async()=>{const before=await ev('return JSON.stringify(await readStores(["plays","days","tagDefs","stores","imports","aliases"]))'),metaBefore=await ev('return JSON.stringify((await readStores(["meta"])).meta.filter(m=>!["dayTags","revision"].includes(m.key)))');const id=await add('specialDays','過去の日',{kind:'date',date:'2025-07-07'});await checkFilter(id,['2025-07-07']);assert.equal(await ev('return JSON.stringify(await readStores(["plays","days","tagDefs","stores","imports","aliases"]))'),before);assert.equal(await ev('return JSON.stringify((await readStores(["meta"])).meta.filter(m=>!["dayTags","revision"].includes(m.key)))'),metaBefore)});
  await test('T10',async()=>{
    await add('shopEvents','旧店の周年',{kind:'monthlyNthWeekday',n:3,weekday:6},'旧店A',['周年']);await page('settings');await click('[data-page=aliases]');await click('[data-action=alias-kind][data-kind=shop]');
    await click('[name=alias-name][value="旧店A"]');await click('[name=alias-name][value="店A"]');await click('[data-action=alias-selected]');await field('#edit-sheet [name=representative]','店A');await click('#edit-sheet button[type=submit]');await wait('!document.querySelector("#edit-sheet").open');
    await page('analysis');await filter('eventTag',(await stored()).eventTags.find(t=>t.name==='周年').id);assert.deepEqual(await matched(),['2026-12-19','alias-sat']);
  });
  await test('T11',async()=>{await page('analysis');await filter('eventTag',(await stored()).eventTags.find(t=>t.name==='旧イベント日').id);await filter('machine','L東京喰種');await click('[data-stats-tab=hanbetsu]');await click('[data-hb-conditions]>summary');await click('[data-hb-filter=weekdays][value="6"]');await click('[data-hb-unit=date]');assert.match(await ev('return document.querySelector(".hb-list").innerText'),/2026-12-19/);await click('[data-hb-filter=weekdays][value="6"]');await click('[data-hb-filter=weekdays][value="1"]');assert.equal(await ev('return document.querySelectorAll(".hb-list tbody tr").length'),0)});
  await test('T12',async()=>{await page('day-tags');await click('[data-dt-action=tags]');const id=(await stored()).eventTags.find(t=>t.name==='旧イベント日').id;await click(`[data-dt-tag-row="${id}"] button`);assert.match(await ev('return document.querySelector("[data-sheet-status]").textContent'),/1件で使っています。外してから消してください/);assert.ok((await stored()).eventTags.some(t=>t.id===id));await click('#edit-sheet [data-close]')});
  await test('T13',async()=>{
    await page('settings');await click('#export');await wait('!!window.__exportBlob');const exported=await ev('return JSON.parse(await __exportBlob.text())'),expected=await stored();assert.deepEqual(exported.meta.find(m=>m.key==='dayTags').value,expected);
    await h.open('/empty');await ev('await new Promise((r,j)=>{const q=indexedDB.deleteDatabase("slot-tools-nisshi");q.onsuccess=r;q.onerror=j})');await navigate();assert.equal(await stored(),undefined);await upload(exported,true);assert.deepEqual(await stored(),expected);
  });
  await test('T19',async()=>{
    assert.ok(!oldExport.meta.some(m=>m.key==='dayTags'));const expected=await stored();await upload(oldExport,true);assert.deepEqual(await stored(),expected);
  });
  await test('T14',async()=>{await add('specialDays','第3土曜日',{kind:'monthlyNthWeekday',n:3,weekday:6});await navigate();await click('[data-day="2026-12-19"]');const text=await ev('return document.querySelector(".dt-detail").innerText');for(const word of ['第3土曜日','店A','旧イベント日','来店者A'])assert.ok(text.includes(word));assert.ok(!text.includes('店B'));await click('[data-dt-action=jump][data-key=shopEvents]');assert.ok(await ev('return document.querySelector("#edit-sheet").open'));await click('#edit-sheet [data-close]');assert.ok(await ev('return !!document.querySelector("#day-tags")'));await click('[data-back]');assert.equal(await ev('return document.querySelector("#app h2").textContent'),'2026-12-19');assert.ok(await ev('return !!document.querySelector(".dt-detail")'))});
  await test('T15',async()=>{await page('day-tags');await click('[data-dt-action=tab][data-key=specialDays]');await click(`[data-dt-action=edit][data-id="${monthly}"]`);assert.equal(await ev('return document.querySelector("#dt-next").textContent'),'12/11・12/22・1/11');await click('#edit-sheet [data-close]')});
  await test('T16',async()=>{const outcomes=[];for(const timezoneId of ['UTC','Asia/Tokyo','America/Los_Angeles']){await send('Emulation.setTimezoneOverride',{timezoneId});await page('analysis');await filter('eventTag',(await stored()).eventTags.find(t=>t.name==='旧イベント日').id);outcomes.push(await matched());await checkFilter(monthly,['2026-12-11','2026-12-22','2026-02-22'])}assert.deepEqual(outcomes[0],outcomes[1]);assert.deepEqual(outcomes[0],outcomes[2]);await send('Emulation.setTimezoneOverride',{timezoneId:'Asia/Tokyo'})});
  await test('T17',async()=>{
    const measurements=[];
    async function measure(name,width){const m=await ev(`const root=document.querySelector('dialog[open]')||document.querySelector('#app');return {width:innerWidth,scroll:document.documentElement.scrollWidth,overflow:root.scrollWidth-root.clientWidth,small:[...root.querySelectorAll('button,select,input:not([type=checkbox]),label.check')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().height<44).map(e=>e.outerHTML)}`);assert.ok(m.scroll<=width,JSON.stringify(m));assert.ok(m.overflow<=1,JSON.stringify(m));assert.deepEqual(m.small,[]);measurements.push({name,...m});await shot(name+'-'+width)}
    for(const width of [360,390]){
      await h.width(width);await navigate();
      assert.deepEqual(navCss(source),navCss(navBaseline));
      assert.equal(await ev('return document.querySelector("nav").outerHTML'),baselineNav);
      assert.deepEqual(await ev('return [...document.querySelectorAll("nav button")].map(e=>e.textContent)'),['履歴','分析','設定']);
      assert.equal(await ev('return new Set([...document.querySelectorAll("nav button")].map(e=>e.getBoundingClientRect().top)).size'),1);
      await measure('menu',width);await click('[data-page=settings]');
      assert.equal(await ev('return document.querySelectorAll("#app [data-page=day-tags]").length'),1);
      await ev('document.querySelector("#app [data-page=day-tags]").scrollIntoView({block:"center"})');
      assert.ok(await ev('const r=document.querySelector("#app [data-page=day-tags]").getBoundingClientRect();return r.height>=44&&r.top>=0&&r.bottom<=innerHeight'));
      await measure('settings',width);await click('#app [data-page=day-tags]');
      assert.equal(await ev('return document.querySelector("#day-tags h2").textContent'),'特定日・イベント');
      await click('[data-back]');assert.equal(await ev('return document.querySelector("#app h2").textContent'),'設定');
      assert.equal(await ev('return document.querySelectorAll("#app [data-page=day-tags]").length'),1);
      await click('#app [data-page=day-tags]');await measure('events',width);await click('[data-dt-action=add]');await measure('event-edit',width);await click('#edit-sheet [data-close]');await click('[data-dt-action=tags]');await measure('tags-edit',width);await click('#edit-sheet [data-close]');await click('[data-dt-action=tab][data-key=specialDays]');await measure('special-days',width);await click('[data-dt-action=add]');await field('#edit-sheet [name=kind]','monthlyDays');
      for(let i=1;i<=31;i++)await click(`[data-dt-pick=days][data-value="${i}"]`);const sizes=await ev('return [...document.querySelectorAll("[data-dt-pick=days]")].map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right}})');assert.equal(sizes.filter(r=>r.y===sizes[0].y).length,7);assert.ok(sizes.every(r=>r.w>=44&&r.h>=44&&r.right<=width));await measure('special-edit-all-days',width);await field('#edit-sheet [name=kind]','dayDigit');assert.equal(await ev('const rows=[...document.querySelectorAll("[data-dt-pick=digits]")].map(e=>e.getBoundingClientRect());return rows.filter(r=>r.y===rows[0].y).length'),5);await measure('special-edit-digits',width);await click('#edit-sheet [data-close]');
      await navigate();await click('[data-day="2026-12-19"]');await measure('day',width);await page('analysis');await click('[data-filter-toggle]');await measure('analysis',width);
    }fs.writeFileSync(path.join(shots,'measurements.json'),JSON.stringify(measurements,null,2));
  });
  await test('edit-delete-and-tag-types',async()=>{
    const before=await ev('return JSON.stringify(await readStores(["plays","days","tagDefs","stores","imports","aliases"]))');
    const id=await add('specialDays','編集前',{kind:'monthlyDays',days:[1]});await page('day-tags');await click('[data-dt-action=tab][data-key=specialDays]');await click(`[data-dt-action=edit][data-id="${id}"]`);await field('#edit-sheet [name=name]','編集後');await field('#edit-sheet [name=from]','2026-01-01');await click('[data-dt-pick=days][data-value="2"]');assert.equal(await ev('return document.querySelector("#edit-sheet [name=name]").value'),'編集後');assert.equal(await ev('return document.querySelector("#edit-sheet [name=from]").value'),'2026-01-01');await click('#edit-sheet button[type=submit]');await wait('!document.querySelector("#edit-sheet").open');assert.equal((await stored()).specialDays.find(e=>e.id===id).name,'編集後');
    await click(`[data-dt-action=edit][data-id="${id}"]`);await ev('__answer=false');await click('#dt-delete');assert.ok((await stored()).specialDays.some(e=>e.id===id));await ev('__answer=true');await click('#dt-delete');await wait('!document.querySelector("#edit-sheet").open');assert.ok(!(await stored()).specialDays.some(e=>e.id===id));
    await click('[data-dt-action=tab][data-key=shopEvents]');await click('[data-dt-action=add]');await click('#edit-sheet button[type=submit]');await wait('document.querySelector("[data-sheet-status]").textContent.length>0');assert.match(await ev('return document.querySelector("[data-sheet-status]").textContent'),/店とタグ/);await click('#edit-sheet [data-close]');
    await click('[data-dt-action=tags]');await click('#dt-tag-add');await field('.dt-tags .row:last-child input','追加タグ');await click('#edit-sheet button[type=submit]');await wait('!document.querySelector("#edit-sheet").open');const tag=(await stored()).eventTags.find(t=>t.name==='追加タグ');assert.ok(tag);await click('[data-dt-action=tags]');await field(`[data-dt-tag-row="${tag.id}"] input`,'改名タグ');await click('#edit-sheet button[type=submit]');await wait('!document.querySelector("#edit-sheet").open');assert.equal((await stored()).eventTags.find(t=>t.id===tag.id).name,'改名タグ');await click('[data-dt-action=tags]');await click(`[data-dt-tag-row="${tag.id}"] button`);await click('#edit-sheet button[type=submit]');await wait('!document.querySelector("#edit-sheet").open');assert.ok(!(await stored()).eventTags.some(t=>t.id===tag.id));assert.equal(await ev('return JSON.stringify(await readStores(["plays","days","tagDefs","stores","imports","aliases"]))'),before);
  });
  await test('filter-or-and-all-machines',async()=>{
    await page('analysis');await filter('specialDay',monthly);await filter('specialDay',yearly);assert.deepEqual(await matched(),['2025-07-07','2026-02-22','2026-07-07','2026-12-11','2026-12-22']);await filter('eventTag',(await stored()).eventTags.find(t=>t.name==='旧イベント日').id);assert.deepEqual(await matched(),[]);
    await page('analysis');await filter('specialDay',monthly);await filter('machine','架空機種');assert.deepEqual(await matched(),['2026-12-11']);
  });
  await test('cancel-existing-sheets-no-write',async()=>{
    await page('day-tags');const before=await storage();
    for(const key of ['shopEvents','specialDays']){
      await click('[data-dt-action=tab][data-key='+key+']');await click('[data-dt-action=edit][data-key='+key+']');
      await field('#edit-sheet [name='+(key==='specialDays'?'name':'note')+']','unsaved change');await click('#edit-sheet [data-close]');assert.equal(await storage(),before);
    }
    await click('[data-dt-action=tab][data-key=shopEvents]');await click('[data-dt-action=tags]');await field('.dt-tags input','unsaved change');await click('#edit-sheet [data-close]');assert.equal(await storage(),before);
  });
  // The parent is tab B; the same-origin iframe is an independent diary (tab A).
  for(const operation of ['special-add','special-edit','special-delete','event-edit','tag-edit'])await test('T18-'+operation,async()=>{
    await page('day-tags');
    const backup=await ev('return {format:"slot-tools-nisshi",version:2,ver:2,...await readStores(Object.keys(STORE_KEYS))}');
    const expected=backup.meta.find(m=>m.key==='dayTags').value;
    await ev('const frame=document.createElement("iframe");frame.id="restore-tab";frame.src='+JSON.stringify(diary)+';frame.style="width:390px;height:844px";document.body.append(frame)');
    const a=code=>ev('return document.querySelector("#restore-tab").contentWindow.eval('+JSON.stringify('(async()=>{'+code+'})()')+')');
    const aw=async code=>{for(let i=0;i<200;i++){if(await a('return '+code).catch(()=>false))return;await new Promise(r=>setTimeout(r,30))}throw Error('tab A wait '+code)};
    const preview=async()=>{
      await a('const i=document.querySelector("#file-restore"),dt=new DataTransfer();dt.items.add(new File(['+JSON.stringify(JSON.stringify(backup))+'],"restore.json",{type:"application/json"}));i.files=dt.files;i.dispatchEvent(new Event("change"))');
      await aw('document.querySelector("#preview").open&&!document.querySelector("#import-confirm").disabled');
    };
    try{
      await aw('typeof db!=="undefined"&&!!db&&!!document.querySelector("#app button")');await preview();
      const revision=await ev('return metaValue("revision")');
      if(operation==='tag-edit'){
        await click('[data-dt-action=tags]');await field('.dt-tags input','T18 tag edit');
      }else{
        const key=operation==='event-edit'?'shopEvents':'specialDays';await click('[data-dt-action=tab][data-key='+key+']');
        if(operation==='special-add'){
          await click('[data-dt-action=add]');await field('#edit-sheet [name=name]','T18 change');await field('#edit-sheet [name=kind]','date');await field('#edit-sheet [name=date]','2026-12-03');
        }else{
          await click('[data-dt-action=edit][data-key='+key+']');
          if(operation!=='special-delete')await field('#edit-sheet [name='+(key==='specialDays'?'name':'note')+']','T18 change');
        }
      }
      await click(operation==='special-delete'?'#dt-delete':'#edit-sheet button[type=submit]');await wait('!document.querySelector("#edit-sheet").open');
      const changed=await stored(),after=await storage();assert.notDeepEqual(changed,expected);
      const nextRevision=await ev('return (await readStores(["meta"])).meta.find(m=>m.key==="revision").value');assert.notEqual(nextRevision,revision);assert.match(nextRevision,/-[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
      await a('document.querySelector("#import-confirm").click()');await aw('!document.querySelector("#preview").open&&!busy');
      assert.match(await a('return document.querySelector("#notice").textContent'),/ほかのタブで記録が更新されました/);assert.equal(await storage(),after);assert.deepEqual(await stored(),changed);
      await preview();await a('document.querySelector("#import-confirm").click()');await aw('!document.querySelector("#preview").open&&!busy');
      assert.match(await a('return document.querySelector("#notice").textContent'),/取り込みました/);assert.deepEqual(await stored(),expected);assert.deepEqual(await a('return __errs'),[]);
    }finally{await ev('document.querySelector("#restore-tab")?.remove()')}
  });
  await test('build-test-page',async()=>{
    for(const version of ['', '?v=20261203','?v=other-2']){const sample=source.replace(/(src="\.\.\/\.\.\/js\/(?:play-stats|tg-hanbetsu-view|day-rules)\.js)(?:\?v=[^"]*)?/g,'$1'+version),built=buildTestPage(sample);assert.ok(built.includes('day-rules-test.js'));let reversed=built.replace('<title>稼働日誌（テスト版）</title>','<title>稼働日誌</title>').replace("const DB_NAME='slot-tools-nisshi-test',","const DB_NAME='slot-tools-nisshi',");for(const name of ['play-stats','tg-hanbetsu-view','day-rules'])reversed=reversed.replace(`${name}-test.js`,`${name}.js${version}`);assert.equal(reversed,sample)}
  });
}finally{fs.writeFileSync(path.join(shots,'results.json'),JSON.stringify(results,null,2));await h.close()}
console.log(JSON.stringify({pass:results.filter(r=>r.ok).length,fail:results.filter(r=>!r.ok).length,shots}));if(results.some(r=>!r.ok))process.exitCode=1;
