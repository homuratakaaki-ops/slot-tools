import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync,mkdirSync} from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import M from '../js/banchobd-v05-model.mjs';

const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--no-sandbox']});
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.png':'image/png','.webp':'image/webp'};
const server=http.createServer((req,res)=>{
  const p=path.resolve(root,'.'+new URL(req.url,'http://local').pathname);
  if(!p.startsWith(root+path.sep)){res.writeHead(404);return res.end();}
  try{const bytes=readFileSync(p);res.setHeader('Content-Type',types[path.extname(p)]||'application/octet-stream');res.end(bytes);}
  catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const api='/banchobd-checker.html';
const original=readFileSync(new URL('./fixtures/banchobd-nana-original.txt',import.meta.url),'utf8');
const art=process.env.SCREEN_DIR;
if(art)mkdirSync(art,{recursive:true});
const prod='banchobd-checker';
const oldRecords={
  [M.OLD_KEY]:'{"counts":{"at":2,"returnAt":1},"gameLog":[200,70]}',
  'banchobd-checker-v4-review':'{"banEvents":[{"id":"old","kind":"play","finish":"at","g":999}]}',
  [M.KEY]:M.encode([{id:1,form:{...M.fresh(),event:'at',normalG:'999'},createdAt:'2026-12-06T14:00:00.000Z'}],null),
};
try{
for(const width of [320,360,390,412]){
  const errors=[];
  const ctx=await browser.newContext({viewport:{width,height:780},isMobile:true,hasTouch:true,deviceScaleFactor:1,permissions:['clipboard-read','clipboard-write']});
  await ctx.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
  // Audit actual app storage reads/writes; the fixture uses the original methods.
  await ctx.addInitScript(({origin,oldRecords})=>{
    if(location.origin!==origin)return;
    const nativeGet=Storage.prototype.getItem,nativeSet=Storage.prototype.setItem;
    const local=window.localStorage;
    if(nativeGet.call(local,'b5-publish-fixture')===null){
      for(const [key,value] of Object.entries(oldRecords))nativeSet.call(local,key,value);
      nativeSet.call(local,'b5-publish-fixture','ready');
    }
    window.auditStorage=[];
    window.rawStorage=key=>nativeGet.call(local,key);
    window.seedStorage=(key,value)=>nativeSet.call(local,key,value);
    for(const method of ['getItem','setItem','removeItem','clear','key']){
      const original=Storage.prototype[method];
      Storage.prototype[method]=function(...args){
        if(this===local)window.auditStorage.push([method,args[0]??null]);
        return original.apply(this,args);
      };
    }
  },{origin,oldRecords});
  const page=await ctx.newPage();
  page.setDefaultTimeout(6000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('dialog',d=>d.accept());
  const q=s=>page.locator(s);
  const get=k=>page.evaluate(k=>window.rawStorage(k),k);
  const audit=()=>page.evaluate(()=>window.auditStorage);
  async function verifyStorage({written=false}={}){
    const calls=await audit();
    assert.ok(calls.some(([op,key])=>op==='getItem'&&key===prod));
    if(written)assert.ok(calls.some(([op,key])=>op==='setItem'&&key===prod));
    assert.ok(calls.every(([op,key])=>['getItem','setItem'].includes(op)&&key===prod),JSON.stringify(calls));
    for(const [k,raw] of Object.entries(oldRecords))assert.equal(await get(k),raw,k);
  }
  const read=async()=>M.load(await get(prod)).records;
  const no=()=>q('[data-field="returnCheck"]').selectOption('no');
  const tab=async k=>{await q('#tab-'+k).click();await q('#'+k+'Pane').waitFor({state:'visible'});await fit(k);};
  const check=async s=>assert.ok((await q('#tpl').inputValue()).includes(s),s);
  async function fit(name){
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,'viewport overflow '+name);
    const overflow=await page.evaluate(w=>[...document.querySelectorAll('main input, main select, main button, main canvas')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().right>w+1).map(x=>x.id||x.textContent.trim().slice(0,30)),width);
    assert.deepEqual(overflow,[],'control overflow '+name);
  }
  const shot=async(name,fullPage=false)=>{
    if(art)await page.screenshot({path:path.join(art,width+'-'+name+'.png'),fullPage,animations:'disabled'});
  };
  const route=async r=>{await q('#event [data-value="at"]').click();await q('#atRoute [data-value="'+r+'"]').click();};
  const ending=async()=>{if(!await q('#atEndWrap').evaluate(d=>d.open))await q('#atEndWrap summary').click();};
  const next=()=>q('#nextEntry').click();
  const save=()=>q('#save').click();
  await page.goto(origin+api);
  await page.waitForFunction(()=>document.getElementById('endScreen').childElementCount>0);
  assert.equal(await get(prod),null);
  await verifyStorage();
  assert.equal(await q('meta[name=robots]').count(),0);
  assert.equal(await q('#importR1, .v5-import').count(),0);
  assert.equal(await q('link[rel=canonical]').getAttribute('href'),'https://slot-tools.jp/banchobd-checker.html');
  // 簡易型の公開で、使い方の直後にリンクが1本増える。
  assert.deepEqual(await q('.v5-links a').evaluateAll(links=>links.map(a=>[a.getAttribute('href'),a.textContent])),[
    ['checkers.html','← 機種選択'],['banchobd-guide.html','使い方'],['banchobd-simple-checker.html','簡易型（タップで数える）']
  ]);
  assert.equal(await q('[role=tab]').count(),4);
  assert.equal(await q('#points').inputValue(),'');
  await tab('card');
  assert.equal(await q('#tpl').inputValue(),original.replace('■AT直撃🌈  ▶︎ 0回','■AT直撃🌈  ▶︎ 0回(番番0/特殊0/不明0)'));
  await tab('input');
  await route('ceiling');
  await q('#normalG').fill('100');await q('#atG').fill('999');
  await save();
  await tab('records');
  await q('[data-end-edit="1"]').click();
  assert.equal(await q('#save').innerText(),'訂正して更新');
  await no();
  await q('[data-field="ccc"]').selectOption('yes');
  await q('[data-detail-add="levels"]').click();await q('[data-field="result"]').selectOption('success');
  await q('[data-detail-add="gold"]').click();await q('[data-field="initial"]').selectOption('yes');
  await q('[data-detail-add="matches"]').click();
  await q('[data-field="round"]').fill('2');await q('[data-detail-row="matches"] [data-field="value"]').selectOption('kagami');
  await q('[data-impact-delta="1"]').click();
  await q('#endScreen [data-value="misaoShizuku"]').click();
  await fit('at-details');
  if(width===390&&art)await q('#atEndWrap').screenshot({path:path.join(art,'390-at-details.png'),animations:'disabled'});
  await save();
  assert.equal((await read()).length,1);
  await next();await q('#event [data-value="return"]').click();
  await save();
  assert.match(await q('#notice').innerText(),/引き戻しにはできません/);
  assert.equal((await read()).length,1);
  for(const r of ['banzone','special','unknown']){await route(r);await save();await next();}
  await q('#event [data-value="return"]').click();await q('#normalG').fill('30');await save();
  assert.equal((await read()).length,5);
  await tab('records');
  await q('[data-end-edit="4"]').click();
  await no();await save();assert.match(await q('#notice').innerText(),/引き戻しにはできません/);
  // Confirm a candidate that changes/deletes the intervening AT is refused in the real UI.
  await tab('records');await q('[data-end-edit="2"]').click();await no();await save();
  await tab('records');await q('[data-end-edit="3"]').click();await no();await save();
  await tab('records');const before=await get(prod);
  await q('[data-record-id="4"]').getByRole('button',{name:'この記録を削除'}).click();
  assert.match(await q('#recordNotice').innerText(),/引き戻しにはできません/);
  await q('[data-edit="4"]').click();await q('#event [data-value="end"]').click();await save();
  assert.match(await q('#notice').innerText(),/引き戻しにはできません/);
  assert.equal(await get(prod),before);
  await tab('records');
  await q('[data-record-id="5"]').getByRole('button',{name:'この記録を削除'}).click();
  assert.equal((await read()).length,4);
  await q('#recordUndo').click();assert.equal(await get(prod),before);
  await tab('card');
  for(const s of ['■AT初当たり▶︎ 4/130','■AT直撃🌈  ▶︎ 3回(番番1/特殊1/不明1)','■AT引き戻し▶︎ 1/4','500枚▶︎ 1/1','ﾚﾍﾞﾙ①▶︎ 1/1回','書道▶︎ 1/1','■鏡対決選択率▶︎ 1/1','■絶拳ｲﾝﾊﾟｸﾄ▶︎ 1回','操と雫(6確)                ▶︎ 1回'])await check(s);
  const canvas=await q('#cardCanvas').evaluate(c=>c.toDataURL('image/png'));
  assert.ok(canvas.startsWith('data:image/png;base64,')&&canvas.length>20000);
  const savedTemplate=await q('#tpl').inputValue();
  await q('#cpBtn').click();
  assert.equal((await page.evaluate(()=>navigator.clipboard.readText())).replace(/\r\n/g,'\n'),savedTemplate);
  const downloadPromise=page.waitForEvent('download');
  await q('#dlBtn').click();
  const download=await downloadPromise;
  assert.match(download.suggestedFilename(),/\.png$/);
  await verifyStorage({written:true});
  await page.reload();
  await verifyStorage();
  await tab('card');assert.equal(await q('#tpl').inputValue(),savedTemplate);assert.equal(await get(prod),before);
  // Quick v9 records save and undo independently of the open play form.
  await tab('input');
  await q('#voicePanel summary').click();await q('#voiceChoice').selectOption('misao');await q('#saveVoice').click();
  const voiceNotice=q('#voiceNotice');
  assert.equal(await voiceNotice.innerText(),'ボイスを記録しました。');
  const voiceStyle=await voiceNotice.evaluate(el=>({
    borderColor:getComputedStyle(el).borderTopColor,
    borderWidth:getComputedStyle(el).borderTopWidth,
    marker:getComputedStyle(el,'::before').content,
  }));
  assert.deepEqual(voiceStyle,{borderColor:'rgb(255, 112, 170)',borderWidth:'2px',marker:'"✓"'});
  if(width===390&&art){
    await voiceNotice.scrollIntoViewIfNeeded();
    await shot('voice-saved');
  }
  await page.emulateMedia({reducedMotion:'reduce'});
  assert.equal(await voiceNotice.evaluate(el=>getComputedStyle(el).animationName),'none');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await q('#voiceChoice').selectOption('copanda');
  assert.equal(await voiceNotice.textContent(),'');
  assert.equal(await voiceNotice.evaluate(el=>getComputedStyle(el,'::before').content),'none');
  await q('#cardPanel summary').click();await q('#cardGames [data-game="150"]').click();await q('[data-card="kongou"]').click();
  await q('#reporterPanel summary').click();await q('[data-reporter-mode="panda"]').click();await q('[data-photo-color="red"]').click();
  assert.deepEqual((await read()).slice(-3).map(r=>r.form.event),['voice','card','reporter']);
  await tab('records');await q('#recordUndo').click();
  assert.deepEqual((await read()).slice(-2).map(r=>r.form.event),['voice','card']);
  await verifyStorage({written:true});
  await page.reload();await tab('card');await check('応援するね！            ▶ 1回');await check('🌈鋼鉄  ▶︎ 1回');
  await verifyStorage();
  if(width===390){
    for(const name of ['input','records','reference','card']){await tab(name);await shot(name,true);}
  }
  const savedBeforeReset=await get(prod);
  assert.ok((await read()).length>2);
  await tab('card');
  await q('#imgIn').setInputFiles(path.join(root,'icons','checker-apple-touch-icon.png'));
  await page.waitForFunction(()=>document.getElementById('toast').textContent==='画像を設定しました');
  const iconSample=()=>q('#cardCanvas').evaluate(c=>Array.from(c.getContext('2d').getImageData(870,155,40,40).data).join(','));
  const savedIcon=await iconSample();

  await tab('input');
  await q('#normalG').fill('444');
  await q('#points').fill('210');
  await q('#context [data-value="after"]').click();
  const resetPanel=q('#banchobdDataOps'), resetButton=q('#banchobdResetBtn');
  assert.equal(await resetPanel.evaluate(el=>el.open),false);
  await resetPanel.locator('summary').click();
  await fit('open reset');
  if(width===390&&art)await resetPanel.screenshot({path:path.join(art,'390-reset-open.png'),animations:'disabled'});
  await resetButton.click();
  assert.equal(await resetButton.innerText(),'実行する？');
  assert.equal(await get(prod),savedBeforeReset);
  if(width===390&&art)await resetPanel.screenshot({path:path.join(art,'390-reset-armed.png'),animations:'disabled'});
  await page.waitForFunction(()=>document.getElementById('banchobdResetBtn').textContent==='全データをリセット');
  assert.equal(await get(prod),savedBeforeReset);
  assert.equal(await q('#normalG').inputValue(),'444');

  if(width===390){
    // A concurrent update must not be overwritten by a reset, even after confirmation.
    const concurrent=savedBeforeReset+' ';
    await page.evaluate(([key,raw])=>window.seedStorage(key,raw),[prod,concurrent]);
    await resetButton.click();await resetButton.click();
    assert.equal(await get(prod),concurrent);
    assert.equal(await q('#normalG').inputValue(),'444');
    assert.match(await q('#storageNotice').innerText(),/別のタブで記録が更新/);
    await page.evaluate(([key,raw])=>window.seedStorage(key,raw),[prod,savedBeforeReset]);
  }
  await resetButton.click();await resetButton.click();
  assert.deepEqual((await read()),[]);
  assert.equal(await q('#normalG').inputValue(),'');
  assert.equal(await q('#points').inputValue(),'');
  assert.equal(await q('#context [data-value="usual"]').getAttribute('aria-pressed'),'true');
  assert.equal(await q('#banchobdResetNotice').innerText(),'リセットしました。「直前を取消」で戻せます。');
  assert.match(await q('#ratios').innerText(),/通常Gの記録はまだありません/);
  await tab('records');assert.match(await q('#history').innerText(),/まだ記録はありません/);
  await tab('card');
  assert.equal(await q('#tpl').inputValue(),original.replace('■AT直撃🌈  ▶︎ 0回','■AT直撃🌈  ▶︎ 0回(番番0/特殊0/不明0)'));
  assert.equal(await q('[data-icon-choice="upload"]').evaluate(el=>el.classList.contains('on')),true);
  assert.equal(await iconSample(),savedIcon);
  await verifyStorage({written:true});

  await tab('records');await q('#recordUndo').click();
  assert.equal(await get(prod),savedBeforeReset);
  await tab('input');await resetButton.click();await resetButton.click();
  await q('#undo').click();
  assert.equal(await get(prod),savedBeforeReset);
  await resetButton.click();await resetButton.click();
  const emptySaved=await get(prod);
  await verifyStorage({written:true});
  await page.reload();await tab('card');
  assert.equal(await get(prod),emptySaved);
  assert.deepEqual(await read(),[]);
  assert.equal(await q('#tpl').inputValue(),original.replace('■AT直撃🌈  ▶︎ 0回','■AT直撃🌈  ▶︎ 0回(番番0/特殊0/不明0)'));
  await verifyStorage();

  const prodBeforeRedirect=await get(prod);
  for(const slug of ['checker','guide']){
    const url=origin+'/banchobd-'+slug+'.html';
    await page.goto(origin+'/banchobd-test-'+slug+'.html?preview=d54bc69');
    assert.equal(await q('meta[name=robots]').getAttribute('content'),'noindex,nofollow');
    assert.equal(await q('link[rel=canonical]').getAttribute('href'),'https://slot-tools.jp/banchobd-'+slug+'.html');
    assert.equal(await q('script').count(),0);
    assert.equal(await q('main a').getAttribute('href'),'banchobd-'+slug+'.html');
    assert.deepEqual(await audit(),[]);
    if(width===390&&art)await shot('redirect-'+slug+'-before');
    await page.waitForURL(url);
    if(slug==='checker')await q('#endScreen button').first().waitFor({state:'attached'});
    else {
      assert.equal(await q('h1').count(),1);
      assert.equal(await q('meta[name=robots]').count(),0);
      assert.equal(await q('a.cta').getAttribute('href'),'banchobd-checker.html');
      assert.doesNotMatch(await q('main').innerText(),/r1の記録|v0\.4/);
    }
    assert.equal(await get(prod),prodBeforeRedirect);
    for(const [k,raw] of Object.entries(oldRecords))assert.equal(await get(k),raw,k);
    const calls=await audit();
    assert.ok(calls.every(([op,key])=>slug==='checker'&&op==='getItem'&&key===prod),JSON.stringify(calls));
    if(width===390)await shot(slug==='guide'?'guide':'redirect-checker-after',slug==='guide');
  }
  assert.deepEqual(errors,[]);
  await ctx.close();
  console.log('PASS '+width+'px: v9 input, update/delete/undo, AT details, contradiction guards, production-only storage, reload, PNG/clipboard, reset/undo/icon isolation, both redirects');
}
}finally{await browser.close();await new Promise(r=>server.close(r));}
