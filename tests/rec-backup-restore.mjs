// node --test tests/rec-backup-restore.mjs — 復元の全項目一致・強制終了・競合・容量不足・不正ファイル
import test,{after,before} from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as H from "./rec-backup-harness.mjs";
import "../js/rec-backup.js";
const {KEY,REC,OLD,context,open,settled,disk,meta,make,pick,says,seed,dataset,diary,parse,sorted,session}=H,B=globalThis.RecBackup;
after(()=>H.browser.close());
const R="#rbRecoveryMessage",KEEP={"nerai_record_v1":"端末側の別内容","my-own-key":"そのまま"};
let file,want,ids;
before(async()=>{
  const c=await context(),p=await c.newPage();await open(p);ids=await p.evaluate(()=>Object.keys(__rec.MACHINES));
  await seed(p,dataset(ids),{tools:H.TOOLS,cycle:"through",nisshi:diary(),my:[{id:"u1"}]});await open(p);await settled(p);await p.evaluate(()=>{__rec.S.cur.events=[];__rec.S.cur.realG=3;__rec.mark();__rec.S.cur.realG=9;__rec.push("memo","途中の記録");__rec.save()});await settled(p);file=await make(p,'#rbMainFoot > [data-rb-action="make"]');want=parse(file.content).p;await c.close();
});
// 書き込みの n 回目の直前（before）・直後（after）で画面を止める。throw はその1回だけ失敗させる。
// core:true なら本体の書き込みだけを数える（1 宣言・2 台・3 本体・4 確定）。
const inject=({n,mode,core})=>{
  let count=0,dead=false,armed=false;window.__arm=()=>{armed=true;count=0};window.__log=[];Object.defineProperty(window,"__dead",{get:()=>dead});Object.defineProperty(window,"__count",{get:()=>count});
  const hit=(what,run)=>{if(dead)throw Error("killed");if(!armed||core&&what!=="idb"&&what!=="setItem slot-tools-rec")return run(null);count++;window.__log.push(what);if(window.__hook)window.__hook(count,what);if(count!==n)return run(null);
    if(mode==="before"){dead=true;throw Error("killed")}if(mode==="throw")throw new DOMException("full","QuotaExceededError");if(mode==="after")return run(()=>{dead=true});return run(null)};
  const P=Storage.prototype;for(const k of ["setItem","removeItem"]){const f=P[k];P[k]=function(...a){return hit(k+" "+a[0],done=>{const r=f.apply(this,a);if(done){done();throw Error("killed")}return r})}}
  const g=P.getItem;P.getItem=function(...a){if(dead)throw Error("killed");return g.apply(this,a)};
  const t=IDBDatabase.prototype.transaction;IDBDatabase.prototype.transaction=function(s,m,...a){if(dead)throw Error("killed");if(m!=="readwrite")return t.call(this,s,m,...a);return hit("idb",done=>{const x=t.call(this,s,m,...a);if(done)x.addEventListener("complete",done);return x})};
};
async function target(o={}){const c=await context(o.ctx);const p=await c.newPage();await p.goto(H.origin+"/empty");await p.evaluate(k=>{for(const [a,b] of Object.entries(k))localStorage.setItem(a,b)},o.keep||KEEP);await open(p);await settled(p);return {c,p}}
async function begin(p){await pick(p,"#rbEmptyRestore",file);await says(p,"空の端末への復元です");}
const go=p=>p.evaluate(()=>{window.__arm?.();document.querySelector("#rbRestoreConfirm").click()});
async function same(p){const x=await H.body(p);assert.deepEqual(x,sorted(want.rec));const d=await disk(p),i=await H.idb(p,KEY);assert.equal(d.restore,undefined);assert.equal(i.meta.find(m=>m.key==="gen").gen,d.gen)}
async function keepOK(p,keep=KEEP){assert.deepEqual(await p.evaluate(k=>Object.fromEntries(Object.keys(k).map(x=>[x,localStorage.getItem(x)])),keep),keep)}
async function resume(p,f=file){await pick(p,"#rbResume",f)}

