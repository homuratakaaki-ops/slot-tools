// node --test tests/rec-backup-review.mjs — 独立検収（2026-12-30、A〜Dの4回分）で見つかった不具合の再発防止と、作成・復元できない状態の全確認
import test,{after} from "node:test";
import assert from "node:assert/strict";
import * as H from "./rec-backup-harness.mjs";
import "../js/rec-backup.js";
const {KEY,TEST,REC,TESTPAGE,context,open,settled,disk,meta,make,pick,says,msg,seed,dataset,diary,parse,sorted,session}=H,B=globalThis.RecBackup;
after(()=>H.browser.close());
const R="#rbRecoveryMessage",BK=KEY+":backup",CY=KEY+":cycleLabel",MAKE='#scNote > .rb-card [data-rb-action="make"]';
const toNote=async p=>{await p.evaluate(()=>__rec.showNote());await p.locator("#scNote:not(.hide)").waitFor()};
const get=(p,k)=>p.evaluate(k=>localStorage.getItem(k),k),put=(p,k,v)=>p.evaluate(([k,v])=>localStorage.setItem(k,v),[k,v]);
async function ready(o={},ctxo={},init){const c=await context(ctxo);if(init)await c.addInitScript(init);const p=await c.newPage();await seed(p,o.data||dataset(["generic"],{cur:false}),o);await open(p);await settled(p);return {c,p}}
async function source(o={}){const {c,p}=await ready({cycle:"through",tools:H.TOOLS,data:dataset(["generic","vivy"]),...o});await toNote(p);const f=await make(p);await c.close();return f}
async function blank(ctxo={},init){const c=await context(ctxo);if(init)await c.addInitScript(init);const p=await c.newPage();await open(p);await settled(p);return {c,p}}
const begin=async(p,f)=>{await pick(p,"#rbEmptyRestore",f);await says(p,"空の端末への復元です")};
const confirmIt=p=>p.evaluate(()=>document.querySelector("#rbRestoreConfirm").click());
async function forge(f,fn){const [h,x]=f.content.toString().split("\n").map(s=>JSON.parse(s));fn(x,h);const s=JSON.stringify(x);h.payloadBytes=Buffer.byteLength(s);h.payloadSha256=await B.sha(s);return {name:"f.txt",content:JSON.stringify(h)+"\n"+s}}
// ハッシュ計算を待たせて、復元の途中の画面を確かめられるようにする
const slowHash=()=>{if(!crypto.subtle)return;const d=crypto.subtle.digest.bind(crypto.subtle);window.__held=[];crypto.subtle.digest=async(...a)=>{if(window.__hold)await new Promise(r=>window.__held.push(r));return d(...a)};window.__free=()=>{window.__hold=false;window.__held.splice(0).forEach(r=>r())}};
// 結果を後から決められる共有。決めなければ永久に返らない
const manualShare=()=>{Object.defineProperty(navigator,"canShare",{value:()=>true,configurable:true});window.__shares=[];Object.defineProperty(navigator,"share",{configurable:true,value:()=>new Promise((ok,ng)=>window.__shares.push({ok,ng:n=>ng(new DOMException("x",n))}))})};

test("A 確認画面を出した後に別タブで変えた周期ラベルは、上書きしない",async()=>{
  const f=await source();
  for(const [name,first,later] of [["未設定から",null,"cycle"],["設定済みから","cycle",null]]){
    const {c,p}=await blank();if(first)await put(p,CY,first);await begin(p,f);
    const q=await c.newPage();await q.goto(H.origin+"/empty");await q.evaluate(([k,v])=>v===null?localStorage.removeItem(k):localStorage.setItem(k,v),[CY,later]);
    await confirmIt(p);await says(p,"記録本体を読み戻しました",R);assert.equal(await get(p,CY),later,name);assert.match(await p.locator(R).textContent(),/変更あり・端末を保持 1件（周期ラベル）/);
    assert.deepEqual(await H.body(p),sorted(parse(f.content).p.rec));assert.deepEqual(c.errors,[]);await c.close();
  }
});

test("A 復元の途中・再開の前に変わった周期ラベルも守る。変わっていなければ戻す",async()=>{
  const f=await source();
  for(const change of [true,false]){
    const {c,p}=await blank({},slowHash);await begin(p,f);await p.evaluate(()=>{const o=IDBDatabase.prototype.transaction;IDBDatabase.prototype.transaction=function(s,m,...a){if(m==="readwrite")throw new DOMException("x","UnknownError");return o.call(this,s,m,...a)}});
    await confirmIt(p);await says(p,"復元中のため停止しました",R);if(change)await put(p,CY,"cycle");await p.close();
    const q=await c.newPage();await open(q);await pick(q,"#rbResume",f);await says(q,"記録本体を読み戻しました",R);assert.equal(await get(q,CY),change?"cycle":"through");await c.close();
  }
});

