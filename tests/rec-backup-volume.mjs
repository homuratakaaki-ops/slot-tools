// node --test tests/rec-backup-volume.mjs — 大量の架空データでの通し確認と、Android試験（2026-12-30）で出た残り項目の再発防止
import test,{after} from "node:test";
import assert from "node:assert/strict";
import * as H from "./rec-backup-harness.mjs";
const {KEY,TEST,TESTPAGE,context,open,settled,meta,make,pick,says,msg,seed,dataset,diary,parse,sorted,session}=H;
after(()=>H.browser.close());
const R="#rbRecoveryMessage",CY=KEY+":cycleLabel";
const toNote=async p=>{await p.evaluate(()=>__rec.showNote());await p.locator("#scNote:not(.hide)").waitFor()};
const slow=async(c,p,rate)=>{const s=await c.newCDPSession(p);await s.send("Emulation.setCPUThrottlingRate",{rate})};
// ファイルを選んだ瞬間から、文言が出るまでの時間をページの中だけで測る（試験側がファイルを送る時間は含めない）
const watch=(p,text)=>p.evaluate(text=>{window.__took=null;window.__first=null;let t0;document.querySelector("#rbInput").addEventListener("change",()=>{t0=performance.now()},{capture:true,once:true});
  const o=new MutationObserver(()=>{if(t0===undefined)return;const m=document.querySelector("#rbMessage").textContent;window.__first??=m;if(m.includes(text)){window.__took=Math.round(performance.now()-t0);o.disconnect()}});o.observe(document.querySelector("#rbMessage"),{childList:true,characterData:true,subtree:true})},text);
const took=async p=>{await p.waitForFunction(()=>window.__took!==null,null,{timeout:120000});return p.evaluate(()=>window.__took)};
const day=i=>new Date(Date.UTC(2023,0,1+i)).toISOString().slice(0,10);
const KINDS=["generic","vivy","tokyoghoul","banchobd","karakuri2","kanokari"];
// 実戦記録・稼働中・台帳・日誌・他ツール・台データ控えの全部を大量にした架空の端末
function bigData(n,events){
  const base=dataset(["generic"]),t0=Date.UTC(2023,0,1);
  const rows=Array.from({length:n},(_,i)=>{const at=j=>new Date(t0+i*3.6e6*8+j*20000).toISOString();
    return session("big-"+String(i).padStart(5,"0"),KINDS[i%KINDS.length],{startAt:at(0),endAt:at(events),dai:String(i%900),shop:"架空店"+i%40,events:Array.from({length:events},(_,j)=>({id:i+"-"+j,at:at(j),type:"memo",text:"架空の履歴 "+i+"/"+j+" 🍒\t\"引用\" "+"示唆".repeat(30),realG:j,lcdG:j,c3:1,tags:["設定示唆"],note:"補足\n2行目".repeat(8),snap:{}}))})});
  const ledger={...base.ledger,events:Array.from({length:n},(_,i)=>({...base.ledger.events[0],id:"bal-"+i,amount:i,dayKey:day(i>>2)}))};
  const entries=Array.from({length:n},(_,i)=>({...base.entries[0],id:"en-"+i,date:day(i>>1),cashIn:i*100}));
  const d=diary(),plays=Array.from({length:n},(_,i)=>({...d.plays[0],id:"rec:p"+i,sourceId:"p"+i,date:day(i>>1),diary:"台の日記"+i+"。".repeat(60),raw:{id:"p"+i}}));
  const days=Array.from({length:Math.min(n,1000)},(_,i)=>({date:day(i),diary:"日記📔"+i+"。".repeat(200),updatedAt:"2026-12-21T00:00:00.000Z"}));
  const my=Array.from({length:n},(_,i)=>({id:"u"+i,date:day(i>>3),shop:"架空店"+i%40,no:i,big:i%30,reg:i%20,games:i*7}));
  return {data:{...base,sessions:rows,entries,ledger},nisshi:{...d,plays,days},my};
}
// 台は本番と同じ保存場所（IndexedDB）へ直接入れる。
async function seedBig(p,big,o){
  const {sessions,cur,version,...rest}=big.data;await seed(p,{version:3,sessionsIn:"idb",gen:1,outbox:{put:[],del:[]},cur,...rest},o);await p.addScriptTag({url:H.origin+"/js/rec-store.js"});
  for(let i=0;i<sessions.length;i+=300)await p.evaluate(rows=>RecStore.commit("slot-tools-rec",{put:rows,del:[]},1),sessions.slice(i,i+300));
}
const TOOLS={...H.TOOLS,"ytv3:data":"遊".repeat(150000)};

