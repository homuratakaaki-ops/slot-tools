function oldMenu(){return ev('return ["/tools/rec/ui2-before.html"].includes(location.pathname)')}
// Rendered controls only; baseline is served at an explicitly old URL.
import {zeroCycle,assertParity} from './rec-parity.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {harness,root} from './rec-tokyoghoul.verify.mjs';
const current='/tools/rec/index.html',before='/tools/rec/ui2-before.html';
const source=fs.readFileSync(path.join(root,current),'utf8');
const baseline=execFileSync('git',['-c','safe.directory='+root,'show','183bd9d:tools/rec/index.html'],{cwd:root,encoding:'utf8'});
const h=await harness({[current]:source,[before]:baseline},'common-ui-2');
const {ev,click,button,input}=h,results=[],shots=process.env.REC_UI2_SHOTS||h.artifacts;
fs.mkdirSync(shots,{recursive:true});
await h.send('Emulation.setFocusEmulationEnabled',{enabled:true});
await h.send('Page.addScriptToEvaluateOnNewDocument',{source:"const RealDate=Date;window.Date=class extends RealDate{constructor(...a){super(...(a.length?a:['2026-12-01T10:00:00+09:00']))}static now(){return 1796086800000}};"});
const labels={karakuri2:'からくりサーカス2',hibireturn:'ハイビリターン30',tokyoghoul:'東京喰種',vivy:'ViVY'};
const cond={id:'c',kind:'slot',lend:46,exchPer1000:52,exch:19.23,label:'46枚',replayUnit:46,replayLimit:{mode:'none'}};
const data={sessions:[],cur:null,settings:{lend:46},stores:[{id:'a',name:'○○店',conds:[cond]}],ledger:{ver:1,events:[],quarantine:[]}};
const visible=s=>ev('const n=document.querySelector('+JSON.stringify(s)+');return !!n&&!!n.getClientRects().length');
const text=s=>ev('return document.querySelector('+JSON.stringify(s)+').textContent');
const state=()=>ev('return structuredClone(__rec.S.cur)');
function normalize(v){if(Array.isArray(v))return v.map(normalize);if(v&&typeof v==='object')return Object.fromEntries(Object.entries(v).filter(([k])=>!['id','op','tk','at','startAt','endAt','createdAt','updatedAt','creditAt'].includes(k)).map(([k,x])=>[k,normalize(x)]));return v}
// rec-1202で意図した新カウンタ・リブート開始の選択情報だけを現行Vivyから除き、他の保存値は完全比較する。
function normalizeVivy1202(v){
  if(Array.isArray(v))return v.map(normalizeVivy1202);
  if(v&&typeof v==='object'){const out=Object.fromEntries(Object.entries(v).map(([k,x])=>[k,normalizeVivy1202(x)]));if(out.rare)delete out.rare.bellCommon;if(out.type==='phase'&&out.phase==='reboot'){delete out.sel;delete out.tags;delete out.keys;if(typeof out.text==='string')out.text=out.text.replace(/　終了画面：.*$/,'')}return out}
  if(typeof v==='string'&&/^[{[]/.test(v)){try{const data=JSON.parse(v),indent=v.match(/\n( +)\S/)?.[1];return JSON.stringify(normalizeVivy1202(data),null,indent)}catch{}}
  return v;
}
async function test(id,fn){try{await fn();assert.deepEqual(await ev('return __errs'),[]);results.push({id,ok:true});console.log('PASS '+id)}catch(e){results.push({id,ok:false,error:e.stack});console.error('FAIL '+id+' '+e.stack);await h.snapshot('FAIL-'+id)}}
async function setup(machine='generic',url=current,store=false){await h.seed(url,store?data:undefined,'slot-tools-rec');await ev('localStorage.removeItem("slot-tools-rec:cycleLabel")');if(machine==='generic')await input('#stMachine','汎用試験');else await button(labels[machine],'#stMachines');}
async function field(key,value,url=current,machine='generic'){
 if(key==='c3' && url===current){
  await click('#stFields [data-setup-field=c3] input');
  for(const digit of String(value))await button(digit,'#calcKeys');
  return click('#calcOk');
 }
 if(key==='prevCzKiteiG'&&url===current)return button(String(value),'[data-setup-field=prevCzKiteiG]');
 const selector=await ev('const key='+JSON.stringify(key)+',d=__rec.MACHINES['+JSON.stringify(machine)+'];let i=document.querySelector("[data-setup-field="+key+"] input");if(!i){const f=d.setup.find(f=>f.key===key);const l=[...document.querySelectorAll("#stFields .lbl")].find(l=>l.textContent.startsWith(f.label)||key==="c3"&&l.classList.contains("cycle-label-row"));i=l?.nextElementSibling}if(!i)throw Error("missing field "+key);i.id="ui2-"+key;return "#"+i.id');
 assert.ok(await visible(selector));await input(selector,value);
}
async function store(){await click('#stAccount');await button('○○店')}
async function rate(url){if(url!==before)await click('#stRateChange');await button('50','#scSetup')}
// 7a5a375 groups total and start memo under the same disclosure.
async function extras(){
 if(!await ev('return document.querySelector("#startExtras").open'))await click('#startExtras summary');
 assert.ok(await visible('#stTotal') && await visible('#stNote'));
}
async function note(url){if(url===current)await extras();await input('#stNote','リセット')}
async function journey(which,url){
 const machine=labels[which]?which:'generic';await setup(machine,url,which==='store');
 if(which==='full'){await rate(url);if(url===current)await extras();for(const [id,n]of Object.entries({stShop:'試験店',stDai:1107,stRealG:123,stLcdG:234,stTotal:2000,stExp:3000,stMedal:100,stStock:4000}))await input('#'+id,n);await field('c3',2,url,machine);await note(url)}
 if(which==='store')await store();
 if(which==='through'){await button('スルー','#scSetup');await field('c3',3,url,machine)}
 if(which==='karakuri2'){await field('c3',2,url,machine);await button('CZ後','#scSetup');await field('melon',5,url,machine);await button('鳴海','#scSetup')}
 if(which==='hibireturn'){await field('c3',4,url,machine);await button('朝イチ','#scSetup');await button('REG','#scSetup')}
 if(which==='tokyoghoul'){await field('c3',3,url,machine);await button('リセット推定','#scSetup');await button('CZ失敗','#scSetup');await button('規定G数','#scSetup');await field('prevCzRealG',100,url,machine);await field('prevCzLcdG',150,url,machine);await field('prevCzKiteiG',200,url,machine)}
 if(which==='vivy'){await input('#stRealG',120);await input('#stLcdG',98);await field('c3',2,url,machine);await field('pt',85,url,machine);await button('AT終了後','#scSetup');await button('No.3','#scSetup');await button('メタルフロート','#scSetup');await button('Lv2','#scSetup')}
 if(which==='unknown')await input('#stMachine','未登録機種の手入力');
 if(url===current && ['empty','unknown','store'].includes(which))await zeroCycle(click,button);
 await click('#stStart');const c=await state();assert.ok(c,await text('#stErr'));
 // 7a5a375 initializes credit from the previous same-store balance only in this fixture.
 if(which==='store'){
  const balance=data.sessions[0].money.endMedal;
  assert.equal(c.money.startMedal,balance);
  assert.equal(c.money.credit,url===before?null:balance);
  if(url===current)assert.equal(c.money.creditAt,c.startAt);
  else c.money.credit=balance;
 }
 return normalize(c);
}
async function dimensions(){
 const d=await ev('return {width:innerWidth,scroll:document.documentElement.scrollWidth,rows:[...document.querySelectorAll("#scSetup .st-two .lbl,#scSetup .st-two input")].filter(n=>n.getClientRects().length).map(n=>{const r=n.getBoundingClientRect(),range=document.createRange();if(n.firstChild)range.selectNodeContents(n.firstChild);const style=getComputedStyle(n),canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");ctx.font=style.font;const valueWidth=ctx.measureText(n.value||"").width,available=n.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);const lines=[...range.getClientRects()].filter(r=>r.width>0);return {text:n.value||n.firstChild?.textContent||"",width:r.width,scroll:n.scrollWidth,client:n.clientWidth,lines:lines.map(r=>({top:r.top,right:r.right})),right:r.right,tag:n.tagName,valueWidth,available}})}');
 assert.ok(d.scroll<=d.width,JSON.stringify(d));for(const r of d.rows){assert.ok(r.scroll<=r.client,JSON.stringify(r));if(r.tag==='INPUT'){assert.ok(r.valueWidth<=r.available,JSON.stringify(r))}else{assert.equal(r.lines.length,1,JSON.stringify(r));assert.ok(r.lines.every(x=>x.right<=r.right+1),JSON.stringify(r))}}
 return d;
}
async function shot(machine,screen,width,version){await ev('window.scrollTo(0,0)');const metrics=await h.send('Page.getLayoutMetrics');const r=await h.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(metrics.cssContentSize.height),scale:1}});fs.writeFileSync(path.join(shots,'rec-common-ui-2_'+machine+'_'+screen+'_'+width+'_'+version+'.png'),Buffer.from(r.data,'base64'))}
try{
 // Seed a valid completed session from the baseline's normal start flow.
 await setup('generic',before,true);await store();await click('#stStart');const previous=await state();previous.endAt='2026-12-01T00:45:00Z';previous.startAt='2026-12-01T00:00:00Z';previous.money.endMedal=1234;data.sessions=[previous];
 for(const which of ['full','empty','store','through','karakuri2','hibireturn','tokyoghoul','vivy','unknown'])await test('parity-'+which,async()=>assertParity(which==='vivy'?normalizeVivy1202(await journey(which,current)):await journey(which,current),await journey(which,before)));
 await test('example-1',async()=>{await setup('tokyoghoul');assert.equal(await visible('#stMachine'),false);assert.match(await text('#stSelectedName'),/選択中：L東京喰種/);assert.ok(await ev('return [...document.querySelectorAll("#stMachines button")].some(b=>b.textContent==="東京喰種"&&b.classList.contains("on"))'))});
 await test('example-2',async()=>{await setup('tokyoghoul');await click('#stMachineChange');assert.ok(await visible('#stMachine'));assert.deepEqual(await ev('return [document.activeElement.id,document.querySelector("#stMachine").value]'),['stMachine','L東京喰種'])});
 await test('example-3',async()=>{await setup();await input('#stMachine','東京喰種');assert.ok(await visible('#stMachine'));assert.equal(await visible('#stSelected'),false);await input('#stMachine','マイジャグ');assert.ok(await visible('#stMachine'));assert.equal(await visible('#stSelected'),false);assert.ok(await visible('#stCandidates button'));await click('#stCandidates button');assert.equal(await visible('#stMachine'),false);assert.match(await text('#stSelectedName'),/マイジャグ/) });
 await test('example-4',async()=>{await setup();assert.ok(await visible('#stShop'));assert.equal(await text('#stAccount'),'店舗から選ぶ ›');assert.equal(await text('#stRateValue'),'46枚／1000円');assert.equal(await visible('#stLend'),false)});
 await test('example-5',async()=>{await setup();await rate(current);assert.equal(await text('#stRateValue'),'50枚／1000円');await input('#stLend','');assert.equal(await text('#stRateValue'),'未入力');await input('#stLend',50);assert.equal(await text('#stRateValue'),'50枚／1000円');await click('#stRateChange');assert.equal(await visible('#stLend'),false);await click('#stStart');assert.equal((await state()).lend,50)});
 await test('m1-error-label-total',async()=>{await setup();await extras();await input('#stTotal','-1');await click('#stStart');assert.equal(await state(),null);assert.equal(await text('#stErr'),'数字は整数で、0以上にしてください（台の総回転数）');await input('#stTotal','');await input('#stMedal','-1');await click('#stStart');assert.equal(await text('#stErr'),'数字は整数で、0以上にしてください（持ちメダル（枚））');await input('#stMedal','');await input('#stStock','-1');await click('#stStart');assert.equal(await text('#stErr'),'数字は整数で、0以上にしてください（貯メダル残高）')});
 await test('l1-total-hint-360',async()=>{await h.width(360);for(const machine of ['generic','karakuri2']){await setup(machine);await extras();const m=await ev('const t=document.querySelector("#stTotal"),c=document.querySelector("#stFields [data-setup-field=c3] input"),lbl=t.parentElement.querySelector(".lbl"),hint=document.querySelector("#stTotalHint"),span=lbl.querySelector("span.hint"),r=document.createRange();r.selectNodeContents(lbl);return {totalTop:t.getBoundingClientRect().top,c3Top:c.getBoundingClientRect().top,span:span&&span.textContent.trim(),lblLines:r.getClientRects().length===0?0:new Set([...r.getClientRects()].map(x=>Math.round(x.top))).size,hintText:hint.textContent,hintShown:!!hint.getClientRects().length,hintBelow:hint.getBoundingClientRect().top>=t.getBoundingClientRect().bottom}');fs.writeFileSync(path.join(h.artifacts,'l1-'+machine+'-360.json'),JSON.stringify(m,null,2));assert.equal(m.span,'任意',JSON.stringify(m));assert.equal(m.lblLines,1,JSON.stringify(m));assert.ok(m.totalTop>m.c3Top,JSON.stringify(m));if(machine==='karakuri2'){assert.equal(m.hintText,'チェッカーに送るなら開始時も必要（AT込みの累計）');assert.ok(m.hintShown&&m.hintBelow,JSON.stringify(m))}else assert.equal(m.hintShown,false,JSON.stringify(m))}await h.width(390)});
 await test('l2-rate-empty',async()=>{await setup();await click('#stRateChange');await input('#stLend','');assert.equal(await text('#stRateValue'),'未入力');await click('#stRateChange');assert.equal(await visible('#stLend'),false);await click('#stStart');assert.equal(await state(),null);assert.equal(await text('#stErr'),'レートは整数で入れてください（例：46、52）');assert.ok(await visible('#stLend'));assert.equal(await ev('return document.querySelector("#stRateChange").getAttribute("aria-expanded")'),'true');assert.equal(await ev('return document.activeElement.id'),'stLend');await input('#stLend','50');assert.equal(await text('#stRateValue'),'50枚／1000円')});
 await test('store-chevron-360',async()=>{const long=structuredClone(data);long.stores[0].name='とても長い名前のパチンコスロット店舗本店駅前';await h.width(360);await h.seed(current,long,'slot-tools-rec');await input('#stMachine','汎用試験');await click('#stAccount');await button(long.stores[0].name);assert.equal(await text('#stAccount'),long.stores[0].name+'／46枚');const m=await ev('const b=document.querySelector("#stAccount"),n=b.querySelector(".st-account-name"),r=b.getBoundingClientRect(),nr=n.getBoundingClientRect(),cs=getComputedStyle(b,"::after");return {after:cs.content,ellipsis:getComputedStyle(n).textOverflow,cut:n.scrollWidth>n.clientWidth,nameRight:nr.right,btnRight:r.right,afterWidth:parseFloat(cs.width)||0,scroll:document.documentElement.scrollWidth,width:innerWidth}');fs.writeFileSync(path.join(h.artifacts,'store-chevron-360.json'),JSON.stringify(m,null,2));await h.snapshot('store-chevron-360');assert.equal(m.after,'"›"',JSON.stringify(m));assert.equal(m.ellipsis,'ellipsis');assert.ok(m.cut,JSON.stringify(m));assert.ok(m.nameRight<m.btnRight-6,JSON.stringify(m));assert.ok(m.scroll<=m.width,JSON.stringify(m));await h.width(390)});
 await test('example-6',async()=>{await setup('generic',current,true);await store();assert.equal(await visible('#stShop'),false);assert.equal(await visible('#stRate'),false);assert.equal(await visible('#stStock'),false);assert.equal(await visible('#stStockHint'),false);assert.equal(await ev('return document.querySelector("#stAccount").parentElement.id'),'stShopCell');assert.equal(await ev('return document.querySelector("#stMedal").value'),'1234');await click('#stAccount');await button('店舗を選ばずに始める');assert.ok(await visible('#stShop'));assert.ok(await visible('#stRate'));assert.ok(await visible('#stStock'));assert.equal(await ev('return document.querySelector("#stAccount").parentElement.id'),'stAccountSlot')});
 await test('example-7',async()=>{await setup('hibireturn');await extras();assert.equal(await visible('#stLcdG'),false);assert.deepEqual(await ev('return [...document.querySelectorAll("#stNumbers>div,#stFields [data-setup-field=c3],#startExtras>div:has(#stTotal)")].filter(n=>n.getClientRects().length).map(n=>n.querySelector("input").id||n.dataset.setupField)'),['stRealG','c3','stTotal'])});
 await test('example-8',async()=>{await setup();await button('スルー','#scSetup');assert.equal(await text('#stFields [data-setup-field=c3] .lbl span'),'スルー');assert.equal(await ev('return localStorage.getItem("slot-tools-rec:cycleLabel")'),'through');await h.open('/empty');await h.open(current);assert.equal(await text('#stFields [data-setup-field=c3] .lbl span'),'スルー')});
 await test('example-9',async()=>{await setup();await click('#stStart');assert.equal((await state()).realG,0)});
 await test('example-10',async()=>{await setup();await input('#stRealG',0);assert.deepEqual(await ev('const i=document.querySelector("#stRealG"),s=getComputedStyle(i);return [i.value,s.fontSize,s.fontWeight,i.placeholder]'),['0','20px','800','未入力'])});
 await test('example-11',async()=>{await setup();await ev('document.querySelector("#stExp").focus()');assert.equal(await ev('return getComputedStyle(document.querySelector("#stStartBox")).position'),'static');await ev('document.querySelector("#stMedal").focus()');assert.equal(await ev('return getComputedStyle(document.querySelector("#stStartBox")).position'),'static');await ev('document.activeElement.blur()');assert.equal(await ev('return getComputedStyle(document.querySelector("#stStartBox")).position'),'sticky')});
 await test('example-12',async()=>{await setup();assert.equal(await ev('return document.querySelector("#startExtras").open'),false);await note(current);assert.ok(await visible('#stNote'));await input('#stRealG',10);assert.ok(await visible('#stNote'));await click('#stStart');assert.match((await state()).startNote,/リセット/);await click('#bUtil');await button((await oldMenu())?'やめる（終了して記録する）':'やめる・記録する');await input('#shBody input',0);await button('終了する');await click('#hdMenu');await button('新しく打ち始める');assert.ok(await visible('#stMachine'));assert.equal(await visible('#stSelected'),false);assert.equal(await ev('return document.querySelector("#startExtras").open'),false);});
 for(const width of [360,390]){
  for(const machine of ['generic','karakuri2','hibireturn','tokyoghoul','vivy'])await test('layout-'+machine+'-'+width,async()=>{await h.width(width);await setup(machine);if(machine==='tokyoghoul'){await button('CZ失敗','#scSetup');await button('規定G数','#scSetup')}const ids=await ev('return [...document.querySelectorAll("#scSetup .st-two input.num")].filter(n=>n.getClientRects().length).map((n,i)=>{if(!n.id)n.id="ui2-layout-"+i;return n.id})');for(const id of ids)await input("#"+id,12345);const d=await dimensions();fs.writeFileSync(path.join(h.artifacts,'layout-'+machine+'-'+width+'.json'),JSON.stringify(d,null,2))});
  for(const [machine,screen]of [['generic','no-store'],['generic','store'],['hibireturn','normal'],['tokyoghoul','conditional'],['vivy','normal']])await test('shots-'+machine+'-'+screen+'-'+width,async()=>{for(const [url,version]of [[before,'before'],[current,'after']]){await h.width(width);await setup(machine,url,screen==='store');if(screen==='store')await store();if(screen==='conditional'){await button('CZ失敗','#scSetup');await button('規定G数','#scSetup')}await shot(machine,screen,width,version)}});
  await test('shots-generic-focus-'+width,async()=>{await setup();await ev('document.querySelector("#stExp").focus()');await shot('generic','focus',width,'after')});
 }
}finally{fs.writeFileSync(path.join(h.artifacts,'results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify({pass:results.filter(r=>r.ok).length,fail:results.filter(r=>!r.ok).length,artifacts:h.artifacts,shots}));await h.close()}
if(results.some(r=>!r.ok))process.exitCode=1;
