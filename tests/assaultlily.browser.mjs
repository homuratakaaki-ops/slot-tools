// node tests/assaultlily.browser.mjs — headless Chrome / CDP。成果物は os.tmpdir() のみ。
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const artifacts=fs.mkdtempSync(path.join(process.env.CHECKER_ARTIFACTS||os.tmpdir(),'slot-assaultlily-'));
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'slot-assaultlily-profile-'));
const chrome=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const KEY='assaultlily-checker-v1',errors=[],measures=[];
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp'};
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
let browser,ws,seq=0,checks=0;const pending=new Map();
function send(method,params={}){
  const id=++seq;return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout '+method));},20000);
    pending.set(id,{resolve:v=>{clearTimeout(timer);resolve(v);},reject:e=>{clearTimeout(timer);reject(e);}});
    ws.send(JSON.stringify({id,method,params}));
  });
}
async function evaluate(expression){
  const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;
}
const run=code=>evaluate(`(async()=>{const d=document,w=window;${code}})()`);
const state=()=>run(`return JSON.parse(localStorage.getItem(${JSON.stringify(KEY)}));`);
const click=selector=>run(`const el=d.querySelector(${JSON.stringify(selector)});if(!el)throw Error('Missing '+${JSON.stringify(selector)});el.click();`);
const plus=key=>click(`[data-c="${key}"] .plus`);
async function tab(i){await click(`#nav [data-p="${i}"]`);await pause(80);}
async function load(width=390,page='/assaultlily-checker.html'){
  await send('Emulation.setDeviceMetricsOverride',{width,height:740,deviceScaleFactor:1,mobile:true});
  await send('Page.navigate',{url:origin+page});
  let ready=false;
  for(let i=0;i<150;i++){
    ready=await run(`return location.pathname===${JSON.stringify(page)}&&document.readyState==='complete'&&!!d.querySelector(${JSON.stringify(page.includes('guide')?'main.container':'#main .sec')});`).catch(()=>false);
    if(ready)break;await pause(40);
  }
  assert.ok(ready,'page ready');assert.equal(await run('return innerWidth;'),width);
}
async function seed(S,width=390){await run(`localStorage.setItem(${JSON.stringify(KEY)},${JSON.stringify(JSON.stringify(S))});`);await load(width);}
async function shot(name,width){const r=await send('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,width,height:740,scale:1}});fs.writeFileSync(path.join(artifacts,name+'.png'),Buffer.from(r.data,'base64'));}
function pass(name){checks++;console.log('PASS '+name);}
async function layout(width,label,p){
  const m=await run(`const W=innerWidth,main=d.getElementById('main');
    const bad=[...d.querySelectorAll('header,nav,#main,#main *')].filter(e=>{
      const r=e.getBoundingClientRect();return r.width>0&&(r.right>W+.5||r.left<-.5)&&!e.closest('details:not([open])')&&!e.closest('.jump-nav');
    }).map(e=>(e.className||e.tagName)+':'+e.textContent.trim().slice(0,25));
    const taps=[...d.querySelectorAll('.plus,nav button,#main button')].filter(e=>e.getBoundingClientRect().width>0&&!e.closest('details:not([open])')).map(e=>({label:e.textContent.trim(),height:e.getBoundingClientRect().height}));
    return {width:W,scroll:main.scrollWidth-main.clientWidth,bad,taps};`);
  assert.equal(m.width,width);assert.equal(m.scroll,0,JSON.stringify({width,label,p,scroll:m.scroll}));assert.deepEqual(m.bad,[],JSON.stringify({width,label,p,bad:m.bad}));
  assert.ok(m.taps.length>0);assert.ok(m.taps.every(t=>t.height>=44),JSON.stringify(m.taps.filter(t=>t.height<44)));
  measures.push({width,label,tab:p,minButtonHeight:Math.min(...m.taps.map(t=>t.height)),overflow:m.scroll});
}
async function canvas(id,name){
  const data=await run(`await document.fonts.ready;const cv=d.getElementById(${JSON.stringify(id)});const ctx=cv.getContext('2d');const pixels=ctx.getImageData(0,0,cv.width,cv.height).data;let bright=0;for(let i=0;i<pixels.length;i+=4)if(pixels[i]+pixels[i+1]+pixels[i+2]>180)bright++;return {width:cv.width,height:cv.height,bright,png:cv.toDataURL('image/png'),texts:window.__texts[${JSON.stringify(id)}]||[]};`);
  assert.ok(data.width>0&&data.height>0&&data.bright>1000,JSON.stringify({...data,png:undefined}));
  const bytes=Buffer.from(data.png.split(',')[1],'base64');assert.equal(bytes.subarray(1,4).toString(),'PNG');fs.writeFileSync(path.join(artifacts,name+'.png'),bytes);return data;
}
try{
  browser=spawn(chrome,['--headless=new','--disable-gpu','--no-sandbox','--no-first-run','--no-default-browser-check','--disable-extensions','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','pipe']});
  browser.on('error',e=>errors.push(e.message));
  for(let i=0;i<150&&!fs.existsSync(path.join(profile,'DevToolsActivePort'));i++)await pause(50);
  const port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0];
  const target=(await (await fetch('http://127.0.0.1:'+port+'/json')).json()).find(x=>x.type==='page');
  ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
  ws.onmessage=event=>{
    const m=JSON.parse(event.data);
    if(m.id){const p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}return;}
    if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails);
    if(m.method==='Fetch.requestPaused')send('Fetch.fulfillRequest',{requestId:m.params.requestId,responseCode:200,responseHeaders:[{name:'Access-Control-Allow-Origin',value:'*'},{name:'Content-Type',value:m.params.resourceType==='Stylesheet'?'text/css':'application/javascript'}],body:''}).catch(e=>errors.push(e.message));
  };
  await send('Page.enable');await send('Runtime.enable');await send('Fetch.enable',{patterns:[{urlPattern:'https://*'}]});
  await send('Page.addScriptToEvaluateOnNewDocument',{source:`
    window.__errors=[];window.__texts={};window.confirm=()=>true;window.alert=()=>{};window.prompt=()=>null;
    addEventListener('error',e=>window.__errors.push(e.message));addEventListener('unhandledrejection',e=>window.__errors.push(String(e.reason)));
    const original=CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText=function(text,x,y,...args){(window.__texts[this.canvas.id]??=[]).push({text:String(text),x,y,w:this.measureText(String(text)).width,font:this.font});return original.call(this,text,x,y,...args);};
  `});
  await load();
  assert.deepEqual(await run('return [...d.querySelectorAll("#nav button")].map(b=>b.textContent);'),['入力','示唆','参照','カード']);
  const key='assaultlily-checker-v1-test', sentinel='{"counts":{"at":9}}', other='{"counts":{"at":8}}';
  await run(`localStorage.setItem(${JSON.stringify(key)},${JSON.stringify(sentinel)});localStorage.setItem('garo-checker-v1',${JSON.stringify(other)});`);
  let count=0;
  for(const p of [0,1]){
    await tab(p);
    for(const key of await run('return [...d.querySelectorAll("[data-c]")].map(e=>e.dataset.c);')){
      const [group,id]=key.split('.');await plus(key);assert.equal((await state())[group][id],1);count++;
    }
  }
  assert.equal(count,41); // 入力タブ11行＋示唆タブ30行（12/11）
  assert.equal((await state()).rush.garden,1);
  await tab(0);
  await click('#modeBtn');await plus('cz.riri');await plus('cz.riri');
  assert.equal((await state()).cz.riri,0);await click('#undoBtn');
  assert.equal((await state()).cz.riri,1);await click('#modeBtn');
  await tab(0);
  assert.match(await run('return d.getElementById("main").textContent;'),/ボスヒュージ襲来.*ラストバレットジャッジメント/);
  assert.equal(await run('return [...d.querySelectorAll("[data-c]")].filter(e=>e.dataset.c.startsWith("cz.")).length;'),3);
  const add=v=>run(`const i=d.getElementById('gameLogIn');i.focus();i.value=${JSON.stringify(v)};d.querySelector('[data-action="addGameLog"]').click();`);
  for(const v of ['0','-1','1.5']){
    const before=await run(`return localStorage.getItem(${JSON.stringify(KEY)});`);
    await add(v);
    assert.equal(await run('return d.getElementById("gameLogWarning").textContent;'),'通常Gは1以上の整数を入力してください。');
    assert.equal(await run('return d.getElementById("gameLogIn").getAttribute("aria-invalid");'),'true');
    assert.equal(await run(`return localStorage.getItem(${JSON.stringify(KEY)});`),before);
  }
  await shot('mobile-normal-g-warning',390);
  for(const v of ['250','750'])await add(v);
  assert.equal(await run('return d.getElementById("gameLogWarning").textContent;'),'');
  assert.equal(await run('return d.getElementById("gameLogIn").hasAttribute("aria-invalid");'),false);
  assert.deepEqual((await state()).gameLog,[250,750]);await click('[data-action="popGameLog"]');
  assert.deepEqual((await state()).gameLog,[250]);await click('#undoBtn');
  assert.deepEqual((await state()).gameLog,[250,750]);
  const saved=await state();await load();assert.deepEqual(await state(),saved);
  assert.equal(await run('return d.querySelector("[data-glog-sum]").textContent;'),'1000G ／ 2件');
  pass('all counters / G log / invalid warning / minus / undo / reload');
  await tab(1);
  assert.match(await run('return d.getElementById("main").textContent;'),/エンディング/);
  // 12/11：示唆タブは開発トリビア039〜043を場面別に数える（夢爽裁定）。ED中PUSHの枠には入力も示唆も置かない。
  assert.match(await run('return d.getElementById("main").textContent;'),/246枚設定2,4,6濃厚!\?/);
  assert.equal(await run('return d.querySelectorAll("#main .crow").length;'),30);
  assert.doesNotMatch(await run('return [...d.querySelectorAll("#main .sec")].find(x=>x.textContent.includes("エンディング中｜レア役後のPUSH")).textContent;'),/設定[1-6]|濃厚/);
  assert.equal(await run('return [...d.querySelectorAll("#main .sec")].find(x=>x.textContent.includes("エンディング中｜レア役後のPUSH")).querySelectorAll(".crow").length;'),0);
  const before=await state();
  const certainBefore=Number((await run('return d.querySelector("[data-al-certain]").textContent;')).match(/\d+/)[0]);
  await plus('atEnd.p10');await plus('ticket.black');await plus('eyecatch.riri');
  const after=await state();
  assert.equal(after.atEnd.p10,before.atEnd.p10+1);assert.equal(after.ticket.black,before.ticket.black+1);assert.equal(after.eyecatch.riri,before.eyecatch.riri+1);
  assert.match(await run('return d.querySelector("[data-al-certain]").textContent;'),new RegExp('計 '+(certainBefore+2)+'回'));
  await click('#undoBtn');assert.equal((await state()).eyecatch.riri,before.eyecatch.riri);
  const savedHints=await state();await load();await tab(1);assert.deepEqual(await state(),savedHints);
  pass('hint counters: 30 rows / certain count / undo / reload');
  await tab(2);
  const rows=await run('return [...d.querySelectorAll("tbody tr")].map(x=>[...x.cells].map(y=>y.textContent));');
  assert.deepEqual(rows,[['1','1/273.4','1/417.7','97.5%'],['2','1/266.6','1/401.0','98.8%'],['3','1/257.0','1/377.4','100.5%'],['4','1/243.5','1/345.9','104.3%'],['5','1/232.3','1/320.4','107.8%'],['6','1/220.6','1/296.8','112.5%']]);assert.match(await run('return d.getElementById("main").textContent;'),/その時点を追加0回/);pass('18 reference cells and garden reference');
  for(const width of [320,360,390,412]){
    await load(width);
    for(let p=0;p<4;p++){await tab(p);await layout(width,'filled',p);if(width===390)await shot('mobile-tab-'+p,width);}
    assert.deepEqual(await run('return window.__errors;'),[]);
    pass(width+'px all tabs / no overflow / buttons >=44px');
  }
  await tab(3);await click('#detailBtn');await pause(250);
  const detail=await canvas('detailCanvas','detail-card'),summary=await canvas('cardCanvas','summary-card');
  assert.ok(detail.texts.some(t=>t.text==='上位AT終了後'));
  assert.ok(detail.texts.some(t=>t.text.includes('経路不明')));
  assert.ok(detail.texts.some(t=>t.text.includes('天上ノ庭経由')));
  assert.ok(summary.texts.some(t=>t.text.includes('RUSH突入 6回')));
  assert.ok(summary.texts.some(t=>t.text.includes('SUPER復帰 1回')));
  assert.ok(summary.texts.some(t=>t.text.includes('通常G 1000G')&&t.y<270));
  assert.ok(!summary.texts.some(t=>t.y>=720&&t.text.includes('通常G')));
  assert.doesNotMatch(await run('return d.getElementById("tpl").value;'),/1\/\d/);
  assert.deepEqual(await run(`return [localStorage.getItem(${JSON.stringify(key)}),localStorage.getItem('garo-checker-v1')];`),[sentinel,other]);
  pass('both PNG cards / summary / separate save keys');
  for(const width of [320,360,390,412]){
    await load(width,'/assaultlily-guide.html');
    assert.equal(await run('return d.documentElement.scrollWidth-d.documentElement.clientWidth;'),0);
    const guide=await run('return d.querySelector("main").textContent;');
    assert.match(guide,/初当り.*ボーナスとアサルトリリィRUSHの合算/);
    assert.doesNotMatch(guide,/番長|轟チャンス/);
    if(width===390)await shot('mobile-guide',width);
  }
  pass('guide four widths');assert.deepEqual(errors,[]);
}catch(e){console.error(e.stack);process.exitCode=1;}
finally{
  fs.writeFileSync(path.join(artifacts,'results.json'),JSON.stringify({checks,measures,errors,externalResources:'Ads, analytics and Google Fonts fulfilled empty for local verification'},null,2));
  console.log(`Browser checks: ${checks}; Artifacts: ${artifacts}`);ws?.close();browser?.kill();server.close();
}