for(const [n,events] of [[540,25],[1080,25],[2160,25]])test("大量 "+n+"台：全部の範囲を入れて、作成→外部保存→選び直し→空の端末へ復元→もう一度作成まで、1文字も変わらない（CPU 1/6）",async()=>{
  const big=bigData(n,events),c=await context(),p=await c.newPage();await seedBig(p,big,{tools:TOOLS,cycle:"through",nisshi:big.nisshi,my:big.my});await open(p);await settled(p);await toNote(p);await H.wait(1500);
  const before=await H.all(p,[KEY+":backup"]),b0=await H.body(p);await slow(c,p,6);let t=Date.now();const f=await make(p),tMake=Date.now()-t,{h,p:pl}=parse(f.content);
  assert.equal(h.counts.ended,n);assert.deepEqual(sorted(pl.rec),b0);assert.deepEqual(pl.sources,{rec:"ok",cycle:"ok",nisshi:"ok",tools:"ok",myhorepo:"ok"});assert.equal(pl.nisshi.plays.length,n);assert.equal(pl.myhorepo.units?.length??pl.myhorepo.length,n);
  await p.locator("#rbYes").click();await says(p,"外部に保存したと記録");
  await watch(p,"現在の記録と一致しています");await pick(p,"#rbVerifyOpen",f);const tCheck=await took(p);assert.match(await p.evaluate(()=>window.__first),/検査しています/);
  await p.locator("#rbVerifyExternal").click();await p.waitForFunction(()=>document.querySelector("#rbMessage").textContent.includes("外部から選び直したファイルを確認しました"),null,{timeout:60000});await slow(c,p,1);
  const m=await meta(p);assert.equal(m.confirmed.external,true);assert.equal(m.confirmed.hash,m.handed.hash);await p.waitForFunction(()=>{const t=document.querySelector("#rbStatus").textContent;return t.includes("変更はすべてバックアップ済み")&&!/探し方|初回と月1回/.test(t)});
  assert.deepEqual(await H.all(p,[KEY+":backup"]),before);await c.close();
  const d=await context(),q=await d.newPage();await open(q);await settled(q);await slow(d,q,6);
  await watch(q,"空の端末への復元です");await pick(q,"#rbEmptyRestore",f);const tOpen=await took(q);
  t=Date.now();await q.locator("#rbRestoreConfirm").click();await q.waitForFunction(()=>document.querySelector("#rbRecoveryMessage").textContent.includes("記録本体を読み戻しました"),null,{timeout:120000});const tRestore=Date.now()-t;await slow(d,q,1);
  assert.deepEqual(await H.body(q),b0);assert.equal(await q.evaluate(k=>localStorage.getItem(k),CY),"through");for(const [k,v] of Object.entries(TOOLS))assert.equal(await q.evaluate(k=>localStorage.getItem(k),k),v,k);
  t=Date.now();await H.reloadBy(q,()=>q.locator("#rbReload").click());const tBoot=Date.now()-t;await settled(q);await toNote(q);await H.wait(800);const again=parse((await make(q)).content);assert.deepEqual(sorted(again.p.rec),b0);
  console.log("  "+n+"台 "+(h.payloadBytes/1e6).toFixed(2)+"MB（CPU 1/6） 作成"+tMake+"ms 照合"+tCheck+"ms 復元前の確認"+tOpen+"ms 復元"+tRestore+"ms／再起動"+tBoot+"ms（通常速度）");
  assert.ok(tMake<(n<=1080?8000:16000),"作成 "+tMake);assert.ok(tRestore<30000,"復元 "+tRestore);assert.deepEqual([...c.errors,...d.errors],[]);await d.close();
});

