// CHROME_PATH=/path/to/chrome node tests/audit1225-input.browser.mjs
// Isolated localhost and temporary browser profile; all non-local requests blocked.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'audit1225-profile-'));
const artifacts=fs.mkdtempSync(path.join(process.env.CHECKER_ARTIFACTS||os.tmpdir(),'audit1225-'));
const chrome=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.css':'text/css; charset=utf-8'};
const server=http.createServer((req,res)=>{
 try{
  const file=path.resolve(root,'.'+decodeURIComponent(req.url.split('?')[0]));
  assert.ok(file.startsWith(root+path.sep));
  res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));
 }catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
let browser,ws,seq=0,checks=0;
const pending=new Map(),errors=[];
function send(method,params={}){
 const id=++seq;
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout '+method));},20000);
  pending.set(id,{resolve:v=>{clearTimeout(timer);resolve(v);},reject:e=>{clearTimeout(timer);reject(e);}});
  ws.send(JSON.stringify({id,method,params}));
 });
}
async function run(code){
 const r=await send('Runtime.evaluate',{expression:'(async()=>{const d=document,w=window;'+code+'})()',returnByValue:true,awaitPromise:true});
 if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;
}
const pass=msg=>{checks++;console.log('PASS '+msg);};
const state=()=>run('return w.__checkerApp.getState();');
const tpl=()=>run('return w.__checkerApp.tplText();');
const stored=k=>run('return localStorage.getItem('+JSON.stringify(k)+');');
const click=async selector=>{
 await run('const e=d.querySelector('+JSON.stringify(selector)+');if(!e||e.disabled)throw Error("Unavailable: "+'+JSON.stringify(selector)+');for(let fd=e.closest("details");fd;fd=fd.parentElement.closest("details"))fd.open=true;e.click();');
 await delay(90);
};
const tab=i=>click('#nav [data-p="'+i+'"]');
const mode=()=>click('#modeBtn');
const undo=()=>click('#undoBtn');
const plus=p=>click('[data-c="'+p+'"] .plus');
const action=(a,k)=>click('[data-action="'+a+'"]'+(k?'[data-kind="'+k+'"]':''));
async function load(name,width=390,guide=false){
 const page='/'+name+'-'+(guide?'guide':'checker')+'.html';
 await send('Emulation.setDeviceMetricsOverride',{width,height:850,deviceScaleFactor:1,mobile:width<500});
 await send('Page.navigate',{url:origin+page});
 let ready=false;
 for(let i=0;i<100;i++){
  ready=await run('return location.pathname==='+JSON.stringify(page)+'&&d.readyState==="complete"&&'+(guide?'!!d.querySelector("main")':'!!w.__checkerApp&&!!d.querySelector("#main")')+';').catch(()=>false);
  if(ready)break;await delay(60);
 }
 assert.ok(ready,page);await delay(120);
 assert.equal(await run('return innerWidth;'),width);
 assert.equal(await run('return d.querySelector("meta[name=robots]")?.content??null;'),null);
}
async function layout(width,label,guide=false){
 await run('d.querySelectorAll("details").forEach(e=>e.open=true);');await delay(80);
 const m=await run('const W=innerWidth,main=d.getElementById("main");const bad=[...d.querySelectorAll("header,nav,#main,#main *,#b4pad,#b4pad *")].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>W+.7||r.left<-.7)&&!e.closest("details:not([open])")&&!e.closest(".jump-nav")&&!e.closest(".hint-fold")&&!e.closest("canvas");}).map(e=>String(e.className||e.tagName)+":"+e.textContent.trim().slice(0,25));return {width:W,scroll:main?main.scrollWidth-main.clientWidth:0,doc:d.documentElement.scrollWidth-d.documentElement.clientWidth,bad,errors:w.__errors};');
 assert.equal(m.width,width,label);assert.equal(m.scroll,0,label+JSON.stringify(m));assert.equal(m.doc,0,label+JSON.stringify(m));assert.deepEqual(m.bad,[],label);assert.deepEqual(m.errors,[],label);pass(label+' '+width+'px');
}
async function shot(name){
 const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(artifacts,name+'.png'),Buffer.from(r.data,'base64'));
}
async function card(name,cardTab){
 await tab(cardTab);await click('#detailBtn');
 const data=await run('await d.fonts.ready;w.__texts={};w.__checkerApp.drawCard();const rows=w.__checkerApp.drawDetailCard();const cv=d.getElementById("detailCanvas");return {rows:rows.length,normal:w.__texts.cardCanvas||[],detail:w.__texts.detailCanvas||[],png:cv.toDataURL("image/png")};');
 assert.ok(data.rows>0&&data.rows<=40,name);
 // Bounds of actual rendered text, including the new rows. Center/right aligned text is adjusted.
 for(const t of [...data.normal,...data.detail]){
  const left=t.align==='center'?t.x-t.width/2:t.align==='right'||t.align==='end'?t.x-t.width:t.x;
  const right=left+t.width;
  assert.ok(left>=-1&&right<=1081,JSON.stringify({name,t,left,right}));
 }
 fs.writeFileSync(path.join(artifacts,name+'-detail.png'),Buffer.from(data.png.split(',')[1],'base64'));
 pass(name+' card ≤40 rows, measured text within canvas');
}
const ids=['basilisk4','mahoako','assaultlily'];
const samples={
 basilisk4:{nanaEnd:{pair:2,future:'keep'},plate:{copper:1},normalPlays:300,future:'old-b4'},
 mahoako:{counts:{atOther:3,cz:4,future:'keep'},czType:{tm:3,pa:1},startGames:100,currentGames:1200,future:'old-maho'},
 assaultlily:{trophy:{gold:1,future:'keep'},cz:{riri:3},gameLog:[300,400],future:'old-al'}
};
try{
 browser=spawn(chrome,['--headless=new','--disable-gpu','--no-sandbox','--no-first-run','--no-default-browser-check','--disable-extensions','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
 browser.on('error',e=>errors.push(String(e)));
 for(let i=0;i<150&&!fs.existsSync(path.join(profile,'DevToolsActivePort'));i++)await delay(50);
 const port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0];
 const target=(await (await fetch('http://127.0.0.1:'+port+'/json')).json()).find(x=>x.type==='page');
 ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
 ws.onmessage=event=>{
  const m=JSON.parse(event.data);
  if(m.id){const p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}return;}
  if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails);
  if(m.method==='Fetch.requestPaused'){
   const req=m.params.request;
   if(req.url.startsWith(origin+'/'))send('Fetch.continueRequest',{requestId:m.params.requestId}).catch(e=>errors.push(e.message));
   else send('Fetch.failRequest',{requestId:m.params.requestId,errorReason:'BlockedByClient'}).catch(e=>errors.push(e.message));
  }
 };
 await send('Page.enable');await send('Runtime.enable');await send('Fetch.enable',{patterns:[{urlPattern:'http*'}]});
 await send('Page.addScriptToEvaluateOnNewDocument',{source:`window.__errors=[];window.__texts={};window.confirm=()=>true;window.alert=()=>{};addEventListener('error',e=>{if(e.message)window.__errors.push(e.message)});addEventListener('unhandledrejection',e=>window.__errors.push(String(e.reason)));const ft=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(t,x,y,...args){(window.__texts[this.canvas.id]??=[]).push({text:String(t),x,y,width:Math.min(this.measureText(String(t)).width,args[0]??Infinity),align:this.textAlign});return ft.call(this,t,x,y,...args)};`});
 for(const id of ids){
  const prod=id+'-checker-v1',previewKey=prod+'-audit1225-test',raw=JSON.stringify(samples[id]),preview=JSON.stringify({future:'preview',sample:41});
  await load(id);
  await run('localStorage.setItem('+JSON.stringify(prod)+','+JSON.stringify(raw)+');localStorage.setItem('+JSON.stringify(previewKey)+','+JSON.stringify(preview)+');');
  await load(id);
  assert.equal((await state()).future,samples[id].future);assert.equal(await stored(prod),raw);assert.equal(await stored(previewKey),preview);
  if(id==='basilisk4'){
   await tab(1);assert.match(await run('return d.getElementById("main").textContent;'),/未確認 2回/);assert.match(await run('return d.getElementById("main").textContent;'),/鷹（赤）/);
   assert.match(await tpl(),/■ユニバプレート▶︎ 銅×1（設定2以上濃厚）/);
   await action('goldAllocate','noReturn');await action('goldAllocate','returned');
   assert.equal((await state()).goldResult.noReturn,1);assert.equal((await state()).goldResult.returned,1);
   assert.equal(await run('return d.querySelector("[data-action=goldAllocate][data-kind=noReturn]").disabled;'),true);
   assert.match(await tpl(),/復帰なし×1（設定4以上濃厚）・復帰×1・未確認×0/);
   await mode();const before=await stored(prod);await click('[data-action=goldPair] button');
   assert.equal(await stored(prod),before);assert.match(await run('return d.getElementById("auditGoldWarning").textContent;'),/先に金枠の結果を減らして/);
   await action('goldAllocate','noReturn');await click('[data-action=goldPair] button');assert.equal((await state()).nanaEnd.pair,1);
   await undo();assert.equal((await state()).nanaEnd.pair,2);await undo();assert.equal((await state()).goldResult.noReturn,1);
   await mode();await plus('over.o456');await plus('over.o666');assert.match(await tpl(),/456枚突破×1（設定4以上濃厚）・666枚突破×1（設定6濃厚）/);
   assert.match(await tpl(),/銅×1（設定2以上濃厚）/);await shot(id+'-gold');
   await card(id,3);
  }else if(id==='mahoako'){
   await tab(2);const bayes=await run('return d.getElementById("main").textContent;');
   await tab(0);assert.match(await run('return d.getElementById("main").textContent;'),/内訳未確認 3回/);
   await action('allocateAtRoute','direct');await action('allocateAtRoute','viaCz');await action('allocateAtRoute','direct');
   assert.equal((await state()).counts.atOther,3);assert.equal((await state()).atRoute.direct,2);
   await mode();const before=await stored(prod);await click('[data-action=bumpAtOther] button');
   assert.equal(await stored(prod),before);assert.match(await run('return d.getElementById("auditRouteWarning").textContent;'),/先に内訳を減らして/);
   await action('allocateAtRoute','direct');await click('[data-action=bumpAtOther] button');assert.equal((await state()).counts.atOther,2);
   await undo();await undo();assert.equal((await state()).counts.atOther,3);assert.equal((await state()).atRoute.direct,2);
   await mode();await shot(id+'-route');await tab(1);await plus('edPush.rainbow');await plus('edPush.white');await plus('edPush.unknown');
   await tab(2);assert.equal(await run('return d.getElementById("main").textContent;'),bayes);
   assert.match(await tpl(),/直AT 2回／CZ経由 1回／未確認 0回/);await card(id,4);
  }else{
   await tab(1);await plus('notice.chanceA');await plus('notice.chanceB');
   assert.match(await run('return d.querySelector("[data-al-certain]").textContent;'),/計 1回/);
   await plus('notice.ramune');await plus('notice.rune4');await plus('notice.rune5');
   assert.match(await run('return d.querySelector("[data-al-certain]").textContent;'),/計 4回/);
   await mode();await plus('notice.rune5');assert.match(await run('return d.querySelector("[data-al-certain]").textContent;'),/計 3回/);
   await undo();await mode();assert.match(await run('return d.querySelector("[data-al-certain]").textContent;'),/計 4回/);
   await shot(id+'-notice');await card(id,3);
  }
  const saved=await stored(prod);assert.ok(saved);assert.equal(await stored(previewKey),preview);
  await load(id);assert.equal(await stored(prod),saved);assert.equal(await stored(previewKey),preview);pass(id+' actual clicks, undo, reload and old production data reload and preview storage byte isolation');
  for(const width of [320,360,390,412,1280]){
   await load(id,width);
   const tabs=await run('return d.querySelectorAll("#nav button").length;');
   for(let i=0;i<tabs;i++){await tab(i);await layout(width,id+' tab'+i);if(width===390)await shot(id+'-tab'+i);}
   if(id==='basilisk4'&&width===360){await tab(2);await run('d.querySelectorAll("details").forEach(e=>e.open=true);');const rows=await run('return [...d.querySelectorAll(".audit-stage td")].filter(e=>e.textContent==="記載なし").map(e=>{const r=d.createRange();r.selectNodeContents(e);return r.getClientRects().length;});');assert.ok(rows.length>=3&&rows.every(x=>x===1),JSON.stringify(rows));pass('B4 stage labels single line 360px');}
   await load(id,width,true);await layout(width,id+' guide',true);
   assert.equal(await stored(previewKey),preview);
  }
 }
 assert.deepEqual(errors,[]);console.log('PASS '+checks+' checks; artifacts '+artifacts);
}finally{if(ws)ws.close();if(browser)browser.kill();server.close();}