test("空の端末へ：直後も再読み込み後も全項目一致。稼働中の台は続きから入力・取消できる",async()=>{
  const {c,p}=await target();await begin(p);assert.match(await H.msg(p),/周期ラベル 未設定 → スルー/);await go(p);await says(p,"記録本体を読み戻しました",R);await same(p);await keepOK(p);
  assert.match(await p.locator(R).textContent(),/端末を保持 1件（nerai_record_v1）/);
  const ls=(await H.all(p)).ls;for(const [k,v] of Object.entries(H.TOOLS))if(!KEEP[k])assert.equal(ls[k],v,k);assert.equal(ls[KEY+":cycleLabel"],"through");assert.equal(await H.idb(p,"slot-tools-nisshi"),null);assert.equal(await H.idb(p,"juggler-myhorepo"),null);
  await p.locator("#rbReload").click();await p.waitForFunction(()=>!document.body.inert&&document.querySelector("#scMain:not(.hide)"));await settled(p);
  const {gen,...a}=await H.body(p);assert.deepEqual(a,sorted(want.rec));assert.equal(await p.evaluate(()=>__rec.S.cur.endAt),null);
  const n=await p.evaluate(()=>__rec.S.cur.events.length);await p.evaluate(()=>document.querySelector("#bUndo").click());await H.wait(300);assert.equal(await p.evaluate(()=>__rec.S.cur.events.length),n-1);assert.equal(await p.evaluate(()=>__rec.S.cur.realG),3);
  assert.deepEqual(c.errors,[]);await c.close();
});

test("強制終了：すべての書き込みの直前・直後で止めても、続けるか元に戻すかで必ず片付く",async t=>{
  let points=0,rolled=0;
  for(let n=1;n<40;n++){let ended=false;
    for(const mode of ["before","after"])for(const way of ["resume","rollback"]){
      const {c,p:p0}=await target();await p0.close();const p=await c.newPage();await p.addInitScript(inject,{n,mode});await open(p);await settled(p);await begin(p);await go(p);
      await p.waitForFunction(()=>window.__dead||document.querySelector("#rbRecoveryMessage").textContent.includes("読み戻しました"),null,{timeout:20000});
      const dead=await p.evaluate(()=>window.__dead);const log=await p.evaluate(()=>window.__log);if(!dead){ended=true;await c.close();continue}
      await H.wait(80);await p.close();points++;const q=await c.newPage();await open(q);await H.wait(300);await keepOK(q);
      const label=n+" "+mode+" "+way+" ["+log.at(-1)+"]";
      const recovery=await q.evaluate(()=>!document.querySelector("#rbRecovery").hidden),d=await disk(q);
      if(!recovery){
        if(d.settings?.futureSetting){const {gen,...x}=await H.body(q);assert.deepEqual(x,sorted(want.rec),label);const left=(await meta(q)).extras.remaining;
          if(!left){const ls=(await H.all(q)).ls;for(const [k,v] of Object.entries(H.TOOLS))assert.equal(ls[k],KEEP[k]??v,label+k);await c.close();continue}
          await q.evaluate(()=>__rec.showNote());await q.waitForFunction(()=>!document.querySelector("#rbExtraOpen").classList.contains("hide"));await pick(q,"#rbExtraOpen",file);await says(q,"付属データの結果");const ls=(await H.all(q)).ls;for(const [k,v] of Object.entries(H.TOOLS))assert.equal(ls[k],KEEP[k]??v,label+k);assert.equal((await meta(q)).extras.remaining,false,label)}
        else{assert.equal((await H.idb(q,KEY)).sessions.length,0,label);assert.equal(d.restore,undefined)}
      }else if(await q.locator("#rbReload").isVisible()&&!(await q.locator("#rbResume").isVisible())){await same(q)}
      else if(way==="resume"){await resume(q);await says(q,"記録本体を読み戻しました",R);await same(q);await keepOK(q)}
      else{rolled++;await q.locator("#rbRollback").click();await says(q,"元の空状態に戻しました",R);assert.equal((await H.idb(q,KEY)).sessions.length,0,label);const e=await disk(q);assert.equal(e.restore,undefined);assert.equal(e.cur??null,null);await q.locator("#rbReload").click();await q.waitForFunction(()=>!document.body.inert&&document.querySelector("#scSetup:not(.hide)"));await settled(q);
        await begin(q);await q.locator("#rbRestoreConfirm").click();await says(q,"記録本体を読み戻しました",R);await same(q)}
      assert.deepEqual(c.errors.filter(x=>!/killed/.test(x)),[],label);await c.close();
    }
    if(ended)break;
  }
  console.log("  停止させた回数 "+points+"／元に戻した回数 "+rolled);assert.ok(points>=30);assert.ok(rolled>=4);
});