test("大量 1080台：書き込みの途中で落ちても、続けるか元に戻すかで片付き、混ざらない",async()=>{
  const big=bigData(1080,25),c0=await context(),p0=await c0.newPage();await seedBig(p0,big,{tools:TOOLS,cycle:"through"});await open(p0);await settled(p0);await toNote(p0);await H.wait(800);const f=await make(p0),want=sorted(parse(f.content).p.rec);await c0.close();
  for(const way of ["resume","rollback"])for(const ms of [0,60,200,500]){
    const c=await context(),p=await c.newPage();await open(p);await settled(p);await pick(p,"#rbEmptyRestore",f);await says(p,"空の端末への復元です");
    // 台をIndexedDBへ書き始めてから ms 後に、ページごと消す
    await p.evaluate(()=>{const t=IDBDatabase.prototype.transaction;IDBDatabase.prototype.transaction=function(s,m,...a){if(m==="readwrite")window.__writing=true;return t.call(this,s,m,...a)};window.__writing=false});
    await p.evaluate(()=>document.querySelector("#rbRestoreConfirm").click());await p.waitForFunction(()=>window.__writing||document.querySelector("#rbRecoveryMessage").textContent.includes("読み戻しました"),null,{polling:5});await H.wait(ms);
    const q=await c.newPage();await p.close();await open(q);const text=await q.locator(R).textContent(),label=way+ms;
    if(/途中で止まっています/.test(text)){
      if(way==="rollback"){await q.locator("#rbRollback").click();await says(q,"元の空状態に戻しました",R);assert.equal((await H.idb(q,KEY)).sessions.length,0,label);await c.close();continue}
      await pick(q,"#rbResume",f);await says(q,"記録本体を読み戻しました",R);
    }else if(text)await says(q,"記録本体を読み戻しました",R);
    assert.deepEqual(await H.body(q),want,label);assert.deepEqual(c.errors,[],label);await c.close();
  }
});

test("大量 1080台：記録中の1操作とノートを開く動きを、バックアップ機能が重くしない",async()=>{
  const big=bigData(1080,25),out={};
  for(const [name,url] of [["今の本番",H.OLD],["この版",H.REC]]){
    const c=await context(),p=await c.newPage();await seedBig(p,big,{tools:TOOLS,nisshi:big.nisshi});await open(p,url);await settled(p);await H.wait(1500);await slow(c,p,6);
    out[name]=await p.evaluate(async()=>{const rest=ms=>new Promise(r=>setTimeout(r,ms)),mid=a=>a.sort((x,y)=>x-y)[a.length>>1];const op=[];
      for(let i=0;i<9;i++){const t=performance.now();__rec.S.cur.realG++;__rec.save();op.push(performance.now()-t);await rest(120)}
      let blocked=0;const o=new PerformanceObserver(l=>{for(const e of l.getEntries())blocked=Math.max(blocked,e.duration)});o.observe({type:"longtask"});__rec.showNote();await rest(6000);o.disconnect();return {操作:Math.round(mid(op)),ノート最長停止:Math.round(blocked)}});
    assert.deepEqual(c.errors,[]);await c.close();
  }
  console.log("  "+JSON.stringify(out)+"（ms・CPU 1/6）");assert.ok(out["この版"].操作<=out["今の本番"].操作+60,"1操作が重い");assert.ok(out["この版"].ノート最長停止<=out["今の本番"].ノート最長停止+1000,"ノートが重い");
});