test("A 付属データをやり直す時、復元後に本人が変えた周期ラベルや消した控えを元に戻さない",async()=>{
  const f=await source(),{c,p}=await blank();await put(p,CY,"cycle");await begin(p,f);
  await p.evaluate(()=>{const s=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==="ytv3:data")throw new DOMException("x","QuotaExceededError");return s.call(this,k,v)}});
  await confirmIt(p);await says(p,"付属データは一部未処理",R);assert.equal(await get(p,CY),"through");
  await H.reloadBy(p,()=>p.reload());await settled(p);await put(p,CY,"cycle");await p.evaluate(()=>localStorage.removeItem("vivy-checker-v1"));
  await toNote(p);await p.waitForFunction(()=>!document.querySelector("#rbExtraOpen").classList.contains("hide"));await pick(p,"#rbExtraOpen",f);await says(p,"付属データの結果");
  assert.equal(await get(p,CY),"cycle");assert.equal(await get(p,"vivy-checker-v1"),null);assert.equal(await get(p,"ytv3:data"),H.TOOLS["ytv3:data"]);assert.equal((await meta(p)).extras.remaining,false);assert.deepEqual(c.errors,[]);await c.close();
});

// 本体の復元が確定した後の書き込みだけを数え、n 回目で止める。
// kill＝書く直前に画面が落ちる、killAfter＝書いた直後に落ちる、once＝その1回だけ容量不足、full＝以後の管理情報がずっと容量不足
const extraFault=({n,mode})=>{
  let on=false,count=0,dead=false,full=false;const P=Storage.prototype,s=P.setItem,g=P.getItem;window.__writes=[];Object.defineProperty(window,"__dead",{get:()=>dead});Object.defineProperty(window,"__fault",{get:()=>on&&count>=n});
  P.getItem=function(...a){if(dead)throw Error("killed");return g.apply(this,a)};
  P.setItem=function(k,v){if(dead)throw Error("killed");const meta=k==="slot-tools-rec:backup";
    if(!on){s.call(this,k,v);if(k==="slot-tools-rec"&&!v.includes('"restore"')&&v.includes('"futureSetting"'))on=true;return}
    count++;const quota=()=>{throw new DOMException("full","QuotaExceededError")};if(full&&meta)quota();
    if(count===n){if(mode==="kill"){dead=true;throw Error("killed")}if(mode==="once")quota();if(mode==="full"){full=true;if(meta)quota()}}
    s.call(this,k,v);if(!meta)window.__writes.push(k);if(count===n&&mode==="killAfter"){dead=true;throw Error("killed")}};
};
const UNSURE=/戻せたか分からない項目/;
const reopenExtras=async(q,f)=>{await toNote(q);await q.waitForFunction(()=>!document.querySelector("#rbExtraOpen").classList.contains("hide"));await pick(q,"#rbExtraOpen",f);await says(q,"付属データの結果")};
test("A 付属データの途中でどの書き込みが失敗・停止しても、本人が後で戻した・消した項目を、聞かずに書き直さない",async()=>{
  const f=await source(),names=Object.keys(H.TOOLS),want=k=>k===CY?"through":H.TOOLS[k];let runs=0,asked=0,stops=0;
  for(const mode of ["kill","killAfter","once","full"])for(let n=1;n<60;n++){
    let reached=true;
    for(const answer of ["keep","restore"]){
      const c=await context(),p0=await c.newPage();await open(p0);await settled(p0);await put(p0,CY,"cycle");await p0.close();
      const p=await c.newPage();await p.addInitScript(extraFault,{n,mode});await open(p);await settled(p);await begin(p,f);await confirmIt(p);
      await p.waitForFunction(()=>window.__dead||/読み戻しました|停止しました/.test(document.querySelector("#rbRecoveryMessage").textContent));
      reached=await p.evaluate(()=>window.__fault);if(!reached){await c.close();break}
      runs++;await H.wait(40);await p.close();const q=await c.newPage();await open(q);await settled(q);const label=mode+n+answer;
      const x0=(await meta(q)).extras,now=async()=>Object.fromEntries(await q.evaluate(ks=>ks.map(k=>[k,localStorage.getItem(k)]),[CY,...names])),after=await now();
      const written=[CY,...names].filter(k=>after[k]===want(k));
      // 復元で書かれたものを、本人が全部元に戻す・消す
      await q.evaluate(([ks,cy])=>{for(const k of ks)k===cy?localStorage.setItem(k,"cycle"):localStorage.removeItem(k)},[written,CY]);
      if(x0.remaining){
        stops++;c.dialogs.length=0;c.refuse=answer==="keep"?UNSURE:null;await reopenExtras(q,f);const ask=c.dialogs.filter(d=>UNSURE.test(d));assert.ok(ask.length<=1,label);if(ask.length)asked++;
        const end=await now(),text=ask[0]||"";
        for(const k of [CY,...names]){const name=k===CY?"周期ラベル":k,inAsk=text.includes(name),base=k===CY?"cycle":null;
          if(written.includes(k))assert.equal(end[k],inAsk&&answer==="restore"?want(k):base,label+" 書いた後に本人が戻した "+k);
          else assert.equal(end[k],inAsk&&answer==="keep"?base:want(k),label+" まだ書いていなかった "+k)}
        assert.equal((await meta(q)).extras.remaining,false,label);
      }
      const {gen,...body}=await H.body(q);assert.deepEqual(body,sorted(parse(f.content).p.rec),label);assert.deepEqual(c.errors.filter(e=>!/killed/.test(e)),[],label);await c.close();
    }
    if(!reached)break;
  }
  console.log("  止めた回数 "+runs+"／続きが必要 "+stops+"／本人に確認 "+asked);assert.ok(runs>=80);assert.ok(asked>=20);
});

