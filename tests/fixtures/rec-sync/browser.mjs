import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {root} from '../../rec-sync-support.mjs';
const require=createRequire(import.meta.url);
export const artifacts=path.resolve(root,'../b295-artifacts');
export async function browserHarness({instrument='',syncPlaceholder=false,readbackHook=false,mock=null,android=false}={}){
  fs.mkdirSync(artifacts,{recursive:true});
  const blocked=[],errors=[],upgrades=[];
  const server=http.createServer((req,res)=>{
    const pathname=new URL(req.url,'http://localhost').pathname;
    if(pathname==='/empty'||syncPlaceholder&&pathname==='/tools/rec/sync.html'){res.end('<!doctype html><title>test navigation destination</title>');return;}
    const file=path.resolve(root,'.'+pathname);
    if(!file.startsWith(path.resolve(root)+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
    res.setHeader('Content-Type',pathname.endsWith('.js')?'text/javascript; charset=utf-8':'text/html; charset=utf-8');
    let source=fs.readFileSync(file);
    if(pathname==='/tools/rec/sync-transport.js'&&mock)source=mock.source(origin);
    if(pathname==='/tools/rec/sync.html'&&mock){const sri='sha384-'+createHash('sha384').update(mock.source(origin)).digest('base64');source=source.toString().replace(/(src="sync-transport.js" integrity=")[^"]+/, '$1'+sri);}
    if(pathname==='/tools/rec/index.html'&&instrument)source=source.toString().replace('\n})();\n</script>','\n'+instrument+'\n})();\n</script>');
    if(pathname==='/tools/rec/sync-client.js'&&readbackHook)source=source.toString().replace('await putJob(job);if(canonical(await getJob','await putJob(job);await window.__beforeSyncReadback?.();if(canonical(await getJob');
    res.end(source);
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const origin='http://127.0.0.1:'+server.address().port;
  const browser=await require('playwright').chromium.launch({headless:true});
  const context=await browser.newContext({viewport:{width:390,height:844},timezoneId:'Asia/Tokyo',serviceWorkers:'block',acceptDownloads:true,...(android?{userAgent:'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/143.0.0.0 Mobile Safari/537.36'}:{})});
  if(mock)await context.exposeBinding('__mockRequest',async(source,...args)=>{try{await mock.observe?.(source,...args);return {value:await mock.request(...args)};}catch(e){return {error:e.message,status:e.status};}});
  await context.exposeBinding('__reportUpgrade',async(source,args)=>upgrades.push(args));
  context.setDefaultTimeout(5000);
  context.on('page',page=>page.on('pageerror',e=>errors.push(String(e))));
  await context.route('**/*',route=>{if(new URL(route.request().url()).origin===origin)return route.continue();blocked.push(route.request().url());return route.abort();});
  await context.addInitScript(()=>{
    window.__rejections=[];window.addEventListener('unhandledrejection',e=>window.__rejections.push(String(e.reason)));
    window.confirm=()=>true;window.alert=()=>{};window.prompt=()=>null;
    window.__upgrades=[];const open=indexedDB.open.bind(indexedDB);
    indexedDB.open=(...args)=>{const q=open(...args);q.addEventListener('upgradeneeded',()=>{window.__upgrades.push(args);void window.__reportUpgrade(args);});return q;};
  });
  return {origin,context,blocked,errors,upgrades,close:async()=>{await browser.close();await new Promise(r=>server.close(r));}};
}
export async function storageSnapshot(page){return page.evaluate(async()=>{
  const ls=Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])),dbs={};
  for(const {name} of await indexedDB.databases()){
    if(name==='slot-tools-rec-sync')continue;
    const db=await new Promise((resolve,reject)=>{const q=indexedDB.open(name);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});
    dbs[name]={version:db.version,stores:{}};
    for(const store of db.objectStoreNames)dbs[name].stores[store]=await new Promise((resolve,reject)=>{const q=db.transaction(store).objectStore(store).getAll();q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});
    db.close();
  }
  return JSON.stringify({ls,dbs});
});}
export async function importFixture(page,copy){
  await page.locator('#hdMenu').click();await page.getByRole('button',{name:'ノートを開く',exact:true}).click();
  await page.locator('#n93export > summary').click();await page.locator('#nImpOpen').click();
  await page.locator('#shBody textarea').fill(JSON.stringify(copy));await page.getByRole('button',{name:'取り込む',exact:true}).click();
  await page.waitForFunction(()=>window.__gate?.ready&&!document.querySelector('#sheet').classList.contains('open'));
}
