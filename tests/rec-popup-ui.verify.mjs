// Popup-only rendering and persisted-data parity against the complete bfa8805 baseline.
import {zeroCycle,assertParity} from './rec-parity.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {harness,root} from './rec-tokyoghoul.verify.mjs';
const current='/tools/rec/index.html',before='/tools/rec/popup-before.html';
const source=fs.readFileSync(path.join(root,current),'utf8');
const git=file=>execFileSync('git',['-c','safe.directory='+root,'show','bfa8805:'+file],{cwd:root,encoding:'utf8',maxBuffer:8e6});
const oldDefinition=git('js/defs/tokyoghoul.js');
const script=/<script src="\.\.\/\.\.\/js\/defs\/tokyoghoul\.js\?v=[^"]+"><\/script>/g;
let baseline=git('tools/rec/index.html');
assert.equal([...baseline.matchAll(script)].length,1,'Baseline must replace exactly one definition script');
baseline=baseline.replace(script,()=>'<script>'+oldDefinition+'</script>');
const fixBefore='/tools/rec/popup-fix02-before.html';
const fixBaseline=execFileSync('git',['-c','safe.directory='+root,'show','e5ef521:tools/rec/index.html'],{cwd:root,encoding:'utf8',maxBuffer:8e6});
const positionBlock=s=>s.match(/function positionSheet\(\)\{[\s\S]*?\n\}/)[0];
const originalPosition=positionBlock(baseline).replace('function positionSheet','function baselinePositionSheet').replaceAll('_posRaf','baselinePosRaf');
const marker='\n})();\n</script>';
assert.equal(source.split(marker).length,2);
const served=source.replace(marker,`\nlet baselinePosRaf=null;${originalPosition}\nqueueMicrotask(()=>Object.assign(window.__rec,{fitSheetToViewport,baselinePositionSheet}));${marker}`);
const h=await harness({[current]:served,[before]:baseline,[fixBefore]:fixBaseline},'popup-ui');
const {ev,click,input}=h,results=[],measures={},positions=[];
const shots=process.env.REC_POPUP_SHOTS||h.artifacts;
fs.mkdirSync(shots,{recursive:true});
await h.send('Page.addScriptToEvaluateOnNewDocument',{source:`const RealDate=Date;window.Date=class extends RealDate{constructor(...a){super(...(a.length?a:['2026-12-04T04:00:00Z']))}static now(){return 1796356800000}};`});
const labels={tokyoghoul:'東京喰種',vivy:'ViVY',karakuri2:'からくりサーカス2',hibireturn:'ハイビリターン30'};
const button=(label,scope='#shBody,#shFoot,#navMenu')=>ev(`const b=[...document.querySelectorAll(${JSON.stringify(scope)})].flatMap(n=>[...n.querySelectorAll('button')]).find(b=>b.getClientRects().length&&(b.getAttribute('aria-label')===${JSON.stringify(label)}||b.textContent===${JSON.stringify(label)}||b.childNodes[0]?.textContent===${JSON.stringify(label)}));if(!b)throw Error('missing button '+${JSON.stringify(label)}+' in '+document.querySelector('#shBody').textContent);b.click();`);
const grid=label=>button(label,'#gridRows');
const close=()=>click('#shClose');
const state=()=>ev('return structuredClone({sessions:__rec.S.sessions,cur:__rec.S.cur})');
const clean=v=>Array.isArray(v)?v.map(clean):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([k])=>!['id','op','tk','sessionId','at','startAt','endAt','startedAt','endedAt','createdAt','updatedAt','exportedAt','creditAt','prevCreditAt'].includes(k)).map(([k,x])=>[k,clean(x)])):v;
const settle=()=>ev('await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');
const cond={id:'c',kind:'slot',label:'20スロ',lend:50,exchPer1000:50,replayUnit:50,replayLimit:{mode:'none',value:null}};
async function start(machine='generic',url=current,pachi=false,parity=false){
 await h.seed(url,{sessions:[],cur:null,settings:{lend:50},stores:[{id:'store',name:'架空検証店',conds:[cond,{...cond,id:'p',kind:'pachinko',label:'4パチ',lend:250,exchPer1000:250}]}]},'slot-tools-rec');
 if(machine==='generic')await input('#stMachine','架空汎用');else await button(labels[machine],'#stMachines');
 await input('#stShop','架空の別店舗');await input('#stRealG',123);await input('#stMedal',100);
 if(pachi){await input('#stLend',250)}
 if(parity && url===current && machine==='generic')await zeroCycle(click,button);
 await click('#stStart');assert.equal((await state()).cur.machineId,machine);
}
async function note(){await click('#hdMenu');await button('ノートを開く')}
async function stock(){await click('#hdMenu');await button('店舗・貯玉管理');await ev('document.querySelectorAll(".stock-area[aria-expanded=false]").forEach(n=>n.click())')}
const hitConfirm=()=>ev('return document.querySelector("#shFoot")?.innerText.includes("当選を記録")||false');
async function hit(machine,cz=false){
 if(machine==='vivy'){await grid('AT当選');if(await hitConfirm())await button('当選を記録','#shFoot');return}
 await grid('当選');await button(machine==='tokyoghoul'?(cz?'レミニセンス':'エピソードボーナス'):machine==='karakuri2'?(cz?'機械仕掛けの女神':'AT直撃'):machine==='hibireturn'?'BIG':'AT');
 if(machine==='karakuri2')await button('強チェリー');
 if(machine!=='generic')await button('当選を記録');
 if(machine==='karakuri2'&&!cz)await button('記録する');
}
async function numeric(){await click('[data-cnt=realG]');await click('#kpClear');for(const d of '150')await button(d,'#kpKeys');await click('#kpOk');if(await ev('return document.querySelector("#sheet").classList.contains("open")'))await button('差を保つ')}
async function end(machine){
 if(machine==='vivy'){await grid('AT終了');await button('リブートゾーンへ');await grid('リブート失敗');await button('終了する');return}
 const label=(await state()).cur.hit.label;await grid(label+' 終了');
 if(machine==='karakuri2'){await button('失敗');await button('失敗を記録')}
 else await click('#shFoot .go');
}
async function exportJSON(){await note();await click('#nExpJson');const out=JSON.parse(await ev('return document.querySelector("#shBody textarea").value'));await close();return out}
async function journey(machine,url,pachi=false){
 await start(machine,url,pachi,true);await numeric();
 await grid('レア役');await button(machine==='generic'?'🍒':machine==='hibireturn'?'🍒チェリー':'弱🍒');if(await ev('return document.querySelector("#sheet").classList.contains("open")'))await close();
 if(machine==='tokyoghoul'){
  await grid('🍉加算');await button('+600（MAX）');assert.equal((await state()).cur.events.at(-1).add,600);
  await grid('前兆');await button('前兆ステージ');
  await grid('示唆');await button('招待状（規定G数示唆）');await button('今夜のディナーを楽しもう');assert.equal((await state()).cur.events.at(-1).text,'示唆：招待状（規定G数示唆）　今夜のディナーを楽しもう');
 }else if(machine==='vivy'){await grid('規定到達');await button('アーカイブモード');await grid('示唆');await button('ニーアランド')}
 else if(machine==='karakuri2'){await grid('前兆煽り');await click('#shBody .opts button');}
 await grid('メモ');await input('#shBody textarea','前後一致メモ');await button('記録する');await click('#bUndo');
 await hit(machine,machine==='karakuri2');await end(machine);
 await click('#bUtil');await button('やめる・記録する');await input('#shBody input',350);await button('終了する');
 const saved=await state();await ev('while(!__rec.ready)await new Promise(r=>setTimeout(r,20))');await h.open('/empty');await h.open(url);const reloaded=await state();assert.equal(reloaded.sessions.length,saved.sessions.length);await note();
 await click('#nImpOpen');await input('#shBody textarea','未確定');await close();
 await stock();await button('口座','#scStock');await close();await button('⚙','#scStock');if(pachi){await click('#shBody .lg');await click('#shBody .lg:nth-child(2)');assert.ok((await ev('return document.querySelector("#shBody").textContent')).includes('パチンコ'));}await close();
 return clean({saved,state:await state(),json:await exportJSON()});
}
async function test(id,fn){try{await fn();assert.deepEqual(await ev('return __errs'),[]);results.push({id,ok:true});console.log('PASS '+id)}catch(e){results.push({id,ok:false,error:e.stack});console.error('FAIL '+id+' '+e.stack);await h.snapshot('FAIL-'+id)}}
async function layout(){await settle();return ev(`const body=document.querySelector('#shBody'),opts=body.querySelector('.opts'),r=opts?.firstElementChild?.getBoundingClientRect();return {width:innerWidth,scroll:document.documentElement.scrollWidth,bodyScroll:body.scrollWidth,bodyWidth:body.clientWidth,center:r?(r.top+r.bottom)/2:null,buttons:[...document.querySelectorAll('#sheet button')].filter(b=>b.getClientRects().length).map(b=>{const r=b.getBoundingClientRect(),s=getComputedStyle(b);return {text:b.getAttribute('aria-label')||b.textContent,height:r.height,width:r.width,scroll:b.scrollWidth,client:b.clientWidth,top:r.top,bottom:r.bottom,font:s.fontSize,bg:s.backgroundColor,border:s.borderTopWidth,borderColor:s.borderTopColor,shadow:s.boxShadow,check:getComputedStyle(b,'::before').content}})}`)}
async function screenshot(screen,width,version){await settle();const r=await h.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(shots,screen+'_'+width+'_'+version+'.png'),Buffer.from(r.data,'base64'))}
async function position(){
 await settle();return ev(`
 const body=document.querySelector('#shBody'),opts=body.querySelector('.opts'),first=opts?.firstElementChild;
 const grid=[...document.querySelectorAll('#gridRows .grow')].at(-1).getBoundingClientRect();
 const target=(grid.top+grid.bottom)/2,open=document.querySelector('#sheet').classList.contains('open');
 if(!open||!first)return {target,center:null,distance:null,reason:open?'Open confirmation sheet; no choice grid':'Action records immediately; no popup choices'};
 const rect=n=>{const r=n.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,width:r.width,height:r.height}};
 const firstRect=rect(first),row=[...opts.children].map(rect).filter(r=>r.top===firstRect.top);
 const center=(Math.min(...row.map(r=>r.top))+Math.max(...row.map(r=>r.bottom)))/2;
 const visible=r=>!!r&&r.width>0&&r.height>0&&r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth;
 const br=rect(body),bodyVisible={top:Math.max(0,br.top+body.clientTop),bottom:Math.min(innerHeight,br.top+body.clientTop+body.clientHeight),left:Math.max(0,br.left+body.clientLeft),right:Math.min(innerWidth,br.left+body.clientLeft+body.clientWidth)};
 const choices=rect(opts),go=document.querySelector('#shFoot .go');
 const fitsBody=r=>visible(r)&&r.top>=bodyVisible.top&&r.bottom<=bodyVisible.bottom&&r.left>=bodyVisible.left&&r.right<=bodyVisible.right;
 const triggers=[...body.querySelectorAll('.opts button.q4')].filter(b=>['強チェリー','スルー天井','ロングフリーズ'].includes(b.textContent)).map(b=>{const walker=document.createTreeWalker(b,NodeFilter.SHOW_TEXT),tops=new Set();let node;while(node=walker.nextNode()){const range=document.createRange();range.selectNodeContents(node);for(const r of range.getClientRects())if(r.height>0)tops.add(r.top)}return {text:b.textContent,font:getComputedStyle(b).fontSize,lines:tops.size}});
 return {target,center,distance:Math.abs(center-target),goVisible:go?visible(rect(go)):false,choicesVisible:fitsBody(choices)&&[...opts.children].every(n=>fitsBody(rect(n))),choices,bodyVisible,triggers};`);
}
const screens=[['tg-add','tokyoghoul','🍉加算'],['tg-zen','tokyoghoul','前兆'],['tg-hints','tokyoghoul','示唆'],['tg-hit','tokyoghoul','当選'],['tg-hit-bottom','tokyoghoul','当選'],['vivy-hit','vivy','AT当選'],['vivy-end','vivy','AT終了'],['karakuri-hit','karakuri2','当選'],['karakuri-cz-end','karakuri2','機械仕掛けの女神 終了'],['generic-rare','generic','レア役'],['generic-hit','generic','当選'],['account','generic'],['stores','generic'],['util','generic'],['import','generic']];
async function screenOpen(screen,machine,action,url){
 await start(machine,url);
 if(screen==='vivy-end')await hit(machine);
 if(screen==='karakuri-cz-end')await hit(machine,true);
 if(action)await grid(action);

 if(screen==='tg-hit-bottom'){await button('エピソードボーナス');await ev('document.querySelector("#shBody").scrollTop=10000')}
 if(screen==='account'||screen==='stores'){await stock();await button(screen==='account'?'口座':'⚙','#scStock')}
 if(screen==='util')await click('#bUtil');
 if(screen==='import'){await note();await click('#nImpOpen')}
}
const keyboardMeasures=[];
async function panePosition(){await settle();return ev(`const p=document.querySelector('#sheet .pane'),r=p.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,height:r.height,transform:p.style.transform,position:p.style.position,maxHeight:p.style.maxHeight,inlineTop:p.style.top,inlineLeft:p.style.left,inlineRight:p.style.right}`)}
async function restored(){
 const actual=await panePosition();
 assert.equal(actual.position,'',JSON.stringify(await ev('return {height:innerHeight,vh:visualViewport?.height,offset:visualViewport?.offsetTop,width:innerWidth,scroll:document.documentElement.scrollWidth}')));assert.equal(actual.maxHeight,'');assert.equal(actual.inlineTop,'');assert.equal(actual.inlineLeft,'');assert.equal(actual.inlineRight,'');
 await ev('__rec.baselinePositionSheet()');const expected=await panePosition();
 assert.deepEqual(actual,expected,'restored geometry and transform equal bfa8805 positionSheet on the same rendered content');
}
async function keyboardScreen(kind){
 await start('tokyoghoul');
 if(kind==='account'){
  const data=await ev('return structuredClone(__rec.S)');Object.assign(data.cur,{storeId:'store',condId:'c',cond,shop:'架空検証店'});
  await h.seed(current,data,'slot-tools-rec');await click('#bStock');
 }
 else {await grid(kind==='memo'?'メモ':'当選');if(kind!=='memo')await button('エピソードボーナス')}
 await settle();
 return kind==='credit'?'#shBody [data-field="cr"]':kind==='account'?'#shBody input':'#shBody textarea';
}
try{
 await h.send('Emulation.setFocusEmulationEnabled',{enabled:true});
 for(const width of [360,390])for(const kind of ['credit','hit-memo','memo','account'])await test('keyboard-'+kind+'-'+width,async()=>{
  await start();await h.width(width);const selector=await keyboardScreen(kind),saved=await state();
  const initialY=await ev('return scrollY');
  await ev(`document.querySelector(${JSON.stringify(selector)}).focus({preventScroll:true})`);await settle();
  for(const offsetTop of [0,120]){
   await ev(`__rec.fitSheetToViewport({height:480,offsetTop:${offsetTop}})`);
   const data=await ev(`const rect=n=>{const r=n.getBoundingClientRect();return {top:r.top,bottom:r.bottom,height:r.height}};return {head:rect(document.querySelector('#sheet .sh')),foot:rect(document.querySelector('#shFoot button')||document.querySelector('#shBody .go')||[...document.querySelectorAll('#shBody button')].find(b=>b.textContent==='照合する')),input:rect(document.activeElement),hint:(n=>n&&!n.classList.contains('hide')?rect(n):null)(document.querySelector('#shBody .more-hint')),body:rect(document.querySelector('#shBody')),pane:rect(document.querySelector('#sheet .pane')),scrollY}`);
   keyboardMeasures.push({kind,width,offsetTop,...data});
   for(const key of ['head','foot','input']){assert.ok(data[key].height>0);assert.ok(data[key].top>=offsetTop&&data[key].bottom<=offsetTop+480,JSON.stringify({key,...data}))}
   assert.ok(data.input.top>=data.body.top&&data.input.bottom<=data.body.bottom,'input not clipped by body');if(data.hint)assert.ok(data.input.bottom<=data.hint.top+0.5,'input not covered by more-hint '+JSON.stringify(data));
   assert.equal(data.pane.bottom,offsetTop+480);assert.ok(data.pane.top>=offsetTop+8);assert.equal(data.scrollY,initialY);
   await screenshot('keyboard-'+kind+'-offset'+offsetTop,width,'after');
   await ev('__rec.fitSheetToViewport({height:844,offsetTop:0})');await restored();
  }
  await ev('__rec.fitSheetToViewport({height:480,offsetTop:120});document.activeElement.blur()');await restored();
  await ev(`document.querySelector(${JSON.stringify(selector)}).focus({preventScroll:true});__rec.fitSheetToViewport({height:480,offsetTop:0})`);
  await close();await settle();
  assert.deepEqual(await ev(`const s=document.querySelector('#sheet .pane').style;return [s.position,s.top,s.left,s.right,s.maxHeight,s.transform]`),['','','','','','']);
  await grid('メモ');await restored();
  await ev(`document.querySelector('#shBody textarea').focus({preventScroll:true});__rec.fitSheetToViewport({height:480,offsetTop:120})`);
  await grid('当選');await restored();
  assert.equal(await ev('return scrollY'),initialY);assert.deepEqual(await state(),saved);
 });
 await test('keyboard-wide-centered',async()=>{
  await h.send('Emulation.setDeviceMetricsOverride',{width:800,height:900,deviceScaleFactor:1,mobile:false});
  await start('tokyoghoul');await grid('メモ');await settle();const prior=await panePosition();
  await ev(`document.querySelector('#shBody textarea').focus({preventScroll:true});__rec.fitSheetToViewport({height:500,offsetTop:0})`);
  const fitted=await panePosition();assert.equal(fitted.position,'fixed');assert.equal(fitted.left,prior.left);assert.equal(fitted.right,prior.right);assert.equal(fitted.bottom,500);
  await ev(`__rec.fitSheetToViewport({height:900,offsetTop:0})`);await restored();
 });
 await test('keyboard-no-visualViewport',async()=>{
  await start('tokyoghoul');await grid('当選');await settle();const prior=await panePosition();
  await ev(`Object.defineProperty(window,'visualViewport',{configurable:true,value:undefined});document.querySelector('#shBody textarea').focus({preventScroll:true});__rec.fitSheetToViewport();__rec.fitSheetToViewport(null)`);
  assert.deepEqual(await panePosition(),prior);await close();await grid('メモ');await restored();
 });
 await test('keyboard-viewport-events-and-focus-transfer',async()=>{
  await keyboardScreen('credit');
  await ev(`window.__fakeVV={height:844,offsetTop:0};for(const key of ['height','offsetTop'])Object.defineProperty(visualViewport,key,{configurable:true,get:()=>__fakeVV[key]});document.querySelector('#shBody [data-field="cr"]').focus({preventScroll:true});__fakeVV.height=480;visualViewport.dispatchEvent(new Event('resize'))`);
  assert.equal((await panePosition()).bottom,480);
  await ev(`__fakeVV.offsetTop=120;visualViewport.dispatchEvent(new Event('scroll'));document.querySelector('#shBody textarea').focus({preventScroll:true})`);
  const fitted=await panePosition();assert.equal(fitted.bottom,600);assert.equal(fitted.position,'fixed');
  assert.ok(await ev(`const r=document.activeElement.getBoundingClientRect(),b=document.querySelector('#shBody').getBoundingClientRect();return r.top>=b.top&&r.bottom<=b.bottom`));
  await ev(`document.activeElement.blur()`);await restored();
  await ev(`document.querySelector('#shBody textarea').focus({preventScroll:true})`);assert.equal((await panePosition()).position,'fixed');
  await grid('メモ');await settle();
  // The memo screen intentionally autofocuses after 80ms; inspect replacement before that timer.
  await close();await grid('当選');await restored();
  await ev(`__fakeVV.height=844;__fakeVV.offsetTop=0;visualViewport.dispatchEvent(new Event('resize'));delete visualViewport.height;delete visualViewport.offsetTop`);
  assert.equal(await ev('return scrollY'),0);
 });
 await test('two-line-360-inventory',async()=>{
  const rows=[],coverage=[];
  await start();await h.width(360);
  async function collect(machine,screen){
   await settle();
   const buttons=await ev(`if(!document.querySelector('#sheet').classList.contains('open'))return [];return [...document.querySelectorAll('#sheet button')].filter(b=>b.getClientRects().length&&!b.querySelector('span.pop-wrap,small')).map(b=>{const walker=document.createTreeWalker(b,NodeFilter.SHOW_TEXT),tops=new Set();let node;while(node=walker.nextNode()){const range=document.createRange();range.selectNodeContents(node);for(const r of range.getClientRects())if(r.height>0&&r.width>0)tops.add(r.top)}return {button:b.textContent,lines:tops.size}}).filter(b=>b.lines>=2)`);
   coverage.push({machine,screen});rows.push(...buttons.map(b=>({machine,screen,...b})));
  }
  for(const [screen,machine,action] of screens){await screenOpen(screen,machine,action,current);await collect(labels[machine]||'汎用',screen)}
  for(const machine of ['tokyoghoul','vivy','karakuri2','hibireturn','generic']){
   await start(machine);
   const definition=await ev(`return structuredClone(__rec.MACHINES[${JSON.stringify(machine)}])`);
   const actions=['レア役',...(definition.stages?[machine==='vivy'?'示唆':'ステージ']:[]),...(definition.extras||[]).map(x=>x.label)];
   for(const action of actions){
    await start(machine);await grid(action);await collect(labels[machine]||'汎用',action);
    const extra=definition.extras?.find(x=>x.label===action);
    for(const item of extra?.items||[]){await start(machine);await grid(action);await button(item.label);await collect(labels[machine]||'汎用',action+' / '+item.label)}
   }
  }
  await start('generic',current,true);await grid('レア役');await collect('汎用（パチンコ条件）','レア役');await close();await grid('当選');await collect('汎用（パチンコ条件）','当選');await close();
  await stock();await button('貯玉','#scStock');await collect('汎用（パチンコ条件）','貯玉口座');await close();
  await button('⚙','#scStock');await click('#shBody .lg');await click('#shBody .lg:nth-child(2)');await collect('汎用（パチンコ条件）','店舗設定');
  fs.writeFileSync(path.join(h.artifacts,'two-line-360.json'),JSON.stringify(rows,null,2));
  fs.writeFileSync(path.join(h.artifacts,'two-line-360-coverage.json'),JSON.stringify(coverage,null,2));
  console.log('two-line-360 '+JSON.stringify(rows));
  for(const width of [360,390])for(const [url,version] of [[before,'before'],[fixBefore,'fix01'],[current,'after']]){await h.width(width);await start('vivy',url);await grid('示唆');await screenshot('vivy-hints',width,version)}
 });
 await test('generic-cycle-at-end',async()=>{
  for(const choice of ['0に戻す','そのまま']){
   await start();assert.equal((await state()).cur.c3,1);
   await hit('generic');await grid('AT 終了');
   assert.match(await ev('return document.querySelector("#shBody").innerText'),/周期をリセットしますか（今 1）/);
   await click('#shFoot .go');
   const pending=(await state()).cur;
   assert.equal(pending.mode,'at');assert.ok(!pending.events.some(e=>e.type==='hitEnd'));
   await button(choice);await click('#shFoot .go');
   const done=(await state()).cur;
   assert.equal(done.mode,'normal');assert.equal(done.hit,null);
   assert.deepEqual(done.events.filter(e=>e.type==='hitEnd').map(e=>e.hit),['AT']);
  }
 });
 await test('scope-and-position-function',async()=>{
  // Remove only authorized calls; all original statements and their order must still match.
  const withoutFit=source.replace('function sheet(title,build){clearSheetViewport();','function sheet(title,build){')
   .replace('if(!opts){fitSheetToViewport();return;}','if(!opts)return;').replace('    fitSheetToViewport();\n','');
  for(const name of ['sheet','positionSheet']){const block=s=>s.slice(s.indexOf('function '+name+'('),s.indexOf('\n}',s.indexOf('function '+name+'('))+2);assert.equal(block(withoutFit),block(baseline),name+' original flow must remain unchanged')}
  const styles=[];for(const url of [before,current]){await start('tokyoghoul',url);styles.push(await ev(`return [...document.querySelectorAll('#scMain button,#kp button,#calc button,#navMenu button')].map(b=>{const s=getComputedStyle(b);return [b.id,b.className,s.fontSize,s.backgroundColor,s.color,s.borderColor,s.padding,s.minHeight]})`))}
  // 7a5a375 restyled only the two undo buttons in this comparison.
  for(const [id,size,padding] of [['bStepUndo','11px','4px 0px'],['bUndo','14px','4px 6px']]){
   const row=styles[0].find(r=>r[0]===id);
   row[2]=size;row[4]='rgb(242, 236, 225)';row[6]=padding;row[7]='46px';
  }
  assert.deepEqual(styles[1],styles[0]);
 });
 for(const machine of ['tokyoghoul','vivy','karakuri2','hibireturn','generic'])await test('parity-'+machine,async()=>assertParity(await journey(machine,current),await journey(machine,before)));
 await test('parity-generic-pachinko',async()=>assertParity(await journey('generic',current,true),await journey('generic',before,true)));
 await test('example-1-selection',async()=>{await start('tokyoghoul');await grid('当選');await button('エピソードボーナス');await settle();const d=(await layout()).buttons.find(b=>b.text==='エピソードボーナス');assert.equal(d.bg,'rgb(217, 164, 65)');assert.equal(d.border,'1px');assert.equal(d.borderColor,'rgb(255, 227, 163)');assert.equal(d.shadow,'rgb(255, 227, 163) 0px 0px 0px 1px inset');assert.equal(d.check,'"✓"');assert.deepEqual(await ev('return [...document.querySelector("#shBody .opts button.on").children].map(n=>[n.textContent,getComputedStyle(n).display])'),[['エピソード','inline-block'],['ボーナス','inline-block']])});
 await test('example-3-add-presentation',async()=>{await start('tokyoghoul');await grid('🍉加算');assert.equal(await ev('return document.querySelector("#shBody button[aria-label]").getAttribute("aria-label")'),'+600（MAX）');assert.equal(await ev('return document.querySelector("#shBody button[aria-label] small").textContent'),'MAX');assert.equal(await ev('return [...document.querySelectorAll("#shBody .pop-num")].every(b=>b.classList.contains("tone-green")&&getComputedStyle(b).fontSize==="23px")'),true)});
 await test('example-6-discard',async()=>{for(const selector of ['#shClose','#sheet']){await start('tokyoghoul');const prior=await state();await grid('当選');await button('エピソードボーナス');await click(selector);assert.equal(await ev('return document.querySelector("#sheet").classList.contains("open")'),false);assert.deepEqual(await state(),prior);await grid('当選');assert.equal(await ev('return [...document.querySelectorAll("#shBody .opts button.on")].filter(b=>b.textContent==="エピソードボーナス").length'),0)}});
 for(const width of [360,390])for(const [screen,machine,action] of screens)await test('layout-'+screen+'-'+width,async()=>{
  const dims=[];
  for(const [url,version] of [[before,'before'],[current,'after']]){await h.width(width);await screenOpen(screen,machine,action,url);dims.push(await layout());await screenshot(screen,width,version)}
  const [b,a]=dims;measures[screen+'-'+width]={before:b,after:a};assert.ok(a.scroll<=width);assert.ok(a.bodyScroll<=a.bodyWidth);
  for(const [i,btn] of a.buttons.entries()){assert.ok(btn.scroll<=btn.client,JSON.stringify(btn));assert.ok(btn.height>=44||btn.height>=(b.buttons[i]?.height||44),JSON.stringify(btn))}
  if(screen==='vivy-hit'){assert.equal(await hitConfirm(),true);assert.equal(await ev('return __rec.S.cur.mode'),'normal');assert.equal(await ev('return document.querySelector("#sheet").classList.contains("open")'),true);assert.ok(await ev('return !!document.querySelector("[data-field=cr]")'));return}
  const x=a.buttons.find(n=>n.text==='閉じる');assert.ok(x.width>=48&&x.height>=44);assert.equal(await ev('return document.querySelector("#shClose").getAttribute("aria-label")'),'閉じる');
  assert.equal(await ev('return getComputedStyle(document.querySelector("#shTitle")).fontSize'),'21px');
  assert.equal(await ev('return getComputedStyle(document.querySelector("#sheet .pane")).backgroundColor'),'rgb(32, 31, 27)');
  assert.ok(await ev('return [...document.querySelectorAll("#sheet input,#sheet textarea")].filter(n=>n.getClientRects().length).every(n=>getComputedStyle(n).fontSize==="18px"&&getComputedStyle(n).backgroundColor==="rgb(21, 21, 18)")'));
  if(screen==='tg-hit'||screen==='tg-hints'){
   const wanted=screen==='tg-hit'?['レミニセンス','大喰いの利世']:['アイキャッチ'];
   const lines=await ev(`return [...document.querySelectorAll('#shBody .opts button')].filter(b=>${JSON.stringify(wanted)}.includes(b.textContent)).map(b=>{const r=document.createRange();r.selectNodeContents(b);return {text:b.textContent,lines:r.getClientRects().length}})`);
   assert.equal(lines.length,wanted.length);for(const l of lines)assert.equal(l.lines,1,JSON.stringify(l));
  }
  if(screen==='tg-hit-bottom'){assert.ok(await ev('const b=document.querySelector("#shFoot .go").getBoundingClientRect();return b.top>=0&&b.bottom<=innerHeight'));await input('#shBody textarea','フォーカス確認');await ev('document.querySelector("#shBody textarea").focus()');assert.ok(await ev('return document.activeElement.tagName==="TEXTAREA"'));}
 });
 for(const height of [720,844])for(const [screen,machine,action] of screens.filter(([name,,action])=>action&&name!=='tg-hit-bottom'))await test('position-'+screen+'-390x'+height,async()=>{
  const samples=[];
  for(const [url,version] of [[before,'before'],[current,'after']]){
   await h.send('Emulation.setDeviceMetricsOverride',{width:390,height,deviceScaleFactor:1,mobile:true});
   await screenOpen(screen,machine,action,url);samples.push(await position());
   if(screen==='tg-hit'||screen==='karakuri-hit')await screenshot(screen,'390x'+height,version);
  }
  const [b,a]=samples,exception=['tg-hit','karakuri-hit'].includes(screen);
  positions.push({screen,width:390,height,exception,before:b,after:a});
  if(screen==='vivy-hit'){if(await hitConfirm()){assert.equal((await state()).cur.mode,'normal');assert.equal(await ev('return document.querySelector("#sheet").classList.contains("open")'),true);assert.equal(a.distance,null);assert.equal(a.reason,'Open confirmation sheet; no choice grid')}else{assert.equal((await state()).cur.mode,'at');assert.equal(b.distance,null);assert.equal(a.distance,null)}return}
  assert.equal(typeof b.distance,'number');assert.equal(typeof a.distance,'number');
  if(exception){assert.ok(a.goVisible,screen+' confirm fully visible');assert.ok(a.choicesVisible,screen+' first choices fully visible in viewport and body')}
  else {const allowedDelta=screen==='generic-hit'?5:4;assert.ok(a.distance<=b.distance+allowedDelta,screen+' distance '+b.distance+' -> '+a.distance+' (allowed delta '+allowedDelta+')');}
  if(screen==='karakuri-hit'){assert.equal(a.triggers.length,3);for(const trigger of a.triggers)assert.equal(trigger.font,'16px',trigger.text)}
 });
}finally{fs.writeFileSync(path.join(h.artifacts,'keyboard.json'),JSON.stringify(keyboardMeasures,null,2));fs.writeFileSync(path.join(h.artifacts,'position.json'),JSON.stringify(positions,null,2));fs.writeFileSync(path.join(h.artifacts,'results.json'),JSON.stringify(results,null,2));fs.writeFileSync(path.join(h.artifacts,'dimensions.json'),JSON.stringify(measures,null,2));console.log(JSON.stringify({pass:results.filter(r=>r.ok).length,fail:results.filter(r=>!r.ok).length,artifacts:h.artifacts,shots}));await h.close()}
if(results.some(r=>!r.ok))process.exitCode=1;