test("A 進み具合を保存できない時は、付属データを1件も書かずに止め、そのことを知らせる",async()=>{
  const f=await source(),{c,p:p0}=await blank();await put(p0,CY,"cycle");await p0.close();const p=await c.newPage();await p.addInitScript(extraFault,{n:1,mode:"full"});await open(p);await settled(p);await begin(p,f);await confirmIt(p);await says(p,"進み具合を保存できないため",R);
  assert.deepEqual(await p.evaluate(()=>window.__writes),[]);assert.equal(await get(p,CY),"cycle");for(const k of Object.keys(H.TOOLS))assert.equal(await get(p,k),null,k);assert.deepEqual(await H.body(p),sorted(parse(f.content).p.rec));
  await p.close();const q=await c.newPage();await open(q);await settled(q);await reopenExtras(q,f);assert.equal(c.dialogs.filter(d=>UNSURE.test(d)).length,0);assert.equal(await get(q,CY),"through");for(const [k,v] of Object.entries(H.TOOLS))assert.equal(await get(q,k),v,k);assert.deepEqual(c.errors,[]);await c.close();
});

test("A 復元の前からあった控えを本人が後で消したら、やり直しで持ち込まない",async()=>{
  const f=await source(),{c,p:p0}=await blank();await put(p0,"vivy-checker-v1","端末の内容");await p0.close();const p=await c.newPage();await p.addInitScript(extraFault,{n:1,mode:"full"});await open(p);await settled(p);await begin(p,f);await confirmIt(p);await says(p,"進み具合を保存できないため",R);await p.close();
  const q=await c.newPage();await open(q);await settled(q);await q.evaluate(()=>localStorage.removeItem("vivy-checker-v1"));await reopenExtras(q,f);assert.equal(await get(q,"vivy-checker-v1"),null);assert.match(await msg(q),/変更あり・端末を保持 1件（vivy-checker-v1）/);assert.equal((await meta(q)).extras.remaining,false);await c.close();
});

test("A 確認画面の後に同じ画面で設定を変えたら、復元せずに確認からやり直す",async()=>{
  const f=await source(),{c,p}=await blank();await begin(p,f);await p.evaluate(()=>{__rec.S.settings.lend=77;__rec.save()});await settled(p);const b=await H.all(p,[BK]);
  await confirmIt(p);await says(p,"確認画面を出した後に");assert.equal(await p.locator("#scSetup").isVisible(),true);assert.deepEqual(await H.all(p,[BK]),b);assert.equal((await disk(p)).settings.lend,77);
  await begin(p,f);assert.match(await msg(p),/貸し単価 77/);await confirmIt(p);await says(p,"記録本体を読み戻しました",R);assert.deepEqual(c.errors,[]);await c.close();
});

