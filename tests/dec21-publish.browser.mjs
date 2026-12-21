// CHROME_PATH=/usr/bin/chromium node tests/dec21-two-checkers.browser.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'dec21-chrome-'));
const artifacts=fs.mkdtempSync(path.join(process.env.CHECKER_ARTIFACTS||os.tmpdir(),'dec21-'));
const chrome=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.jpg':'image/jpeg','.png':'image/png','.css':'text/css; charset=utf-8'};
const server=http.createServer((req,res)=>{
 const url=decodeURIComponent(req.url.split('?')[0]);
 if(url==='/favicon.ico'){res.writeHead(204);return res.end();}
 const file=path.resolve(root,'.'+url);
 if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
 try{res.setHeader('Content-Type',types[path.extname(file)]||'text/plain');res.end(fs.readFileSync(file));}
 catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
let ws,browser,seq=0,checks=0,KEY;const pending=new Map(),errors=[];
function send(method,params={}){
 const id=++seq;return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout '+method));},20000);
  pending.set(id,{resolve:v=>{clearTimeout(timer);resolve(v);},reject:e=>{clearTimeout(timer);reject(e);}});
  ws.send(JSON.stringify({id,method,params}));
 });
}
async function evaluate(expression){
 const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
 if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));
 return r.result.value;
}
const run=code=>evaluate('(async()=>{const d=document,w=window;'+code+'})()');
const state=()=>run('return JSON.parse(localStorage.getItem('+JSON.stringify(KEY)+'));');
const click=selector=>run('const e=d.querySelector('+JSON.stringify(selector)+');if(!e)throw Error("Missing element: "+'+JSON.stringify(selector)+');e.click();');
const plus=async key=>{
 const selector='[data-c="'+key+'"] .plus';
 await run('const el=d.querySelector('+JSON.stringify(selector)+'); const fd=el.closest("details");if(fd&&!fd.open)fd.open=true;if(!el.getClientRects().length)throw Error("not visible");');
 return click(selector);
};
async function tab(i){await click('#nav [data-p="'+i+'"]');}
async function load(id,width,guide=false){
 const pathname='/'+id+'-'+(guide?'guide':'checker')+'.html';
 await send('Emulation.setDeviceMetricsOverride',{width,height:740,deviceScaleFactor:1,mobile:true});
 await send('Page.navigate',{url:origin+pathname});
 let ready=false;
 for(let i=0;i<150;i++){
  ready=await run('return location.pathname==='+JSON.stringify(pathname)+'&&d.readyState==="complete"&&!!d.querySelector('+JSON.stringify(guide?'main.container':'#main .sec')+');').catch(()=>false);
  if(ready)break;await pause(40);
 }
 assert.ok(ready,'page not ready: '+pathname);assert.equal(await run('return innerWidth;'),width);
}
function pass(label){checks++;console.log('PASS '+label);}
async function layout(width,label){
 const m=await run('const W=innerWidth,main=d.getElementById("main");const bad=[...d.querySelectorAll("header,nav,#main,#main *,#b4pad,#b4pad *")].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>W+.7||r.left<-.7)&&!e.closest("details:not([open])")&&!e.closest(".jump-nav");}).map(e=>String(e.className||e.tagName)+":"+e.textContent.trim().slice(0,25));const taps=[...d.querySelectorAll(".plus,#main [data-action],nav button,#b4pad button")].filter(e=>e.getBoundingClientRect().width>0).map(e=>e.getBoundingClientRect().height);return {width:W,scroll:main.scrollWidth-main.clientWidth,bad,taps};');
 assert.equal(m.width,width);assert.equal(m.scroll,0,JSON.stringify({label,width,m}));assert.deepEqual(m.bad,[],JSON.stringify({label,width,m}));assert.ok(m.taps.every(x=>x>=44),JSON.stringify({label,m}));pass(label+' '+width+'px');
}
async function shot(name){
 const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(artifacts,name+'.png'),Buffer.from(r.data,'base64'));
}
async function canvas(id,name){
 const r=await run('await d.fonts.ready;const cv=d.getElementById('+JSON.stringify(id)+');const x=cv.getContext("2d"),p=x.getImageData(0,0,cv.width,cv.height).data;let bright=0;for(let i=0;i<p.length;i+=4)if(p[i]+p[i+1]+p[i+2]>180)bright++;return {w:cv.width,h:cv.height,bright,url:cv.toDataURL("image/png")};');
 assert.ok(r.w===1080&&r.h>0&&r.bright>1000);fs.writeFileSync(path.join(artifacts,name+'.png'),Buffer.from(r.url.split(',')[1],'base64'));
}
const ids=['bluereflection','majotoyaju'];
try{
 browser=spawn(chrome,['--headless=new','--disable-gpu','--no-sandbox','--no-first-run','--no-default-browser-check','--disable-extensions','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','ignore']});
 for(let i=0;i<150&&!fs.existsSync(path.join(profile,'DevToolsActivePort'));i++)await pause(50);
 const port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0];
 const target=(await (await fetch('http://127.0.0.1:'+port+'/json')).json()).find(x=>x.type==='page');
 ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
 ws.onmessage=event=>{
  const m=JSON.parse(event.data);
  if(m.id){const p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}return;}
  if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails);
  if(m.method==='Fetch.requestPaused')send('Fetch.failRequest',{requestId:m.params.requestId,errorReason:'BlockedByClient'}).catch(e=>errors.push(e.message));
 };
 await send('Page.enable');await send('Runtime.enable');await send('Fetch.enable',{patterns:[{urlPattern:'https://*'}]});
 await send('Page.addScriptToEvaluateOnNewDocument',{source:'window.confirm=()=>true;window.alert=()=>{};window.__errors=[];addEventListener("error",e=>{if(e.message)window.__errors.push(e.message);});addEventListener("unhandledrejection",e=>window.__errors.push(String(e.reason)));'});
 for(const id of ids){
  KEY=id+'-checker-v1';
  await load(id,390);
  await run('for(const id of '+JSON.stringify(ids)+')localStorage.setItem(id+"-checker-v1-test","sentinel-"+id);localStorage.setItem("other-checker-v1","other");');
  assert.deepEqual(await run('return [...d.querySelectorAll("#nav button")].map(b=>b.textContent);'),['入力','示唆','参照','カード']);
  let total=0;const inputs=[];
  for(const p of [0,1]){
   await tab(p);
   const keys=await run('return [...d.querySelectorAll("[data-c]")].map(e=>e.dataset.c);');
   for(const key of keys){await plus(key);const [group,field]=key.split('.');assert.equal((await state())[group][field],1,key);total++;if(p===0)inputs.push(key);}
  }
  assert.equal(total,{bluereflection:29,majotoyaju:36}[id]);pass(id+' 全'+total+'カウント操作');
  await tab(0);const first=inputs[0];const [g,k]=first.split('.');
  await click('#modeBtn');await plus(first);assert.equal((await state())[g][k],0);
  assert.equal(await run('return d.getElementById("gameLogIn").disabled;'),true);
  await click('#undoBtn');assert.equal((await state())[g][k],1);
  await click('#modeBtn');
   await run('d.getElementById("gameLogIn").value="200";');await click('[data-action="addGameLog"]');
   await run('d.getElementById("gameLogIn").value="35";');await click('[data-action="addGameLog"]');
   assert.deepEqual((await state()).gameLog,[200,35]);
   await click('[data-action="popGameLog"]');assert.deepEqual((await state()).gameLog,[200]);
   await click('#undoBtn');assert.deepEqual((await state()).gameLog,[200,35]);
   await run('d.getElementById("gameLogIn").value="1.5";');await click('[data-action="addGameLog"]');assert.deepEqual((await state()).gameLog,[200,35]);
   await load(id,390);assert.deepEqual((await state()).gameLog,[200,35]);
  assert.equal((await state())[g][k],1);
  await tab(1);assert.match(await run('return d.querySelector("[data-strongest]").textContent;'),/設定6濃厚/);
  pass(id+' 減算・取消・G入力・再読込');
  await tab(3);await pause(120);await canvas('cardCanvas',id+'-card');
  await click('#detailBtn');await pause(120);await canvas('detailCanvas',id+'-detail');
  assert.match(await run('return d.getElementById("tpl").value;'),/記録した通常G 235G/);
  assert.ok(await run('return !!d.getElementById("cpBtn")&&!!d.getElementById("cpPlainBtn");').catch(()=>false) || await run('return [...d.querySelectorAll("#main button")].some(b=>b.textContent.includes("収支帳"));'));
  pass(id+' 通常・詳細カード／コピー');
  for(const width of [320,360,390,412]){
   await load(id,width);
   for(const p of [0,1,2,3]){await tab(p);await run('for(const el of d.querySelectorAll("#main details[data-blue-fold],#main details[data-witch-fold]"))el.open=true;');await layout(width,id+' tab '+p);if(width===390)await shot(id+'-tab'+p);}
   await load(id,width,true);
   assert.equal(await run('return document.documentElement.scrollWidth-innerWidth;'),0);pass(id+' guide '+width+'px');
  }
  assert.deepEqual(await run('return '+JSON.stringify(ids)+'.map(id=>localStorage.getItem(id+"-checker-v1-test"));'),ids.map(id=>'sentinel-'+id));assert.equal(await run('return localStorage.getItem("other-checker-v1");'),'other');
  assert.deepEqual(await run('return Object.keys(localStorage).filter(k=>k.startsWith("'+id+'-checker-v1")).sort();'),[id+'-checker-v1',id+'-checker-v1-test']);
  assert.deepEqual(await run('return window.__errors;'),[]);pass(id+' 確認版保存・他機種不変');
 }
 assert.deepEqual(errors,[]);console.log('RESULT '+checks+' checks; artifacts: '+artifacts);
}finally{
 try{ws?.close();}catch{}
 browser?.kill();await pause(200);server.close();try{fs.rmSync(profile,{recursive:true,force:true});}catch{}
}
