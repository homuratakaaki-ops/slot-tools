const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const {REC,RCV}=require('../../tools/rec/sync.js');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,args:['--disable-dev-shm-usage']});
try{
const c=await browser.newContext({viewport:{width:360,height:790},serviceWorkers:'block'});
c.setDefaultTimeout(5500);
let mode='',calls=0,release,gate,errors=[];
c.on('page',page=>page.on('pageerror',e=>errors.push(e.message)));
await c.route('**/*',async route=>{
 const u=new URL(route.request().url()),path=u.pathname;
 const html=body=>route.fulfill({contentType:'text/html; charset=utf-8',body});
 if(u.origin===REC){
  if(path==='/init')return html('<title>fixture</title>');
  if(/^\/(tools\/rec\/(index\.html|sync\.js)|js\/[\w/-]+\.js|checker-data\/tokyo_ghoul\.js)$/.test(path)&&fs.existsSync('.'+path))return route.fulfill({path:'.'+path});
 }
 if(u.origin===RCV){
  if(path==='/receive'){
   if(mode==='login')return route.fulfill({headers:{'Cross-Origin-Opener-Policy':'same-origin','Content-Type':'text/html; charset=utf-8'},body:'<button onclick="document.body.textContent=\'記録ツールに戻ってもう一度押してください\'">模擬ログイン</button>'});
   if(mode==='slow')await gate;
   if(mode==='close')return html('準備中');
   return route.fulfill({path:'tests/r107/receive.html'})
  }
  if(path==='/receiver.js')return route.fulfill({path:'tests/r107/receiver.js'});
  if(path==='/protocol.js')return route.fulfill({path:'tools/rec/sync.js'});
  if(path==='/fixture-check'){calls++;if(mode==='hold')await gate;if(mode==='offline')return route.abort('internetdisconnected');return route.fulfill({body:'ok'})}
  if(path==='/analysis-check'&&mode==='late')await gate;
  if(path==='/analysis-check')return route.fulfill({status:mode==='partial'?503:200,body:'test'})
 }
 return route.abort()
});
const p=await c.newPage(),url=REC+'/tools/rec/index.html#sync-setup',sel=x=>p.locator('#a'+x);
const checkKey=()=>p.evaluate(()=>localStorage.getItem('slot-tools-rec'));
await p.goto(REC+'/init');
await p.evaluate(sessions=>localStorage.setItem('slot-tools-rec',JSON.stringify({sessions,gen:1})),require('./demo.cjs')().slice(0,4));
const openNote=async()=>{
 await p.click('#hdMenu');await p.getByText('ノートを開く',{exact:true}).click();
 if(!await sel('Opt').isVisible())await p.locator('#n93export summary').click();
};
const wait=(page,t)=>page.getByText(t).first().waitFor();
const changeData=async()=>{await p.evaluate(()=>{const key='slot-tools-rec',d=JSON.parse(localStorage.getItem(key));d.entries=[{id:'demo',date:'2026-12-14',memo:'changed'}];localStorage.setItem(key,JSON.stringify(d))});await p.reload();await openNote();before=await checkKey()};
const start=async m=>{
 mode=m;await sel('Go').click();await sel('Send').waitFor();
 let w=c.waitForEvent('page');await sel('Send').click();return await w
};
try{
await p.goto(url);await openNote();let before=await checkKey();await sel('Opt').waitFor();assert(!await sel('Go').isVisible());await sel('Opt').check();
await wait(p,/長期保存が|長期保存の|保存許可の/);console.log('persist',await sel('Persist').innerText());
await p.clock.setFixedTime(new Date('2026-12-14T00:00:00Z'));
let w=await start('success');await wait(w,/分析完了/);await wait(p,/同期成功/);console.log('success',await sel('Msg').innerText());await w.close();
await p.evaluate(()=>{window.originalOpen=window.open;window.open=()=>null});
await sel('Go').click();await sel('Send').click();await wait(p,/ポップアップが拒否/);await p.evaluate(()=>window.open=window.originalOpen);console.log('blocked');
w=await start('success');await wait(w,/保存済み/);await wait(p,/同期成功/);assert.equal(calls,1);await w.close();console.log('dedup');
await p.clock.setFixedTime(new Date('2026-12-14T00:01:00Z'));
w=await start('success');await wait(w,/保存済み/);await wait(p,/同期成功/);assert.equal(calls,1);await w.close();console.log('dedup across timestamps');
await changeData();
w=await start('close');await w.close();await wait(p,/もう一度押して/);console.log('close');
w=await start('offline');await wait(w,/原本未確認/);await wait(p,/原本未確認/);await w.close();console.log('offline');
w=await start('partial');await wait(p,/分析未完了/);await w.close();console.log('partial');
await p.clock.setFixedTime(new Date('2026-12-14T00:02:00Z'));await p.evaluate(()=>{const k='slot-tools-rec',d=JSON.parse(localStorage.getItem(k));d.entries=[];localStorage.setItem(k,JSON.stringify(d))});await p.reload();await openNote();before=await checkKey();gate=new Promise(r=>release=r);w=await start('hold');await wait(w,/原本の保存中/);assert.equal(await checkKey(),before);await p.reload();await openNote();before=await checkKey();release();await wait(w,/分析完了/);await w.close();console.log('reload');
w=await start('login');await w.getByRole('button').click();await wait(w,/もう一度押して/);await wait(p,/もう一度押して/);await w.close();
w=await start('success');await wait(w,/分析完了/);await wait(p,/同期成功/);console.log('login retry');
await w.close();
await p.evaluate(()=>{const timer=window.setTimeout;window.setTimeout=(fn,ms,...rest)=>timer(fn,ms===30000?250:ms,...rest)});
gate=new Promise(r=>release=r);
const oldCalls=calls;
const opening=start('slow');
await wait(p,/未送信です/);release();
w=await opening;await wait(w,/受信待ち/);
assert.equal(calls,oldCalls);
await sel('Send').click();await wait(w,/分析完了/);await wait(p,/同期成功/);
console.log('slow login, explicit retry');await w.close();
assert.deepEqual(await checkKey(false),before);mode='success';
const receiver=await c.newPage();await receiver.goto(RCV+'/receive');
const popup=c.waitForEvent('page');await receiver.getByRole('button',{name:'記録ツールを開き直す'}).click();
const resumed=await popup;
await resumed.locator('#aGo').click();await resumed.locator('#aSend').waitFor();
assert.equal(calls,oldCalls);
const closed=resumed.waitForEvent('close');
await resumed.locator('#aSend').click();await closed;await wait(receiver,/分析完了/);await wait(receiver,/送信後の変更/);
assert.equal(calls,oldCalls);assert.equal(await checkKey(),before);
console.log('detached login, reopened sender closed after receipt, no duplicate');
await receiver.close();
const lookup=async()=>{
 const popup=c.waitForEvent('page');await sel('Check').click();const result=await popup;
 await wait(p,/前回の送信分/);await result.close();assert.equal(calls,oldCalls)
};
await lookup();
assert.doesNotMatch(await sel('Msg').innerText(),/未送信の変更/);
const last=()=>p.evaluate(()=>localStorage.getItem('slot-tools-rec:lastSync'));
const saved=await last();
w=await start('partial');await wait(p,/分析未完了/);assert.equal(await last(),saved);await w.close();
w=await start('success');await wait(p,/同期成功/);
assert.equal(JSON.parse(await last()).sha256,JSON.parse(saved).sha256);
console.log('repeat after partial failure, no duplicate');
await w.close();
// Compress only the deadlines under test. Drop the first ready notification.
await c.addInitScript(()=>{const timer=window.setTimeout;window.setTimeout=(fn,ms,...a)=>timer(fn,ms===60000?300:ms,...a)});
await p.evaluate(()=>{window.addEventListener('message',function drop(e){if(e.data?.type==='ready'){e.stopImmediatePropagation();window.removeEventListener('message',drop,true)}},true)});
w=await start('success');await wait(p,/未送信です/);await new Promise(r=>setTimeout(r,420));
await sel('Send').click();await wait(p,/同期成功/);await w.close();console.log('late retry');
await p.evaluate(()=>{const timer=window.setTimeout;window.setTimeout=(fn,ms,...a)=>timer(fn,ms===120000?1500:ms,...a)});
gate=new Promise(r=>release=r);w=await start('late');await wait(w,/分析待ち/);await wait(p,/保存結果は未確認/);
release();await wait(w,/分析完了/);await lookup();console.log('late result without resend');
const beforeCancel=await last();
await w.evaluate(()=>{const k='r107-fixture',x=JSON.parse(localStorage.getItem(k));x.doc.cur={id:'active',events:[]};localStorage.setItem(k,JSON.stringify(x))});
await w.close();w=await start('success');await wait(p,/消えた記録が1件/);
await sel('Cancel').click();await wait(w,/キャンセルしました/);
assert.equal(calls,oldCalls);assert.equal(await last(),beforeCancel);
assert.equal(await w.evaluate(()=>JSON.parse(localStorage.getItem('r107-fixture')).doc.cur.id),'active');
await w.close();console.log('cancel missing in sender before transfer');
// Keep the submitted snapshot fixed while the user enters a new record.
await p.clock.setFixedTime(new Date("2026-12-14T00:03:00Z"));
gate=new Promise(r=>release=r);w=await start('hold');
await wait(p,/消えた記録が1件/);await sel('Send').click();await wait(w,/原本の保存中/);
await p.click('#nEntryAdd');
await p.locator('xpath=//*[text()="機種名"]/following-sibling::input[1]').filter({visible:true}).first().fill('架空同期中');
await p.getByText('登録する',{exact:true}).click();
const entries=async()=>JSON.parse(await checkKey()).entries;
assert.equal((await entries()).at(-1).machine,'架空同期中');
release();await wait(w,/分析完了/);await wait(p,/未送信の変更/);
assert.doesNotMatch(await sel('Msg').innerText(),/同期成功/);
assert.equal(await w.evaluate(()=>JSON.parse(localStorage.getItem('r107-fixture')).doc.entries.length),0);
await w.close();await p.reload();await openNote();await wait(p,/未送信の変更/);
assert.equal((await entries()).at(-1).machine,'架空同期中');
w=await start('success');await wait(p,/同期成功/);
assert.equal(await w.evaluate(()=>JSON.parse(localStorage.getItem('r107-fixture')).doc.entries.at(-1).machine),'架空同期中');
await w.close();console.log('mid-sync entry retained, warning survives reload and clears on resync');
// An edit with the same record count must also be caught on later receipt lookup.
gate=new Promise(r=>release=r);w=await start('late');await wait(w,/分析待ち/);
await p.reload();release();await wait(w,/分析完了/);await w.close();
const callsBeforeLookup=calls;
await p.evaluate(()=>{const key='slot-tools-rec',d=JSON.parse(localStorage.getItem(key));d.entries[0].memo='訂正';localStorage.setItem(key,JSON.stringify(d))});
await p.reload();await openNote();const query=c.waitForEvent('page');await sel('Check').click();w=await query;
await wait(p,/未送信の変更/);assert.equal(calls,callsBeforeLookup);await w.close();console.log('same-count edit detected on lookup');
assert.deepEqual(errors,[]);console.log('keys intact',calls)
}catch(e){console.log(errors,(await p.locator('body').innerText()).slice(0,400));throw e}
}finally{await browser.close()}
})()