test("A 復元中は同じ画面の通常操作ができず、終わるか止まるまで続く",async()=>{
  const f=await source(),{c,p}=await blank({},slowHash);await begin(p,f);await p.locator("#stMachine").fill("途中の台");
  await p.evaluate(()=>{window.__hold=true});await confirmIt(p);await says(p,"復元しています",R);await p.waitForFunction(()=>window.__held.length>0);
  const seen=await p.evaluate(()=>({visible:[...document.querySelectorAll("button,input,select,textarea")].filter(b=>b.getClientRects().length).map(b=>b.id),inert:[...document.body.children].filter(x=>x.id!=="rbRecovery"&&!x.inert&&!["SCRIPT","STYLE"].includes(x.tagName)).map(x=>x.id||x.className)}));
  assert.deepEqual(seen,{visible:[],inert:[]});
  for(let i=0;i<8;i++){await p.keyboard.press("Tab");await p.keyboard.press("Enter")}
  await p.mouse.click(195,300);assert.equal(await p.evaluate(()=>__rec.cur),null);
  await p.evaluate(()=>__free());await says(p,"記録本体を読み戻しました",R);assert.equal(await p.locator("#stStart").isVisible(),false);assert.deepEqual(await H.body(p),sorted(parse(f.content).p.rec));assert.deepEqual(c.errors,[]);await c.close();
});

test("A 復元の準備中に記録の変更が割り込んだら、復元をやめ、その変更を保存する",async()=>{
  const f=await source(),{c,p}=await blank({},slowHash);await begin(p,f);await p.evaluate(()=>{window.__hold=true});await confirmIt(p);await p.waitForFunction(()=>window.__held.length>0);
  assert.equal((await disk(p)).restore,undefined);await p.evaluate(()=>{__rec.S.settings.lend=88;__rec.save()});await p.evaluate(()=>__free());await says(p,"復元の準備中に記録の変更がありました");await settled(p);
  assert.equal((await disk(p)).settings.lend,88);assert.equal((await disk(p)).restore,undefined);assert.equal((await H.idb(p,KEY)).sessions.length,0);assert.deepEqual(c.errors,[]);await c.close();
});

test("A 何も書かずに止まった時は普通の画面に戻り、続けて記録できる",async()=>{
  const f=await source(),{c,p}=await blank();await begin(p,f);await p.evaluate(()=>{const s=Storage.prototype.setItem;let n=0;Storage.prototype.setItem=function(k,v){if(k==="slot-tools-rec"&&v.includes('"restore"')&&!n++)throw new DOMException("x","QuotaExceededError");return s.call(this,k,v)}});
  await confirmIt(p);await says(p,"操作を完了できませんでした");assert.equal(await p.locator("#rbRecovery").isVisible(),false);assert.equal((await disk(p)).restore,undefined);
  await p.locator("#stMachine").fill("続きの台");await p.locator("#stStart").click();if(!await p.evaluate(()=>!!__rec.cur))await p.locator("#stStart").click();await settled(p);assert.equal((await disk(p)).cur.machine,"続きの台");assert.deepEqual(c.errors,[]);await c.close();
});

test("B 回答前のファイルを、新しい記録を足した後に外部から選び直しても、渡した・確認済みになる",async()=>{
  const {c,p}=await ready();await toNote(p);const b=await make(p);await H.wait(20);await p.evaluate(s=>{__rec.S.sessions.push(s);__rec.save()},session("new"));await settled(p);
  await pick(p,"#rbVerifyOpen",b);await says(p,"保存先の回答がまだのファイルです");let m=await meta(p);assert.equal(m.handed,undefined);assert.equal(m.confirmed,undefined);
  await p.locator("#rbVerifyExternal").click();await says(p,"外部から選び直したファイルを確認しました");assert.match(await msg(p),/この後の変更は入っていません/);
  m=await meta(p);assert.equal(m.asked,undefined);assert.equal(m.confirmed.external,true);assert.equal(m.confirmed.hash,m.handed.hash);assert.ok(m.dirty.rec);await says(p,"未バックアップの変更があります：実戦記録","#rbStatus");
  assert.doesNotMatch(await p.locator("#rbStatus").textContent(),/初回と月1回/);assert.deepEqual(c.errors,[]);await c.close();
});

