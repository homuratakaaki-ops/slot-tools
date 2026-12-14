const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const {REC,RCV}=require('../../tools/rec/sync-test.js');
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
  if(/^\/(tools\/rec\/sync-test\.(html|js)|js\/[\w/-]+\.js|checker-data\/tokyo_ghoul\.js)$/.test(path)&&fs.existsSync('.'+path))return route.fulfill({path:'.'+path});
 }
 if(u.origin===RCV){
  if(path==='/receive'){
   if(mode==='login')return route.fulfill({headers:{'Cross-Origin-Opener-Policy':'same-origin','Content-Type':'text/html; charset=utf-8'},body:'<button onclick="document.body.textContent=\'記録ツールに戻ってもう一度押してください\'">模擬ログイン</button>'});
   if(mode==='close')return html('準備中');
   return route.fulfill({path:'tests/r107/receive.html'})
  }
  if(path==='/protocol.js')return route.fulfill({path:'tools/rec/sync-test.js'});
  if(path==='/fixture-check'){calls++;if(mode==='hold')await gate;if(mode==='offline')return route.abort('internetdisconnected');return route.fulfill({body:'ok'})}
  if(path==='/analysis-check')return route.fulfill({status:mode==='partial'?503:200,body:'test'})
 }
 return route.abort()
});
const p=await c.newPage(),url=REC+'/tools/rec/sync-test.html',sel=x=>p.locator('#a'+x);
const checkKey=async init=>p.evaluate(async init=>{
 let k='slot-tools-rec';
 if(init)localStorage.setItem(k,'{"fixture":true}');
 const db=await new Promise(resolve=>{const q=indexedDB.open(k);q.onupgradeneeded=()=>q.result.createObjectStore('fixture');q.onsuccess=()=>resolve(q.result)});
 let result=await new Promise(resolve=>{let s=db.transaction('fixture',init?'readwrite':'readonly').objectStore('fixture');if(init)s.put('unchanged',1);s.get(1).onsuccess=e=>resolve(e.target.result)});
 db.close();return [localStorage.getItem(k),result]
},init);
await p.goto(REC+'/init');const before=await checkKey(true);
const wait=(page,t)=>page.getByText(t).first().waitFor();
const start=async m=>{
 mode=m;await sel('Go').click();await sel('Send').waitFor();
 let w=c.waitForEvent('page');await sel('Send').click();return await w
};
try{
await p.goto(url);if(!await sel('Opt').isVisible())await p.locator('#n93export summary').click();await sel('Opt').waitFor();assert(!await sel('Go').isVisible());await sel('Opt').check();
await wait(p,/長期保存が|長期保存の|保存許可の/);console.log('persist',await sel('Persist').innerText());
await p.clock.setFixedTime(new Date('2026-12-14T00:00:00Z'));
let w=await start('success');await wait(w,/模擬試験成功/);await wait(p,/試験成功/);console.log('success',await sel('Msg').innerText());await w.close();
await p.evaluate(()=>{window.originalOpen=window.open;window.open=()=>null});
await sel('Go').click();await sel('Send').click();await wait(p,/ポップアップが拒否/);await p.evaluate(()=>window.open=window.originalOpen);console.log('blocked');
w=await start('success');await wait(w,/保存済み/);await wait(p,/試験成功/);assert.equal(calls,1);await w.close();console.log('dedup');
await p.clock.setFixedTime(new Date('2026-12-14T00:01:00Z'));
w=await start('close');await w.close();await wait(p,/もう一度押して/);console.log('close');
w=await start('offline');await wait(w,/原本未確認/);await wait(p,/原本未確認/);await w.close();console.log('offline');
w=await start('partial');await wait(p,/分析未完了/);await w.close();console.log('partial');
await p.clock.setFixedTime(new Date('2026-12-14T00:02:00Z'));gate=new Promise(r=>release=r);w=await start('hold');await wait(w,/模擬保存中/);await p.reload();if(!await sel('Opt').isVisible())await p.locator('#n93export summary').click();release();await wait(w,/模擬試験成功/);await w.close();console.log('reload');
w=await start('login');await w.getByRole('button').click();await wait(w,/もう一度押して/);await wait(p,/もう一度押して/);await w.close();
w=await start('success');await wait(w,/模擬試験成功/);await wait(p,/試験成功/);console.log('login retry');
assert.deepEqual(await checkKey(false),before);assert.deepEqual(errors,[]);console.log('keys intact',calls)
}catch(e){console.log(errors,(await p.locator('body').innerText()).slice(0,400));throw e}
}finally{await browser.close()}
})()