test("元に戻す途中の強制終了も、もう一度押せば片付く",async()=>{
  for(let n=1;n<=4;n++)for(const mode of ["before","after"]){
    const {c,p:p0}=await target();await p0.close();const p=await c.newPage();await p.addInitScript(inject,{n:2,mode:"after",core:true});await open(p);await settled(p);await begin(p);await go(p);await p.waitForFunction(()=>window.__dead);await H.wait(80);await p.close();
    const q=await c.newPage();await q.addInitScript(inject,{n,mode});await open(q);await q.evaluate(()=>{window.__arm();document.querySelector("#rbRollback").click()});await q.waitForFunction(()=>window.__dead||document.querySelector("#rbRecoveryMessage").textContent.includes("戻しました"));await H.wait(80);await q.close();
    const r=await c.newPage();await open(r);if(await r.evaluate(()=>!document.querySelector("#rbRecovery").hidden)){await r.locator("#rbRollback").click();await says(r,"元の空状態に戻しました",R)}
    assert.equal((await H.idb(r,KEY)).sessions.length,0);assert.equal((await disk(r)).restore,undefined);await keepOK(r);await c.close();
  }
});

test("容量不足・書き込み失敗：何も失わず、続きから復元できる",async()=>{
  for(let n=1;n<=9;n++){
    const {c,p:p0}=await target();await p0.close();const p=await c.newPage();await p.addInitScript(inject,{n,mode:"throw"});await open(p);await settled(p);await begin(p);await go(p);
    await p.waitForFunction(()=>window.__count>=1&&(!document.querySelector("#rbRecovery").hidden||document.querySelector("#rbMessage").textContent.includes("完了できませんでした")));await H.wait(300);await keepOK(p);await p.close();
    const q=await c.newPage();await open(q);await H.wait(300);const d=await disk(q),rec=await q.evaluate(()=>!document.querySelector("#rbRecovery").hidden);
    if(rec&&await q.locator("#rbResume").isVisible()){await resume(q);await says(q,"記録本体を読み戻しました",R);await same(q)}
    else if(rec)await same(q);
    else if(d.settings.futureSetting){const {gen,...x}=await H.body(q);assert.deepEqual(x,sorted(want.rec));}
    else assert.equal((await H.idb(q,KEY)).sessions.length,0);
    await keepOK(q);await c.close();
  }
});

test("先に開いていたタブ（新しい版・今の main）の操作は、復元した内容を上書きしない",async()=>{
  for(const url of [REC,OLD])for(const n of [1,2,3]){
    const {c,p:p0}=await target();await p0.close();const o=await c.newPage();await open(o,url);await settled(o);
    const p=await c.newPage();await p.addInitScript(inject,{n,mode:"after",core:true});await open(p);await settled(p);await begin(p);await go(p);await p.waitForFunction(()=>window.__dead);await H.wait(150);await p.close();
    const at=(await disk(o)).gen;await o.evaluate(()=>{const S=__rec.S;S.settings.lend=99;S.stores.push({id:"late",name:"後から",conds:[]});S.entries.push({id:"late"});__rec.save();__rec.acctAutoDeposit();return __rec.flush()});await H.wait(200);
    assert.equal(await o.evaluate(()=>__rec.stale),true,url+n);assert.equal((await disk(o)).gen,at);assert.notEqual((await disk(o)).settings?.lend,99);
    const q=await c.newPage();await open(q);if(await q.locator("#rbResume").isVisible())await resume(q);await says(q,"記録本体を読み戻しました",R);await same(q);await c.close();
  }
});