const badDiary=n=>({...n,plays:[...n.plays,{...n.plays[0],id:42}]});
test("B 日誌が入っていないファイルは、全体の確認済みにせず、月1回の案内も消さない",async()=>{
  const {c,p}=await ready({nisshi:badDiary(diary())});await toNote(p);await p.locator(MAKE).click();await says(p,"このファイルには入っていません：稼働日誌");const b=await make(p,"#rbDownload");await p.locator("#rbYes").click();await says(p,"外部に保存したと記録");
  await pick(p,"#rbVerifyOpen",b);await says(p,"入っている範囲は、現在の記録と一致しています");assert.match(await msg(p),/稼働日誌は入っていないため、全体の確認にはなりません/);await p.locator("#rbVerifyExternal").click();await says(p,"外部から選び直したファイルを確認しました");assert.match(await msg(p),/全体の確認にはなりません/);
  const m=await meta(p);assert.equal(m.confirmed,undefined);assert.equal(m.confirmedPart.external,true);assert.equal(m.confirmedPart.sources.nisshi,"failed");assert.ok(m.dirty.nisshi);
  await says(p,"一部だけの確認","#rbStatus");const s=await p.locator("#rbStatus").textContent();assert.match(s,/稼働日誌は未確認/);assert.match(s,/初回と月1回/);assert.match(s,/ファイルの確認：まだ/);assert.doesNotMatch(s,/変更はすべてバックアップ済み/);assert.deepEqual(c.errors,[]);await c.close();
});

test("B 共有の結果が永久に返らなくても、答えられて、作り直せる。遅れて届いた結果は新しい回を変えない",async()=>{
  const {c,p}=await ready({},{},manualShare);await toNote(p);await H.wait(400);const btn=p.locator(MAKE);
  await btn.click();await says(p,"共有先を選んで");await H.wait(100);assert.equal(await btn.isEnabled(),true);await says(p,"端末の外に保存できましたか？");assert.equal(await p.locator("#rbDownload").isVisible(),true);
  await p.locator("#rbYes").click();await says(p,"外部に保存したと記録");const h1=(await meta(p)).handed.hash;
  await p.evaluate(()=>{__rec.S.settings.lend=61;__rec.save()});await settled(p);await H.wait(1100);
  await btn.click();await p.waitForFunction(()=>__shares.length===2);await says(p,"共有先を選んで");const asked=(await meta(p)).asked;assert.notEqual(asked.hash,h1);
  for(const late of [()=>__shares[0].ng("AbortError"),()=>__shares[0].ok()]){await p.evaluate(late);await H.wait(150);assert.deepEqual((await meta(p)).asked,asked);assert.match(await msg(p),/共有先を選んで/)}
  await p.locator("#rbClose").click();await btn.click();await p.waitForFunction(()=>__shares.length===3);const third=(await meta(p)).asked;
  await p.evaluate(()=>__shares[1].ng("AbortError"));await H.wait(150);assert.deepEqual((await meta(p)).asked,third);await p.evaluate(()=>__shares[2].ng("AbortError"));await says(p,"バックアップは渡していません");
  const m=await meta(p);assert.equal(m.asked,undefined);assert.equal(m.handed.hash,h1);assert.ok(m.dirty.rec);assert.deepEqual(c.errors,[]);await c.close();
});

test("B 「まだ」と答えた後に古い共有が完了しても、質問も状態も戻らない",async()=>{
  const {c,p}=await ready({},{},manualShare);await toNote(p);await p.locator(MAKE).click();await says(p,"端末の外に保存できましたか？");await p.locator("#rbNo").click();await says(p,"未バックアップのまま");const b=await meta(p);
  await p.evaluate(()=>__shares[0].ok());await H.wait(300);assert.match(await msg(p),/未バックアップのまま/);assert.deepEqual((await meta(p)).asked,b.asked);assert.equal((await meta(p)).handed,undefined);await c.close();
});

test("C 管理情報が壊れていても、状態表示・記録・バックアップが動き、未確認として扱う",async()=>{
  const h="a".repeat(64),t="2026-12-30T00:00:00.000Z",ok={hash:h,createdAt:t,values:{},sources:{},at:t};
  const bad={空の記録:{schema:1,dirty:{},handed:{},confirmed:{},asked:{}},型違い:{schema:1,dirty:[],handed:5,confirmed:"x",asked:[1],extras:7,nisshiSeen:3,snoozedDay:{},persist:"y",restored:1,restoredBoot:"z"},値なし:{schema:1,dirty:{rec:9,cycle:{}},handed:{...ok,values:null},confirmed:{...ok,sources:null},asked:{...ok,via:4,after:3}},日時不正:{schema:1,dirty:{rec:"昨日"},handed:{...ok,at:"x"},confirmed:{...ok,createdAt:1},extras:{hash:h,remaining:true}},配列:[1],数値:3,版違い:{schema:9,dirty:{}},文字:"x",無:null};
  for(const [name,v] of Object.entries(bad)){
    const {c,p}=await ready();await put(p,BK,JSON.stringify(v));await H.reloadBy(p,()=>p.reload());await settled(p);await toNote(p);
    await says(p,"外部に保存：まだ","#rbStatus");assert.match(await p.locator("#rbStatus").textContent(),/ファイルの確認：まだ/,name);assert.match(await p.locator("#rbStatus").textContent(),/未バックアップの変更/,name);
    await p.evaluate(()=>{__rec.S.settings.lend=63;__rec.save()});await settled(p);assert.equal((await disk(p)).settings.lend,63,name);
    const b=await make(p);assert.equal(parse(b.content).p.rec.settings.lend,63);await p.locator("#rbYes").click();await says(p,"外部に保存したと記録");assert.ok((await meta(p)).handed.hash,name);assert.deepEqual(c.errors,[],name);await c.close();
  }
});

