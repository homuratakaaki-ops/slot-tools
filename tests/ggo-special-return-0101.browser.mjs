// Localhost only, no analytics/ad/third-party requests.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--no-sandbox']});
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp'};
const server=http.createServer((req,res)=>{
 const file=path.resolve(root,'.'+new URL(req.url,'http://local').pathname);
 if(!file.startsWith(root+path.sep)){res.writeHead(404);return res.end();}
 try{res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');res.end(readFileSync(file));}
 catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const key='ggo-checker-v1',sample=JSON.stringify({schemaVersion:2,gameLog:[123,456],counts:{bonus:3,sj:1},cardTeam:{z:2},future:{keep:true}});
let pass=0;
try{
 for(const width of [320,360,390,412,1280]){
  const ctx=await browser.newContext({viewport:{width,height:850},deviceScaleFactor:1,isMobile:width<500,hasTouch:width<500});
  await ctx.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
  await ctx.addInitScript(({key,sample})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,sample);window.__er=[];addEventListener('unhandledrejection',e=>window.__er.push(String(e.reason)));},{key,sample});
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/ggo-checker.html');
  await page.locator('#nav [data-p="2"]').waitFor();
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),sample);
  const tpl=await page.evaluate(()=>window.__checkerApp.tplText());
  await page.locator('#nav [data-p="2"]').click();
  await page.locator('button[data-ref="1"]').click();
  const panel=page.locator('details').filter({has:page.locator('summary',{hasText:'特殊引き戻しゾーン移行率（ST終了時）'})});
  await panel.locator('summary').click();
  assert.deepEqual(await panel.locator('tbody td').allTextContents(),['2.0%','2.3%','2.7%','3.1%','4.3%','5.1%']);
  assert.ok(await panel.getByText('CZ成功回数だけで移行率は分かりません',{exact:false}).isVisible());
  assert.ok(await panel.getByRole('link',{name:/No.14/}).isVisible());
  await page.locator('button[data-ref="3"]').click();
  assert.ok(await page.getByText('最大59G',{exact:false}).isVisible());
  const m=await page.evaluate(()=>{const main=document.getElementById('main');return {doc:document.documentElement.scrollWidth-innerWidth,main:main.scrollWidth-main.clientWidth,overflow:[...document.querySelectorAll('#main table,#main input,#main button,#main summary')].filter(e=>e.getClientRects().length&&(e.getBoundingClientRect().right>innerWidth+1||e.getBoundingClientRect().left< -1)&&!e.closest('details:not([open])')).map(e=>e.textContent.slice(0,45)),errors:window.__er}});
  assert.deepEqual(m,{doc:0,main:0,overflow:[],errors:[]},String(width));
  assert.deepEqual(errors,[]);
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),sample);
  assert.equal(await page.evaluate(()=>window.__checkerApp.tplText()),tpl);
  await page.reload();
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),sample);
  assert.equal(await page.evaluate(()=>window.__checkerApp.tplText()),tpl);
  pass++;console.log('PASS checker',width);
  await page.goto(origin+'/ggo-guide.html');
  assert.ok(await page.locator('main').getByText('特殊引き戻しゾーン移行率（ST終了時）',{exact:true}).isVisible());
  assert.ok(await page.locator('main').getByText('最大59G',{exact:false}).isVisible());
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
  assert.deepEqual(errors,[]);
  pass++;console.log('PASS guide',width);
  await ctx.close();
 }
 console.log('PASS '+pass+' page/width cases');
}finally{await browser.close();server.close();}
