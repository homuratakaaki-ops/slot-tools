// node tests/rec-tokyoghoul.verify.mjs — CDP only, no npm dependencies.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {buildTestPage} from './rec-tokyoghoul-build-test-page.mjs';
export const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const pause=ms=>new Promise(r=>setTimeout(r,ms));
export async function harness(pages, name='tokyoghoul') {
  const artifacts=process.env.CHECKER_ARTIFACTS||fs.mkdtempSync(path.join(os.tmpdir(),'rec-'+name+'-'));
  fs.mkdirSync(artifacts,{recursive:true});
  const profile=fs.mkdtempSync(path.join(os.tmpdir(),'rec-'+name+'-chrome-'));
  const hook=html=>{
    const marker='\n})();\n</script>';assert.equal(html.split(marker).length-1,1);
    return html.replace(marker,`\nwindow.__rec={get S(){return S},get ready(){return !storageStarting&&!flushBusy},save,render,showSetup,showNote,toEnvelope,validSession,fixSession,profit,MACHINES${name==='regression'?'':',recordSummary,edTotals'}};${marker}`);
  };
  const server=http.createServer((req,res)=>{
    const url=decodeURIComponent(req.url.split('?')[0]);
    res.setHeader('Content-Type',url.endsWith('.js')?'text/javascript; charset=utf-8':'text/html; charset=utf-8');
    if(url==='/empty')return res.end('<html></html>');
    if(pages[url])return res.end(hook(pages[url]));
    const f=path.resolve(root,'.'+url.replace(/^\/base\//,'/'));
    if(f.startsWith(root+path.sep)&&fs.existsSync(f)&&fs.statSync(f).isFile())return res.end(fs.readFileSync(f));
    res.writeHead(404);res.end();
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const origin='http://127.0.0.1:'+server.address().port;
  const browser=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--no-sandbox','--no-first-run','--no-default-browser-check','--disable-extensions','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
  let ws,seq=0;const pending=new Map();
  async function send(method,params={}){const id=++seq;return new Promise((resolve,reject)=>{const timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout '+method))},20000);pending.set(id,{resolve:v=>{clearTimeout(timer);resolve(v)},reject:e=>{clearTimeout(timer);reject(e)}});ws.send(JSON.stringify({id,method,params}))})}
  async function ev(code){const r=await send('Runtime.evaluate',{expression:`(async()=>{${code}})()`,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value}
  async function open(page){await send('Page.navigate',{url:origin+page});for(let i=0;i<200;i++){if(await ev(page==='/empty'?'return location.pathname==="/empty";':'return !!window.__rec?.ready;').catch(()=>false))return;await pause(30)}throw Error('起動待ち '+page)}
  async function seed(page,data={sessions:[],cur:null,settings:{lend:46},stores:[]},key='slot-tools-rec-tg-test'){
    await open('/empty');await ev(`localStorage.removeItem(${JSON.stringify(key)});await new Promise((r,j)=>{const q=indexedDB.deleteDatabase(${JSON.stringify(key)});q.onsuccess=r;q.onerror=j});localStorage.setItem(${JSON.stringify(key)},${JSON.stringify(JSON.stringify(data))});`);await open(page);
  }
  const click=selector=>ev(`const b=document.querySelector(${JSON.stringify(selector)});if(!b)throw Error('missing '+${JSON.stringify(selector)});b.click();`);
  const button=(label,scope='#shBody,#shFoot,#navMenu')=>ev(`const b=[...document.querySelectorAll(${JSON.stringify(scope)})].flatMap(n=>[...n.querySelectorAll('button')]).find(b=>b.getClientRects().length&&(b.getAttribute('aria-label')===${JSON.stringify(label)}||b.childNodes[0]?.textContent===${JSON.stringify(label)}||b.textContent===${JSON.stringify(label)}||[...b.children].some(n=>n.tagName==='SPAN'&&n.childNodes[0]?.textContent===${JSON.stringify(label)})));if(!b)throw Error('missing button '+${JSON.stringify(label)}+' in '+document.querySelector('#shBody').textContent);b.click();`);
  const input=(selector,value)=>ev(`const i=document.querySelector(${JSON.stringify(selector)});if(!i)throw Error('missing input '+${JSON.stringify(selector)});i.value=${JSON.stringify(String(value))};i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));`);
  const field=(key,value)=>input('[data-field="'+key+'"]',value);
  const snapshot=async name=>{await pause(100);const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(artifacts,name+'.png'),Buffer.from(r.data,'base64'))};
  const width=async w=>{await send('Emulation.setDeviceMetricsOverride',{width:w,height:844,deviceScaleFactor:1,mobile:true});assert.equal(await ev('return innerWidth'),w)};
  const close=async()=>{if(ws){try{await send('Browser.close')}catch{}ws.close()}browser.kill();await new Promise(r=>server.close(r));};
  try {
    for(let i=0;i<200&&!fs.existsSync(path.join(profile,'DevToolsActivePort'));i++)await pause(50);
    const port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0];
    const target=(await(await fetch('http://127.0.0.1:'+port+'/json')).json()).find(x=>x.type==='page');
    ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
    ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result)}}};
    await send('Page.enable');await send('Runtime.enable');
    await send('Page.addScriptToEvaluateOnNewDocument',{source:`window.__errs=[];window.__confirms=[];window.confirm=t=>{__confirms.push(t);return window.__answer!==false};window.alert=()=>{};window.prompt=()=>null;window.addEventListener('error',e=>__errs.push(e.message));window.addEventListener('unhandledrejection',e=>__errs.push(String(e.reason)));`});
    await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
    return {ev,send,open,seed,click,button,input,field,snapshot,width,close,artifacts};
  }catch(e){await close();throw e}
}

async function main(){

  const source=fs.readFileSync(path.join(root,'tools/rec/index.html'),'utf8'),built=buildTestPage(source,'8d041ce');
  const page='/tools/rec/tg-test.html',h=await harness({[page]:built});
  const {ev,seed,click,button,input,field,snapshot,width}=h,results=[];
  const state=()=>ev('return structuredClone(__rec.S.cur)');
  const grid=label=>button(label,'#gridRows');
  const close=()=>click('#shClose');
  async function test(id,fn){try{await fn();assert.deepEqual(await ev('return __errs'),[]);results.push({id,ok:true});console.log('PASS '+id)}catch(e){results.push({id,ok:false,error:e.stack});console.error('FAIL '+id+' '+e.stack);await snapshot('FAIL-'+id.replace(/[^a-z0-9-]/gi,'_'))}}
  async function start({sessions=[],dai='123',shop='試験店',total=200,c3=1}={}){
    await seed(page,{sessions,cur:null,settings:{lend:46},stores:[]});
    await input('#stMachine','東京喰種');await click('#stStart');
    await input('#stShop',shop);await input('#stDai',dai);await input('#stTotal',total);
    await button('リセット確認','#scSetup');await button('不明','#scSetup');
    await ev(`const inputs=[...document.querySelectorAll('#scSetup [data-setup-field=c3] input')];if(inputs[0]){inputs[0].value=${c3};inputs[0].dispatchEvent(new Event('input'))}`);
    await click('#stStart');assert.equal((await state()).machineId,'tokyoghoul');
  }
  async function hit(label='AT直撃',cr=null,trig=null){await grid('当選');await button(label);if(trig)await button(trig);if(cr!==null)await field('cr',cr);await button('当選を記録')}
  async function success(cr=null){await grid((await state()).hit.label+' 終了');await button('成功');if(cr!==null)await field('cr',cr);await button('成功を記録')}
  async function fail(card=null){await grid((await state()).hit.label+' 終了');await button('失敗');if(card)await button(card);await button('失敗を記録')}
  async function end({cr=null,shown=null,total=null,next='終了する'}={}){await grid((await state()).hit.label+' 終了');if(cr!==null)await field('cr',cr);if(shown!==null)await field('shownGain',shown);if(total!==null)await field('totalG',total);await button(next)}
  async function duel(who,bites=0,result='勝利'){await grid('喰種対決');await button(who);await button(result);if(result==='勝利'){await button('百足覚醒（隻眼の梟）');await field('bites',bites)};await button('記録する')}
  const tableLabels={"A":"50〜500","B":"50〜1000","C":"100〜1000","D":"100〜2000","E":"200〜2000"};
  const tableButton=table=>button(tableLabels[table]||table);
  const undo=()=>click('#bUndo');
  const summary=()=>ev('return __rec.recordSummary(__rec.S.cur).join("\\n")');
  const cards=()=>grid('EDカード');
  const plus=k=>click('[data-ed-plus="'+k+'"]'),minus=k=>click('[data-ed-minus="'+k+'"]');
  async function realClick(selector){
    const point=await ev(`const b=document.querySelector(${JSON.stringify(selector)});b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}`);
    await h.send('Input.dispatchMouseEvent',{type:'mousePressed',...point,button:'left',clickCount:1});
    await h.send('Input.dispatchMouseEvent',{type:'mouseReleased',...point,button:'left',clickCount:1});
  }
  const savedState=()=>ev('return JSON.parse(localStorage.getItem("slot-tools-rec-tg-test")).cur');
  async function previousEd(){await cards();await button('前回のEDを直す');await button('1回目のED')}
  async function twoEds(){await start();await hit();await grid('エンディング');await cards();await plus('edWhiteW');await close();await end({next:'有馬ジャッジメントへ（エンディング後）'});await fail();await hit();await grid('エンディング')}
  async function quit(){await click('#bUtil');await button('やめる・記録する');await input('#shBody input',0);await button('終了する')}
  let edSession;
  try{
    await test('rare-counter-hint-tokyoghoul-hidden',async()=>{
      await start();await grid('レア役');
      assert.equal(await ev('return document.querySelector("#sheet").classList.contains("open")'),true);
      assert.equal(await ev('return document.querySelector("#shBody").textContent.includes("上のカウンターの数字を直接タップしても直せます。")'),false);
    });
    await test('rare-counter-hint-karakuri2-hidden',async()=>{
      await seed(page);await button('からくりサーカス2','#scSetup');await click('#stStart');
      assert.equal((await state()).machineId,'karakuri2');await grid('レア役');
      assert.equal(await ev('return document.querySelector("#sheet").classList.contains("open")'),true);
      assert.equal(await ev('return document.querySelector("#shBody").textContent.includes("上のカウンターの数字を直接タップしても直せます。")'),false);
    });
    await test('v04-grid-rares-add',async()=>{
      await start();
      assert.deepEqual(await ev('return [...document.querySelectorAll("#gridRows button")].map(b=>b.childNodes[0].textContent)'),['🍉加算','レア役','当選','前兆','示唆','メモ']);
      assert.equal(await ev('return document.querySelectorAll("#gridRows .tone-green").length'),1);
      assert.equal(await ev('return [...document.querySelectorAll("#gridRows button")].find(b=>b.childNodes[0].textContent==="🍉加算").classList.contains("tone-green")'),true);
      const roles=[['cherryW','弱🍒','red'],['cherryS','強🍒','red'],['melon','🍉','green'],['chance','チャンス目','purple'],['kakugan','赫眼リプ','blue'],['cherryK','確定🍒','red']];
      for(const [key,label] of roles){
        await grid('レア役');await button(label);assert.equal((await state()).rare[key].n,1);assert.equal((await state()).events.at(-1).rareKey,key);
        assert.match(await ev('return document.querySelector("#log").textContent'),new RegExp(label));
        await undo();assert.equal((await state()).rare[key].n,0);
      }
      await grid('🍉加算');assert.deepEqual(await ev('return [...document.querySelectorAll("#shBody .opts button")].map(b=>b.getAttribute("aria-label")||b.textContent)'),['+10','+100','+600（MAX）']);
      const before=(await state()).lcdG;await button('+100');assert.equal((await state()).lcdG,before+100);assert.equal((await state()).events.at(-1).text,'🍉加算 +100');assert.match(await ev('return document.querySelector("#log").textContent'),/🍉加算 \+100/);await undo();assert.equal((await state()).lcdG,before);
      await grid('🍉加算');await button('+600（MAX）');assert.equal((await state()).lcdG,before+600);assert.equal((await state()).events.at(-1).add,600);assert.equal((await state()).events.at(-1).text,'🍉加算 +600');await undo();assert.equal((await state()).lcdG,before);
      for(const mode of ['normal','cz','at']){if(mode==='cz')await hit('レミニセンス');if(mode==='at')await success();assert.equal(await ev('return document.querySelector("#rareCounts")?.getClientRects().length??0'),0)}
      for(const w of [390,360]){
        await width(w);await start();const normal=await ev('return {width:innerWidth,scroll:document.documentElement.scrollWidth,buttons:[...document.querySelectorAll("#gridRows button")].map(b=>b.getBoundingClientRect().height)}');assert.equal(normal.width,w);assert.ok(normal.scroll<=w);assert.ok(normal.buttons.every(h=>h>=44));fs.writeFileSync(path.join(h.artifacts,'v04-normal-'+w+'-dimensions.json'),JSON.stringify(normal,null,2));await snapshot('v04-normal-'+w);await grid('レア役');
        const rows=await ev('return [...document.querySelectorAll("#shBody .opts")].map(row=>[...row.querySelectorAll("button")].map(b=>{const r=b.getBoundingClientRect(),s=getComputedStyle(b);return {text:b.textContent,cls:b.className,x:r.x,y:r.y,h:r.height,color:s.color,bg:s.backgroundColor}}))');
        assert.equal(rows.length,2);const row=rows[0];assert.equal(row.length,6);for(let i=0;i<6;i++){assert.ok(row[i].cls.includes('tone-'+roles[i][2]));assert.ok(row[i].h>=44)}assert.equal(new Set(row.map(b=>b.y)).size,2);assert.equal(row[0].y,row[2].y);assert.equal(row[3].y,row[5].y);
        assert.deepEqual(rows[1].map(b=>b.text),['残り10G','残り20G','残り30G','精神世界中の弱🍒ハズレ']);assert.ok(rows[1].every(b=>b.h>=44));
        assert.doesNotMatch(await ev('return document.querySelector("#shBody").textContent'),/回数を直す/);
        assert.deepEqual(rows[0].map(b=>b.text),roles.map(r=>r[1]));
        assert.equal(await ev('return innerWidth'),w);assert.ok(await ev('return document.documentElement.scrollWidth<=innerWidth&&document.querySelector("#shBody").scrollWidth<=document.querySelector("#shBody").clientWidth'));
        fs.writeFileSync(path.join(h.artifacts,'v04-rares-'+w+'-dimensions.json'),JSON.stringify(rows,null,2));await snapshot('v04-rares-'+w);
      }
      await width(390);
    });
    await test('v04-persistence-and-unrelated-undo',async()=>{
      await start();await grid('レア役');await button('🍉');await grid('レア役');await button('残り10G');assert.equal((await state()).events.at(-1).sel.key,'g13');await grid('🍉加算');await button('+100');await grid('前兆');await button('前兆ステージ');
      const before=await state();await grid('メモ');await input('#shBody textarea','独立操作');await button('記録する');await undo();
      assert.deepEqual((await state()).rare,before.rare);assert.equal((await state()).lcdG,before.lcdG);assert.equal((await state()).zenchou,1);assert.deepEqual((await state()).events,before.events);
      await h.open('/empty');await h.open(page);assert.deepEqual((await state()).rare,before.rare);assert.equal((await state()).lcdG,before.lcdG);assert.equal((await state()).zenchou,1);assert.deepEqual((await state()).events,before.events);
      await grid('前兆ステージ');const beforeSpirit=await state();await grid('レア役');await button('残り30G');assert.equal((await state()).events.at(-1).sel.key,'g33');assert.match(await ev('return document.querySelector("#log").textContent'),/精神世界：残り30G/);await undo();assert.deepEqual((await state()).events,beforeSpirit.events);assert.equal((await state()).rare.melon.n,1);
    });
    await test('v04-zenchou-undo',async()=>{
      await start();const base=await state();
      const choices=()=>ev('return [...document.querySelectorAll("#shBody button")].map(b=>b.textContent)');
      await grid('前兆');assert.deepEqual(await choices(),['前兆','前兆ステージ']);await button('前兆');assert.equal((await state()).zenchou,0);
      await grid('前兆中');assert.deepEqual(await choices(),['前兆ステージ','前兆ステージいかず']);await button('前兆ステージいかず');assert.equal((await state()).zenchou,false);assert.equal((await state()).events.at(-1).text,'前兆ステージいかず');await undo();assert.equal((await state()).zenchou,0);
      await grid('前兆中');await button('前兆ステージ');assert.equal((await state()).zenchou,1);await undo();assert.equal((await state()).zenchou,0);await undo();assert.equal((await state()).zenchou,base.zenchou);
      for(const badge of [false,true]){
        await grid('前兆');await button('前兆ステージ');const before=await state();
        if(badge){assert.equal(await ev('return document.querySelector("#badges .badge").textContent'),'前兆ステージ');await realClick('#badges .badge')}else await grid('前兆ステージ');
        assert.equal(await ev('return document.querySelector("#sheet").classList.contains("open")'),false);const after=await state();assert.equal(after.zenchou,false);assert.equal(after.stage,base.stage);assert.equal(after.events.length,before.events.length+1);assert.equal(after.events.at(-1).text,'前兆ステージ 終了');await undo();assert.equal((await state()).zenchou,1);assert.equal((await state()).stage,before.stage);await undo();
      }
      for(const label of ['レミニセンス','AT直撃']){await start();await grid('前兆');await button('前兆ステージ');await hit(label);assert.equal((await state()).zenchou,false);assert.match((await state()).events.at(-1).text,/前兆ステージから/);await undo();assert.equal((await state()).zenchou,1)}
      await start();for(const label of ['レミニセンス','大喰いの利世']){const n=(await state()).c3;await hit(label);await fail();assert.equal((await state()).c3,n+1)}
    });
    await test('cz-end-hint-tokyoghoul',async()=>{
      await start();await hit('レミニセンス');await grid('レミニセンス 終了');
      assert.equal(await ev('return document.querySelector("#shBody .hint").innerText'),'成功はクレジットとメモを入れてから次に進みます。失敗は終了画面などを入れます。');
    });
    await test('cz-end-hint-karakuri2',async()=>{
      await seed(page);await button('からくりサーカス2','#scSetup');await click('#stStart');
      assert.equal((await state()).machineId,'karakuri2');
      await grid('当選');await button('機械仕掛けの女神');await button('当選を記録');await grid('機械仕掛けの女神 終了');
      assert.equal(await ev('return document.querySelector("#shBody .hint").innerText'),'成功はそのまま次に進みます。失敗は終了画面などを入れます。');
    });
    await test('example-1',async()=>{
      await start();await snapshot('normal-390');assert.equal((await state()).c3,1);assert.doesNotMatch((await state()).startNote,/不明/);
      await hit('レミニセンス');await snapshot('cz-390');await fail('亜門鋼太朗');assert.equal((await state()).c3,2);
      assert.equal((await state()).events.at(-1).keys.czCard,'amon');await hit('大喰いの利世',312);await success(240);
      assert.equal((await state()).hit.label,'AT');assert.match(await summary(),/差枚 -72/);await snapshot('at-390');
    });
    await test('example-2',async()=>{
      await duel('鯱',150);assert.equal((await state()).ticket,false);await duel('有馬貴将',300);assert.equal((await state()).ticket,true);
      assert.match(await ev('return document.querySelector("#badges").textContent'),/有馬権利/);
      await grid('AT 終了');await field('shownGain',1245);await button('あんていく全員集合');await button('銀');await field('cr',1480);await field('totalG',2950);await snapshot('at-end-390');await button('有馬ジャッジメントへ（有馬勝利）');
      assert.equal((await state()).hit.label,'有馬ジャッジメント');assert.match(await summary(),/獲得枚数 \+1,240／画面の獲得 1,245枚/);await snapshot('judgement-390');
    });
    await test('example-3',async()=>{await success(1470);assert.equal((await state()).hit.label,'CCGの死神');await end({next:'ATへ（死神後）'});await end({cr:2300});assert.match(await summary(),/獲得枚数 \+830/);assert.match(await summary(),/AT初当たり 1回/)});
    await test('example-4',async()=>{await start();await hit();await duel('有馬貴将');await end({next:'有馬ジャッジメントへ（有馬勝利）'});const n=(await state()).c3;await fail();assert.equal((await state()).c3,n);assert.equal((await state()).nextMark,'有馬失敗後');{const b=await ev('return {r:__rec.S.cur.realG,l:__rec.S.cur.lcdG||0}');await click('[data-cnt=realG]');await click('#kpClear');await button('1','#kpKeys');await button('1','#kpKeys');await button('2','#kpKeys');await click('#kpOk');await button('差を保つ','#shBody');{const a=await ev('return {r:__rec.S.cur.realG,l:__rec.S.cur.lcdG||0}');assert.equal(a.r,112,'実Gが入っていない');assert.equal(a.l,Math.max(0,112+b.l-b.r),'液晶Gが差を保っていない')}}await hit('レミニセンス');assert.equal((await state()).events.at(-1).afterMark,'有馬失敗後');assert.equal((await state()).nextMark,null)});
    await test('example-5',async()=>{await start();await hit();await end();await hit('AT直撃',null,'引き戻し');assert.match(await summary(),/AT初当たり 2回/);assert.match(await summary(),/引き戻し 1/)});
    await test('example-6',async()=>{await start();await hit();await grid('エンディング');await cards();await plus('edWhiteW');await plus('edWhiteW');await close();await quit();edSession=await ev('return structuredClone(__rec.S.sessions.at(-1))');await start({sessions:[edSession]});await hit();await grid('エンディング');await cards();assert.equal(await ev('return document.querySelector("[data-total=edWhiteW]").textContent'),'累計 2')});
    await test('example-7',async()=>{await plus('edWhiteW');await plus('edWhiteW');await minus('edWhiteW');assert.equal((await state()).edRuns[0].counts.edWhiteW,1);await close();await end({next:'有馬ジャッジメントへ（エンディング後）'});await fail();await hit();await grid('エンディング');await cards();await button('前回のEDを直す');await button('1回目のED');await plus('edWhiteW');await button('直した内容を記録');assert.equal((await state()).events.at(-1).type,'edFix');assert.equal((await state()).edRuns[0].counts.edWhiteW,2);await undo();assert.equal((await state()).edRuns[0].counts.edWhiteW,1)});
    await test('ED-fix-discard',async()=>{
      await twoEds();const before=await state();await previousEd();await plus('edWhiteW');await minus('edWhiteW');await plus('edWhiteW');
      assert.equal(await ev('return document.querySelector("[data-count=edWhiteW]").textContent'),'2');
      assert.equal(await ev('return document.querySelector("[data-total=edWhiteW]").textContent'),'累計 2');
      assert.deepEqual(await state(),before);assert.deepEqual(await savedState(),before);await realClick('#shClose');assert.deepEqual(await state(),before);assert.deepEqual(await savedState(),before);
    });
    await test('ED-fix-commit',async()=>{
      await twoEds();const before=await state();await previousEd();await plus('edWhiteW');await button('直した内容を記録');const after=await state(),fix=after.events.at(-1);
      assert.deepEqual(after.edRuns[0].counts,{edWhiteW:2});assert.equal(after.events.length,before.events.length+1);assert.equal(fix.type,'edFix');assert.equal(fix.edId,before.edRuns[0].id);assert.deepEqual(fix.before,before.edRuns[0].counts);assert.deepEqual(fix.after,after.edRuns[0].counts);assert.deepEqual(await savedState(),after);
    });
    await test('ED-fix-undo',async()=>{
      const before=await state(),fix=before.events.at(-1);assert.equal(fix.type,'edFix');await undo();const after=await state();assert.deepEqual(after.edRuns[0].counts,fix.before);assert.equal(after.events.some(e=>e.id===fix.id),false);assert.equal(after.edRuns[0].fixes.includes(fix.id),false);assert.deepEqual(await savedState(),after);
    });
    await test('ED-fix-unchanged',async()=>{
      await twoEds();const before=await state();await previousEd();
      for(const revert of [false,true]){if(revert){await minus('edWhiteW');await plus('edWhiteW');await plus('edRedW');await minus('edRedW')}await button('直した内容を記録');assert.deepEqual(await state(),before);assert.deepEqual(await savedState(),before);assert.equal(await ev('return document.querySelector("#toast").textContent'),'変更はありません')}
      await close();
    });
    await test('ED-note-real-close',async()=>{
      await twoEds();
      for(const fixing of [false,true]){
        if(fixing)await previousEd();else await cards();const index=fixing?0:1,note=fixing?'訂正画面のメモ':'今回のEDメモ';const before=await state();
        await realClick('#shBody textarea');await h.send('Input.insertText',{text:note});await realClick('#shClose');
        assert.equal(await ev('return document.querySelector("#sheet").classList.contains("open")'),false);
        assert.equal((await state()).edRuns[index].note,note);assert.equal((await savedState()).edRuns[index].note,note);assert.deepEqual((await state()).events,before.events);
      }
      await h.open('/empty');await h.open(page);assert.deepEqual((await state()).edRuns.map(r=>r.note),['訂正画面のメモ','今回のEDメモ']);
    });
    await test('example-8',async()=>{await start();await hit();await quit();const s=await ev('return __rec.S.sessions.at(-1)');assert.equal(s.hit.label,'AT');assert.equal(s.events.filter(e=>e.type==='hitEnd').length,0);assert.match(await ev('return __rec.recordSummary(__rec.S.sessions.at(-1)).join("\\n")'),/AT 獲得枚数 —/)});
    await test('bites-tables-and-undo',async()=>{
      for(const [table,stage,n,key] of [['A','3',200,'A'],['超BITES','5',3000,'超'],['E','1',200,'E'],['C','4',500,'C'],['D','5',2000,'D'],['B','2',50,'B'],['極BITES','1',2000,'極']]){
        await start();await hit();await grid('喰種対決');await button('ヤモリ');await button('勝利');await tableButton(table);
        assert.equal(await ev('return !!document.querySelector("[data-field=bites]").getClientRects().length'),false);
        const rewards=await ev('return [...document.querySelectorAll("[data-num-field=bites] > .opts:nth-of-type(4) button")].map(b=>b.textContent)');
        const values={A:['50','100','200','300','500'],B:['50','50','500','500','1000'],C:['100','200','300','500','1000'],D:['100','100','500','1000','2000'],E:['200','300','500','1000','2000'],'超BITES':['300','500','1000','2000','3000'],'極BITES':['2000']};
        assert.deepEqual(rewards,[...values[table],'ENDING']);assert.equal(await ev('return [...document.querySelectorAll("#shBody .lbl")].some(e=>e.textContent==="取れた報酬"&&e.getClientRects().length)'),true);
        await click('[data-num-field=bites] > .opts:nth-of-type(4) button:nth-child('+stage+')');
        if(table==='B'){await ev('document.querySelector("[data-num-field=bites]").scrollIntoView({block:"start"})');await pause(1800);await snapshot('bites-B-390');}
        if(table==='A'){await ev('document.querySelector("[data-num-field=bites]").scrollIntoView({block:"start"})');await pause(1800);await snapshot('bites-A-3-390');}await button('記録する');const e=(await state()).events.at(-1);
        assert.ok((await ev('return document.querySelector("#log").textContent')).includes(e.text));assert.equal(e.bites,n);assert.deepEqual((await savedState()).events.at(-1),e);assert.equal(e.bitesTable,key);assert.equal(e.bitesStage,stage?Number(stage):undefined);assert.deepEqual(Object.keys(e.sel).sort(),['_key_opp','_key_result','opp','result']);assert.match(e.text,/喰種対決：ヤモリ、勝利/);
        assert.ok(e.text.endsWith((key==='超'||key==='極'?key+'BITES':'BITES '+tableLabels[key])+' '+n+'枚'));assert.equal(await ev('return document.querySelector("#sheet").classList.contains("open")'),false);await undo();assert.equal((await state()).events.some(e=>e.extra==='喰種対決'),false);
      }
    });
    await test('bites-v09-labels-and-layout',async()=>{
      for(const w of [360,390]){
        await width(w);await start();await hit();await grid('喰種対決');await button('ヤモリ');await button('勝利');await button('100〜2000');
        const dimensions=await ev(`return [...document.querySelectorAll('[data-num-field=bites] > .opts:nth-child(2) > button')].map(b=>{const r=b.getBoundingClientRect(),s=getComputedStyle(b),range=document.createRange();range.selectNodeContents(b);return {text:b.textContent,x:r.x,y:r.y,height:r.height,width:r.width,scroll:b.scrollWidth,client:b.clientWidth,whiteSpace:s.whiteSpace,font:s.fontSize,textOverflow:s.textOverflow,lines:range.getClientRects().length,on:b.classList.contains('on')}})`);
        assert.deepEqual(dimensions.map(b=>b.text),[...Object.values(tableLabels),'超BITES','極BITES','百足覚醒（隻眼の梟）']);
        for(const b of dimensions.slice(0,7)){assert.equal(b.whiteSpace,'nowrap');assert.equal(b.lines,1);assert.ok(b.scroll<=b.client,JSON.stringify(b));assert.equal(b.height,dimensions[0].height);assert.notEqual(b.textOverflow,'ellipsis')}
        assert.equal(dimensions[0].y,dimensions[2].y);assert.equal(dimensions[3].y,dimensions[5].y);assert.ok(dimensions[3].y>dimensions[0].y);assert.equal(dimensions[3].on,true);
        assert.ok(await ev('return document.querySelector("#shBody").scrollWidth<=document.querySelector("#shBody").clientWidth'));
        fs.writeFileSync(path.join(h.artifacts,'bites-v09-'+w+'-dimensions.json'),JSON.stringify(dimensions,null,2));
        await ev('document.querySelector("[data-num-field=bites]").scrollIntoView({block:"start"})');await pause(1800);await snapshot('bites-v09-'+w);
      }
    });
    await test('bites-required-manual-clear',async()=>{
      await start();await hit();await grid('喰種対決');await button('有馬貴将');await button('勝利');await tableButton('A');const before=await state();await button('記録する');assert.deepEqual(await state(),before);assert.equal(await ev('return document.querySelector("#toast").textContent'),'取れた報酬を選んでください');
      await button('百足覚醒（隻眼の梟）');assert.equal(await ev('return !!document.querySelector("[data-field=bites]").getClientRects().length'),true);await field('bites',1200);await ev('document.querySelector("[data-num-field=bites]").scrollIntoView({block:"start"})');await pause(1800);await snapshot('bites-manual-390');await button('記録する');let e=(await state()).events.at(-1);assert.equal(e.bites,1200);assert.equal(e.bitesTable,'百足覚醒');assert.equal(e.bitesStage,undefined);assert.match(e.text,/百足覚醒（隻眼の梟） 1200枚/);assert.equal((await state()).ticket,true);await undo();assert.equal((await state()).ticket,false);
      for(const table of ['A','百足覚醒（隻眼の梟）']){await grid('喰種対決');await button('ヤモリ');await button('勝利');await tableButton(table);if(table==='A')await button('200');else await field('bites',20);await button('敗北');await button('勝利');await button('記録する');e=(await state()).events.at(-1);for(const k of ['bites','bitesTable','bitesStage'])assert.equal(k in e,false)}
      for(const value of ['',0]){await grid('喰種対決');await button('ヤモリ');await button('勝利');await button('百足覚醒（隻眼の梟）');await field('bites',value);await button('記録する');assert.equal((await state()).events.at(-1).bites,value===''?undefined:0)}
    });
    await test('bites-ending-switch-save-reload',async()=>{
      await width(390);await start();await hit();
      for(const table of ['A','B','C','D','E','超BITES','極BITES']){
        await grid('喰種対決');await button('ヤモリ');await button('勝利');await tableButton(table);await button('ENDING');
        assert.match(await ev('return document.querySelector("[data-num-field=bites]").textContent'),/獲得 —（ENDING）/);
        if(table==='A'){await ev('document.querySelector("[data-num-field=bites]").scrollIntoView({block:"start"})');await pause(1800);await snapshot('bites-ENDING-390');}
        await button('記録する');const e=(await state()).events.at(-1);assert.equal(e.bitesEnding,true);assert.equal('bites' in e,false);assert.equal('bitesStage' in e,false);assert.ok(e.text.endsWith((tableLabels[table]?'BITES '+tableLabels[table]:table)+'・ENDING'));assert.equal(await ev('return __rec.validSession(__rec.S.cur)'),true);
        assert.equal(await ev('return document.querySelector("#sheet").classList.contains("open")'),false);
        const data=await ev('return structuredClone(__rec.S)');await seed(page,data);assert.deepEqual((await state()).events.at(-1),e);await undo();
      }
      await grid('喰種対決');await button('ヤモリ');await button('勝利');await tableButton('A');await button('ENDING');await button('200');await button('記録する');
      assert.equal((await state()).events.at(-1).bites,200);assert.equal('bitesEnding' in (await state()).events.at(-1),false);
    });
    await test('bites-v04-reload-compatible',async()=>{
      await start();await hit();await duel('ヤモリ',200);const data=await ev('return structuredClone(__rec.S)');
      for(const text of ['喰種対決：ヤモリ、勝利　BITES A表・3つ目まで 200枚','喰種対決：ヤモリ、勝利　BITES A表 200枚']){
        Object.assign(data.cur.events.at(-1),{bitesTable:'A',bitesStage:3,text});
        await seed(page,data);assert.deepEqual((await state()).events.at(-1),data.cur.events.at(-1));
        assert.ok((await ev('return document.querySelector("#log").textContent')).includes(text));
        await click('#bHint');await ev('[...document.querySelectorAll("#scHanbetsu summary")].find(n=>n.textContent==="実戦のまとめ").click()');
        assert.match(await ev('return document.querySelector("#scHanbetsu details:last-of-type").textContent'),/ヤモリ 勝ち1／負け0 BITES 200/);await click('#scHanbetsu .hb-back');
        assert.match(await summary(),/ヤモリ 勝ち1／負け0 BITES 200/);assert.equal(await ev('return __rec.validSession(__rec.S.cur)'),true);
      }
    });
    await test('duel-loss-at-end-close-and-two-undos',async()=>{
      await width(390);await start();await hit();const before=await state();await duel('ヤモリ',0,'敗北');
      assert.equal(await ev('return document.querySelector("#shTitle").textContent'),'AT 終了');await pause(1800);await snapshot('loss-at-end-390');
      const loss=await state();assert.equal(loss.events.at(-1).keys.result,'lose');assert.deepEqual(await savedState(),loss);
      await close();assert.deepEqual(await state(),loss);await grid('AT 終了');
      await field('shownGain',1200);await field('cr',50);await field('totalG',600);await button('終了する');
      const ended=await state();assert.equal(ended.mode,'normal');assert.equal(ended.hit,null);
      assert.ok(ended.events.some(e=>e.shownGain===1200&&e.totalG===600&&e.cr===50));
      const restored=c=>({...c,parCount:c.parCount??null,prevStage:c.prevStage??null,money:{...c.money,creditAt:c.money.creditAt??null}});
      await undo();assert.deepEqual(restored(await state()),restored(loss));await undo();assert.deepEqual(restored(await state()),restored(before));
    });
    await test('duel-loss-direct-end-matches-manual',async()=>{
      await start();await hit();await duel('ヤモリ',0,'敗北');const data=await ev('return structuredClone(__rec.S)');
      const finish=async()=>{await button('金木研');await field('shownGain',1200);await field('cr',50);await field('totalG',600);await button('終了する');return state()};
      const direct=await finish();await seed(page,data);await grid('AT 終了');const manual=await finish();
      const stable=v=>Array.isArray(v)?v.map(stable):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([k])=>!['id','op','at','updatedAt','creditAt','afterMark'].includes(k)).map(([k,x])=>[k,stable(x)])):v;
      assert.deepEqual(stable(direct),stable(manual));
    });
    await test('duel-loss-ticket-end-destination',async()=>{
      await start();await hit();await duel('有馬貴将',200);assert.equal((await state()).ticket,true);
      await duel('ヤモリ',0,'敗北');assert.match(await ev('return document.querySelector("#shFoot").textContent'),/有馬ジャッジメントへ/);
    });
    await test('hints-instant-colors',async()=>{
      await start();for(const [menu,label,shot] of [['アイキャッチ','金木研',null],['招待状（規定G数示唆）','1時35分に…','invite-G-390'],['招待状（設定示唆）','存分に楽しもうじゃないか','invite-setting-390'],['ゲーム数前兆','50G 前兆・移行なし',null]]){
        await grid('示唆');await button(menu);assert.equal(await ev('return document.querySelector("#shBody textarea")'),null);
        if(shot){await pause(1800);await snapshot(shot);const colors=await ev('return [...document.querySelectorAll("#shBody .option-color")].map(e=>[e.textContent,getComputedStyle(e).color])');if(menu.includes('規定')){assert.deepEqual(colors.find(x=>x[0]==='1時35分'),['1時35分','rgb(139, 186, 243)']);assert.equal(colors.length,7)}else assert.deepEqual(colors,[['設定4以上濃厚','rgb(139, 186, 243)'],['設定6濃厚','rgb(242, 164, 203)']]);}
        const before=(await state()).events.length;await button(label);assert.equal(await ev('return document.querySelector("#sheet").classList.contains("open")'),false);assert.equal((await state()).events.length,before+1);await undo();assert.equal((await state()).events.length,before);
      }
    });
    await test('menu-defaults-and-selected-colors',async()=>{
      for(const memo of [true,undefined]){
        await start();await ev(memo===true?'__rec.MACHINES.tokyoghoul.extras[0].memo=true':'delete __rec.MACHINES.tokyoghoul.extras[0].memo');
        for(const [menu,label] of [['招待状（規定G数示唆）','1時35分に…'],['招待状（設定示唆）','存分に楽しもうじゃないか']]){
          await grid('示唆');await button(menu);await button(label);assert.equal(await ev('return document.querySelector("#sheet").classList.contains("open")'),true);
          const color=await ev('const b=document.querySelector("#shBody button.on");return [getComputedStyle(b).color,getComputedStyle(b.querySelector(".option-color")).color]');assert.equal(color[0],color[1]);await input('#shBody textarea','互換メモ');await button('記録する');assert.equal((await state()).events.at(-1).note,'互換メモ');await undo();
        }
      }
    });
    await test('bites-legacy-and-import',async()=>{
      await start();await hit();await duel('ヤモリ',200);const data=await ev('return structuredClone(__rec.S)');const e=data.cur.events.at(-1);delete e.bitesTable;delete e.bitesStage;e.text='喰種対決：ヤモリ、勝利　BITES 200枚';await seed(page,data);assert.equal((await state()).events.at(-1).text,e.text);assert.match(await summary(),/ヤモリ 勝ち1／負け0 BITES 200/);assert.equal(await ev('return __rec.validSession(__rec.S.cur)'),true);
      for(const [k,v] of [['bitesTable',1],['bitesStage',0],['bitesStage',6],['bitesStage',1.5],['bitesStage','3'],['bitesEnding',false],['bitesEnding',null],['bitesEnding',1],['bitesEnding','true']]){const bad=structuredClone(data.cur);bad.events.at(-1)[k]=v;assert.equal(await ev('return __rec.validSession('+JSON.stringify(bad)+')'),false)}
    });
    await test('numeric-invalid',async()=>{
      for(const key of ['cr','bites','shownGain','totalG'])for(const value of ['-1','1.5','abc']){
        await start();if(key==='cr'){await grid('当選');await button('AT直撃')}else{await hit();if(key==='bites'){await grid('喰種対決');await button('鯱');await button('勝利');await button('百足覚醒（隻眼の梟）')}else await grid('AT 終了')}
        const before=await state();await field(key,value);await button(key==='cr'?'当選を記録':key==='bites'?'記録する':'終了する');assert.deepEqual(await state(),before);assert.match(await ev('return document.querySelector("#toast").textContent'),/0以上の整数/);
      }
    });
    await test('totalG-monotonic',async()=>{await start();await hit();await grid('AT 終了');await field('totalG',199);const before=await state();await button('終了する');assert.deepEqual(await state(),before);await field('totalG',300);await button('終了する');await hit();await grid('AT 終了');await field('totalG',299);const again=await state();await button('終了する');assert.deepEqual(await state(),again)});
    await test('failure-G',async()=>{
      for(const label of ['レミニセンス','大喰いの利世']){
        await start();await hit(label);const n=(await state()).c3;await grid(label+' 終了');await button('失敗');
        assert.deepEqual(await ev('return [...document.querySelectorAll("#shBody .setup input")].map(i=>i.value)'),['0','0']);
        const hint=await ev('return document.querySelector("#shBody .setup + .hint").textContent');
        assert.equal(hint,'終了後は0から数え直します。すでに回していれば今の数字を入れてください。');assert.doesNotMatch(hint,/CZ後は実6/);
        await input('#shBody .setup input',9);await button('失敗を記録');assert.equal((await state()).realG,9);assert.equal((await state()).c3,n+1);
      }
    });
    await test('failure-G-arima',async()=>{
      await start();await hit();await duel('有馬貴将');await end({next:'有馬ジャッジメントへ（有馬勝利）'});
      await grid('有馬ジャッジメント 終了');await button('失敗');
      assert.deepEqual(await ev('return [...document.querySelectorAll("#shBody .setup input")].map(i=>i.value)'),['6','0']);
      assert.match(await ev('return document.querySelector("#shBody .setup + .hint").textContent'),/^ジャッジメント後は実6／液晶0が基本です。/);
    });
    await test('ticket-match',async()=>{await start();await hit();await duel('鯱');assert.equal((await state()).ticket,false);await duel('有馬貴将');assert.equal((await state()).ticket,true);await grid('AT 終了');assert.match(await ev('return document.querySelector("#shFoot").textContent'),/有馬ジャッジメントへ（有馬勝利）/)});
    await test('ED-cards-presentation-360-390',async()=>{
      for(const w of [360,390]){
        await width(w);await start();await hit();await grid('エンディング');await cards();
        const rows=await ev(`return __rec.MACHINES.tokyoghoul.edCards.cats.map(o=>{
          const box=document.querySelector('[data-count="'+o.k+'"]').closest('.ed-tile'),title=box.querySelector('.ed-tile-title'),names=box.querySelector('.ed-tile-names'),style=getComputedStyle(title);
          return {key:o.k,tone:o.tone,classes:box.className,border:getComputedStyle(box).borderTopWidth,label:title.textContent,font:parseFloat(style.fontSize),weight:Number(style.fontWeight),count:box.querySelector('[data-count]').textContent,names:names?.textContent||null,expectedNames:o.names||null,details:box.querySelectorAll('details,summary').length,buttons:[...box.querySelectorAll('button')].map(e=>{const r=e.getBoundingClientRect();return [r.width,r.height,e.getAttribute('aria-label')]}),text:[title,...(names?[names]:[])].map(e=>{const c=getComputedStyle(e);return {overflow:c.textOverflow,overflowY:c.overflowY,whiteSpace:c.whiteSpace,width:e.clientWidth,scroll:e.scrollWidth,height:e.clientHeight,scrollHeight:e.scrollHeight}})}});`);

        assert.equal(rows.length,14);assert.deepEqual(rows.map(r=>r.tone),['white','white','blue','blue','red','red','bronze','bronze','bronze','bronze','silver','gold','gold','rainbow']);
        for(const r of rows){assert.ok(r.classes.includes('ed-tile-'+r.tone));assert.equal(r.border,'1px');assert.ok(r.font>=20&&r.font<=22&&r.weight>=700);assert.equal(r.names,r.expectedNames);assert.equal(r.count,'0');assert.equal(r.details,0);for(const [bw,bh,label] of r.buttons){assert.equal(bw,44);assert.equal(bh,44);assert.ok(label.startsWith(r.label))}for(const t of r.text){assert.notEqual(t.overflow,'ellipsis');assert.notEqual(t.whiteSpace,'nowrap');assert.equal(t.overflowY,"visible");assert.ok(t.scroll<=t.width,JSON.stringify({label:r.label,...t}))}}
        assert.equal(rows[0].names,'金木・霧嶋・笛口・永近・西尾・月山');
        assert.equal(await ev('return document.querySelector("#shBody").textContent.includes("キャラ名")'),false);
        assert.equal(await ev('return document.querySelector("#shBody").scrollWidth<=document.querySelector("#shBody").clientWidth&&document.documentElement.scrollWidth<=innerWidth'),true);
        fs.writeFileSync(path.join(h.artifacts,'ed-cards-'+w+'-metrics.json'),JSON.stringify(rows,null,2));
        await pause(1800);
        for(const [position,fraction] of [['top',0],['middle',0.5],['bottom',1]]){await ev('const b=document.querySelector("#shBody");b.scrollTop=(b.scrollHeight-b.clientHeight)*'+fraction);await snapshot('ed-cards-'+w+'-'+position)}
      }
    });
    await test('ED-names-unbroken-360-390',async()=>{
      const expected=[['金木','霧嶋','笛口','永近','西尾','月山'],['芳村','四方','ウタ','イトリ','古間','入見'],['金木','霧嶋','笛口','ナキ','西尾','月山'],['亜門','篠原','滝澤','真戸（暁・呉緒）','丸手'],['金木','霧嶋（董香）','ヤモリ','霧嶋（絢都）'],['鯱','亜門','篠原','鈴屋']];
      for(const w of [360,390]){
        await width(w);await start();await hit();await grid('エンディング');await cards();
        const rows=await ev(`return [...document.querySelectorAll('.ed-tile-names')].map(row=>({text:row.textContent,width:row.clientWidth,scroll:row.scrollWidth,names:[...row.querySelectorAll('.ed-tile-name')].map(token=>{const text=token.querySelector('.ed-tile-name-text'),range=document.createRange();range.selectNodeContents(text);const rects=[...range.getClientRects()];return {text:text.textContent,lines:new Set(rects.map(r=>r.top)).size,nowrap:getComputedStyle(token).whiteSpace,width:token.clientWidth,scroll:token.scrollWidth,left:token.getBoundingClientRect().left,right:token.getBoundingClientRect().right}})}));`);
        assert.deepEqual(rows.map(r=>r.names.map(n=>n.text)),expected);
        rows.forEach((r,i)=>{assert.equal(r.text,expected[i].join('・'));assert.ok(r.scroll<=r.width);for(const n of r.names){assert.equal(n.lines,1,JSON.stringify({w,...n}));assert.equal(n.nowrap,'nowrap');assert.ok(n.scroll<=n.width);assert.ok(n.left>=0&&n.right<=w)}});
        assert.equal(rows[3].text,'亜門・篠原・滝澤・真戸（暁・呉緒）・丸手');
        assert.equal(await ev('return document.querySelector("#shBody").scrollWidth<=document.querySelector("#shBody").clientWidth&&document.documentElement.scrollWidth<=innerWidth'),true);
        fs.writeFileSync(path.join(h.artifacts,'ed-names-'+w+'-metrics.json'),JSON.stringify(rows,null,2));
        await ev('document.querySelector("#shBody").scrollTop=0');await snapshot('ed-names-'+w+'-top');
      }
    });
    await test('ED-names-oversized-fallback',async()=>{
      await width(360);await start();await hit();await grid('エンディング');
      const original=await ev('return __rec.MACHINES.tokyoghoul.edCards.cats[0].names');
      try{
        await ev('__rec.MACHINES.tokyoghoul.edCards.cats[0].names="長い名前".repeat(30)+"・金木"');await cards();
        const measured=await ev('const row=document.querySelector(".ed-tile-names"),text=row.querySelector(".ed-tile-name-text"),range=document.createRange();range.selectNodeContents(text);return {lines:new Set([...range.getClientRects()].map(r=>r.top)).size,width:row.clientWidth,scroll:row.scrollWidth,sheetWidth:document.querySelector("#shBody").clientWidth,sheetScroll:document.querySelector("#shBody").scrollWidth,pageScroll:document.documentElement.scrollWidth}');
        assert.ok(measured.lines>1);assert.ok(measured.scroll<=measured.width);assert.ok(measured.sheetScroll<=measured.sheetWidth);assert.ok(measured.pageScroll<=360);
      }finally{await ev('__rec.MACHINES.tokyoghoul.edCards.cats[0].names='+JSON.stringify(original));await close()}
    });
    await test('ED-cards-reload-and-correction-style',async()=>{
      await start();await hit();await grid('エンディング');await cards();for(let i=0;i<3;i++)await realClick('[data-ed-plus="edWhiteW"]');await realClick('[data-ed-minus="edWhiteW"]');
      const check=async()=>assert.deepEqual(await ev('return [document.querySelector("[data-count=edWhiteW]").textContent,document.querySelector("[data-total=edWhiteW]").textContent]'),['2','累計 2']);
      await check();await close();await cards();await check();await close();await h.open('/empty');await h.open(page);await cards();await check();await close();
      await end({next:'有馬ジャッジメントへ（エンディング後）'});await fail();await hit();await grid('エンディング');await cards();assert.equal(await ev('return document.querySelector("[data-count=edWhiteW]").textContent'),'0');await close();
      await previousEd();assert.equal(await ev('return document.querySelectorAll(".ed-tile").length'),14);assert.equal(await ev('return document.querySelectorAll("#shBody details").length'),0);await close();
    });
    await test('ED-counts',async()=>{await start();await hit();await grid('エンディング');await snapshot('ed-390');await cards();await minus('edWhiteW');assert.equal((await state()).edRuns[0].counts.edWhiteW||0,0);for(let i=0;i<3;i++)await plus('edWhiteW');await minus('edWhiteW');await input('#shBody textarea','EDメモ');const n=(await state()).events.length;await close();await cards();assert.equal((await state()).edRuns[0].counts.edWhiteW,2);assert.equal((await state()).events.length,n);await snapshot('ed-cards-390');await close();await end({next:'有馬ジャッジメントへ（エンディング後）'});assert.match((await state()).events.find(e=>e.type==='edSum').text,/計2枚/);await fail();await hit();await grid('エンディング');await cards();assert.equal(await ev('return document.querySelector("[data-count=edWhiteW]").textContent'),'0');assert.equal(await ev('return document.querySelector("[data-total=edWhiteW]").textContent'),'累計 2')});
    await test('ED-scope',async()=>{for(const [opts,want] of [[{},2],[{dai:'124'},0],[{shop:'別店'},0],[{dai:''},0]]){await start({sessions:[edSession],...opts});assert.equal(await ev('return __rec.edTotals(__rec.S.cur).edWhiteW||0'),want)}const other=structuredClone(edSession);other.startAt='2020-01-01T00:00:00Z';await start({sessions:[other]});assert.equal(await ev('return __rec.edTotals(__rec.S.cur).edWhiteW||0'),0)});
    await test('undo-table',async()=>{
      await start();await grid('示唆');await button('アイキャッチ');await button('霧嶋董香（喰種化）');assert.equal((await state()).events.at(-1).note,undefined);assert.equal(await ev('return document.querySelector("#sheet").classList.contains("open")'),false);await undo();assert.equal((await state()).events.length,0);
      await hit('レミニセンス');await undo();assert.equal((await state()).mode,'normal');await hit('レミニセンス');let before=await state();await success(240);await undo();assert.deepEqual((await state()).hit,before.hit);assert.deepEqual((await state()).events,before.events);
      await fail();await undo();assert.deepEqual((await state()).hit,before.hit);assert.equal((await state()).c3,before.c3);
      await start();await hit('エピソードボーナス');before=await state();await end({next:'ATへ（EP後）',cr:200});await undo();assert.deepEqual((await state()).hit,before.hit);
      await start();await hit();await duel('有馬貴将');await undo();assert.equal((await state()).ticket,false);
      await grid('エンディング');await cards();await plus('edWhiteW');await close();await ev('window.__answer=false');await undo();assert.equal((await state()).edRuns.length,1);await ev('window.__answer=true');await undo();assert.equal((await state()).edRuns.length,0);assert.match(await ev('return __confirms.at(-1)'),/EDカード1枚も消えます/);
      await grid('エンディング');await cards();await plus('edWhiteW');await close();await end({next:'有馬ジャッジメントへ（エンディング後）'});await undo();assert.equal((await state()).hit.phase,'ed');assert.equal((await state()).edRuns[0].counts.edWhiteW,1);assert.equal((await state()).events.filter(e=>e.type==='edSum').length,0);
      await end({next:'有馬ジャッジメントへ（エンディング後）'});before=await state();await success(100);await undo();assert.deepEqual((await state()).hit,before.hit);await fail();await undo();assert.equal((await state()).nextMark,null);assert.deepEqual((await state()).hit,before.hit);
      await success(100);before=await state();await end({next:'ATへ（死神後）'});await undo();assert.deepEqual((await state()).hit,before.hit);
    });
    await test('envelope',async()=>{const e=await ev('return __rec.toEnvelope(__rec.S.cur)');assert.equal(e.schema,'slot-session');assert.equal(e.schemaVer,2);assert.equal(e.payload.logs.filter(l=>l.text.startsWith('まとめ　')).length,1)});
    await test('JSON-roundtrip',async()=>{
      await start();await hit();await grid('エンディング');await cards();await plus('edWhiteW');await close();await quit();await click('#nExpJson');const exported=await ev('return JSON.parse(document.querySelector("#shBody textarea").value)');const original=exported.sessions.at(-1);
      await seed(page);await ev('__rec.showNote()');await click('#nImpOpen');await input('#shBody textarea',JSON.stringify(exported));await button('取り込む');assert.deepEqual(await ev('return __rec.S.sessions[0]'),original);
      const bad=structuredClone(original);bad.id+='bad';bad.edRuns[0].counts.edWhiteW=-1;await click('#nImpOpen');await input('#shBody textarea',JSON.stringify({sessions:[bad]}));await button('取り込む');assert.equal(await ev('return __rec.S.sessions.length'),1);
    });
    await test('layout-390-360',async()=>{
      for(const w of [390,360])for(const screen of ['menu','end','cards']){
        await width(w);await start();if(screen==='menu')await grid('示唆');else{await hit();if(screen==='end')await grid('AT 終了');else{await grid('エンディング');await cards()}}
        await pause(150);const dims=await ev(`return {width:innerWidth,scroll:document.documentElement.scrollWidth,body:document.querySelector('#shBody').scrollWidth,client:document.querySelector('#shBody').clientWidth,buttons:[...document.querySelectorAll('#sheet button')].filter(b=>b.getClientRects().length).map(b=>({label:b.textContent,height:b.getBoundingClientRect().height}))}`);
        fs.writeFileSync(path.join(h.artifacts,screen+'-'+w+'-dimensions.json'),JSON.stringify(dims,null,2));assert.equal(dims.width,w);assert.ok(dims.scroll<=w);assert.ok(dims.body<=dims.client);assert.ok(dims.buttons.every(b=>b.height>=44),JSON.stringify(dims.buttons.filter(b=>b.height<44)));
        if(screen==='cards')assert.deepEqual(await ev('const r=document.querySelector("#sheet .pane").getBoundingClientRect();return [r.top,r.bottom,innerHeight]'),[0,844,844]);
        await snapshot(screen+'-'+w);if(w===390&&screen==='menu')await snapshot('suggestions-390');
      }
    });
    await test('keys-notes-primary-data',async()=>{
      await start();const money=(await state()).money;await grid('当選');await button('AT直撃');await field('cr',0);await input('#shBody textarea','当選メモ');await button('当選を記録');
      assert.equal((await state()).events.at(-1).cr,0);assert.equal((await state()).events.at(-1).note,'当選メモ');assert.doesNotMatch((await state()).events.at(-1).text,/当選メモ/);
      await grid('喰種対決');await button('有馬貴将');await button('勝利');await button('百足覚醒（隻眼の梟）');await field('bites',300);await button('敗北');assert.equal(await ev('return document.querySelector("[data-field=bites]").value'),'');await button('記録する');assert.equal((await state()).ticket,false);assert.equal((await state()).events.at(-1).keys.result,'lose');assert.equal('bites' in (await state()).events.at(-1),false);
      await grid('AT 終了');await button('銀');await button('銀');await input('#shBody textarea','終了メモ');await field('cr',0);await button('終了する');const e=(await state()).events.at(-1);assert.equal(e.keys,undefined);assert.equal(e.note,'終了メモ');assert.equal(e.shownGain,null);assert.equal(e.totalG,null);assert.deepEqual((await state()).money,{...money,credit:0,creditAt:e.at});assert.equal((await state()).events.some(e=>e.type==='medal'),false);
      await hit('レミニセンス',0);await grid('レミニセンス 終了');await button('成功');await input('#shBody textarea','成功メモ');await button('成功を記録');assert.equal((await state()).events.at(-2).note,'成功メモ');assert.equal((await state()).events.at(-2).cr,null);
      await grid('エンディング');await cards();await plus('edWhiteW');await input('#shBody textarea','保存メモ');await close();await grid('メモ');await input('#shBody textarea','別操作');await button('記録する');await cards();await plus('edWhiteW');await close();await undo();assert.equal((await state()).edRuns[0].counts.edWhiteW,2);
      await h.open('/empty');await h.open(page);assert.equal((await state()).edRuns[0].counts.edWhiteW,2);assert.equal((await state()).edRuns[0].note,'保存メモ');
      await click('#bHint');await ev('[...document.querySelectorAll("#scHanbetsu summary")].find(n=>n.textContent==="実戦のまとめ").click()');assert.match(await ev('return document.querySelector("#scHanbetsu details:last-of-type").textContent'),/その日のその台/);
    });
    await test('definition-and-import-types',async()=>{
      const d=await ev('return __rec.MACHINES.tokyoghoul');assert.deepEqual(d.extras[0].items.map(x=>x.groups[0].options.length),[10,9,7,14]);assert.equal(d.edCards.cats.length,14);assert.equal(d.checker,undefined);
      const original=await state();assert.equal(await ev(`return __rec.validSession(${JSON.stringify(original)})`),true);
      for(const key of ['cr','bites','shownGain','totalG'])for(const value of [-1,1.5,'abc']){const bad=structuredClone(original);bad.events[0][key]=value;assert.equal(await ev(`return __rec.validSession(${JSON.stringify(bad)})`),false)}
      const future=structuredClone(original);future.future={value:1};future.events[0].future='kept';assert.equal(await ev(`return __rec.validSession(${JSON.stringify(future)})`),true);
    });
    await test('build-and-storage-isolation',async()=>{
      assert.match(built,/^<!DOCTYPE html>\n<!-- tg-test: built from feature\/rec-tokyoghoul 8d041ce -->/);assert.match(built,/noindex/);assert.doesNotMatch(built,/"slot-tools-rec"/);assert.throws(()=>buildTestPage(source.replace('const KEY="slot-tools-rec";',''), '8d041ce'));assert.throws(()=>buildTestPage(source,'bad'));
      await ev('localStorage.setItem("slot-tools-rec",JSON.stringify({sessions:[{id:"production",events:[{text:"keep"}]}]}))');const old=await ev('return localStorage.getItem("slot-tools-rec")');await start();await hit();await grid('エンディング');await cards();await plus('edWhiteW');assert.equal(await ev('return localStorage.getItem("slot-tools-rec")'),old);
    });
  }finally{fs.writeFileSync(path.join(h.artifacts,'results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify({pass:results.filter(r=>r.ok).length,fail:results.filter(r=>!r.ok).length,artifacts:h.artifacts}));await h.close()}
  if(results.some(r=>!r.ok))process.exitCode=1;
}
if(process.argv[1]===fileURLToPath(import.meta.url))await main();