test("C 日誌の行の形がおかしくても、記録本体は保存できる。読めなかったことと件数をファイルに残す",async()=>{
  for(const [name,n] of [["数値のid",badDiary(diary())],["空のid",{...diary(),stores:[{id:""}]}]]){
    const {c,p}=await ready({nisshi:n,tools:{...H.TOOLS,"private-memo-xyz":"SECRET","x-oauth-token":"SECRET2"}});await toNote(p);await p.locator(MAKE).click();await says(p,"このファイルには入っていません：稼働日誌");const b=await make(p,"#rbDownload"),{h,p:pl}=parse(b.content),text=b.content.toString();
    assert.equal(pl.sources.nisshi,"failed",name);assert.equal(pl.nisshi,null);assert.deepEqual(sorted(pl.rec),await H.body(p));assert.deepEqual(pl.toolsInfo,{included:Object.keys(H.TOOLS).length,failedKeys:[],unknownCount:1});assert.deepEqual(h.toolsInfo,pl.toolsInfo);
    assert.ok(!text.includes("private-memo-xyz")&&!text.includes("SECRET")&&!text.includes("oauth"));await pick(p,"#rbVerifyOpen",b);await says(p,"対象外の保存キー 1件");
    const {c:c2,p:q}=await blank();await begin(q,b);assert.match(await msg(q),/入っていません：稼働日誌/);await confirmIt(q);await says(q,"記録本体を読み戻しました",R);assert.deepEqual(await H.body(q),sorted(pl.rec));assert.deepEqual([...c.errors,...c2.errors],[]);await c.close();await c2.close();
  }
});

test("C 読み取れない控えは、キーの名前だけをファイルに残し、本体は保存する",async()=>{
  const {c,p}=await ready({tools:H.TOOLS});await toNote(p);await H.wait(400);await p.evaluate(()=>{const g=Storage.prototype.getItem;Storage.prototype.getItem=function(k){if(k==="ytv3:data")throw new DOMException("x","UnknownError");return g.call(this,k)}});
  await p.locator(MAKE).click();await says(p,"読み取れなかった保存キー：ytv3:data");const {p:pl}=parse((await make(p,"#rbDownload")).content);assert.equal(pl.sources.tools,"failed");assert.deepEqual(pl.toolsInfo,{included:0,failedKeys:["ytv3:data"],unknownCount:0});assert.deepEqual(pl.tools,{});assert.equal(pl.rec.sessions.length,4);await c.close();
});

test("C 機種IDが予約名（constructor など）でも、未登録の機種として復元・再起動・表示・入力できる",async()=>{
  const f=await source();
  for(const id of ["constructor","toString","hasOwnProperty","valueOf","__proto__","future-machine"]){
    const g=await forge(f,(x,h)=>{x.rec.sessions[0].machineId=id;x.rec.cur.machineId=id;x.unknownMachines=[id];h.unknownMachines=[id]}),want=parse(g.content).p.rec;
    const {c,p}=await blank();await begin(p,g);assert.match(await msg(p),new RegExp("未登録機種："+id));await confirmIt(p);await says(p,"記録本体を読み戻しました",R);assert.deepEqual(await H.body(p),sorted(want),id);
    for(let i=0;i<2;i++){await H.reloadBy(p,()=>p.reload());await settled(p)}
    assert.equal(await p.evaluate(()=>__rec.cur.machineId),id);await p.evaluate(()=>{__rec.mark();__rec.S.cur.realG=11;__rec.push("memo","追記")});await settled(p);assert.equal((await disk(p)).cur.events.at(-1).text,"追記");
    await toNote(p);assert.equal(await p.evaluate(id=>__rec.S.sessions.some(s=>s.machineId===id),id),true);assert.ok(await p.locator("#nList").textContent());const b=await make(p);assert.deepEqual(parse(b.content).p.unknownMachines,[id]);
    assert.deepEqual(c.errors,[],id);await c.close();
  }
});