test("試験ページの自動試験：1回押すだけで540台・1080台を作成・照合・復元し、結果を1画面に出す。本番の保存先に触れない",async()=>{
  const c=await context({width:360}),p=await c.newPage();await seed(p,dataset(),{tools:H.TOOLS,cycle:"through",nisshi:diary()});const before=await H.all(p);
  await open(p,TESTPAGE);await settled(p,TEST);await slow(c,p,6);await p.locator("#rbBulk").click();await p.waitForFunction(()=>/大量データの試験：(合格|停止)/.test(document.querySelector("#rbRecoveryMessage").textContent+document.querySelector("#rbBulkLog").textContent),null,{timeout:200000});
  const text=await p.evaluate(()=>document.querySelector("#rbRecoveryMessage").textContent||document.querySelector("#rbBulkLog").textContent);console.log("  "+text.replace(/\n/g,"／"));assert.match(text,/試験：合格/);assert.match(text,/540台・[\d.]+MB：作成 [\d.]+秒／照合 [\d.]+秒/);assert.match(text,/1080台すべて一致/);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await slow(c,p,1);await H.reloadBy(p,()=>p.locator("#rbReload").click());await toNote(p);assert.equal(await p.evaluate(()=>__rec.S.sessions.length),1080);assert.doesNotMatch(await p.locator("#scNote").innerText(),/NaN|undefined/);
  await p.goto(H.origin+"/empty");const now=await H.all(p);for(const k of Object.keys(now.ls))if(k.startsWith(TEST))delete now.ls[k];assert.deepEqual(now,before);assert.deepEqual(c.errors,[]);await c.close();
});

test("収支にNaNを出さない：試験ページの架空3台、復元した記録、画面から始めて終えた記録",async()=>{
  const c=await context(),p=await c.newPage();await open(p,TESTPAGE);await settled(p,TEST);await p.locator("#rbSeed").click();await settled(p,TEST);await H.wait(400);
  const text=await p.locator("#scNote").innerText();assert.match(text,/架空機種 0/);assert.doesNotMatch(text,/NaN|undefined/);const f=await make(p);await c.close();
  const d=await context(),q=await d.newPage();await open(q,TESTPAGE);await settled(q,TEST);await pick(q,"#rbEmptyRestore",f);await says(q,"空の端末への復元です");await q.locator("#rbRestoreConfirm").click();await says(q,"記録本体を読み戻しました",R);await H.reloadBy(q,()=>q.locator("#rbReload").click());await toNote(q);assert.doesNotMatch(await q.locator("#scNote").innerText(),/NaN|undefined/);await d.close();
  // 本番ページ：画面から始めた記録には、必ず貸し単価が入る
  const e=await context(),r=await e.newPage();await open(r);await settled(r);await r.locator("#stMachine").fill("架空の台");await r.locator("#stStart").click();if(!await r.evaluate(()=>!!__rec.cur))await r.locator("#stStart").click();
  assert.ok(await r.evaluate(()=>Number.isFinite(__rec.cur.lend)&&__rec.cur.lend>0));await r.evaluate(()=>{const s=__rec.S;s.cur.endAt=new Date().toISOString();s.cur.money.endMedal=120;s.sessions.push(s.cur);s.cur=null;__rec.save()});await settled(r);await toNote(r);assert.doesNotMatch(await r.locator("#scNote").innerText(),/NaN|undefined/);assert.deepEqual([...c.errors,...d.errors,...e.errors],[]);await e.close();
});

