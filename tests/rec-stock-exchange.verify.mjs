// Real rendered controls, fixed JST clock, and 5d7d4ab compatibility checks.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {harness,root} from './rec-tokyoghoul.verify.mjs';
const page='/tools/rec/index.html',basePage='/base/tools/rec/index.html',key='slot-tools-rec';
const baseline=execFileSync('git',['-c','safe.directory='+root,'show','5d7d4ab:tools/rec/index.html'],{cwd:root,encoding:'utf8'});
const source=fs.readFileSync(path.join(root,page),'utf8');
const reviewPage='/review/tools/rec/index.html',review=execFileSync('git',['-c','safe.directory='+root,'show','cc28cb6:tools/rec/index.html'],{cwd:root,encoding:'utf8'});
const expose=html=>html.replace('\n})();\n</script>','\nwindow.__sx={acctAccounts,acctBalanceA,acctHandH,acctBase,acctPendingDays,validAcctEvent,acctAutoDeposit,acctImport,acctEvents,pachiBalance};\n})();\n</script>');
const h=await harness({[page]:expose(source),[basePage]:expose(baseline),[reviewPage]:expose(review)},'stock-exchange');
const {ev,click,button,input}=h,results=[];
// SX_COMPARE_DIR lets a restricted environment keep images in its writable temp directory.
const compare=process.env.SX_COMPARE_DIR||'C:/Users/homur/Downloads/rec-stock-exchange-compare';
fs.mkdirSync(compare,{recursive:true});
const iso=(day,hour=21)=>`2026-12-${String(day).padStart(2,'0')}T${String(hour).padStart(2,'0')}:00:00+09:00`;
const cond={id:'c',kind:'slot',label:'46枚',lend:46,exchPer1000:50,replayUnit:50,replayLimit:{mode:'none',value:null}};
const stores=[{id:'a',name:'A店',area:'北',conds:[cond,{...cond,id:'c5',label:'5スロ',lend:200,exchPer1000:200}]},{id:'b',name:'B店',area:'南',conds:[cond]},{id:'p',name:'P店',area:'北',conds:[{id:'p4',kind:'pachinko',label:'4円',lend:250,exchPer1000:250}]}];
const balance=(storeId='a',condId='c',amount=3000)=>({id:'base-'+storeId+condId,type:'balanceSet',storeId,condId,dayKey:'2026-12-01',at:iso(1,9),amount,status:'active',verified:true,edits:[],createdAt:iso(1,9),updatedAt:iso(1,9)});
let template;
const session=(id='one',end=2000,day=2)=>({...structuredClone(template),id,storeId:'a',condId:'c',shop:'A店',cond:structuredClone(cond),startAt:iso(day,10),endAt:iso(day,20),money:{...structuredClone(template.money),startMedal:0,endMedal:end,spends:[],replays:[]}});
const fixture=(sessions=[session()])=>({sessions,cur:null,settings:{lend:46},stores:structuredClone(stores),entries:[],ledger:{ver:1,events:[balance(),balance('a','c5',900),balance('b','c',800)],quarantine:[]}});
const state=()=>ev('return structuredClone(__rec.S)');
const text=s=>ev(`return document.querySelector(${JSON.stringify(s)}).textContent`);
const actions=()=>ev('return [...document.querySelectorAll("#shBody button")].filter(b=>b.getClientRects().length).map(b=>b.textContent)');
async function clock(time){await ev(`window.__time=Date.parse(${JSON.stringify(time)});sessionStorage.setItem('sx-clock',String(window.__time))`)}
async function seed(data=fixture(),target=page,time=iso(2)){await h.open('/empty');await clock(time);await h.seed(target,data,key)}
const values=()=>ev('return __sx.acctAccounts().map(a=>({key:a.storeId+"|"+a.condId,A:__sx.acctBalanceA(a),H:__sx.acctHandH(a),past:__sx.acctHandH(a,"2026-12-01")}))');
async function check(a,hnd){const v=(await values())[0];assert.equal(v.A,a);assert.equal(v.H,hnd)}
async function stock(){if(await ev('return document.querySelector("#scStock").classList.contains("hide")')){await click('#hdMenu');await button('店舗・貯玉管理')}await ev('document.querySelectorAll(".stock-area[aria-expanded=false]").forEach(b=>b.click())')}
const card='.stock-card[data-store-id="a"][data-cond-id="c"]';
async function openExchange(){await stock();await button('貯メダルを交換','#scStock');await button('A店／46枚')}
async function number(n,index=0){await click(`#shBody input:nth-of-type(${index+1})`);await click('#kpClear');if(n!==null)for(const d of String(n))await button(d,'#kpKeys');await click('#kpOk')}
async function exchange(remain,amount=null){await openExchange();await number(remain);if(amount!==null)await number(amount,1);await button(amount!==null&&!(await actions()).includes('記録する')?'店の合計に合わせる':'記録する')}
async function account(){await stock();await click(card+' button')}
async function historyAction(type,label){await ev(`const rows=[...document.querySelectorAll('#shBody .lbl')],row=rows.find(n=>n.textContent.includes(${JSON.stringify(type)}));if(!row)throw Error('missing history row');let n=row.nextElementSibling;while(n&&!n.classList.contains('lbl')){if(n.tagName==='BUTTON'&&n.textContent===${JSON.stringify(label)}){n.click();return}n=n.nextElementSibling}throw Error('missing history action')`)}
async function editExchange(n){await historyAction('交換 交換後','直す');await click('#kpClear');for(const d of String(n))await button(d,'#kpKeys');await click('#kpOk')}
const autos=async()=>(await state()).ledger.events.filter(e=>e.type==='autoDeposit');
async function select(){if(await ev('return !document.querySelector("#scStock").classList.contains("hide")'))await button('‹ 戻る','#scStock');if(await ev('return document.querySelector("#scSetup").classList.contains("hide")')){await click('#hdMenu');await button('新しく打ち始める')}await click('#stAccount');await button('A店');await button('46枚')}
async function start(){await select();await input('#stMachine','交換検証台');await click('#stStart');assert.ok((await state()).cur)}
async function pictures(name){for(const width of [360,390]){await h.width(width);const dims=await ev('return {width:innerWidth,scroll:document.documentElement.scrollWidth}');assert.ok(dims.scroll<=width);await h.snapshot(name+'-'+width);fs.copyFileSync(path.join(h.artifacts,name+'-'+width+'.png'),path.join(compare,name+'-'+width+'.png'))}}
async function test(id,fn){try{await fn();assert.deepEqual(await ev('return __errs'),[]);results.push({id,ok:true});console.log('PASS '+id)}catch(e){results.push({id,ok:false,error:e.stack});console.error('FAIL '+id+' '+e.stack);await h.snapshot('FAIL-'+id)}}
try{
  await h.send('Page.addScriptToEvaluateOnNewDocument',{source:`window.__time=Number(sessionStorage.getItem('sx-clock'))||Date.parse('${iso(2)}');const RealDate=Date;window.Date=class extends RealDate{constructor(...args){super(...(args.length?args:[window.__time]))}static now(){return window.__time}};`});
  await seed({sessions:[],cur:null,settings:{lend:46},stores:[]});await input('#stMachine','交換検証台');await click('#stStart');template=(await state()).cur;assert.ok(template);
  await test('compatibility-all-accounts-and-overnight',async()=>{
    const d=fixture([session('overnight',2000,1),session('future',800,2)]);d.sessions[0].startAt=iso(1,23);d.sessions[0].endAt=iso(2,1);
    const out=[];for(const target of [basePage,page]){await seed(d,target,iso(2,12));out.push(await values())}assert.deepEqual(out[1],out[0]);assert.equal(out[1][0].H,800);assert.equal(out[1][0].past,2000);
  });
  for(const [id,H,R,A,H2,amount] of [['1a',2000,3000,1000,2000,2000],['1b',2000,1000,0,1000,4000],['1c',2000,0,0,0,5000],['1d',0,2000,2000,0,1000]])await test('spec-'+id,async()=>{
    await seed(fixture(H?[session()]:[]));const before=(await state()).sessions;await exchange(R,amount);await check(A,H2);assert.deepEqual((await state()).sessions,before);assert.match(await text(card),new RegExp(R.toLocaleString('en-US')+'枚'));assert.equal(await text('.stock-total'),(R*20+900*5+800*20).toLocaleString('en-US')+'円');
    const e=(await state()).ledger.events.at(-1);assert.equal(e.type,'exchange');assert.equal(e.remain,R);assert.equal(e.amount,amount);assert.equal(Object.hasOwn(e,'verified'),false);assert.equal(await ev('return __sx.validAcctEvent(__rec.S.ledger.events.at(-1))'),true);
    if(H2)assert.match(await text(card),new RegExp('うち今日の持ちメダル '+H2.toLocaleString('en-US')+'枚'));else assert.doesNotMatch(await text(card),/うち今日/);
  });
  await test('spec-2-resume-and-next-day',async()=>{
    await seed();await exchange(3000,2000);await clock(iso(2,22));await start();assert.equal((await state()).cur.money.startMedal,2000);await clock(iso(2,23));
    await click('#bUtil');await button('やめる・記録する');await input('#shBody input',2500);await button('終了する');await clock(iso(3,10));await h.open(page);await check(3500,0);await select();assert.match(await text('#stAccountInfo'),/昨日の持ちメダル 2,500枚を貯メダルに合算しました（貯メダル 3,500枚）/);assert.equal(await ev('return document.querySelector("#stMedal").value'),'0');
  });
  await test('spec-3-difference',async()=>{
    await seed();await openExchange();await number(2900);await number(2000,1);assert.match(await text('#shBody'),/記録と店の表示が 100枚違います/);assert.ok(!(await actions()).includes('記録する'));assert.ok((await actions()).includes('店の合計に合わせる'));await pictures('after-exchange-difference');await button('店の合計に合わせる');await check(900,2000);assert.deepEqual(Object.keys((await state()).ledger.events.at(-1)).sort(),['id','type','storeId','condId','dayKey','at','remain','amount','status','edits','createdAt','updatedAt'].sort());
  });
  await test('spec-4-edit-and-void',async()=>{
    await seed();await exchange(3000,2000);await account();assert.match(await text('#shBody'),/交換 交換後 3,000枚（交換 2,000枚）/);await pictures('after-history');await button('直す');await click('#kpClear');for(const d of '2500')await button(d,'#kpKeys');await click('#kpOk');await check(500,2000);const edit=(await state()).ledger.events.at(-1).edits.at(-1);assert.deepEqual([edit.field,edit.from,edit.to],['remain',3000,2500]);await button('取り消す');await check(3000,2000);assert.equal((await state()).ledger.events.at(-1).status,'void');
  });
  await test('spec-5-auto-and-no-start-sheet',async()=>{
    await seed();await clock(iso(3,10));await h.open(page);await check(5000,0);assert.equal((await state()).ledger.events.at(-1).verified,true);await select();assert.match(await text('#stAccountInfo'),/昨日の持ちメダル 2,000枚を貯メダルに合算しました（貯メダル 5,000枚）/);await pictures('after-start-combined');await input('#stMachine','交換検証台');await click('#stStart');assert.ok((await state()).cur);assert.equal(await ev('return document.querySelector("#sheet").classList.contains("open")'),false);await account();assert.doesNotMatch(await text('#shBody'),/未照合/);
  });
  await test('spec-6-missing-hand-notice',async()=>{
    await seed(fixture([session('missing',null)]),page,iso(3,10));await check(3000,0);assert.equal((await state()).ledger.events.filter(e=>e.type==='autoDeposit').length,0);await select();assert.match(await text('#stAccountInfo'),/12\/2 の最後の台の持ちメダルが未入力のため、貯メダルに入っていません（台の記録から直せます）/);await pictures('after-start-missing');await input('#stMachine','交換検証台');await click('#stStart');assert.ok((await state()).cur);assert.equal(await ev('return document.querySelector("#sheet").classList.contains("open")'),false);await account();await button('要確認 2026-12-02');assert.equal(await text('#shTitle'),'要確認');assert.match(await text('#shBody'),/未入力のため/);await button('戻る');assert.equal(await text('#shTitle'),'口座');
  });
  await test('spec-7-legacy-json-balances',async()=>{
    const d=fixture([session('old',2000,1)]);const common={storeId:'a',condId:'c',dayKey:'2026-12-01',at:iso(1,21),createdAt:iso(1,21),updatedAt:iso(1,21),status:'active',edits:[]};
    d.ledger.events.push({...common,id:'final:a|c:2026-12-01',type:'finalDeposit',amount:1000,verified:true},{...common,id:'skip:a|c:2026-12-01',type:'settleSkip',amount:null,verified:true},{...common,storeId:'b',id:'auto:b|c:2026-12-01',type:'autoDeposit',amount:450,verified:false});
    const out=[];for(const target of [basePage,page]){await seed(fixture([]),target);await click('#hdMenu');await button('ノートを開く');await click('#nImpOpen');await input('#shBody textarea',JSON.stringify(d));await button('取り込む');out.push(await values())}assert.deepEqual(out[1],out[0]);await click('#shClose');await stock();await click('.stock-card[data-store-id="b"] button');assert.match(await text('#shBody'),/未照合/);assert.ok((await actions()).includes('確認済みにする'));await button('確認済みにする');assert.equal((await state()).ledger.events.find(e=>e.type==='autoDeposit').verified,true);
  });
  await test('spec-8-other-accounts-pachinko-and-profit',async()=>{
    await seed();await stock();await click('.stock-card[data-store-id="p"] button');await button('貯玉を合わせる');await click('#kpClear');for(const d of '5600')await button(d,'#kpKeys');await click('#kpOk');await click('#shClose');const before=await state(),v=await values(),profit=await ev('return __rec.profit(__rec.S.sessions[0])');await exchange(1000);assert.deepEqual((await values()).slice(1),v.slice(1));assert.deepEqual((await state()).stores,before.stores);assert.deepEqual((await state()).sessions,before.sessions);assert.deepEqual(await ev('return __rec.profit(__rec.S.sessions[0])'),profit);assert.match(await text('.stock-card[data-store-id="p"]'),/5,600玉/);assert.equal(await text('.stock-total'),'62,900円');assert.ok(Math.abs(await ev('return parseFloat(document.querySelector(".stock-bar-slot").style.width)')-40500/62900*100)<0.001);
  });
  await test('spec-9-two-exchanges',async()=>{await seed();await exchange(1000,4000);await clock(iso(2,22));await exchange(500,500);await check(0,500);assert.equal((await state()).ledger.events.filter(e=>e.type==='exchange').length,2)});
  await test('spec-10-replay-after-exchange',async()=>{await seed();await exchange(3000);await clock(iso(2,22));await start();for(let i=0;i<10;i++)await click('#bReplay');await check(500,2000);assert.equal((await state()).cur.money.replays.reduce((n,r)=>n+r.amount,0),500)});
  await test('exchange-then-midnight-without-playing',async()=>{for(const r of [3000,1000,0]){await seed();await exchange(r);await clock(iso(3,10));await h.open(page);await check(r,0);const es=(await state()).ledger.events,auto=es.find(e=>e.type==='autoDeposit'),x=es.find(e=>e.type==='exchange');assert.ok(Date.parse(auto.at)>Date.parse(x.at));assert.equal(auto.amount,Math.min(2000,r));assert.equal(auto.verified,true);await h.open(page);await check(r,0);assert.equal((await state()).ledger.events.filter(e=>e.type==='autoDeposit').length,1)}});
  await test('json-export-import-and-old-quarantine',async()=>{
    await seed();await exchange(3000,2000);const before=await values();await click('#hdMenu');await button('ノートを開く');await click('#nExpJson');const exported=JSON.parse(await ev('return document.querySelector("#shBody textarea").value'));assert.equal(exported.ledger.events.at(-1).type,'exchange');await seed(fixture([]));await click('#hdMenu');await button('ノートを開く');await click('#nImpOpen');await input('#shBody textarea',JSON.stringify(exported));await button('取り込む');assert.deepEqual(await values(),before);const data=await state();await seed(data,basePage);assert.equal((await state()).ledger.events.some(e=>e.type==='exchange'),false);assert.equal((await state()).ledger.quarantine.filter(e=>e.type==='exchange').length,1);assert.equal(await ev(`return __sx.validAcctEvent(${JSON.stringify(exported.ledger.events.at(-1))})`),false);
  });
  await test('blocked-unregistered-unknown-running',async()=>{
    for(const kind of ['unregistered','unknown','running']){const d=fixture(kind==='unknown'?[session('missing',null)]:[]);if(kind==='unregistered')d.ledger.events=[];if(kind==='running'){d.cur=session();d.cur.endAt=null;d.cur.money.endMedal=null}await seed(d);await openExchange();assert.match(await text('#shBody'),kind==='unregistered'?/先に口座で残高を合わせてください/:kind==='unknown'?/今日の最後の台の持ちメダルが未入力/:/まだ稼働中です。台を終えてから/);assert.equal(await ev('return document.querySelectorAll("#shBody input").length'),0)}
  });
  await test('validation-and-abandon-confirm',async()=>{
    await seed();const before=(await state()).ledger;await openExchange();await button('記録する');assert.deepEqual((await state()).ledger,before);await number(6000);await ev('window.__answer=false');await button('記録する');assert.equal(await ev('return __confirms.at(-1)'),'交換前より多い枚数です。記録しますか？');assert.deepEqual((await state()).ledger,before);await button('あとで');assert.deepEqual((await state()).ledger,before);await ev('window.__answer=true');await exchange(6000);await check(4000,2000);
    assert.equal(await ev('const e=__rec.S.ledger.events.at(-1);return [{remain:-1},{remain:1.5},{amount:-1},{amount:1.5},{id:""},{verified:true}].every(p=>!__sx.validAcctEvent({...e,...p}))'),true);
  });
  await test('latest-balance-set-and-void-exchange',async()=>{
    await seed();await exchange(1000);await clock(iso(2,22));await account();await button('残高を合わせる');await click('#kpClear');for(const d of '700')await button(d,'#kpKeys');await click('#kpOk');await check(700,1000);
  });
  await test('known-pending-days-remain-silent',async()=>{
    await seed(fixture([session('earlier',700,1),session('latest',2000,2)]),page,iso(3,10));await select();assert.match(await text('#stAccountInfo'),/昨日の持ちメダル 2,000枚/);assert.doesNotMatch(await text('#stAccountInfo'),/12\/1/);assert.deepEqual(await ev('return __sx.acctPendingDays(__sx.acctAccounts()[0])'),[]);assert.equal((await state()).ledger.events.filter(e=>e.type==='autoDeposit').length,2);
  });
  await test('sx2-history-comparison-and-no-exchange-compatibility',async()=>{
    await seed();await exchange(1000);await clock(iso(3,10));await h.open(page);await account();assert.equal((await autos())[0].amount,1000);assert.doesNotMatch(await text('#shBody'),/今の最終持ち/);assert.ok(!(await actions()).includes('合わせる'));await pictures('sx2-history-matching');
    const d=await state();d.ledger.events=d.ledger.events.filter(e=>e.type!=='exchange');d.ledger.events.find(e=>e.type==='autoDeposit').amount=1500;
    const rendered=[];for(const target of [reviewPage,page]){await seed(d,target,iso(3,10));await account();rendered.push(await text('#shBody'))}assert.equal(rendered[1],rendered[0]);assert.match(rendered[1],/自動預入 1,500枚／今の最終持ち 2,000枚/);
  });
  await test('sx2-edit-void-notice-and-explicit-align',async()=>{
    await seed();await exchange(1000);await clock(iso(3,10));await h.open(page);await account();const before=await autos();
    await editExchange(500);assert.equal(await text('#toast'),'12/2 の自動合算と違いが出ました。口座の履歴で合わせてください');assert.deepEqual(await autos(),before);assert.match(await text('#shBody'),/自動預入 1,000枚／今の最終持ち 500枚/);await pictures('sx2-history-difference');await button('合わせる');assert.equal((await autos())[0].amount,500);
    const aligned=await autos();await historyAction('交換 交換後','取り消す');assert.equal(await text('#toast'),'12/2 の自動合算と違いが出ました。口座の履歴で合わせてください');assert.deepEqual(await autos(),aligned);assert.match(await text('#shBody'),/自動預入 500枚／今の最終持ち 2,000枚/);await button('合わせる');assert.equal((await autos())[0].amount,2000);
    await seed();await exchange(3000);await clock(iso(3,10));await h.open(page);await account();const unchanged=await autos();await ev('document.querySelector("#toast").textContent=""');await editExchange(2500);assert.equal(await text('#toast'),'');assert.deepEqual(await autos(),unchanged);await historyAction('交換 交換後','取り消す');assert.equal(await text('#toast'),'');assert.deepEqual(await autos(),unchanged);
  });
  await test('sx2-all-days-oldest-first',async()=>{
    await seed(fixture([session('second',2000,2),session('first',700,1)]),page,iso(4,10));assert.deepEqual((await autos()).map(e=>[e.dayKey,e.amount]),[['2026-12-01',700],['2026-12-02',2000]]);await check(5700,0);await h.open(page);assert.equal((await autos()).length,2);await select();assert.match(await text('#stAccountInfo'),/12\/2 の持ちメダル 2,000枚/);assert.doesNotMatch(await text('#stAccountInfo'),/12\/1/);
  });
  await test('sx2-latest-origin-and-exchange-day',async()=>{
    for(const type of ['balanceSet','exchange']){const d=fixture([session('old',700,1),session('same',2000,2),session('new',300,3)]);const e={...balance(),id:'latest-origin',type,dayKey:'2026-12-02',at:iso(2,21),amount:4000};if(type==='exchange'){e.remain=1000;e.amount=null;delete e.verified}d.ledger.events.push(e);await seed(d,page,iso(4,10));assert.deepEqual((await autos()).map(e=>e.dayKey),type==='exchange'?['2026-12-02','2026-12-03']:['2026-12-03']);await check(type==='exchange'?1300:4300,0);}
    const d=fixture([session('equal',700,1)]);d.ledger.events[0].at=iso(1,20);await seed(d,page,iso(4,10));assert.equal((await autos()).length,0);
  });
  await test('sx2-overnight-notices',async()=>{
    const d=fixture([session('overnight',700,1),session('normal',2000,2)]);d.sessions[0].endAt=iso(2,1);await seed(d,page,iso(4,10));assert.deepEqual((await autos()).map(e=>e.dayKey),['2026-12-02']);await check(5000,0);const notice='12/1 は日をまたいで終わった台があるため合算していません（口座で残高を合わせてください）';await select();assert.ok((await text('#stAccountInfo')).includes(notice));await account();await button('要確認 2026-12-01');assert.ok((await text('#shBody')).includes(notice));await pictures('sx2-overnight-notice');
  });
  await test('sx2-void-auto-and-running-account',async()=>{
    await seed(fixture([session('first',700,1),session('second',2000,2)]),page,iso(4,10));await account();await historyAction('2026-12-02 自動預入','取り消す');const before=await autos();await h.open(page);assert.deepEqual(await autos(),before);assert.equal((await autos()).find(e=>e.dayKey==='2026-12-02').status,'void');
    const d=fixture([session('first',700,1),session('second',2000,2)]);d.cur=session('running',null,3);d.cur.endAt=null;await seed(d,page,iso(4,10));assert.equal((await autos()).length,0);
  });
  await test('sx2-play-after-exchange-and-settled-days',async()=>{
    await seed();await exchange(1000);const d=await state(),later=session('later',800);later.startAt=iso(2,22);later.endAt=iso(2,23);d.sessions.push(later);await seed(d,page,iso(3,10));await account();assert.equal((await autos())[0].amount,800);assert.doesNotMatch(await text('#shBody'),/今の最終持ち/);await ev('document.querySelector("#toast").textContent=""');await editExchange(500);assert.equal(await text('#toast'),'');assert.equal((await autos())[0].amount,800);
    for(const type of ['finalDeposit','settleSkip']){const settled=fixture([session('first',700,1),session('second',2000,2)]);settled.ledger.events.push({...balance(),id:(type==='finalDeposit'?'final':'skip')+':a|c:2026-12-01',type,at:iso(1,21),amount:type==='finalDeposit'?500:null});await seed(settled,page,iso(4,10));assert.deepEqual((await autos()).map(e=>e.dayKey),['2026-12-02']);await account();if(type==='finalDeposit')assert.match(await text('#shBody'),/行先未記録 200枚/);}
  });
  await test('payable-total-and-null-card',async()=>{
    const d=fixture();d.ledger.events[0].amount=3001;d.stores[0].conds[0].stockView='payable';await seed(d);await stock();// カードの枚数は今までどおり総数（払い出せる枚数の表示は着席画面の貯メダル残だけ）。合算 3,001＋2,000。
    assert.match(await text(card),/5,001枚100,020円/);assert.match(await text(card),/うち今日の持ちメダル 2,000枚/);await select();assert.match(await text('#stAccountInfo'),/貯メダル残 3,000枚（総数 3,001）/);await seed(fixture([session('null',null)]));await stock();assert.match(await text(card),/3,000枚60,000円/);assert.doesNotMatch(await text(card),/うち今日/);
  });
  await test('older-auto-notice-and-today-suppression',async()=>{
    await seed(fixture(),page,iso(4,10));await select();assert.match(await text('#stAccountInfo'),/12\/2 の持ちメダル 2,000枚を貯メダルに合算しました/);await input('#stMachine','交換検証台');await click('#stStart');await clock(iso(4,11));await click('#bUtil');await button('やめる・記録する');await input('#shBody input',500);await button('終了する');await select();assert.doesNotMatch(await text('#stAccountInfo'),/合算しました/);
  });
  await test('spec-11-void-base-keeps-exchange-assets',async()=>{
    await seed();await exchange(3000);await account();await historyAction('残高を合わせる','取り消す');await check(1000,2000);await click('#shClose');await stock();assert.match(await text(card),/3,000枚60,000円/);assert.equal(await text('.stock-total'),'80,500円');await openExchange();assert.match(await text('#shBody'),/貯メダル 1,000枚/);assert.equal(await ev('return document.querySelectorAll("#shBody input").length'),2);
  });
  await test('spec-12-exchange-only-auto-and-negative-replay',async()=>{
    await seed();await exchange(3000);const d=await state();d.ledger.events=d.ledger.events.filter(e=>e.type!=='balanceSet');await seed(d,page,iso(3,10));await check(3000,0);assert.equal((await autos())[0].amount,2000);await start();for(let i=0;i<60;i++)await click('#bReplay');await check(0,0);await ev('window.__answer=false');await click('#bReplay');await check(0,0);assert.match(await ev('return __confirms.at(-1)'),/貯メダル残高がマイナスになります/);await ev('window.__answer=true');await click('#bReplay');await check(-50,0);
  });
  await test('spec-13-all-uncombined-days-5000-to-5700',async()=>{
    const d=fixture([session('first',700,1),session('second',2000,2)]);await seed(d,basePage,iso(3,10));await check(5000,0);await seed(d,page,iso(3,10));await check(5700,0);assert.deepEqual((await autos()).map(e=>[e.dayKey,e.amount]),[['2026-12-01',700],['2026-12-02',2000]]);
  });
  await test('spec-14-pending-after-latest-anchor-only',async()=>{
    const d=fixture([session('before',null,1),session('missing',null,3),session('overnight',700,4),session('void-auto',null,6)]);d.sessions[2].endAt=iso(5,1);d.ledger.events.push({...balance(),id:'latest',at:iso(2),dayKey:'2026-12-02'},{...balance(),id:'auto:a|c:2026-12-06',type:'autoDeposit',at:iso(6),dayKey:'2026-12-06',status:'void',amount:100});
    await seed(d,page,iso(7,10));assert.deepEqual(await ev('return __sx.acctPendingDays(__sx.acctAccounts()[0])'),['2026-12-03','2026-12-04']);await select();assert.doesNotMatch(await text('#stAccountInfo'),/12\/1|12\/6/);assert.match(await text('#stAccountInfo'),/12\/3.*未入力/);assert.match(await text('#stAccountInfo'),/12\/4.*日をまたいで/);await account();assert.ok(!(await actions()).includes('要確認 2026-12-01'));await button('要確認 2026-12-04');assert.match(await text('#shBody'),/日をまたいで/);
  });
  // シオン回答（12/3）：改修前の最終預入・預けていない の後に同じ日にもう1台打った日は、最新の起点より後なら要確認に出す。自動では合算しない。
  await test('pending-replayed-after-final-deposit',async()=>{
    const late=(id,end,day)=>{const s=session(id,end,day);s.startAt=iso(day,21);s.endAt=iso(day,22);return s};
    const settle=(type,day,amount)=>({id:(type==='finalDeposit'?'final':'skip')+':a|c:2026-12-0'+day,type,storeId:'a',condId:'c',dayKey:'2026-12-0'+day,at:new Date(Date.parse(iso(day,20))+1800000).toISOString(),amount,status:'active',verified:true,edits:[],createdAt:iso(day,20),updatedAt:iso(day,20)});
    const d=fixture([session('d2a',2000,2),late('d2b',500,2),session('d4a',1000,4),late('d4b',300,4)]);
    d.ledger.events.push(settle('finalDeposit',2,2000),{...balance(),id:'latest',at:iso(3,9),dayKey:'2026-12-03'},settle('settleSkip',4,null));
    await seed(d,page,iso(5,10));
    assert.deepEqual(await ev('return __sx.acctPendingDays(__sx.acctAccounts()[0])'),['2026-12-04']);
    assert.equal((await autos()).length,0);await check(3000,0);
    await select();assert.match(await text('#stAccountInfo'),/12\/4 は最終預入の後にもう1台打っています。その台の持ちメダルは貯メダルに入っていません（口座で残高を合わせてください）/);assert.doesNotMatch(await text('#stAccountInfo'),/12\/2/);
    await account();assert.ok(!(await actions()).includes('要確認 2026-12-02'));await button('要確認 2026-12-04');assert.match(await text('#shBody'),/最終預入の後にもう1台/);
  });
  // ネネ再検収 M2：同じ日の交換より前の旧精算は、その日の自動合算を止めない（要確認にも出さない）。
  for(const type of ['finalDeposit','settleSkip'])await test('m2-settle-before-exchange-'+type,async()=>{
    const late=(id,end,day)=>{const s=session(id,end,day);s.startAt=iso(day,21);s.endAt=iso(day,22);return s};
    const amount=type==='finalDeposit'?2000:null,settle={id:(type==='finalDeposit'?'final':'skip')+':a|c:2026-12-02',type,storeId:'a',condId:'c',dayKey:'2026-12-02',at:new Date(Date.parse(iso(2,20))+1800000).toISOString(),amount,status:'active',verified:true,edits:[],createdAt:iso(2,20),updatedAt:iso(2,20)};
    const d=fixture([session('d2a',2000,2),late('d2b',500,2)]);d.ledger.events.push(settle);
    await seed(d,page,iso(2,23));await check(type==='finalDeposit'?5000:3000,500);
    await exchange(3500);await check(3000,500);
    await clock(iso(3,10));await h.open(page);await check(3500,0);
    const auto=await autos();assert.equal(auto.length,1);assert.equal(auto[0].dayKey,'2026-12-02');assert.equal(auto[0].amount,500);
    assert.deepEqual(await ev('return __sx.acctPendingDays(__sx.acctAccounts()[0])'),[]);
    await select();assert.doesNotMatch(await text('#stAccountInfo'),/最終預入の後にもう1台/);
  });
  // ネネ再検収 L3：「交換前より多い枚数です」の確認を閉じた後にもう一度日付を確かめる。
  await test('l3-midnight-during-over-confirm',async()=>{
    await seed();await openExchange();await number(6000);const before=(await state()).ledger;
    await ev(`window.__answer=true;const c=window.confirm;window.confirm=m=>{const r=c(m);window.__time=Date.parse(${JSON.stringify(iso(3,0))});return r}`);
    await button('記録する');assert.equal(await ev('return __confirms.at(-1)'),'交換前より多い枚数です。記録しますか？');
    assert.deepEqual((await state()).ledger,before);assert.equal(await text('#toast'),'日付が変わりました。開き直してください');assert.equal(await ev('return document.querySelector("#sheet").classList.contains("open")'),false);
  });
  await test('spec-15-notice-total-not-payable',async()=>{
    const d=fixture();d.ledger.events[0].amount=3001;d.stores[0].conds[0].stockView='payable';await seed(d,page,iso(3,10));await select();assert.match(await text('#stAccountInfo'),/貯メダル残 5,000枚（総数 5,001）/);assert.match(await text('#stAccountInfo'),/合算しました（貯メダル 5,001枚）/);
  });
  await test('spec-16-midnight-closes-without-recording',async()=>{
    for(const amount of [null,2000]){await seed();await openExchange();await number(2900);if(amount!==null)await number(amount,1);const before=(await state()).ledger;await clock(iso(3,0));await button(amount===null?'記録する':'店の合計に合わせる');assert.deepEqual((await state()).ledger,before);assert.equal(await text('#toast'),'日付が変わりました。開き直してください');assert.equal(await ev('return document.querySelector("#sheet").classList.contains("open")'),false)}
  });
  await test('no-exchange-baseline-pending-balance-replay',async()=>{
    const d=fixture([session('missing',null,2)]);d.ledger.events[0].amount=50;const out=[];
    for(const target of [basePage,page]){await seed(d,target,iso(3,10));const pending=await ev('return __sx.acctPendingDays(__sx.acctAccounts()[0])');await select();await input('#stMachine','comparison');await click('#stStart');if(target===basePage)await button('あとで');assert.ok((await state()).cur);await click('#bReplay');await ev('window.__answer=false');await click('#bReplay');out.push({values:await values(),pending,confirm:await ev('return __confirms.at(-1)'),replays:(await state()).cur.money.replays.map(r=>r.amount)})}assert.deepEqual(out[1],out[0]);assert.deepEqual(out[1].pending,['2026-12-02']);assert.match(out[1].confirm,/残高がマイナス/);assert.deepEqual(out[1].replays,[50]);
  });
  await test('comparison-images-before-after',async()=>{
    for(const target of [basePage,page]){const prefix=target===page?'after':'before';await seed(fixture(),target);await stock();await pictures(prefix+'-stock');await button(target===page?'貯メダルを交換':'今日の稼働を終える（貯メダルへ預ける）','#scStock');await button('A店／46枚');await number(3000);if(target===page)await number(2000,1);await pictures(prefix+'-exchange-matching');if(target===basePage){await number(2900);await pictures('before-exchange-difference');await click('#shClose');await account();await pictures('before-history')}await seed(fixture(),target,iso(3,10));await select();await pictures(prefix+'-start-combined');await seed(fixture([session('missing',null)]),target,iso(3,10));await select();await pictures(prefix+'-start-missing')}
  });
}finally{
  fs.writeFileSync(path.join(h.artifacts,'results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify({pass:results.filter(r=>r.ok).length,fail:results.filter(r=>!r.ok).length,compare,artifacts:h.artifacts}));await h.close();
}
if(results.some(r=>!r.ok))process.exitCode=1;
