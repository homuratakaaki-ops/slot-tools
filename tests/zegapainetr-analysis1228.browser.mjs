// node tests/zegapainetr-analysis1228.browser.mjs — headless Chrome / CDP。成果物は os.tmpdir() のみ。
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const artifacts=fs.mkdtempSync(path.join(process.env.CHECKER_ARTIFACTS||os.tmpdir(),'slot-zegapainetr-'));
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'slot-zegapainetr-profile-'));
const chrome=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const KEY='zegapainetr-checker-v1',errors=[],measures=[];
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const types={'.css':'text/css','.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp'};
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
async function tab(i){await click(`#nav [data-p="${i}"]`);await pause(80);
  if(i<2)await run("d.querySelectorAll('details.trio-fold').forEach(el=>el.open=true);");
  if(i===2)await run("d.querySelectorAll('checker-reference details').forEach(el=>el.open=true);");
}
async function load(width=390,page='/zegapainetr-checker.html'){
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
  const key='zegapainetr-checker-v1-analysis1228-test', sentinel='{"counts":{"cz":9,"bonus":3},"trophy":{"gold":1},"gameLog":[100]}', other='{"counts":{"at":8}}';
  await run(`localStorage.setItem(${JSON.stringify(key)},${JSON.stringify(sentinel)});localStorage.setItem('garo-checker-v1',${JSON.stringify(other)});`);
  // Local isolated origin: simulate nonzero pre-upgrade production records and preview records.
  const legacy={counts:{cz:9,bonus:3,unknown:4},trophy:{gold:1},gameLog:[100],future:{keep:true}};
  await seed(legacy);
  await tab(1);await plus('atEndCoin.blue');
  const migrated=await state();
  assert.equal(migrated.schemaVersion,1);
  assert.equal(migrated.counts.cz,9);assert.equal(migrated.counts.bonus,3);assert.equal(migrated.counts.unknown,4);
  assert.equal(migrated.trophy.gold,1);assert.deepEqual(migrated.gameLog,[100]);assert.deepEqual(migrated.future,{keep:true});
  assert.deepEqual(migrated.atEndCoin,{blue:1,yellow:0,black:0});
  await click('#undoBtn');assert.deepEqual((await state()).atEndCoin,{blue:0,yellow:0,black:0});
  assert.equal(await run(`return localStorage.getItem(${JSON.stringify(key)});`),sentinel);
  pass('legacy production counts survive upgrade and coin undo; preview is not imported');
  await run(`localStorage.removeItem(${JSON.stringify(KEY)});`);await load();
  let count=0;
  for(const p of [0,1]){
    await tab(p);
    for(const key of await run('return [...d.querySelectorAll("[data-c]")].map(e=>e.dataset.c);')){
      const [group,id]=key.split('.');await plus(key);assert.equal((await state())[group][id],1);count++;
    }
  }
  assert.equal(count,29);
  assert.deepEqual((await state()).atEndCoin,{blue:1,yellow:1,black:1});
  const coinBefore=(await state()).trophy;
  await click('#modeBtn');await plus('atEndCoin.black');await plus('atEndCoin.black');
  assert.equal((await state()).atEndCoin.black,0);
  await click('#undoBtn');assert.equal((await state()).atEndCoin.black,1);
  assert.deepEqual((await state()).trophy,coinBefore);await click('#modeBtn');
  assert.equal(await run(`return localStorage.getItem(${JSON.stringify(key)});`),sentinel);
  for(const id of ['blue','yellow','black']){
    const swatch=await run(`const e=d.querySelector('[data-c="atEndCoin.${id}"] .zc-swatch');return !!e&&e.getBoundingClientRect().width>0&&getComputedStyle(e).borderWidth==='1px';`);
    assert.ok(swatch,id);
  }
  pass('three separate coin controls, color markers, subtract/undo and nonzero preview unchanged');
  await click('#modeBtn');await plus('trophy.rainbow');await plus('trophy.rainbow');
  assert.equal((await state()).trophy.rainbow,0);await click('#undoBtn');
  assert.equal((await state()).trophy.rainbow,1);await click('#modeBtn');
  await tab(0);
  assert.match(await run(`return d.querySelector('[data-c="counts.cz"]').textContent;`),/シズノ覚醒ゾーン/);
  assert.match(await run(`return d.querySelector('[data-c="counts.czEx"]').textContent;`),/シズノ覚醒ゾーンEX/);
  assert.doesNotMatch(await run('return d.getElementById("main").textContent;'),/通常CZ/);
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
  assert.match(await run(`return d.querySelector('[data-c="trophy.kerot"]').textContent;`),/ケロット柄/);
  assert.doesNotMatch(await run('return d.getElementById("main").textContent;'),/通常CZ|番長番付/);
  await tab(2);
  const rows=await run(`
    const [a,b]=d.querySelectorAll('checker-reference section');
    const read=section=>[...section.querySelector('table').tBodies[0].rows].map(r=>[...r.cells].map(c=>c.textContent));
    const odds=read(a),episodes=read(b);
    if(episodes.length!==6||episodes.some(([setting],i)=>setting!==odds[i][0]))throw Error('設定行の不一致');
    return odds.map((row,i)=>[...row,episodes[i][1]]);
  `);
  assert.deepEqual(rows,[['1','1/159.4','1/323.9','97.5%','1/28,150'],['2','1/156.8','1/313.6','98.8%','1/18,766'],['3','1/150.1','1/296.0','100.7%','1/18,766'],['4','1/144.9','1/276.8','104.5%','1/9,025'],['5','1/138.9','1/256.9','109.4%','1/7,778'],['6','1/136.0','1/248.8','112.5%','1/6,834']]);pass('24 reference cells');
  const episodes=await run('return [...d.querySelectorAll("checker-reference section:nth-of-type(3) details:nth-of-type(2) tbody tr")].map(x=>[...x.cells].map(y=>y.textContent));');
  assert.deepEqual(episodes,[
    ['01','エンタングル','基本'],['06','幻体','偶数期待度アップ'],
    ['09','ウェットダメージ','設定3・5期待度アップ'],['11','残るまぼろし','設定4・6期待度アップ'],
    ['20','イェル、シズノ','設定5期待度アップ'],['26','森羅万象 前編','設定6期待度アップ'],
  ]);
  assert.deepEqual(await state(),saved);
  pass('episode ID reference and hints / saved counts unchanged');
  for(const width of [320,360,390,412]){
    await load(width);
    for(let p=0;p<4;p++){await tab(p);await layout(width,'filled',p);if(width===390)await shot('mobile-tab-'+p,width);}
    assert.deepEqual(await run('return window.__errors;'),[]);
    pass(width+'px all tabs / no overflow / buttons >=44px');
  }
  await tab(3);await click('#detailBtn');await pause(250);
  const detail=await canvas('detailCanvas','detail-card'),summary=await canvas('cardCanvas','summary-card');
  assert.ok(detail.texts.some(t=>t.text==='ケロットトロフィー'));
  assert.ok(detail.texts.some(t=>t.text==='AT終了時のコイン'));
  assert.ok(summary.texts.some(t=>t.text.includes('AT終了コイン 青×1・黄×1・黒×1')));
  assert.match(await run('return d.getElementById("tpl").value;'),/■AT終了時のコイン\n青 ×1\n黄 ×1\n黒 ×1/);
  for(const label of ['覚醒ゾーン','覚醒ゾーンEX','輪廻の絆','ボーナス初当り']){
    assert.ok(summary.texts.some(t=>t.text===label&&t.y===312&&t.w<=200),'count blocks fit: '+label);
    assert.ok(summary.texts.some(t=>t.text===label&&t.y===660),'chart label: '+label);
  }
  assert.ok(summary.texts.some(t=>t.text==='トロフィー 5回'&&t.y>=720));
  assert.ok(summary.texts.some(t=>t.text.includes('通常G 1000G')&&t.y<270));
  assert.ok(!summary.texts.some(t=>t.y>=720&&/通常G|通常CZ/.test(t.text)));
  assert.doesNotMatch(await run('return d.getElementById("tpl").value;'),/1\/\d/);
  assert.deepEqual(await run(`return [localStorage.getItem(${JSON.stringify(key)}),localStorage.getItem('garo-checker-v1')];`),[sentinel,other]);
  pass('both PNG cards / summary / separate save keys');
  await tab(0);
  const snap=await state();
  await run("d.querySelectorAll('details').forEach(el=>el.open=true);");
  await click('#resetBtn');await click('#resetBtn');
  assert.deepEqual((await state()).atEndCoin,{blue:0,yellow:0,black:0});
  await click('#undoBtn');assert.deepEqual(await state(),snap);
  assert.equal(await run(`return localStorage.getItem(${JSON.stringify(key)});`),sentinel);
  pass('production reset and undo do not touch preview');
  for(const width of [320,360,390,412]){
    await load(width,'/zegapainetr-guide.html');
    assert.equal(await run('return d.documentElement.scrollWidth-d.documentElement.clientWidth;'),0);
    const guide=await run('return d.querySelector("main").textContent;');
    assert.match(guide,/ゼーガシステムでの連チャンはボーナス初当りに足しません/);
    assert.doesNotMatch(guide,/確認版|本番版とは別の保存場所/);
    assert.match(guide,/リール右横のコイン/);
    assert.doesNotMatch(guide,/番長番付|対決だけ、/);
    if(width===390)await shot('mobile-guide',width);
  }
  pass('guide four widths');assert.deepEqual(errors,[]);
}catch(e){console.error(e.stack);process.exitCode=1;}
finally{
  fs.writeFileSync(path.join(artifacts,'results.json'),JSON.stringify({checks,measures,errors,externalResources:'Ads, analytics and Google Fonts fulfilled empty for local verification'},null,2));
  console.log(`Browser checks: ${checks}; Artifacts: ${artifacts}`);ws?.close();browser?.kill();server.close();
}