test("続ける途中で、書き終えた後に管理情報だけ保存できず止まったら、使えない「元に戻す」を出さない。空きができれば続きで終わる",async()=>{
  const c0=await context(),p0=await c0.newPage();await seed(p0,dataset(["generic","vivy"]),{cycle:"through"});await open(p0);await settled(p0);await toNote(p0);const f=await make(p0);await c0.close();
  const buttons=p=>p.evaluate(()=>[...document.querySelectorAll("#rbRecovery button")].filter(b=>b.getClientRects().length).map(b=>b.id));
  const c=await context(),p=await c.newPage();await open(p);await settled(p);await pick(p,"#rbEmptyRestore",f);await says(p,"空の端末への復元です");
  await p.evaluate(()=>{const t=IDBDatabase.prototype.transaction;let n=0;IDBDatabase.prototype.transaction=function(s,m,...a){if(m==="readwrite"&&!n++)throw new DOMException("full","QuotaExceededError");return t.call(this,s,m,...a)};
    const s=Storage.prototype.setItem;window.__full=true;Storage.prototype.setItem=function(k,v){if(window.__full&&window.__second&&k.endsWith(":backup"))throw new DOMException("full","QuotaExceededError");return s.call(this,k,v)}});
  await p.locator("#rbRestoreConfirm").click();await says(p,"復元中のため停止しました",R);assert.deepEqual(await buttons(p),["rbResume","rbRollback","rbEmergency"]);
  await p.evaluate(()=>{window.__second=true;window.__seen=[];new MutationObserver(()=>window.__seen.push([...document.querySelectorAll("#rbRecovery button")].filter(b=>b.getClientRects().length).length)).observe(document.querySelector("#rbRecoveryMessage"),{childList:true})});
  await pick(p,"#rbResume",f);await says(p,"復元停止：",R);assert.deepEqual(await buttons(p),["rbResume","rbEmergency"]);
  await p.evaluate(()=>{window.__full=false});await pick(p,"#rbResume",f);await says(p,"記録本体を読み戻しました",R);assert.deepEqual(await buttons(p),["rbReload"]);assert.deepEqual(await H.body(p),sorted(parse(f.content).p.rec));assert.deepEqual(c.errors,[]);await c.close();
});

test("続ける時に違うファイルを選んでも、続ける・元に戻すの両方が残り、正しいファイルで終わる",async()=>{
  const make1=async m=>{const c=await context(),p=await c.newPage();await seed(p,dataset([m]));await open(p);await settled(p);await toNote(p);const f=await make(p);await c.close();return f};const f=await make1("generic"),other=await make1("vivy");
  const c=await context(),p=await c.newPage();await open(p);await settled(p);await pick(p,"#rbEmptyRestore",f);await says(p,"空の端末への復元です");await p.evaluate(()=>{const t=IDBDatabase.prototype.transaction;let n=0;IDBDatabase.prototype.transaction=function(s,m,...a){if(m==="readwrite"&&!n++)throw new DOMException("full","QuotaExceededError");return t.call(this,s,m,...a)}});
  await p.locator("#rbRestoreConfirm").click();await says(p,"復元中のため停止しました",R);
  for(const bad of [other,{name:"x.txt",content:"ちがうファイル"}]){await pick(p,"#rbResume",bad);await says(p,"復元停止：",R);assert.equal(await p.locator("#rbResume").isVisible()&&await p.locator("#rbRollback").isVisible(),true)}
  await pick(p,"#rbResume",f);await says(p,"記録本体を読み戻しました",R);assert.deepEqual(await H.body(p),sorted(parse(f.content).p.rec));assert.deepEqual(c.errors,[]);await c.close();
});

test("保存したファイル名と探し方を出し、外部から選び直したら探し方を消す。320pxでもはみ出さない",async()=>{
  const c=await context({width:320}),p=await c.newPage();await seed(p,dataset(["generic"],{cur:false}));await open(p);await settled(p);await toNote(p);assert.doesNotMatch(await p.locator("#rbStatus").textContent(),/探し方/);
  const f=await make(p);await p.locator("#rbYes").click();await says(p,"保存したファイル名："+f.name,"#rbStatus");await says(p,"「"+f.name.match(/-(\d{6})-/)[1]+"」で検索","#rbStatus");assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await pick(p,"#rbVerifyOpen",f);await says(p,"現在の記録と一致しています");await p.locator("#rbVerifyExternal").click();await says(p,"外部から選び直したファイルを確認しました");await p.waitForFunction(()=>!document.querySelector("#rbStatus").textContent.includes("探し方"));assert.ok((await p.locator("#rbStatus").textContent()).includes(f.name));assert.deepEqual(c.errors,[]);await c.close();
});