// 復元の停止・完了画面のボタン（見えているもの）が、押しやすい大きさで横にはみ出さないこと
const recoveryButtons=p=>p.evaluate(()=>({over:document.documentElement.scrollWidth-innerWidth,all:[...document.querySelectorAll("#rbRecovery button")].filter(b=>b.getClientRects().length).map(b=>{const r=b.getBoundingClientRect();return {id:b.id,h:r.height,f:parseFloat(getComputedStyle(b).fontSize)}})}));
const bigEnough=(m,ids,label)=>{assert.deepEqual(m.all.map(x=>x.id),ids,label);assert.deepEqual(m.all.filter(x=>x.h<52||x.f<16),[],label);assert.ok(m.over<=0,label)};
test("D 復元の停止・完了画面のボタンは、320〜530pxで高さ52px以上・文字16px以上",async()=>{
  const f=await source();
  for(const width of [320,360,390,412,530]){
    const {c,p}=await blank({width});await begin(p,f);
    // 宣言の後、台を書く所で1回だけ失敗させて、停止画面を出す
    await p.evaluate(()=>{const t=IDBDatabase.prototype.transaction;let n=0;IDBDatabase.prototype.transaction=function(s,m,...a){if(m==="readwrite"&&!n++)throw new DOMException("full","QuotaExceededError");return t.call(this,s,m,...a)}});
    await confirmIt(p);await says(p,"復元中のため停止しました",R);bigEnough(await recoveryButtons(p),["rbResume","rbRollback","rbEmergency"],"停止 "+width);
    const q=await c.newPage();await p.close();await open(q);await says(q,"復元が途中で止まっています",R);bigEnough(await recoveryButtons(q),["rbResume","rbRollback","rbEmergency"],"開き直し "+width);
    await pick(q,"#rbResume",f);await says(q,"記録本体を読み戻しました",R);bigEnough(await recoveryButtons(q),["rbReload"],"完了 "+width);assert.deepEqual(await H.body(q),sorted(parse(f.content).p.rec));assert.deepEqual(c.errors,[]);await c.close();
  }
});

test("D 容量不足で止まった理由は日本語で出し、ブラウザの英語の文を出さない",async()=>{
  const f=await source(),{c,p}=await blank();await begin(p,f);
  await p.evaluate(()=>{const s=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==="slot-tools-rec"&&v.includes('"restore"'))throw new DOMException("Failed to execute 'setItem' on 'Storage': exceeded the quota.","QuotaExceededError");return s.call(this,k,v)}});
  await confirmIt(p);await says(p,"端末の空き容量が足りません");assert.doesNotMatch(await msg(p),/Failed|quota/i);await c.close();
});

test("D 本体を書き終えた後に止まった時は「元に戻す」を出さず、開き直すと自動で照合が終わる",async()=>{
  const f=await source(),{c,p}=await blank();await begin(p,f);
  // 完成形の本体（written）を書いた直後に、以後の書き込みを止める
  await p.evaluate(()=>{const s=Storage.prototype.setItem;let dead=false;Storage.prototype.setItem=function(k,v){if(dead)throw Error("killed");s.call(this,k,v);if(k==="slot-tools-rec"&&v.includes('"phase":"written"')){dead=true;throw Error("killed")}}});
  await confirmIt(p);await says(p,"復元中のため停止しました",R);assert.deepEqual((await recoveryButtons(p)).all.map(x=>x.id),["rbResume","rbEmergency"]);await p.close();
  const q=await c.newPage();await q.addInitScript(slowHash);await q.addInitScript(()=>{window.__hold=true});await open(q);await says(q,"復元した記録を照合しています",R);await q.waitForFunction(()=>window.__held.length>0);
  assert.deepEqual((await recoveryButtons(q)).all,[]);await q.evaluate(()=>__free());await says(q,"記録本体を読み戻しました",R);assert.deepEqual((await recoveryButtons(q)).all.map(x=>x.id),["rbReload"]);assert.deepEqual(await H.body(q),sorted(parse(f.content).p.rec));await c.close();
});

