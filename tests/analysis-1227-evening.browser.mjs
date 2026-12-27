// Isolated localhost; no analytics, ads or other external requests.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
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
 {id:'mahoako',tab:3,sample:{counts:{atOther:3,cz:4},czType:{tm:3,pa:1},startGames:100,currentGames:1200,future:'keep'},expect:['百合メーターMAX時｜通常時','百合メーターMAX時｜AT中に一度もMAXなし・AT終了後初回','百合メーターMAX時｜AT中（全設定共通）','非当選 38.28% ／ CZ 51.95% ／ AT 9.77%','前の当選権利の持ち越しではありません']},
 {id:'basilisk4',tab:2,sample:{nanaEnd:{pair:2},plate:{copper:1},normalPlays:300,future:'keep'},expect:['BT開始画面｜ループストック率','25・50・66・80%のいずれも可能','50%以上濃厚','80%濃厚','設定別の振り分けは未公表']},
 {id:'assaultlily',tab:2,sample:{cz:{riri:3},trophy:{gold:1},gameLog:[300,400],future:'keep'},expect:['白7揃い時｜リフレインモード当選率','滞在中かつ有利区間リセットなしなら維持','ソメイヨシノステージへの移行（高設定ほど優遇・設定別移行率は未公表）']}
];
let pass=0;
try{
 for(const width of [320,360,390,412,1280]){
  for(const c of cases){
   const key=c.id+'-checker-v1',sample=JSON.stringify(c.sample);
   const ctx=await browser.newContext({viewport:{width,height:850},deviceScaleFactor:1,isMobile:width<500,hasTouch:width<500});
   await ctx.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
   await ctx.addInitScript(({key,sample})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,sample);window.__er=[];addEventListener('unhandledrejection',e=>window.__er.push(String(e.reason)));},{key,sample});
   const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(origin+'/'+c.id+'-checker.html');
   await page.locator('#nav [data-p="'+c.tab+'"]').waitFor();
   const before=await page.evaluate(k=>localStorage.getItem(k),key);
   assert.equal(before,sample);
   const beforeTpl=await page.evaluate(()=>window.__checkerApp.tplText());
   await page.locator('#nav [data-p="'+c.tab+'"]').click();
   await page.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));
   for(const t of c.expect)assert.ok(await page.locator('#main').getByText(t,{exact:false}).last().isVisible(),c.id+' '+t);
   const m=await page.evaluate(()=>{
    const main=document.getElementById('main');
    const overflow=[...document.querySelectorAll('#main table,#main input,#main button,#main summary')].filter(e=>e.getClientRects().length&&(e.getBoundingClientRect().right>innerWidth+1||e.getBoundingClientRect().left< -1)&&!e.closest('details:not([open])')).map(e=>e.textContent.slice(0,45));
    return {doc:document.documentElement.scrollWidth-innerWidth,main:main.scrollWidth-main.clientWidth,overflow,errors:window.__er};
   });
   assert.deepEqual(m,{doc:0,main:0,overflow:[],errors:[]},c.id+' '+width);
   assert.deepEqual(errors,[]);
   assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),before);
   assert.equal(await page.evaluate(()=>window.__checkerApp.tplText()),beforeTpl);
   await page.reload();
   assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),before);
   assert.equal(await page.evaluate(()=>window.__checkerApp.tplText()),beforeTpl);
   pass++;console.log('PASS',c.id,'reference',width);
   await page.goto(origin+'/'+c.id+'-guide.html');
   await page.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,c.id+' guide '+width);
   assert.deepEqual(errors,[]);
   pass++;console.log('PASS',c.id,'guide',width);
   await ctx.close();
  }
 }
 console.log('PASS '+pass+' page/width cases');
}finally{await browser.close();server.close();}