test("復元の途中で今の main を新しく開いて打ち始めたら、復元は止まり、その記録は残る",async()=>{
  for(const n of [1,2]){
    const {c,p:p0}=await target();await p0.close();const p=await c.newPage();await p.addInitScript(inject,{n,mode:"after",core:true});await open(p);await settled(p);await begin(p);await go(p);await p.waitForFunction(()=>window.__dead);await H.wait(150);await p.close();
    const o=await c.newPage();await open(o,OLD);await settled(o);await o.locator("#stMachine").fill("途中の台");await o.locator("#stStart").click();if(!await o.evaluate(()=>!!__rec.cur))await o.locator("#stStart").click();const cur=await o.evaluate(()=>__rec.cur.id);await settled(o);await o.close();const snap=await H.all(await c.newPage().then(async x=>(await x.goto(H.origin+"/empty"),x)));
    const q=await c.newPage();await open(q);await resume(q);await says(q,"復元停止",R);assert.equal((await disk(q)).cur.id,cur);
    await q.locator("#rbRollback").click();await says(q,"停止：",R);const now=await H.all(q);assert.deepEqual(now.rec,snap.rec);assert.equal(now.ls[KEY],snap.ls[KEY]);
    const d=q.waitForEvent("download");await q.locator("#rbEmergency").click();const e=JSON.parse(fs.readFileSync(await (await d).path(),"utf8"));assert.equal(JSON.parse(e.localStorage).cur.id,cur);assert.equal(e.db.sessions.length,now.rec.sessions.length);await c.close();
  }
});

test("進行中だった古い書き込みと重なっても、相手の台を消さない",async()=>{
  const seen=new Set();for(const n of [1,2,3]){
    const {c,p:p0}=await target();await p0.close();const p=await c.newPage();await p.addInitScript(inject,{n:0,mode:"none",core:true});await open(p);await settled(p);await begin(p);
    await p.evaluate(([n,row])=>{const old=JSON.parse(localStorage.getItem("slot-tools-rec")).gen;window.__hook=k=>{if(k===n&&!window.__late){window.__hook=null;window.__late=RecStore.commit("slot-tools-rec",{put:[row],del:[]},old).then(()=>"committed",e=>e.stale?"stale":"error")}}},[n,session("other")]);
    await go(p);await p.waitForFunction(()=>window.__late&&!document.querySelector("#rbRecovery").hidden,null,{timeout:20000});const late=await p.evaluate(()=>window.__late);await H.wait(200);seen.add(late);
    const rows=(await H.idb(p,KEY)).sessions.map(x=>x.id);if(late==="committed"){assert.ok(rows.includes("other"),"n="+n);assert.match(await p.locator(R).textContent(),/停止/)}else{assert.equal(late,"stale");await same(p)}await c.close();
  }
  console.log("  重なり方 "+[...seen].join("・"));assert.ok(seen.has("committed")&&seen.has("stale"));
});

test("元に戻す前に、同じIDの台の内容が変わった・余分な台が増えた場合は、何も消さない",async()=>{
  for(const kind of ["edit","extra","less"]){
    const {c,p:p0}=await target();await p0.close();const p=await c.newPage();await p.addInitScript(inject,{n:2,mode:"after",core:true});await open(p);await settled(p);await begin(p);await go(p);await p.waitForFunction(()=>window.__dead);await H.wait(80);await p.close();
    const q=await c.newPage();await open(q);await q.evaluate(async([kind,row])=>{const db=await RecStore.open("slot-tools-rec");await new Promise(r=>{const t=db.transaction("sessions","readwrite"),s=t.objectStore("sessions");if(kind==="extra")s.put(row);else{const g=s.getAll();g.onsuccess=()=>kind==="edit"?s.put({...g.result[0],endNote:"別タブの訂正"}):s.delete(g.result[0].id)}t.oncomplete=r});db.close()},[kind,session("other")]);
    const b=await H.all(q);await q.locator("#rbRollback").click();await says(q,"停止：",R);assert.deepEqual(await H.all(q),b);await resume(q);await says(q,"復元停止",R);assert.deepEqual(await H.all(q),b);await c.close();
  }
});

test("2つのタブで同時に復元しても、片方だけが進む",async()=>{
  const {c,p}=await target(),q=await c.newPage();await open(q);await settled(q);await begin(p);await begin(q);await Promise.all([go(p),go(q)]);await H.wait(2500);
  const done=async x=>(await x.locator(R).textContent()).includes("読み戻しました");assert.equal(Number(await done(p))+Number(await done(q)),1);await same(p);await c.close();
});