test("安全に保存できない状態では、作成も復元も始めず、保存済みの内容を変えない",async()=>{
  const f=await source();
  const cases={読めない保存データ:async p=>{await put(p,KEY,'{"version":3,"sessions":"x"}');await H.reloadBy(p,()=>p.reload())},
    保存に失敗中:async p=>{await p.evaluate(()=>{const s=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==="slot-tools-rec")throw new DOMException("x","QuotaExceededError");return s.call(this,k,v)};__rec.S.settings.lend=9;__rec.save()});assert.equal(await p.evaluate(()=>__rec.saveOK),false)},
    書き込み待ちが残る:async p=>{await p.evaluate(s=>{const t=IDBDatabase.prototype.transaction;IDBDatabase.prototype.transaction=function(a,m,...x){if(m==="readwrite")throw new DOMException("x","UnknownError");return t.call(this,a,m,...x)};__rec.S.sessions.push(s);__rec.save()},session("pend"));await H.wait(200)},
    別タブが先に進んだ:async(p,c)=>{const q=await c.newPage();await open(q);await q.evaluate(()=>{__rec.S.settings.lend=60;__rec.save()});await settled(q);await q.close()},
    端末の記録場所が開けない:async p=>{await p.evaluate(()=>{const o=IDBFactory.prototype.open;IDBFactory.prototype.open=function(n,...a){if(n==="slot-tools-rec")throw new DOMException("x","UnknownError");return o.call(this,n,...a)}})}};
  for(const [name,setup] of Object.entries(cases)){
    for(const mode of ["make","restore"]){
      const {c,p}=await blank();if(mode==="make"){await p.evaluate(s=>{__rec.S.sessions.push(s);__rec.save()},session("a"));await settled(p)}
      if(mode==="restore")await begin(p,f);
      if(!(mode==="restore"&&name==="読めない保存データ"))await setup(p,c);else continue;
      const k=await H.all(p,[BK]).catch(()=>null);let n=0;p.on("download",()=>n++);
      if(mode==="make")await p.evaluate(()=>{const b=document.querySelector('[data-rb-action="make"]');b.disabled=false;b.click()});else await confirmIt(p);
      await H.wait(name==="書き込み待ちが残る"?3600:700);assert.equal(n,0,name+mode);
      const now=await H.all(p,[BK]).catch(()=>null);assert.deepEqual(now,k,name+mode);assert.equal((await get(p,KEY)).includes('"restore"'),false,name+mode);
      assert.equal(await p.evaluate(()=>document.querySelector("#rbRecovery").hidden),true,name+mode);await c.close();
    }
  }
});

test("試験ページ：判別カウンターへの送信と稼働日誌は、どちらも開かず、本番の保存先に触れない",async()=>{
  const c=await context(),p=await c.newPage();await seed(p,dataset(),{tools:H.TOOLS,cycle:"through",nisshi:diary()});const before=await H.all(p);
  await c.addInitScript(()=>{window.__opened=0;window.open=()=>{window.__opened++;return null}});await open(p,TESTPAGE);await settled(p,TEST);await p.locator("#rbSeed").click();await settled(p,TEST);
  await p.evaluate(rows=>{__rec.S.sessions.push(...rows);__rec.save()},[session("tg","tokyoghoul"),session("kk","karakuri2"),session("bb","banchobd")]);await settled(p,TEST);
  let sends=0,diaries=0;const count=await p.evaluate(()=>{__rec.showNote();return __rec.S.sessions.length});assert.equal(count,6);
  const cards=await p.locator("#nList > *").count();
  for(let i=0;i<cards;i++){await p.evaluate(()=>__rec.showNote());const card=p.locator("#nList > *").nth(i);await card.click({position:{x:30,y:12}}).catch(()=>{});await H.wait(60);
    for(const label of ["設定判別チェッカーへ送る","設定判別まとめ","過去データ分析（稼働日誌）"]){const b=p.getByRole("button",{name:label});if(await b.count()&&await b.first().isVisible()){await b.first().click();await H.wait(60);if(label.includes("送る")){sends++;await p.waitForFunction(()=>document.querySelector("#toast").textContent.includes("送りません"))}if(label.includes("日誌")){diaries++;await p.waitForFunction(()=>document.querySelector("#toast").textContent.includes("日誌は開きません"))}}}
    await p.evaluate(()=>document.querySelector("#shClose").click())}
  assert.ok(sends>0,"送信ボタンを押せていない");assert.ok(diaries>0,"日誌ボタンを押せていない");assert.equal(await p.evaluate(()=>__opened),0);assert.ok(p.url().endsWith(TESTPAGE));
  await p.goto(H.origin+"/empty");const now=await H.all(p);for(const k of Object.keys(now.ls))if(k.startsWith(TEST))delete now.ls[k];assert.deepEqual(now,before);assert.deepEqual(c.errors,[]);await c.close();
});
