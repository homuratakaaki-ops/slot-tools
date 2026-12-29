// Isolated synthetic data only; prohibit external requests.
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
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp'};
const server=http.createServer((req,res)=>{const f=path.resolve(root,'.'+new URL(req.url,'http://local').pathname);if(!f.startsWith(root+path.sep)){res.writeHead(404);return res.end();}try{res.setHeader('Content-Type',types[path.extname(f)]||'application/octet-stream');res.end(readFileSync(f));}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port,key='godzieva2-checker-v1';
const sample=JSON.stringify({endScreen:{shinji:4,rei:3,mari:2,asuka:1,mothra:1,xrei:1,reiBg:1,godzillaShogoki:1,allStars:1,kaworu:1},future:'keep'});
let pass=0;
const layout=async p=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),await p.evaluate(()=>innerWidth));
try{for(const width of [320,360,390,412,1280]){
 const ctx=await browser.newContext({viewport:{width,height:850},deviceScaleFactor:1,isMobile:width<500,hasTouch:width<500});
 await ctx.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());await ctx.addInitScript(({key,sample})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,sample);},{key,sample});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(origin+'/godzieva2-checker.html');await p.locator('#nav [data-p="1"]').click();await p.evaluate(()=>document.querySelectorAll('details.trio-fold').forEach(d=>d.open=true));
 const cmp=p.locator('[data-end-compare]');await cmp.waitFor();for(const t of ['計10回','シンジ 40.0%','レイ 30.0%','マリ 20.0%','アスカ 10.0%'])assert.ok((await cmp.innerText()).includes(t),t);
 await p.locator('[data-c="endScreen.mothra"] .plus').click();assert.ok((await cmp.innerText()).includes('計10回'));await p.locator('#undoBtn').click();await p.locator('[data-c="endScreen.shinji"] .plus').click();assert.ok((await cmp.innerText()).includes('計11回'));await p.locator('#undoBtn').click();assert.ok((await cmp.innerText()).includes('計10回'));await layout(p);
 const after=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert.equal(after.endScreen.shinji,4);assert.equal(after.endScreen.mothra,1);assert.equal(after.future,'keep');
 await p.reload();await p.locator('#nav [data-p="1"]').click();await p.evaluate(()=>document.querySelectorAll('details.trio-fold').forEach(d=>d.open=true));assert.ok((await cmp.innerText()).includes('計10回'));
 await p.locator('#nav [data-p="2"]').click();await p.locator('button[data-ref="1"]').click();const summary=p.locator('summary').filter({hasText:'終了画面の設定別出現割合（4種類のみ）'});await summary.click();assert.ok(await summary.locator('..').getByText('58%',{exact:true}).isVisible());await layout(p);assert.deepEqual(errors,[]);
 await p.goto(origin+'/godzieva2-guide.html');assert.ok(await p.getByText('終了画面の設定別出現割合（4種類のみ）',{exact:true}).isVisible());await layout(p);await ctx.close();pass++;console.log('PASS',width);
}}finally{await browser.close();await new Promise(r=>server.close(r));}console.log(`${pass}/5 widths`);