test("違うファイルでは続けられない",async()=>{
  const {c,p:p0}=await target();await p0.close();const p=await c.newPage();await p.addInitScript(inject,{n:1,mode:"after",core:true});await open(p);await settled(p);await begin(p);await go(p);await p.waitForFunction(()=>window.__dead);await p.close();
  const q=await c.newPage();await open(q);const [h,b]=file.content.toString().split("\n"),x=JSON.parse(h);x.createdAt="2026-12-01T00:00:00.000Z";x.createdAtJst="2026-12-01T09:00:00+09:00";const s=await H.all(q);await resume(q,{name:"other.txt",content:JSON.stringify(x)+"\n"+b});await says(q,"同じファイルを選んで",R);assert.deepEqual(await H.all(q),s);await c.close();
});

test("記録が1件でもある端末には戻さず、何も変えない",async()=>{
  const blank={version:2,settings:{lend:46},sessions:[],cur:null,stores:[],entries:[],ledger:{ver:1,events:[],quarantine:[]}},d=dataset(["generic"]);
  for(const [k,v] of [["sessions",[session("a")]],["cur",d.cur],["entries",d.entries],["stores",d.stores],["ledger",{ver:1,events:[d.ledger.events[0]],quarantine:[]}],["ledger",{ver:1,events:[],quarantine:[{x:1}]}]]){
    const c=await context(),p=await c.newPage();await seed(p,{...blank,[k]:v},{tools:KEEP});await open(p);await settled(p);await H.wait(600);await p.evaluate(()=>__rec.showNote());await H.wait(500);assert.equal(await p.locator("#rbEmptyRestore").isVisible(),false);
    const b=await H.all(p,[KEY+":backup"]);await pick(p,'#n93export [data-rb-action="restore"]',file);await says(p,"この端末には記録があるため");assert.equal(await p.locator("#rbRestoreConfirm").isVisible(),false);await p.evaluate(()=>document.querySelector("#rbRestoreConfirm").click());await H.wait(400);assert.deepEqual(await H.all(p,[KEY+":backup"]),b,k);await c.close();
  }
});

test("ハッシュを付け直した不正なファイルは、何も書かずに断る。正当な未知項目は残す",async()=>{
  const {c,p}=await target();const b=await H.all(p,[KEY+":backup"]);
  const forge=async(fn,raw)=>{const [h,x]=file.content.toString().split("\n").map(s=>JSON.parse(s));let s=raw?raw(JSON.stringify(x)):(fn(x,h),JSON.stringify(x));h.payloadBytes=Buffer.byteLength(s);h.payloadSha256=await B.sha(s);return JSON.stringify(h)+"\n"+s};
  const F=file.content.toString();
  const bad={許可外:await forge(x=>{x.tools["evil"]="1"}),除外:await forge(x=>{x.tools["slot-tools-rec-sync:registered"]="1"}),本体キー:await forge(x=>{x.tools[KEY]="{}"}),proto:await forge(null,s=>s.replace('"settings":{','"settings":{"__proto__":{"a":1},')),ID重複:await forge(x=>x.rec.sessions.push(x.rec.sessions[0])),稼働中重複:await forge(x=>{x.rec.cur.id=x.rec.sessions[0].id}),型:await forge(x=>{x.rec.sessions[0].events={}}),台帳版:await forge(x=>{x.rec.ledger.ver=2}),範囲欠け:await forge(x=>{delete x.sources.tools}),版:await forge((x,h)=>{h.ver=2}),件数:await forge((x,h)=>{h.counts.ended++}),状況:await forge((x,h)=>{h.sources={...h.sources,nisshi:"absent"}}),未登録機種:await forge(x=>{x.rec.sessions[0].machineId="future"}),印入り:await forge(x=>{x.rec.restore={phase:"written"}}),日誌:await forge(x=>{x.nisshi.plays.push(x.nisshi.plays[0])}),
    改変:F.replace("架空","改変"),途中切れ:F.slice(0,-50),BOM:"\uFEFF"+F,CRLF:F.replace("\n","\r\n"),空:"",別形式:"hello"};
  for(const [n,content] of Object.entries(bad)){await pick(p,"#rbEmptyRestore",{name:"b.txt",content});await says(p,"操作を完了できませんでした");assert.equal(await p.locator("#rbRestoreConfirm").isVisible(),false,n);assert.deepEqual(await H.all(p,[KEY+":backup"]),b,n);await p.locator("#rbClose").click();await p.evaluate(()=>document.querySelector("#rbMessage").textContent="")}
  const good=await forge((x,h)=>{x.rec.sessions[0].machineId="future";x.unknownMachines=["future"];h.unknownMachines=["future"];x.rec.entries.push(x.rec.entries[0]);h.counts.entries++;delete x.rec.sessions[1].endAt;x.rec.sessions[2].brandNew=[{z:1}]}),g=JSON.parse(good.split("\n")[1]);
  await pick(p,"#rbEmptyRestore",{name:"g.txt",content:good});await says(p,"空の端末への復元です");const m=await H.msg(p);assert.match(m,/簡易収支のID重複 1件/);assert.match(m,/終了日時の食い違い 1件/);assert.match(m,/未登録機種：future/);await go(p);await says(p,"記録本体を読み戻しました",R);assert.deepEqual(await H.body(p),sorted(g.rec));assert.deepEqual(c.errors,[]);await c.close();
});

