// Real rendered UI acceptance. Only the explicit rec-1202 Vivy differences are normalized.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {harness,root} from './rec-tokyoghoul.verify.mjs';
const page='/tools/rec/index.html',old='/base/tools/rec/index.html';
const source=fs.readFileSync(path.join(root,page),'utf8');
const base=execFileSync('git',['-c','safe.directory='+root,'show','fb174ed:tools/rec/index.html'],{cwd:root,encoding:'utf8'});
const h=await harness({[page]:source,[old]:base,'/tools/rec/no-stats.html':source.replace('<script src="../../js/play-stats.js?v=20261204"></script>','')},'hanbetsu-1');
const {ev,click,button,input,send}=h,results=[],samples=[];
const shots=process.env.TG_HANBETSU_SHOTS||path.join(root,'scratchpad/tokyoghoul-hanbetsu-1-compare');fs.mkdirSync(shots,{recursive:true});
await send('Page.addScriptToEvaluateOnNewDocument',{source:`{const D=Date;window.Date=class extends D{constructor(...a){super(...(a.length?a:['2026-12-01T03:00:00.000Z']))}static now(){return 1796094000000}};let n=1;Math.random=()=>((n++*16807)%2147483647)/2147483647;let u=1;crypto.randomUUID=()=> '00000000-0000-4000-8000-'+String(u++).padStart(12,'0');crypto.getRandomValues=a=>{for(let i=0;i<a.length;i++)a[i]=(n++*31)%256;return a}}`});
const fresh=()=>({sessions:[],cur:null,settings:{lend:46},stores:[],entries:[],ledger:{ver:1,events:[],quarantine:[]}});
const state=()=>ev('return structuredClone(__rec.S)'),cur=()=>ev('return structuredClone(__rec.S.cur)');
const grid=l=>button(l,'#gridRows'),choose=(k,l,scope='#scSetup')=>button(l,scope+' [data-setup-field="'+k+'"]');
const chip=(n,scope='#shBody')=>click(scope+' [data-kitei-value="'+n+'"]');
const shown=s=>ev(`return !!document.querySelector(${JSON.stringify(s)})?.getClientRects().length`);
const text=s=>ev(`return document.querySelector(${JSON.stringify(s)}).textContent`);
const absent=(o,keys)=>keys.forEach(k=>assert.equal(Object.hasOwn(o,k),false,k));
// rec-1202で意図した新カウンタ・リブート開始の選択情報だけを現行Vivyから除き、他の保存値は完全比較する。
function normalizeVivy1202(v){
  if(Array.isArray(v))return v.map(normalizeVivy1202);
  if(v&&typeof v==='object'){const out=Object.fromEntries(Object.entries(v).map(([k,x])=>[k,normalizeVivy1202(x)]));if(out.rare)delete out.rare.bellCommon;if(out.type==='phase'&&out.phase==='reboot'){delete out.gain;delete out.sel;delete out.tags;delete out.keys;if(typeof out.text==='string')out.text=out.text.replace(/　(?:獲得 [\d,]+枚(?:／.*)?|終了画面：.*)$/,'')}if(out.machineDef==='vivy'&&Array.isArray(out.logs)){
      // 振り返りノートの派生ログでも、リブート開始に追加された終了画面の末尾だけを戻す。
      out.logs.forEach(log=>{if(log.type==='memo'&&/^(?:\d+(?:\/\d+)?G　)?リブート 開始　(?:獲得 [\d,]+枚|終了画面：)/.test(log.text))log.text=log.text.replace(/　(?:獲得 [\d,]+枚(?:／.*)?|終了画面：.*)$/,'')});
    }return out}
  if(typeof v==='string'&&/^[{[]/.test(v)){try{const data=JSON.parse(v),indent=v.match(/\n( +)\S/)?.[1];return JSON.stringify(normalizeVivy1202(data),null,indent)}catch{}}
  return v;
}
async function test(id,fn){try{await fn();assert.deepEqual(await ev('return __errs'),[]);results.push({id,ok:true});console.log('PASS '+id)}catch(e){results.push({id,ok:false,error:e.stack});console.error('FAIL '+id+' '+e.message.split('\n')[0]);await h.snapshot('FAIL-'+id)}}
async function seat(url=page,name='東京喰種'){await h.seed(url,fresh(),'slot-tools-rec');if(['東京喰種','からくりサーカス2','ハイビリターン30','ViVY'].includes(name))await button(name,'#stMachines');else await input('#stMachine',name)}
async function start(reset=null,g=0,url=page){await seat(url);if(reset)await choose('seatState',reset);await input('#stRealG',g);await click('#stStart')}
async function openHit(type='レミニセンス',trig='規定G数'){await grid('当選');await button(type);if(trig)await button(trig)}
async function hit(type='レミニセンス',trig='規定G数',values=[]){await openHit(type,trig);if(values.length>1)await button('複数候補');for(const n of values)await chip(n);await button('当選を記録')}
async function end(result='失敗'){await grid((await cur()).hit.label+' 終了');await button(result);await button(result+'を記録')}
async function finishAt(){await grid('AT 終了');await button('終了する')}
async function edit(){await click('#bUtil');await button('打ち始めの情報')}
async function judge(label){await click('#bUtil');await button('リセット判定');await button(label)}
async function num(selector,value){await click(selector);await click('#kpClear');for(const n of String(value))await button(n,'#kpKeys');await click('#kpOk')}
async function g(value){const b=await ev('return {r:__rec.S.cur.realG,l:__rec.S.cur.lcdG||0}');await num('[data-cnt=realG]',value);await button('差を保つ','#shBody');{const a=await ev('return {r:__rec.S.cur.realG,l:__rec.S.cur.lcdG||0}');assert.equal(a.r,value,'実Gが入っていない');assert.equal(a.l,Math.max(0,value+b.l-b.r),'液晶Gが差を保っていない')}}
async function quit(){await click('#bUtil');await button('やめる・記録する');await input('#shBody input',0);await button('終了する')}
async function note(){if(await shown('#scNote'))return;await click('#hdMenu');await button('ノートを開く')}
async function settle(){for(let i=0;i<200;i++){if(await ev('return __rec.ready'))return;await new Promise(r=>setTimeout(r,25))}throw Error('save timeout')}
async function exportNote(){await note();await click('#nExpNote');const s=await ev('return document.querySelector("#shBody textarea").value');await click('#shClose');return s}
async function remember(){const c=await cur();samples.push(structuredClone(c))}
async function marks(){return ev('const c=__rec.S.cur;return PlayStats.hitMarks(c.events,{...c.setup,startRealG:c.startRealG})')}
async function shot(name,width,revision){await ev('await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');const s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(shots,`${name}-${width}-${revision}.png`),Buffer.from(s.data,'base64'))}
async function measure(scope){const m=await ev(`const p=document.querySelector(${JSON.stringify(scope)});return {width:innerWidth,scroll:document.documentElement.scrollWidth,panel:p.scrollWidth,client:p.clientWidth,buttons:[...p.querySelectorAll('button')].filter(b=>b.getClientRects().length).map(b=>({text:b.textContent,height:b.getBoundingClientRect().height}))}`);assert.ok(m.scroll<=m.width);assert.ok(m.panel<=m.client);assert.deepEqual(m.buttons.filter(b=>b.height<44),[]);return m}
let t10,t12,legacy;
async function hints(){await click('#bHint');await button('設定示唆のまとめを見る');return text('#shBody')}
async function oldHints(){for(const [menu,label] of [['招待状（設定示唆）','存分に楽しもうじゃないか'],['アイキャッチ','金木研']]){await grid('示唆');await button(menu);await button(label)}}
const hintItems=()=>ev('return [...document.querySelectorAll("#shBody .note")].flatMap(n=>n.textContent.split("　／　"))');
try{
  await test('T24',async()=>{
    for(const [values,expected] of [[[200],'over'],[[100,150],null],[[100],'100']]){
      await start();await hit('エピソードボーナス','規定G数',values);
      const e=(await cur()).events.at(-1);assert.equal(e.hit,'エピソードボーナス');assert.equal(e.realG,0);
      if(values.length===1){assert.equal(e.kiteiG,values[0]);absent(e,['kiteiCands'])}else{assert.deepEqual(e.kiteiCands,values);absent(e,['kiteiG'])}
      assert.equal(Object.values(await marks()).at(-1).within100,expected);
      if(expected==='100')assert.equal(await text('#log .hit-marks'),'100');
    }
  });
  await test('T25',async()=>{
    const measurements=[];
    for(const width of [360,390]){
      await h.width(width);const pair=[];
      for(const url of [old,page]){
        await start(null,0,url);await shot('normal',width,url===old?'before':'after');
        const m=await ev(`const b=[...document.querySelectorAll('#gridRows button')].find(b=>b.childNodes[0]?.textContent==='レア役'),r=b.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(b.childNodes[0]);const top=range.getBoundingClientRect(),sub=b.querySelector('small'),sr=sub?.getBoundingClientRect();return {width:r.width,height:r.height,font:getComputedStyle(b).fontSize,neighbors:[...b.parentNode.children].map(n=>n.getBoundingClientRect().height),top:{x:top.x,y:top.y,right:top.right,bottom:top.bottom},sub:sub?{text:sub.textContent,font:getComputedStyle(sub).fontSize,x:sr.x,y:sr.y,right:sr.right,bottom:sr.bottom}:null,rect:{x:r.x,y:r.y,right:r.right,bottom:r.bottom}}`);
        assert.ok(m.neighbors.every(n=>n===m.height));assert.equal(m.font,'14px');
        if(url===page){assert.equal(m.sub.text,'精神世界');assert.equal(m.sub.font,'11px');assert.ok(m.sub.y>=m.top.bottom);for(const t of [m.top,m.sub]){assert.ok(t.x>=m.rect.x&&t.right<=m.rect.right&&t.y>=m.rect.y&&t.bottom<=m.rect.bottom)}}
        await grid('レア役');assert.match(await text('#shBody'),/引いた役/);pair.push(m);
      }
      assert.equal(pair[1].height,pair[0].height);assert.equal(pair[1].width,pair[0].width);measurements.push({width,before:pair[0],after:pair[1]});
    }
    fs.writeFileSync(path.join(shots,'rare-button-dimensions.json'),JSON.stringify(measurements,null,2));
  });
  await test('T26',async()=>{
    const currentHints=async url=>{if(url===old)return hints();await click('#bHint');for(const k of ['screens','trophies','invites','czCards','over','edCards','other'])await click('[data-hb-hints="'+k+'"] summary');return ev('return [...document.querySelectorAll("[data-hb-hints]")].map(n=>n.textContent).join("\\n")')};
    const currentItems=async url=>url===old?hintItems():ev('return [...document.querySelectorAll("[data-hb-hints] .hb-row")].map(n=>n.children[0].textContent+"："+parseInt(n.children[1].textContent))');
    const existing=[];
    for(const url of [old,page]){await start(null,0,url);await oldHints();await currentHints(url);existing.push(await currentItems(url))}
    await start('リセット推定');await oldHints();
    for(const label of ['残り10G','残り30G','精神世界中の弱🍒ハズレ']){await grid('レア役');await button(label)}
    await judge('リセット確認');await hit('AT直撃','レア役');await grid('獲得枚数示唆');await button('666 OVER');
    const recorded=await state();
    for(const width of [360,390]){await h.width(width);for(const url of [old,page]){
      await h.seed(url,recorded,'slot-tools-rec');const body=await currentHints(url);await shot('hint-summary',width,url===old?'before':'after');
      if(url===page){assert.doesNotMatch(body,/resetJudge|resetConfirmed|resetGuess|keepConfirmed|spirit|weakCherryMiss|g13|g33|miss|over|o456|o666|o1000m7|inviteSet|enjoy|eyecatch|ec_kaneki|リセット判定/);for(const label of ['456 OVER','666 OVER','存分に楽しもうじゃないか','金木研'])assert.ok(body.includes(label),label)}
    }}
    // Verify labels and counts in the dedicated screen; the old summary leaked internal keys.
    assert.match(await text('[data-hb-hints=other]'),/アイキャッチ.*金木研.*1回/s);
    assert.doesNotMatch(await text('[data-hb-hints=other]'),/eyecatch|ec_kaneki/);
    assert.ok(existing[1].includes('存分に楽しもうじゃないか：1'));assert.ok(existing[1].includes('金木研：1'));
  });
  await test('T27',async()=>{
    const comparisons=[];
    for(const name of ['汎用試験','からくりサーカス2','ハイビリターン30','ViVY']){
      const pair=[];for(const url of [old,page]){
        await seat(url,name);await click('#stStart');
        if(name==='からくりサーカス2'){await grid('セリフ');await button('ピエロ：あと一歩')}
        if(name==='ハイビリターン30'){await grid('トップランプ');await button('1回')}
        if(name==='ViVY'){await grid('AT当選');if(url===old)await grid('リブート');else{await grid('AT終了');await button('クマ');await input('[data-vivy-field="獲得枚数（終了画面の表示）"]',2161);await button('リブートゾーンへ')}await grid('リブート失敗');await input('[data-vivy-field="pt"]',1);if(url===old)await input('[data-field=gain]',2161);await input('[data-field=totalG]',3000);if(url===old)await button('クマ');await input('#shBody .setup input',5);await button('終了する');assert.equal((await cur()).events.findLast(e=>e.type==='hitEnd').sel.screen,'クマ')}
        else{await grid('レア役');await button(name==='ハイビリターン30'?'🍒チェリー':'チャンス目');await grid('当選');await button(name==='からくりサーカス2'?'機械仕掛けの女神':name==='汎用試験'?'AT':'BIG');if(await shown('#sheet.open'))await button('当選を記録')}
        assert.ok((await cur()).events.some(e=>e.type==='hitStart'));
        const body=await hints();await click('#shClose');await settle();const saved=JSON.stringify(await state());await quit();await settle();const json=await exportNote();pair.push({body,saved,json});
      }
      assert.deepEqual(name==='ViVY'?normalizeVivy1202(pair[1]):pair[1],pair[0],name);comparisons.push({name,summaryAndDataByteIdentical:true});
    }
    fs.writeFileSync(path.join(shots,'T27.json'),JSON.stringify(comparisons,null,2));
  });
  await test('V1',async()=>{
    const comparisons=[];
    for(const name of ['汎用試験','からくりサーカス2','ハイビリターン30','ViVY']){
      const pair=[];
      for(const url of [old,page]){
        await seat(url,name);await click('#stStart');const ui=[];
        await grid('レア役');let rareHtml=await ev('return document.querySelector("#shBody").innerHTML');
        // Vivyの役名・追加1個・指定の3列配置を確認して戻し、残りのHTMLは完全比較する。
        if(name==='ViVY'&&url===page){assert.equal((rareHtml.match(/<button\b[^>]*>共通🔔<\/button>/g)||[]).length,1);assert.equal((rareHtml.match(/中段🔔/g)||[]).length,1);rareHtml=rareHtml.replace(/<button\b[^>]*>共通🔔<\/button>/,'').replace('中段🔔','ベル')}if(name==='ViVY'&&url===page){const labels=await ev('return [...document.querySelectorAll("#shBody .opts")].at(-1).textContent');assert.equal(labels,'弱🍒強🍒チャンス目弱🍉強🍉マツモト揃い共通🔔中段🔔確定役');rareHtml=await ev(`const clone=document.createElement('div');clone.innerHTML=${JSON.stringify(rareHtml)};const row=[...clone.querySelectorAll('.opts')].at(-1),buttons=[...row.children],order=['弱🍒','強🍒','弱🍉','強🍉','チャンス目','ベル','マツモト揃い','確定役'];row.removeAttribute('style');buttons.sort((a,b)=>order.indexOf(a.textContent)-order.indexOf(b.textContent)).forEach(b=>{b.style.width='';b.style.minWidth='';row.append(b)});return clone.innerHTML`)}ui.push(rareHtml);if(name!=='ViVY')assert.match(await text('#shBody'),/回数を直す/);await click('#shClose');
        await grid('メモ');await input('#shBody textarea','比較メモ');await button('記録する');await click('#bUndo');
        await grid('メモ');await input('#shBody textarea','保存比較');await button('記録する');await quit();await settle();
        const saved=JSON.stringify(await state());await h.open('/empty');await h.open(url);const loaded=JSON.stringify(await state()),json=await exportNote();pair.push({saved,loaded,json,ui});
      }
      assert.deepEqual(name==='ViVY'?normalizeVivy1202(pair[1]):pair[1],pair[0],name);comparisons.push({name,byteIdentical:true});
    }
    const pachinko=[];
    for(const url of [old,page]){
      await seat(url,'汎用試験');await note();await click('#nEntryAdd');await button('パチンコ');
      await input('#shBody input:nth-of-type(2)','パチンコ試験');await input('#shBody input:nth-of-type(3)',1000);await button('登録する');await settle();
      assert.equal((await state()).entries[0].kind,'pachinko');const saved=JSON.stringify((await state()).entries);
      await click('#nExpJson');const json=await ev('return document.querySelector("#shBody textarea").value');pachinko.push({saved,json});
    }
    assert.deepEqual(pachinko[1],pachinko[0]);comparisons.push({name:'パチンコ',byteIdentical:true});fs.writeFileSync(path.join(h.artifacts,'V1.json'),JSON.stringify(comparisons,null,2));
  });
  await test('T1',async()=>{await start();for(const l of ['残り30G','精神世界中の弱🍒ハズレ']){await grid('レア役');assert.doesNotMatch(await text('#shBody'),/回数を直す/);await button(l)}await hit('レミニセンス','精神世界中の弱🍒');const c=await cur();assert.deepEqual(c.events.filter(e=>e.type==='extra').map(e=>e.sel.key),['g33','miss']);assert.equal(c.events.at(-1).trig,'精神世界中の弱🍒');assert.equal(c.rare.cherryW.n,0);await remember();await click('#bUndo');assert.equal((await cur()).events.filter(e=>e.type==='extra').length,2);await click('#bUndo');assert.equal((await cur()).events.at(-1).sel.key,'g33')});
  await test('T2',async()=>{await start();await hit('レミニセンス','規定G数',[200]);const e=(await cur()).events.at(-1);assert.equal(e.kiteiG,200);absent(e,['kiteiCands']);assert.match(e.text,/規定 200G/);await remember()});
  await test('T3',async()=>{await start();await hit('レミニセンス','規定G数',[300,200]);const e=(await cur()).events.at(-1);assert.deepEqual(e.kiteiCands,[200,300]);absent(e,['kiteiG']);assert.match(e.text,/規定 200・300G候補/);await remember()});
  await test('T4',async()=>{await start();await openHit();await button('複数候補');await chip(200);await button('当選を記録');assert.equal((await cur()).events.filter(e=>e.type==='hitStart').length,0);assert.match(await text('#toast'),/複数候補は2つ以上/);await button('1つ');await button('当選を記録');assert.equal((await cur()).events.at(-1).kiteiG,200);await click('#bUndo');await openHit();await button('複数候補');await chip(200);await chip(300);await button('1つ');assert.equal(await ev('return document.querySelectorAll("[data-kitei-value].on").length'),0)});
  await test('T5',async()=>{await start();await openHit();await chip(200);await button('レア役');await button('当選を記録');absent((await cur()).events.at(-1),['kiteiG','kiteiCands'])});
  await test('T6',async()=>{await start();await hit('レミニセンス','規定G数',[200]);legacy=await state();Object.assign(legacy.cur.setup,{lastHit:'czFail',prevCzTrig:'規定G数',prevCzKiteiG:210});legacy.cur.events.at(-1).kiteiG=210;legacy.cur.events.at(-1).text=legacy.cur.events.at(-1).text.replace('200G','210G');await h.seed(page,legacy,'slot-tools-rec');await edit();assert.ok(await shown('[data-kitei-value="210"].on'));assert.match(await text('[data-kitei-value="210"]'),/210G（旧入力）/);await click('#shClose');assert.equal((await cur()).setup.prevCzKiteiG,210);await quit();const out=JSON.parse(await exportNote())[0];assert.equal(out.payload.setup.prevCzKiteiG,210);assert.equal(out.payload.events.find(e=>e.type==='hitStart').kiteiG,210);await h.seed(page,legacy,'slot-tools-rec');await edit();await chip(200);await button('この内容で直す');assert.equal((await cur()).setup.prevCzKiteiG,200)});
  await test('T7',async()=>{await start();await openHit();await chip(200);await button('AT直撃');assert.deepEqual(await ev('return [...document.querySelectorAll("#shBody .opts")[1].querySelectorAll("button")].filter(b=>b.getClientRects().length).map(b=>b.textContent)'),['リプレイ','レア役','引き戻し','天井','不明']);assert.equal(await shown('[data-num-field=kiteiG]'),false);await button('当選を記録');assert.equal((await cur()).events.at(-1).trig,null)});
  await test('T8',async()=>{await seat();await choose('lastHit','CZ失敗');await choose('prevCzTrig','規定G数');await choose('prevCzKiteiG','複数候補');await chip(100,'#scSetup');await chip(200,'#scSetup');await click('#stStart');assert.deepEqual((await cur()).setup.prevCzKiteiCands,[100,200]);absent((await cur()).setup,['prevCzKiteiG']);await edit();await choose('prevCzTrig','レア役','[data-setup-edit]');await button('この内容で直す');absent((await cur()).setup,['prevCzKiteiG','prevCzKiteiCands'])});
  await test('T9',async()=>{await start();await hit('AT直撃','リプレイ');await grid('獲得枚数示唆');await button('666 OVER');assert.equal(await shown('#sheet.open'),false);assert.equal((await cur()).events.at(-1).sel.key,'o666');await click('#bUndo');await grid('獲得枚数示唆');await button('456 OVER');assert.deepEqual((await cur()).events.filter(e=>e.extra==='獲得枚数示唆').map(e=>e.sel.key),['o456']);await remember();await grid('獲得枚数示唆');await button('456 OVER');await click('#bUndo');assert.equal((await cur()).events.filter(e=>e.extra==='獲得枚数示唆').length,1);await grid('AT 終了');assert.doesNotMatch(await text('#shBody'),/獲得枚数示唆|666 OVER/)});
  await test('T10',async()=>{await start('リセット確認');for(let i=0;i<5;i++){await hit();await end()}await hit();await end('成功');t10=await state();await finishAt();await hit();await end();const m=Object.values(await marks());assert.deepEqual(m.map(x=>x.reset),['R','R','R','R','R','R','R',null]);await remember()});
  await test('T11',async()=>{assert.ok(t10);await h.seed(page,t10,'slot-tools-rec');await click('#bUndo');assert.equal((await cur()).hit.label,'レミニセンス');assert.deepEqual(Object.values(await marks()).map(x=>x.reset),Array(6).fill('R'));assert.match(await text('#log'),/R/)});
  await test('T12',async()=>{await start('リセット推定');for(let i=0;i<2;i++){await hit();await end()}assert.deepEqual(Object.values(await marks()).map(x=>x.reset),['R?','R?']);await judge('据え置き確認');assert.equal((await cur()).setup.seatState,'keepConfirmed');assert.equal((await cur()).events.at(-1).text,'リセット判定：推定→据え置き確認');assert.deepEqual(Object.values(await marks()).map(x=>x.reset),[null,null]);t12=await state();await remember()});
  await test('T13',async()=>{assert.ok(t12);await h.seed(page,t12,'slot-tools-rec');await click('#bUndo');assert.equal((await cur()).setup.seatState,'resetGuess');assert.equal((await cur()).events.some(e=>e.extra==='リセット判定'),false);assert.deepEqual(Object.values(await marks()).map(x=>x.reset),['R?','R?']);await h.seed(page,t12,'slot-tools-rec');await edit();await choose('seatState','リセット確認','[data-setup-edit]');await button('この内容で直す');await click('#bUndo');assert.equal((await cur()).setup.seatState,'resetConfirmed')});
  await test('T14',async()=>{await start('リセット後・AT未当選（途中から）');await hit('AT直撃','リプレイ');assert.equal(Object.values(await marks()).at(-1).reset,'R');assert.match(await text('#log .hit-marks'),/R/);await remember()});
  await test('T15',async()=>{await start(null,30);await g(80);await hit('レミニセンス','レア役');assert.equal(Object.values(await marks()).at(-1).within100,'100?');assert.match(await text('#log .hit-marks'),/100\?/);await remember()});
  await test('T16',async()=>{await start();await hit();await end();await g(112);await hit('レミニセンス','規定G数',[100]);assert.equal(Object.values(await marks()).at(-1).within100,'100');assert.equal(await text('#log .hit-marks'),'100');await remember()});
  await test('T17',async()=>{await start();await hit();await end();await hit('レミニセンス','規定G数',[100,150]);assert.equal(Object.values(await marks()).at(-1).within100,null);await remember()});
  await test('T18',async()=>{await start(null,150);await g(170);await hit('レミニセンス','レア役');assert.equal(Object.values(await marks()).at(-1).within100,null);await start(null,0,'/tools/rec/no-stats.html');await hit('レミニセンス','規定G数',[100]);assert.equal((await cur()).events.at(-1).kiteiG,100);assert.equal(await ev('return document.querySelectorAll(".hit-marks").length'),0)});
  await test('T19',async()=>{
    // Complete each captured UI-created record through the real end-session action.
    const envelopes=[];for(let i=0;i<samples.length;i++){const data=fresh();data.cur={...samples[i],id:'hanbetsu-'+i};await h.seed(page,data,'slot-tools-rec');await quit();envelopes.push(...JSON.parse(await exportNote()))}
    const oldDirect=structuredClone(envelopes.find(e=>e.payload.events.some(x=>x.via==='AT直撃')));oldDirect.sessionId='old-direct';oldDirect.payload.events.find(e=>e.via==='AT直撃').trig='規定G数';envelopes.push(oldDirect);
    await h.open('/empty');await ev('await new Promise((r,j)=>{const q=indexedDB.deleteDatabase("slot-tools-nisshi");q.onsuccess=r;q.onerror=j})');
    const origin=await ev('return location.origin');await send('Page.navigate',{url:origin+'/tools/nisshi/index.html'});
    for(let i=0;i<200;i++){if(await ev('return typeof db!=="undefined"&&!!db&&!!document.querySelector("#file-import")').catch(()=>false))break;await new Promise(r=>setTimeout(r,30))}
    await ev(`const i=document.querySelector('#file-import'),dt=new DataTransfer();dt.items.add(new File([${JSON.stringify(JSON.stringify(envelopes))}],'hanbetsu.json',{type:'application/json'}));i.files=dt.files;i.dispatchEvent(new Event('change',{bubbles:true}))`);
    for(let i=0;i<200;i++){if(await ev('return document.querySelector("#preview").open&&!document.querySelector("#import-confirm").disabled'))break;await new Promise(r=>setTimeout(r,30))}await click('#import-confirm');
    for(let i=0;i<200;i++){if(await ev('return !document.querySelector("#preview").open'))break;await new Promise(r=>setTimeout(r,30))}
    const report=await ev('const rows=rawPlays.filter(p=>p.source==="rec"),a=PlayStats.aggregate(rows),cz=PlayStats.czRows(rows);return {count:rows.length,unknown:a.atCauses["不明"],legacy:a.atCauses["直撃（契機不明）"],groups:cz.groups}');assert.equal(report.count,envelopes.length);assert.equal(report.unknown,0);assert.equal(report.legacy,1);assert.ok(report.groups.some(g=>g.kiteiLabel==='規定200・300G候補'));
    await click('[data-page="analysis"]');await click('[data-filter-toggle]');await input('#machine-search','東京喰種');await click('[data-filter="machine"]');await click('[data-stats-tab="detail"]');
    await ev('document.querySelectorAll(".stats-content details").forEach(d=>{if(!d.open)d.querySelector("summary").click()})');
    assert.match(await text('.stats-content'),/レミニセンス／規定G数／規定200・300G候補/);
    await ev('await mutate(d=>{const p=d.plays.find(p=>p.source==="rec");p.raw.setup={...p.raw.setup,lastHit:"czFail",prevCzTrig:"規定G数",prevCzKiteiCands:[200,300]};delete p.raw.setup.prevCzKiteiG;delete p.raw.setup.prevCzLcdG;delete p.statsFix})');
    await click('[data-stats-tab="history"]');assert.match(await text('.stats-history'),/前回CZ ／規定G数 ／規定G数：200・300G候補/);
  });
  await test('T20',async()=>{
    await ev('const p=structuredClone(rawPlays.find(p=>p.source==="rec"));await mutate(d=>{d.plays=[[200,300],[100,200]].map((a,i)=>{const q=structuredClone(p);q.id="filter-"+i;q.sourceId=q.id;q.raw.setup={lastHit:"czFail",prevCzTrig:"規定G数",prevCzKiteiCands:a};delete q.statsFix;return q})})');
    await click('[data-stats-toggle]');await click('[data-stats-filter="lastHit"][value="czFail"]');await click('[data-stats-filter="prevCzTrig"][value="規定G数"]');
    for(const [key,value] of [['prevCzKiteiG_min',200],['prevCzKiteiG_max',400]]){await click('[data-stats-filter="'+key+'"]');await click('[data-number="クリア"]');for(const n of String(value))await click('[data-number="'+n+'"]');await click('[data-number="use"]')}
    assert.match(await text('[data-stat="targets"]'),/自動 1台/);
    assert.equal(await ev('return statsMatches({prevCzKiteiCands:[200,400]},{prevCzKiteiG_max:400})'),false);
    assert.deepEqual(await ev('return PlayStats.effectiveSetup({source:"rec",raw:{machineId:"tokyoghoul",setup:{lastHit:"czFail",prevCzTrig:"規定G数",prevCzKiteiCands:[200,300]}},statsFix:{prevCzKiteiG:200}})'),{lastHit:'czFail',prevCzTrig:'規定G数',prevCzKiteiG:200});
  });
  await test('T21',async()=>{
    await start('リセット推定');await edit();await choose('lastHit','CZ失敗','[data-setup-edit]');await choose('prevCzTrig','規定G数','[data-setup-edit]');await choose('prevCzKiteiG','複数候補','[data-setup-edit]');await chip(100);await chip(200);await button('この内容で直す');
    await grid('レア役');await button('残り30G');await grid('レア役');await button('精神世界中の弱🍒ハズレ');await hit('レミニセンス','規定G数',[200,300]);await end();await judge('据え置き確認');await hit('AT直撃','リプレイ');await grid('獲得枚数示唆');await button('666 OVER');await quit();await note();await click('#nExpJson');const backup=await ev('return document.querySelector("#shBody textarea").value');const saved=(await state()).sessions;
    const other=await harness({[page]:source},'hanbetsu-import');try{await other.seed(page,fresh(),'slot-tools-rec');await other.click('#hdMenu');await other.button('ノートを開く');await other.click('#nImpOpen');await other.input('#shBody textarea',backup);await other.button('取り込む');assert.deepEqual(await other.ev('return __rec.S.sessions'),saved);assert.deepEqual(await other.ev('return __errs'),[])}finally{await other.close()}
    const invalid=await ev('const c=structuredClone(__rec.S.sessions[0]);return [[200],[300,200],[200,200],[49,100],[100,601],[100,150.5],null,"200,300"].map(v=>{const x=structuredClone(c);x.events.find(e=>e.type==="hitStart").kiteiCands=v;return __rec.validSession(x)})');assert.deepEqual(invalid,Array(8).fill(false));
    assert.deepEqual(await ev('const c=structuredClone(__rec.S.sessions[0]);return [[200],[300,200],[200,200],null,"200,300"].map(v=>{const x=structuredClone(c);x.setup.prevCzKiteiCands=v;return __rec.validSession(x)})'),Array(5).fill(false));
    assert.equal(await ev('const c=structuredClone(__rec.S.sessions[0]);c.events.find(e=>e.extra==="リセット判定").sel.from=1;return __rec.validSession(c)'),false);
    assert.doesNotMatch(backup,/"within100"|"hitMarks"|"reset":/);
  });
  await test('T23',async()=>{
    await start();await hit('レミニセンス','規定G数',[200]);await end();await quit();await note();await click('#nExpJson');const backup=JSON.parse(await ev('return document.querySelector("#shBody textarea").value'));await click('#shClose');
    const baseSess=(await state()).sessions[0],czSetup={lastHit:'czFail',prevCzTrig:'規定G数'};
    const make=(id,hitFields,setup)=>{const s=structuredClone(baseSess);s.id=id;const e=s.events.find(e=>e.type==='hitStart');delete e.kiteiG;delete e.kiteiCands;Object.assign(e,hitFields);s.setup={...s.setup,...setup};return s};
    const rejected=[make('t23-bad-hit',{kiteiG:200,kiteiCands:[50,100]},{}),make('t23-bad-setup',{kiteiG:200},{...czSetup,prevCzKiteiG:200,prevCzKiteiCands:[50,100]})];
    const accepted=[make('t23-legacy',{kiteiG:210},{...czSetup,prevCzKiteiG:210}),make('t23-single',{kiteiG:200},{}),make('t23-cands',{kiteiCands:[50,100]},{})];
    assert.deepEqual(await ev('return '+JSON.stringify([...rejected,...accepted])+'.map(s=>__rec.validSession(s))'),[false,false,true,true,true]);
    await h.seed(page,fresh(),'slot-tools-rec');await note();await click('#nImpOpen');await input('#shBody textarea',JSON.stringify({...backup,sessions:[...rejected,...accepted]}));await button('取り込む');
    assert.deepEqual((await state()).sessions.map(s=>s.id).sort(),accepted.map(s=>s.id).sort());
    for(const s of accepted)assert.deepEqual((await state()).sessions.find(x=>x.id===s.id),s);
    await settle();await note();await click('#nExpJson');const out=JSON.parse(await ev('return document.querySelector("#shBody textarea").value'));await click('#shClose');
    for(const s of accepted)assert.deepEqual(out.sessions.find(x=>x.id===s.id),s);
  });
  await test('T22',async()=>{const dimensions=[];for(const width of [360,390]){await h.width(width);for(const url of [old,page]){const revision=url===old?'before':'after';await start('リセット推定',0,url);await grid('レア役');if(url===page)dimensions.push(await measure('#shBody'));await shot('rare',width,revision);await click('#shClose');await openHit();if(url===page)await chip(200);await shot('hit-single',width,revision);if(url===page){await button('複数候補');for(const n of [50,100,150,250,300,400,500,600])await chip(n);dimensions.push(await measure('#shBody'))}await shot('hit-multiple',width,revision);await click('#shClose');await hit('AT直撃',url===old?'レア役':'リプレイ');await shot('at',width,revision);if(url===page){await grid('獲得枚数示唆');dimensions.push(await measure('#shBody'))}await shot('over',width,revision);if(url===page)await click('#shClose');await click('#bUtil');await shot('menu',width,revision);if(url===page){await button('リセット判定');dimensions.push(await measure('#shBody'));await shot('reset-judge',width,revision)}else await shot('reset-judge',width,revision);await click('#shClose');await shot('log',width,revision);if(url===page){assert.match(await text('#log .hit-marks'),/R\?/);dimensions.push(await measure('#log'))}}}fs.writeFileSync(path.join(shots,'dimensions.json'),JSON.stringify(dimensions,null,2))});
}finally{fs.writeFileSync(path.join(h.artifacts,'results.json'),JSON.stringify(results,null,2));await h.close()}
console.log(`PASS ${results.filter(r=>r.ok).length} / FAIL ${results.filter(r=>!r.ok).length}`);
if(results.some(r=>!r.ok))process.exitCode=1;