// UI-1231：下部の詳細を開かず、ノートの上から直接照合できる。Clipboardの成功・拒否を実クリックで再現する。
test("上部確認ボタン・検索番号コピー・再保存・クリップボード拒否（320px）",async()=>{
  const c=await context({width:320,time:"2026-12-31T04:20:22.000Z"}),p=await c.newPage();
  try{
    await seed(p,dataset(["generic"],{cur:false}));await open(p);await settled(p);await toNote(p);
    const search=p.locator("#rbSearchRow"),field=p.locator("#rbSearchCode"),copy=p.locator("#rbSearchCopy"),verify=p.locator("#rbVerifyOpen");
    assert.equal(await search.isVisible(),false);assert.equal(await verify.isVisible(),true);
    assert.ok(await verify.evaluate(e=>e.previousElementSibling?.dataset.rbAction==="make"&&e.parentElement?.parentElement?.id==="scNote"));
    assert.ok(!await p.locator("#n93export").evaluate(e=>e.open));
    const f=await make(p);await p.locator("#rbYes").click();await says(p,"保存したファイル名："+f.name,"#rbStatus");
    const number=f.name.match(/-(\d{6})-/)[1];await p.waitForFunction(n=>document.querySelector("#rbSearchCode").value===n,number);
    assert.equal(await search.isVisible(),true);
    assert.ok(await copy.evaluate(e=>e.getBoundingClientRect().height>=44));assert.ok(await verify.evaluate(e=>e.getBoundingClientRect().height>=44));
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    const recBefore=await H.body(p),recordMeta=m=>({handed:m.handed,confirmed:m.confirmed,confirmedPart:m.confirmedPart,asked:m.asked,dirty:m.dirty}),metaBefore=recordMeta(await meta(p));
    await p.evaluate(()=>{window.__copies=[];Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async n=>{window.__copies.push(n)}}})});
    await copy.click();await says(p,"検索番号をコピーしました","#toast");
    assert.deepEqual(await p.evaluate(()=>window.__copies),[number]);assert.deepEqual(await H.body(p),recBefore);assert.deepEqual(recordMeta(await meta(p)),metaBefore);
    // 実ボタンを押してファイル選択。details は開かない。
    const chooser=p.waitForEvent("filechooser");await verify.click();await (await chooser).setFiles({name:f.name,mimeType:"text/plain",buffer:Buffer.from(f.content)});
    await says(p,"現在の記録と一致しています");assert.equal(await p.locator("#rbRestoreConfirm").isVisible(),false);
    await p.locator("#rbVerifyExternal").click();await says(p,"外部から選び直したファイルを確認しました");assert.equal(await field.inputValue(),number);
    await p.locator("#rbClose").click();
    // 新しい保存後は、案内とコピー対象が新しい時刻に切り替わる。
    await c.clock.setSystemTime(new Date("2026-12-31T04:22:07.000Z"));
    const f2=await make(p);await p.locator("#rbYes").click();await says(p,"保存したファイル名："+f2.name,"#rbStatus");
    const n2=f2.name.match(/-(\d{6})-/)[1];assert.notEqual(n2,number);
    await p.waitForFunction(n=>document.querySelector("#rbSearchCode").value===n,n2);await copy.click();await says(p,"検索番号をコピーしました","#toast");
    assert.deepEqual(await p.evaluate(()=>window.__copies),[number,n2]);
    await p.evaluate(()=>Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async()=>{throw new DOMException("denied","NotAllowedError")}}}));
    await copy.click();await says(p,"コピーできませんでした","#toast");
    assert.deepEqual(await field.evaluate(e=>[e.selectionStart,e.selectionEnd]),[0,6]);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.deepEqual(c.errors,[]);
  }finally{await c.close()}
});
