// Real Chromium CORS filtering, two loopback origins, synthetic bytes only.
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const source=fs.readFileSync(new URL('../tools/rec/sync-transport.js',import.meta.url),'utf8');
async function listen(t,handler){
  const server=http.createServer(handler);
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>{server.closeAllConnections();server.close();});
  return 'http://127.0.0.1:'+server.address().port;
}
for(const mode of ['visible','zero','hidden-after-progress','hidden-first','visible-on-probe']){
  test('S3-R browser '+mode,async t=>{
    const origin=await listen(t,(_,res)=>res.end('<!doctype html>'));
    const puts=[],ids=[];
    const api=await listen(t,async(req,res)=>{
      res.setHeader('Access-Control-Allow-Origin',origin);
      res.setHeader('Access-Control-Allow-Methods','POST, PUT, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers',req.headers['access-control-request-headers']||'*');
      if(req.method==='OPTIONS'){res.writeHead(204).end();return;}
      const chunks=[];for await(const chunk of req)chunks.push(chunk);
      const body=Buffer.concat(chunks);
      if(req.method==='POST'){
        ids.push(JSON.parse(body).id);
        res.setHeader('Access-Control-Expose-Headers','Location');
        res.setHeader('Location',api+'/upload/drive/v3/files?upload_id=local');res.end();return;
      }
      const range=req.headers['content-range'];
      puts.push([range,[...body]]);
      const probe=range==='bytes */5';
      if((mode==='visible'||mode==='visible-on-probe')&&range==='bytes 2-4/5'){
        res.writeHead(201).end(JSON.stringify({id:'reserved'}));return;
      }
      if(mode!=='zero')res.setHeader('Range','bytes=0-1');
      if(mode==='visible'||(mode==='hidden-after-progress'&&puts.length===1)||(mode==='visible-on-probe'&&probe)){
        res.setHeader('Access-Control-Expose-Headers','Range');
      }
      res.writeHead(308).end();
    });
    const browser=await chromium.launch({headless:true});t.after(()=>browser.close());
    const page=await browser.newPage();
    await page.route('**/*',r=>[origin,api].includes(new URL(r.request().url()).origin)?r.continue():r.abort());
    await page.goto(origin);
    await page.addScriptTag({content:source.replaceAll('https://www.googleapis.com',api)
      .replace('let token=null,expires=0','let token="local",expires=Infinity')});
    const result=await page.evaluate(async()=>{
      let checks=0;
      try{
        await RecSyncTransport.uploadRaw({id:'reserved'},new Uint8Array([1,2,3,4,5]),async()=>{checks++;return false;},()=>{});
        return {checks,ok:true};
      }catch(e){return {checks,ok:false,error:e.message};}
    });
    const first=['bytes 0-4/5',[1,2,3,4,5]],rest=['bytes 2-4/5',[3,4,5]],probe=['bytes */5',[]];
    assert.deepEqual(ids,['reserved']);
    assert.deepEqual(puts,mode==='visible'?[first,rest]:mode==='visible-on-probe'?[first,probe,rest]:
      mode==='hidden-after-progress'?[first,rest,probe]:[first,probe]);
    if(mode==='visible'||mode==='visible-on-probe')assert.deepEqual(result,{checks:0,ok:true});
    else{assert.equal(result.ok,false);assert.equal(result.checks,1);assert.match(result.error,/送信状態/);}
  });
}
