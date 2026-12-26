// CHROME_PATH=/path/to/chrome PLAYWRIGHT_MODULE=/path/to/playwright node tests/analysis-1225-evening.browser.mjs
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import M from '../js/banchobd-v05-model.mjs';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--no-sandbox']});
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.png':'image/png','.webp':'image/webp','.css':'text/css; charset=utf-8'};
const server=http.createServer((req,res)=>{
 const f=path.resolve(root,'.'+new URL(req.url,'http://local').pathname);
 if(!f.startsWith(root+path.sep)){res.writeHead(404);return res.end();}
 try{res.setHeader('Content-Type',types[path.extname(f)]||'application/octet-stream');res.end(readFileSync(f));}
 catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const cases=[
 {id:'banchobd',tab:'#tab-reference',key:'banchobd-checker',sample:M.encode([{id:1,form:{...M.fresh(),event:'at',normalG:'999'},createdAt:'2026-12-25T12:00:00.000Z'}],null),expect:['舞衣のAT終了画面｜設定別出現率','謎番番ゾーン｜リプレイ契機','設定5確定ではありません']},
 {id:'banchobd-simple',tab:'#nav [data-p="2"]',key:'banchobd-simple-checker-v1',sample:JSON.stringify({screen:{maiBotan:2},voice:{copanda:1},gameStart:1,gameEnd:101,gameStartSet:1,gameEndSet:1}),expect:['舞衣と牡丹のAT終了画面は設定5で10%、設定1〜4・6で各1%','謎番番ゾーン｜リプレイ契機']},
 {id:'assaultlily',tab:'#nav [data-p="2"]',key:'assaultlily-checker-v1',sample:JSON.stringify({cz:{riri:3},trophy:{gold:1},gameLog:[300,400],future:'keep'}),expect:['白7揃い時｜リフレインモード当選率','通常時の500pt｜ランプ・ミニキャラ','73.7%','ソメイヨシノステージへの移行（高設定ほど優遇・設定別移行率は未公表）','約70%は移行した後の期待度で、移行率とは別です']},
 {id:'mahoako',tab:'#nav [data-p="3"]',key:'mahoako-checker-v1',sample:JSON.stringify({counts:{atOther:3,cz:4},czType:{tm:3,pa:1},startGames:100,currentGames:1200,future:'keep'}),expect:['上位CZへの昇格抽選は行いません','ストック当選率は未公表']}
];
let pass=0;
try{
 for(const width of [320,360,390,412,1280]){
  for(const c of cases){
   const ctx=await browser.newContext({viewport:{width,height:850},deviceScaleFactor:1,isMobile:width<500,hasTouch:width<500});
   await ctx.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
   await ctx.addInitScript(({key,sample})=>{
    if(localStorage.getItem(key)===null)localStorage.setItem(key,sample);
    window.__er=[];addEventListener('unhandledrejection',e=>window.__er.push(String(e.reason)));
   },c);
   const page=await ctx.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
   await page.goto(origin+'/'+c.id+'-checker.html');
   await page.locator(c.tab).waitFor();
   const before=await page.evaluate(k=>localStorage.getItem(k),c.key);
   assert.ok(before,c.id);
   await page.locator(c.tab).click();
   await page.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));
   for(const t of c.expect)assert.ok(await page.getByText(t,{exact:false}).first().isVisible(),c.id+' '+t);
   if(c.id==='assaultlily'){
    const panel=page.locator('details').filter({has:page.getByText('通常時の500pt｜ランプ・ミニキャラ',{exact:true})});
    const rates=await panel.locator('table').last().locator('tbody tr').allTextContents();
    assert.equal(rates.length,6);
    assert.ok(rates[0].includes('32.6%42.7%65.7%'));
    assert.ok(rates[5].includes('40.5%50.7%73.7%'));
   }
   if(c.id==='banchobd'){
    const panel=page.locator('details').filter({has:page.getByText('舞衣のAT終了画面｜設定別出現率',{exact:true})});
    assert.deepEqual(await panel.locator('tbody tr td').allTextContents(),['1%','1%','1%','1%','10%','1%']);
   }
   const m=await page.evaluate(()=>{
    const main=document.getElementById('main');const overflow=[...document.querySelectorAll('table, input, button, summary')].filter(e=>e.getClientRects().length && (e.getBoundingClientRect().right>innerWidth+1 || e.getBoundingClientRect().left< -1)&&!e.closest('details:not([open])'));
    const numberWrapping=[...document.querySelectorAll('td')].filter(e=>e.getClientRects().length && /^\d+(\.\d+)?%$/.test(e.textContent.trim())).filter(e=>{const r=document.createRange();r.selectNodeContents(e);return r.getClientRects().length>1;}).map(e=>e.textContent);
    return {doc:document.documentElement.scrollWidth-innerWidth,main:main?main.scrollWidth-main.clientWidth:0,overflow:overflow.map(e=>e.textContent.slice(0,30)),numberWrapping,errors:window.__er};
   });
   // Existing simple checker fold title is measured outside the viewport at smartphone widths;
   // confirmed in the unchanged 6b421ce baseline with the same browser harness. No additional overflow allowed.
   if(c.id==='banchobd-simple'&&width<500)assert.ok(m.overflow.every(x=>x==='番番ゾーン終了ボイス（設定示唆のみ）'),JSON.stringify(m));
   else assert.deepEqual(m.overflow,[],JSON.stringify(m));
   assert.deepEqual({...m,overflow:[]},{doc:0,main:0,overflow:[],numberWrapping:[],errors:[]},c.id+' '+width);
   assert.deepEqual(errors,[]);
   assert.equal(await page.evaluate(k=>localStorage.getItem(k),c.key),before,'reference navigation changed storage');
   await page.reload();assert.equal(await page.evaluate(k=>localStorage.getItem(k),c.key),before,'reload changed storage');
   pass++;console.log('PASS',c.id,width);
   await ctx.close();
  }
  for(const id of ['banchobd','assaultlily','mahoako']){
   const ctx=await browser.newContext({viewport:{width,height:850},deviceScaleFactor:1,isMobile:width<500});
   await ctx.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
   const page=await ctx.newPage();await page.goto(origin+'/'+id+'-guide.html');
   await page.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,id+' guide '+width);
   pass++;console.log('PASS',id,'guide',width);
   await ctx.close();
  }
 }
 console.log('PASS '+pass+' page/width cases');
}finally{await browser.close();server.close();}
