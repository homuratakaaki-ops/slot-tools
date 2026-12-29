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
 {id:'twin2',tab:2,sample:{bb:{cherry:2},mb:{weak:1},trophies:{gold:1},future:'keep'},expect:['66G到達でARTストック5個以上濃厚','当選ゲームの直前までの消化G数を次回のエンジェルチャンスに引き継ぎ','10G目に当選した場合は9G','ボーナス入賞待ちのG数は除く','BB中にすべてベルが成立した場合はARTストック3個以上濃厚','設定別の出現率は未公表']}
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
   await page.locator('button[data-ref="3"]').click();
   await page.locator('summary').filter({hasText:'チャンスとチャレンジの見分け方'}).click();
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
   const guide=page.locator('main');
   for(const t of ['66G到達時のARTストック5個以上濃厚','消化G数引き継ぎ（当選ゲームと入賞待ちを除く。10G目で当選なら9G）','BB中オールベル時のARTストック3個以上濃厚'])assert.ok(await guide.getByText(t,{exact:false}).isVisible());
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,c.id+' guide '+width);
   assert.deepEqual(errors,[]);
   pass++;console.log('PASS',c.id,'guide',width);
   await ctx.close();
  }
 }
 console.log('PASS '+pass+' page/width cases');
}finally{await browser.close();server.close();}