test("入っていない範囲は「なし」と表示しない",async()=>{
  const {c,p}=await target();const [h,x]=file.content.toString().split("\n").map(s=>JSON.parse(s));x.sources.nisshi=h.sources.nisshi="failed";x.nisshi=null;h.counts=B.counts(x);const s=JSON.stringify(x);h.payloadBytes=Buffer.byteLength(s);h.payloadSha256=await B.sha(s);
  await pick(p,"#rbEmptyRestore",{name:"m.txt",content:JSON.stringify(h)+"\n"+s});await says(p,"このファイルには入っていません：稼働日誌");await c.close();
});

test("日誌の控え：取り出したファイルは元と一致し、空の日誌に戻すと決めた差だけになる",async()=>{
  const {c,p}=await target();await begin(p);await go(p);await says(p,"記録本体を読み戻しました",R);await p.locator("#rbReload").click();await p.waitForFunction(()=>!document.body.inert);await settled(p);await p.evaluate(()=>__rec.showNote());
  await pick(p,"#rbVerifyOpen",file);await says(p,"ファイルの形式・件数・ハッシュが一致");const d=p.waitForEvent("download");await p.locator("#rbDiary").click();const text=fs.readFileSync(await (await d).path(),"utf8");assert.deepEqual(JSON.parse(text),want.nisshi);
  const n=await c.newPage();await n.goto(H.origin+"/tools/nisshi/index.html");await H.wait(800);await n.locator("#file-restore").setInputFiles({name:"nisshi.json",mimeType:"application/json",buffer:Buffer.from(text)});await n.locator("#preview[open]").waitFor();await n.waitForFunction(()=>!document.querySelector("#import-confirm").disabled);await n.locator("#import-confirm").click();await n.waitForFunction(()=>!document.querySelector("#preview").open);await H.wait(500);
  const got=await H.idb(n,"slot-tools-nisshi"),w=want.nisshi,by=(a,k="id")=>Object.fromEntries(a.map(x=>[x[k],x])),strip=x=>{const {updatedAt,importedAt,...r}=x;return r};
  assert.deepEqual(got.plays.map(strip).sort((a,b)=>a.id<b.id?-1:1),w.plays.map(strip).sort((a,b)=>a.id<b.id?-1:1));assert.deepEqual(by(got.days,"date"),by(w.days,"date"));for(const x of w.tagDefs)assert.deepEqual(by(got.tagDefs)[x.id],x);assert.deepEqual(by(got.stores),by(w.stores));
  assert.equal(got.imports.length,w.imports.length+1);for(const m of w.meta)if(m.key!=="revision")assert.deepEqual(by(got.meta,"key")[m.key],m,m.key);assert.notEqual(by(got.meta,"key").revision.value,by(w.meta,"key").revision.value);assert.deepEqual(c.errors,[]);await c.close();
});
