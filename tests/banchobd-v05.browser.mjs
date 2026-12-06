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
const api='/banchobd-test-checker.html';
const original=readFileSync(new URL('./fixtures/banchobd-nana-original.txt',import.meta.url),'utf8');
const art=process.env.SCREEN_DIR;
if(art)mkdirSync(art,{recursive:true});
const v4='banchobd-checker-v4-review', prod='banchobd-checker';
const rawR1='{"counts":{"at":2,"returnAt":1,"czChallenge":2},"gameLog":[200,70],"zoneVoice":{"copanda":1},"pointObservations":[{"scope":"usual","pt":300,"result":"miss"}],"futureKey":[1]}';
try{
for(const width of [320,360,390,412]){
  const errors=[];
  const ctx=await browser.newContext({viewport:{width,height:780},isMobile:true,hasTouch:true,deviceScaleFactor:1,permissions:['clipboard-read','clipboard-write']});
  await ctx.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
  const page=await ctx.newPage();
  page.setDefaultTimeout(6000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('dialog',d=>d.accept());
  const q=s=>page.locator(s);
  const get=k=>page.evaluate(k=>localStorage.getItem(k),k);
  const set=(k,v)=>page.evaluate(([k,v])=>localStorage.setItem(k,v),[k,v]);
  const read=async()=>M.load(await get(M.KEY)).records;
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
  await set(M.OLD_KEY,rawR1);await set(v4,'{"sentinel":44}');await set(prod,'{"sentinel":12}');
  assert.equal(await get(M.KEY),null);
  assert.equal(await q('meta[name=robots]').getAttribute('content'),'noindex,nofollow');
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
  await tab('records');const before=await get(M.KEY);
  await q('[data-record-id="4"]').getByRole('button',{name:'この記録を削除'}).click();
  assert.match(await q('#recordNotice').innerText(),/引き戻しにはできません/);
  await q('[data-edit="4"]').click();await q('#event [data-value="end"]').click();await save();
  assert.match(await q('#notice').innerText(),/引き戻しにはできません/);
  assert.equal(await get(M.KEY),before);
  await tab('records');
  await q('[data-record-id="5"]').getByRole('button',{name:'この記録を削除'}).click();
  assert.equal((await read()).length,4);
  await q('#recordUndo').click();assert.equal(await get(M.KEY),before);
  await tab('card');
  for(const s of ['■AT初当たり▶︎ 4/130','■AT直撃🌈  ▶︎ 3回(番番1/特殊1/不明1)','■AT引き戻し▶︎ 1/4','500枚▶︎ 1/1','ﾚﾍﾞﾙ①▶︎ 1/1回','書道▶︎ 1/1','■鏡対決選択率▶︎ 1/1','■絶拳ｲﾝﾊﾟｸﾄ▶︎ 1回','操と雫(6確)                ▶︎ 1回'])await check(s);
  const canvas=await q('#cardCanvas').evaluate(c=>c.toDataURL('image/png'));
  assert.ok(canvas.startsWith('data:image/png;base64,')&&canvas.length>20000);
  const savedTemplate=await q('#tpl').inputValue();
  await q('#cpBtn').click();
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),savedTemplate);
  const downloadPromise=page.waitForEvent('download');
  await q('#dlBtn').click();
  const download=await downloadPromise;
  assert.match(download.suggestedFilename(),/\.png$/);
  await page.reload();
  await tab('card');assert.equal(await q('#tpl').inputValue(),savedTemplate);assert.equal(await get(M.KEY),before);
  await tab('input');await q('.v5-import summary').click();await q('#importR1').click();
  assert.match(await q('#importNotice').innerText(),/読み取れない項目/);
  assert.equal(await get(M.OLD_KEY),rawR1);
  assert.equal(await q('#importR1').isDisabled(),true);
  await q('#importR1').evaluate(b=>b.click());
  assert.equal((await read()).length,5);
  await tab('card');await check('■AT初当たり▶︎ 6/400');await check('■AT引き戻し▶︎ 2/5');
  await tab('records');await q('#recordUndo').click();assert.equal(await get(M.KEY),before);
  await tab('card');assert.equal(await q('#tpl').inputValue(),savedTemplate);
  await tab('input');await shot('input',true);
  await tab('records');await shot('records',true);
  await tab('reference');await shot('reference',true);
  await tab('card');await shot('card',true);
  assert.equal(await get(M.OLD_KEY),rawR1);
  assert.equal(await get(v4),'{"sentinel":44}');assert.equal(await get(prod),'{"sentinel":12}');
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
  await page.reload();await tab('card');await check('応援するね！            ▶ 1回');await check('🌈剛鉄  ▶︎ 1回');
  assert.deepEqual(errors,[]);
  await ctx.close();
  console.log('PASS '+width+'px: v9 input, update/delete/undo, AT details, contradiction guards, r1 isolation, reload, PNG/clipboard, all four tabs');
}
}finally{await browser.close();await new Promise(r=>server.close(r));}
