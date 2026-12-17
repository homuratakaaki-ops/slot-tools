// Browser acceptance uses real import / note / history buttons, never render() calls.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {createRequire} from 'node:module';
import '../js/rec-sync-projection.js';
import {root,html,session,date,realFunctions,actualDefinitions} from './rec-sync-support.mjs';
const require=createRequire(import.meta.url);
const {chromium}=require('playwright');
const artifacts=path.resolve(process.env.CHECKER_ARTIFACTS||path.join(root,'../b295-artifacts'));

test('real rec import and rendered profit cells: all 7 machines, current/legacy money, conditions, 360/390',async()=>{
  fs.mkdirSync(artifacts,{recursive:true});
  const defs=actualDefinitions(),sessions=[];
  for(const [id,d] of Object.entries(defs))for(const linked of [false,true]){
    sessions.push(session({id:'render-'+id+'-'+linked,machine:'架空-'+id+'-'+linked,machineId:id,shop:'架空店',dai:'123',
      startRealG:0,startLcdG:0,realG:500,lcdG:500,c3:0,totalStart:0,totalEnd:500,
      ...(linked?{cond:{kind:'slot',lend:46,exchPer1000:56},lend:46}:{}),
      money:{startMedal:100,endMedal:1000,replays:[{at:date,amount:100}],...(linked?{spends:[{at:date,amount:3000}],deposits:[{at:date,amount:3000}]}:{cash:[{at:date,amount:2000}],startReplay:0,endReplay:0})},events:[],follow:[]}));
  }
  const copy={version:2,sessions,entries:[],stores:[]},expected=globalThis.RecSyncProjection.project(copy,realFunctions());
  const pagePath='/tools/rec/rec-sync-test.html';
  let source=html.replaceAll('slot-tools-rec','slot-tools-rec-sync-render-test');
  const marker='\n})();\n</script>';assert.equal(source.split(marker).length-1,1);
  source=source.replace(marker,'\nObject.defineProperty(window,"__syncReady",{get:()=>!storageStarting&&!flushBusy});'+marker);
  const server=http.createServer((req,res)=>{
    const pathname=new URL(req.url,'http://localhost').pathname;
    res.setHeader('Content-Type',pathname.endsWith('.js')?'text/javascript; charset=utf-8':'text/html; charset=utf-8');
    if(pathname===pagePath)return res.end(source);
    if(pathname==='/empty')return res.end('<html></html>');
    const file=path.resolve(root,'.'+pathname);
    if(file.startsWith(path.resolve(root)+path.sep)&&fs.existsSync(file)&&fs.statSync(file).isFile())return res.end(fs.readFileSync(file));
    res.writeHead(404);res.end();
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const origin='http://127.0.0.1:'+server.address().port;
  let browser;const blocked=[],errors=[],observed=[];
  try{
    browser=await chromium.launch({headless:true});
    const context=await browser.newContext({viewport:{width:390,height:844},timezoneId:'Asia/Tokyo',serviceWorkers:'block'});
    await context.route('**/*',async route=>{
      const u=new URL(route.request().url());if(u.origin===origin)return route.continue();
      blocked.push(u.href);return route.abort();
    });
    await context.addInitScript(()=>{
      window.__syncErrors=[];window.confirm=()=>true;window.alert=()=>{};window.prompt=()=>null;
      window.addEventListener('unhandledrejection',e=>window.__syncErrors.push(String(e.reason)));
    });
    const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));
    await page.goto(origin+'/empty');
    await page.evaluate(()=>localStorage.setItem('slot-tools-rec','synthetic-production-key-sentinel'));
    await page.goto(origin+pagePath);await page.waitForFunction(()=>window.__syncReady);
    await page.locator('#hdMenu').click();await page.getByRole('button',{name:'ノートを開く',exact:true}).click();
    await page.locator('#n93export > summary').click();
    await page.locator('#nImpOpen').click();await page.locator('#shBody textarea').fill(JSON.stringify(copy));
    await page.getByRole('button',{name:'取り込む',exact:true}).click();
    await page.waitForFunction(()=>document.querySelectorAll('#nList details.sess').length===14);
    for(const width of [390,360]){
      await page.setViewportSize({width,height:844});
      for(const s of sessions){
        const row=expected.tabs.T.find(r=>r[0]===s.id),card=page.locator('#nList details.sess').filter({has:page.locator('summary b',{hasText:s.machine})});
        const signed=n=>(n>0?'+':'')+n.toLocaleString('ja-JP');
        assert.equal(await card.locator('summary .pl').innerText(),signed(row[25])+'円');
        await card.locator(':scope > summary').click();
        await card.getByRole('button',{name:'履歴を大きく見る　›',exact:true}).click();
        const dialog=page.getByRole('dialog',{name:'台の履歴',exact:true});await dialog.waitFor({state:'visible'});
        const rendered=await dialog.innerText();
        assert.ok(rendered.includes('差枚 '+signed(row[24])+'枚'),s.id+' difference');
        assert.ok(rendered.includes('収支 '+signed(row[25])+'円'),s.id+' yen');
        assert.ok(rendered.includes(row[22].toLocaleString('ja-JP')+'円'),s.id+' invested');
        assert.ok(rendered.includes(row[23].toLocaleString('ja-JP')+'枚'),s.id+' replay');
        const rect=await dialog.boundingBox();assert.ok(rect&&rect.width>0&&rect.height>0);
        observed.push({width,id:s.id,investment:row[22],replay:row[23],difference:row[24],yen:row[25],rect});
        if(s===sessions[0])await page.screenshot({path:path.join(artifacts,'rec-sync-profit-'+width+'.png')});
        await dialog.getByRole('button',{name:'‹ 戻る',exact:true}).click();
        await card.locator(':scope > summary').click();
      }
    }
    assert.equal(await page.evaluate(()=>localStorage.getItem('slot-tools-rec')),'synthetic-production-key-sentinel');
    assert.deepEqual(await page.evaluate(()=>window.__syncErrors),[]);assert.deepEqual(errors,[]);assert.deepEqual(blocked,[]);
    fs.writeFileSync(path.join(artifacts,'rec-sync-render-result.json'),JSON.stringify({comparisons:observed,blockedExternalRequests:blocked.length,errors},null,2));
    console.log('RENDER_COMPARISONS',observed.length,'EXTERNAL_REQUESTS_BLOCKED',blocked.length);
  }finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
});
