// node tests/banchobd-simple.browser.mjs — headless Chrome / CDP。成果物は os.tmpdir() のみ。
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const artifacts=fs.mkdtempSync(path.join(process.env.CHECKER_ARTIFACTS||os.tmpdir(),'slot-banchobd-simple-'));
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'slot-banchobd-simple-profile-'));
const chrome=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const KEY='banchobd-simple-checker-v1',errors=[],measures=[];
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp'};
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
const state=()=>run(`return JSON.parse(localStorage.getItem(${JSON.stringify(KEY)}))||{...CheckerConfigs.banchobdSimple.defaults,iconChoice:"nana"};`);
const click=selector=>run(`const el=d.querySelector(${JSON.stringify(selector)});if(!el)throw Error('Missing '+${JSON.stringify(selector)});el.click();`);
const plus=key=>click(`[data-c="${key}"] .plus`);
const numberInput=(key,value)=>run(`const e=d.querySelector('[data-number-key="${key}"]');e.value=${JSON.stringify(value)};e.dispatchEvent(new Event('change',{bubbles:true}));`);
async function resetData(){await tab(0);if(!await run('return d.querySelector(".dataops").open;'))await click('.dataops>summary');await click('#resetBtn');await click('#resetBtn');}
async function tab(i){await click(`#nav [data-p="${i}"]`);await pause(80);}
async function load(width=390,page='/banchobd-simple-checker.html'){
  await send('Emulation.setDeviceMetricsOverride',{width,height:740,deviceScaleFactor:1,mobile:true});
  await send('Page.navigate',{url:origin+page});
  let ready=false;
  for(let i=0;i<150;i++){
    ready=await run(`return location.pathname===${JSON.stringify(page)}&&document.readyState==='complete'&&!!d.querySelector(${JSON.stringify(page.includes('guide')?'main.container':'#main .sec')});`).catch(()=>false);
    if(ready)break;await pause(40);
  }
  assert.ok(ready,'page ready');assert.equal(await run('return innerWidth;'),width);
}
async function shot(name,width){const r=await send('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,width,height:740,scale:1}});fs.writeFileSync(path.join(artifacts,name+'.png'),Buffer.from(r.data,'base64'));}
function pass(name){checks++;console.log('PASS '+name);}
async function layout(width,label,p){
  const m=await run(`const W=innerWidth,main=d.getElementById('main');
    const bad=[...d.querySelectorAll('header,nav,#main,#main *')].filter(e=>{
      const r=e.getBoundingClientRect();return r.width>0&&(r.right>W+.5||r.left<-.5)&&!e.closest('details:not([open])')&&!e.closest('.jump-nav');
    }).map(e=>(e.className||e.tagName)+':'+e.textContent.trim().slice(0,25));
    const taps=[...d.querySelectorAll('.plus,nav button,#main button')].filter(e=>e.getBoundingClientRect().width>0&&!e.closest('details:not([open])')).map(e=>({label:e.textContent.trim(),height:e.getBoundingClientRect().height,width:e.getBoundingClientRect().width}));
    return {rootOverflow:d.documentElement.scrollWidth-d.documentElement.clientWidth,width:W,scroll:main.scrollWidth-main.clientWidth,bad,taps};`);
  assert.equal(m.rootOverflow,0);assert.equal(m.width,width);assert.equal(m.scroll,0,JSON.stringify({width,label,p,scroll:m.scroll}));assert.deepEqual(m.bad,[],JSON.stringify({width,label,p,bad:m.bad}));
  assert.ok(m.taps.length>0);assert.ok(m.taps.every(t=>t.height>=44&&t.width>=44),JSON.stringify(m.taps.filter(t=>t.height<44||t.width<44)));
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
    window.__storage=[];
    const native={};for(const method of ['getItem','setItem','removeItem']){native[method]=Storage.prototype[method];Storage.prototype[method]=function(key,...args){window.__storage.push({method,key});return native[method].call(this,key,...args);};}
    window.__nativeStorage=native;
    window.__errors=[];window.__texts={};window.confirm=()=>true;window.alert=()=>{};window.prompt=()=>null;
    addEventListener('error',e=>window.__errors.push(e.message));addEventListener('unhandledrejection',e=>window.__errors.push(String(e.reason)));
    const original=CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText=function(text,x,y,...args){(window.__texts[this.canvas.id]??=[]).push({text:String(text),x,y,w:this.measureText(String(text)).width,font:this.font});return original.call(this,text,x,y,...args);};
  `});

  const forbidden=['banchobd-checker','banchobd-checker-v3-review','banchobd-checker-v5-review'];
  const audit=[];
  const collect=async()=>{audit.push(...await run('return window.__storage.splice(0);'));};
  await load();
  assert.equal(await run('return [...d.querySelectorAll("meta[name=robots]")].some(e=>/noindex/i.test(e.content));'),false);
  assert.equal(await run('return d.querySelectorAll(".bs-warn").length;'),0);
  assert.deepEqual(await run('return [...d.querySelectorAll("#nav button")].map(b=>b.textContent);'),['入力','ゾーン','示唆','AT中','カード']);
  // Test fixtures bypass the instrumentation; application accesses do not.
  await run(`for(const key of ${JSON.stringify(forbidden)})window.__nativeStorage.setItem.call(localStorage,key,'{"sentinel":9}');`);
  assert.deepEqual(await run('return [...d.querySelectorAll("[data-number-key]")].map(e=>e.value);'),['','']);
  assert.equal(await run(`return !!d.querySelector('#gIn,[data-c="at.total"],[data-bump="at.total"],[data-c="cz.challenge"],[data-bump="cz.challenge"],[data-c="cz.battle"],[data-bump="cz.battle"],[data-action]');`),false);
  const beforeTotal=await state();await click('#bs-at-total');assert.deepEqual(await state(),beforeTotal);
  pass('empty endpoints and inert AT total with no standalone counters');
  for(const [group,cz] of [...['White','Blue','Yellow','Green','Red','Rainbow','Unknown'].map(x=>['color'+x,'challenge']),['battle','battle']]){
    for(const result of ['success','failure']){
      const paths=[group+'.'+result,'cz.'+cz,...(result==='success'?['at.total']:[])];
      const selector='[data-bump-many="'+paths.join(',')+'"]',before=await state();
      const expected=structuredClone(before);for(const p of paths){const [k,id]=p.split('.');expected[k][id]++;}
      await click(selector);assert.deepEqual(await state(),expected,selector+' plus');
      assert.ok((await run('return d.getElementById("feed").textContent;')).includes(result==='success'?'成功':'失敗'));
      await click('#modeBtn');await click(selector);assert.deepEqual(await state(),before,selector+' minus');
      await click('#undoBtn');assert.deepEqual(await state(),expected,selector+' undo minus');await click('#modeBtn');
      await click('#undoBtn');assert.deepEqual(await state(),before,selector+' undo plus');
    }
  }
  pass('seven challenge colors and battle success/failure: all linked values plus, minus, undo');
  for(const route of ['ceiling','unknown']){
    const selector='[data-bump-many="atOther.'+route+',at.total"]',before=await state();
    await click(selector);const after=await state();assert.equal(after.atOther[route],before.atOther[route]+1);assert.equal(after.at.total,before.at.total+1);
    await click('#modeBtn');await click(selector);assert.deepEqual(await state(),before);
    await click('#undoBtn');assert.deepEqual(await state(),after);await click('#modeBtn');
    await click('#undoBtn');assert.deepEqual(await state(),before);
  }
  pass('ceiling and unknown route plus, minus and undo');
  await tab(4);const zeroTemplate=await run('return d.getElementById("tpl").value;');await tab(0);
  await click('[data-bump-many="colorUnknown.success,cz.challenge,at.total"]');await tab(4);
  assert.equal(await run('return d.getElementById("tpl").value;'),zeroTemplate.replace('■AT初当たり▶︎ 0/0','■AT初当たり▶︎ 1/0').replace('■CZ漢磨きﾁｬﾚﾝｼﾞ▶︎ 0回','■CZ漢磨きﾁｬﾚﾝｼﾞ▶︎ 1回'));
  await tab(0);await click('#undoBtn');
  pass('unknown color success preserves all six template color lines');
  for(const kind of ['banzone','special','unknown']){
    const selector='[data-bump-many="direct.'+kind+',at.total"]';
    const before=await state();await click(selector);
    assert.equal((await state()).direct[kind],before.direct[kind]+1);assert.equal((await state()).at.total,before.at.total+1);
    await click('#modeBtn');await click(selector);
    assert.equal((await state()).direct[kind],before.direct[kind]);assert.equal((await state()).at.total,before.at.total);
    await click('#undoBtn');await click('#modeBtn');
    assert.equal((await state()).direct[kind],before.direct[kind]+1);assert.equal((await state()).at.total,before.at.total+1);
  }
  pass('three direct routes: plus, minus and undo both counters');
  // Exercise every actual row button, including flattened groups and scalar counters.
  for(let p=0;p<4;p++){
    await tab(p);if(p===1)await click('#bs-opening>summary');
    const selectors=await run(`return [...d.querySelectorAll('[data-c] .plus,[data-bump]')].map(el=>el.dataset.bump?'[data-bump="'+el.dataset.bump+'"]':'[data-c="'+el.closest('[data-c]').dataset.c+'"] .plus');`);
    for(const selector of selectors){
      const before=await state();await click(selector);const after=await state();assert.notDeepEqual(after,before,selector);
      await click('#modeBtn');await click(selector);assert.deepEqual(await state(),before,selector+' minus');
      await click('#undoBtn');assert.deepEqual(await state(),after,selector+' undo');await click('#modeBtn');
    }
    if(p===1){assert.equal(await run('return d.getElementById("bs-opening").open;'),true);await click('#bs-opening>summary');await click('[data-bump="zoneUsual50.hit"]');assert.equal(await run('return d.getElementById("bs-opening").open;'),false);}
  }
  pass('every row: plus/minus/undo; zone details retain open and closed states');
  await resetData();await numberInput('gameStart','1600');
  assert.equal(await run('return !!d.querySelector(".bs-warn");'),false);
  await numberInput('gameEnd','1000');assert.equal(await run('return d.querySelector(".bs-warn").textContent;'),'⚠ 終了が開始より小さいため計算していません。数字を確かめてください');
  assert.equal(await run('return d.querySelectorAll(".bs-warn").length;'),1);
  assert.equal(await run('return d.querySelector(".bs-warn").getAttribute("role");'),'alert');
  for(const width of [320,360,390,412]){
    await send('Emulation.setDeviceMetricsOverride',{width,height:740,deviceScaleFactor:1,mobile:true});
    await layout(width,'warning',0);
    const warning=await run('const e=d.querySelector(".bs-warn"),r=e.getBoundingClientRect(),s=getComputedStyle(e);return {left:r.left,right:r.right,overflow:e.scrollWidth-e.clientWidth,color:s.color,fontSize:s.fontSize,fontWeight:s.fontWeight,border:s.borderLeftWidth,background:s.backgroundColor};');
    assert.ok(warning.left>=0&&warning.right<=width);assert.equal(warning.overflow,0);
    assert.equal(warning.color,'rgb(255, 92, 92)');assert.equal(warning.fontSize,'13px');assert.equal(warning.fontWeight,'700');assert.equal(warning.border,'3px');assert.equal(warning.background,'rgba(255, 92, 92, 0.12)');
    if(width===390)await shot('warn-390',width);
  }
  pass('single alert and specified styling; warning fits 320/360/390/412px');
  assert.equal(await run('return __checkerApp.getState().games;'),0);
  await numberInput('gameEnd','');assert.equal((await state()).gameEndSet,0);assert.equal(await run('return !!d.querySelector(".bs-warn");'),false);
  await numberInput('gameStart','0');assert.equal((await state()).gameStartSet,1);assert.equal(await run('return d.querySelector("[data-number-key=gameStart]").value;'),'0');
  await numberInput('gameStart','1000');await numberInput('gameEnd','1600');
  assert.equal(await run('return d.querySelectorAll(".bs-warn").length;'),0);
  for(let i=0;i<3;i++)await click('[data-bump-many="atOther.unknown,at.total"]');
  assert.equal((await state()).games,600);assert.match(await run('return d.getElementById("main").textContent;'),/通常G 600／AT初当り 1\/200\.0/);
  assert.match(await run('return d.getElementById("bs-at-total").textContent;'),/チャレンジ 0／バトル 0／直撃 0／天井 0／不明 3/);
  await tab(4);assert.match(await run('return d.getElementById("tpl").value;'),/■AT初当たり▶︎ 3\/600/);
  const sample=await canvas('cardCanvas','600G-card');assert.ok(sample.texts.some(t=>/  600G$/.test(t.text)));assert.ok(sample.texts.some(t=>t.text==='3回 1/200.0'));
  pass('normal games: missing, zero, reversed, 1000 to 1600 with AT3 matches UI/template/card');
  await tab(0);
  const saved=await state();await collect();await load();assert.deepEqual(await state(),saved);
  assert.deepEqual(await run('return [...d.querySelectorAll("[data-number-key]")].map(e=>e.value);'),['1000','1600']);
  pass('normal endpoints, flags and derived games survive reload');
  await click('.dataops>summary');await click('#resetBtn');await pause(3150);assert.deepEqual(await state(),saved);
  await click('#resetBtn');assert.deepEqual(await state(),saved);await click('#resetBtn');
  assert.equal((await state()).at.total,0);assert.equal((await state()).games,0);await click('#undoBtn');assert.deepEqual(await state(),saved);
  pass('reset two clicks, three second disarm, backup and undo');
  // Populate all groups for filled-layout and detail-card coverage after the reset test.
  for(let p=0;p<4;p++){
    await tab(p);if(p===1&&!await run('return d.getElementById("bs-opening").open;'))await click('#bs-opening>summary');
    const selectors=await run(`return [...d.querySelectorAll('[data-c] .plus,[data-bump],[data-bump-many]')].map(el=>el.dataset.bumpMany?'[data-bump-many="'+el.dataset.bumpMany+'"]':el.dataset.bump?'[data-bump="'+el.dataset.bump+'"]':'[data-c="'+el.closest('[data-c]').dataset.c+'"] .plus');`);
    for(const selector of selectors)await click(selector);
  }
  await tab(2);assert.deepEqual(await run('return [...d.querySelectorAll("section.sec .sec-h")].map(e=>e.textContent);'),['AT終了画面','番長カード（設定示唆カード）','番番ゾーン終了ボイス（設定示唆のみ）']);
  pass('hint sections in screen, card, voice order');
  for(const width of [320,360,390,412]){
    await collect();await load(width);
    for(let p=0;p<5;p++){
      await tab(p);await layout(width,'filled',p);
      if(p===1){await click('#bs-opening>summary');await layout(width,'opening expanded',p);}
      if(width===390)await shot('mobile-tab-'+p,width);
    }
    assert.deepEqual(await run('return window.__errors;'),[]);pass(width+'px all tabs, expanded zones, no overflow, buttons >=44px');
  }
  await tab(4);await click('#detailBtn');await pause(300);
  const detail=await canvas('detailCanvas','detail-card'),summary=await canvas('cardCanvas','summary-card');
  assert.ok(detail.texts.some(t=>t.text.startsWith('ほか ')));assert.ok(summary.texts.some(t=>t.text==='確定演出'));
  assert.ok(summary.texts.some(t=>t.text==='押忍！番長番付'));assert.ok(!summary.texts.some(t=>t.text.includes('簡易型')));
  const template=await run('return d.getElementById("tpl").value;');assert.doesNotMatch(template,/舞依|剛鉄|undefined/);
  await run('Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async text=>{window.__copied=text;}}});');await click('#cpBtn');
  assert.equal(await run('return window.__copied;'),template);
  assert.deepEqual(await run('return window.__errors;'),[]);
  pass('summary and detail PNG pixels, template and copy');
  // With a small record set, every input group must reach the actual detail canvas.
  await tab(0);await click('.dataops>summary');await click('#resetBtn');await click('#resetBtn');
  await click('[data-bump-many="atOther.ceiling,at.total"]');await tab(1);await click('[data-bump="zoneUsual50.hit"]');
  await tab(2);await plus('screen.day');await plus('card.shatei');await plus('voice.misao');await tab(3);await plus('impact');
  await tab(4);await click('#detailBtn');await pause(250);
  const sparse=await canvas('detailCanvas','detail-card-small');
  for(const text of ['AT初当り','50pt 当選','操（応援するね！）','絶拳インパクト'])assert.ok(sparse.texts.some(t=>t.text.includes(text)),text);
  const pos=text=>sparse.texts.findIndex(t=>t.text===text);assert.ok(pos('AT終了画面')<pos('番長カード'));assert.ok(pos('番長カード')<pos('番番ゾーン終了ボイス'));
  assert.deepEqual(await run('return window.__errors;'),[]);
  pass('small detail card includes input, zone, hint and AT records');
  await collect();await run(`window.__nativeStorage.setItem.call(localStorage,${JSON.stringify(KEY)},JSON.stringify({games:1200,at:{total:3}}));`);await load();
  assert.deepEqual(await run('return [...d.querySelectorAll("[data-number-key]")].map(e=>e.value);'),['','']);
  assert.equal(await run('return __checkerApp.getState().games;'),0);await tab(4);assert.match(await run('return d.getElementById("tpl").value;'),/■AT初当たり▶︎ 3\/0/);
  assert.deepEqual(await run('return window.__errors;'),[]);pass('v0.1 record loads without migration or exception and normal games are zero');
  await collect();
  assert.ok(audit.length>0);assert.ok(audit.every(x=>[KEY,KEY+'-bak'].includes(x.key)),JSON.stringify(audit));
  assert.equal(audit.filter(x=>forbidden.includes(x.key)).length,0);
  assert.ok(audit.some(x=>x.key===KEY+'-bak'&&x.method==='setItem'));
  assert.deepEqual(await run(`return ${JSON.stringify(forbidden)}.map(key=>window.__nativeStorage.getItem.call(localStorage,key));`),forbidden.map(()=>'{"sentinel":9}'));
  pass('all storage accesses restricted to own key and reset backup; old data untouched');
  fs.writeFileSync(path.join(artifacts,'storage-access.json'),JSON.stringify(audit,null,2));
  assert.deepEqual(errors,[]);

}catch(e){console.error(e.stack);process.exitCode=1;}
finally{
  fs.writeFileSync(path.join(artifacts,'results.json'),JSON.stringify({checks,measures,errors,externalResources:'Ads, analytics and Google Fonts fulfilled empty for local verification'},null,2));
  console.log(`Browser checks: ${checks}; Artifacts: ${artifacts}`);ws?.close();browser?.kill();server.close();
}
