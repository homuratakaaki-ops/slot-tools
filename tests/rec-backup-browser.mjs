// node --test tests/rec-backup-browser.mjs — 作成・手渡し・案内・確認・試験ページの隔離
import test,{after} from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {execFileSync} from "node:child_process";
import * as H from "./rec-backup-harness.mjs";
import "../js/rec-backup.js";
import {build} from "./rec-backup-build-test-page.mjs";
const {KEY,TEST,REC,TESTPAGE,context,open,settled,disk,meta,make,pick,says,msg,seed,dataset,diary,parse,sorted}=H;
after(()=>H.browser.close());
const BK=KEY+":backup",MAKE='#scNote > .rb-card [data-rb-action="make"]';
async function ready(o={},ctxo={}){const c=await context(ctxo),p=await c.newPage();await seed(p,o.data||dataset(["generic"],{cur:false}),o);await open(p);await settled(p);return {c,p}}
const toNote=async p=>{await p.evaluate(()=>__rec.showNote());await p.locator("#scNote:not(.hide)").waitFor()};
const toSetup=async p=>{await p.evaluate(()=>__rec.showSetup());await H.wait(700)};
const yellow=p=>p.evaluate(()=>!document.querySelector("#rbReminder").classList.contains("hide")&&document.querySelector("#rbReminderText").textContent);
async function hand(p){await toNote(p);const b=await make(p);await p.locator("#rbYes").click();await says(p,"外部に保存したと記録");return b}

test("全機種・稼働中・台帳・日誌・他ツールを丸ごと入れ、元の保存は1文字も変えない",async()=>{
  const c=await context(),p=await c.newPage();await open(p);const ids=await p.evaluate(()=>Object.keys(__rec.MACHINES));assert.ok(ids.length>5);
  const n=diary(),my=[{id:"u1",date:"2026-12-20",shop:"架空店",v:1}];
  await seed(p,dataset(ids),{tools:{...H.TOOLS,unknown_private_key:"SECRET","x-oauth-token":"SECRET"},cycle:"through",nisshi:n,my});await open(p);await settled(p);
  await H.wait(600);const before=await H.all(p,[BK]);
  const b=await make(p,'#rbMainFoot > [data-rb-action="make"]'),{h,p:pl}=parse(b.content);
  assert.deepEqual(await H.all(p,[BK]),before);
  assert.deepEqual(sorted(pl.rec),await H.body(p));
  assert.equal(pl.rec.cur.id,"cur-1");assert.equal(pl.rec.cur.endAt,null);assert.deepEqual(pl.rec.cur._steps,[{k:"realG",prev:5}]);assert.deepEqual(pl.rec.cur.events[0].snap,{realG:3,lcdG:3});
  assert.deepEqual(pl.rec.settings.futureSetting,{a:1});assert.deepEqual(pl.rec.futureTop,{keep:true});assert.equal(pl.rec.ledger.quarantine.length,1);assert.equal(pl.rec.ledger.events.length,3);
  assert.deepEqual(pl.tools,H.TOOLS);assert.equal(pl.cycleLabel,"through");assert.deepEqual(pl.myhorepo,my);
  const {format,version,ver,exportedAt,...stores}=pl.nisshi;assert.deepEqual(stores,before.nisshi);assert.equal(format,"slot-tools-nisshi");
  assert.deepEqual(pl.sources,{rec:"ok",cycle:"ok",nisshi:"ok",tools:"ok",myhorepo:"ok"});
  assert.ok(!b.content.toString().includes("SECRET")&&!b.content.toString().includes("unknown_private_key"));
  assert.ok((await msg(p)).includes("unknown_private_key"));assert.ok(/^jissen-full-\d{8}-\d{6}-\d+dai\.txt$/.test(b.name));
  assert.equal(h.counts.ended,ids.length+3);assert.equal(b.content[0],0x7b);assert.ok(!b.content.includes(13));
  assert.deepEqual(c.errors,[]);await c.close();
});

test("手渡し：完了・取消・失敗・操作待ち・結果不明・ダウンロードを取り違えない",async()=>{
  for(const [mode,text] of [["ok","端末の外に保存できましたか？"],["cancel","バックアップは渡していません。"],["fail","共有できませんでした"],["gesture","準備できました"],["none","ダウンロードを開始しました"]]){
    const {c,p}=await ready({},{share:mode});await toNote(p);await H.wait(400);
    if(mode==="none")await make(p);else await p.locator(MAKE).click();
    await says(p,text);let m=await meta(p);assert.equal(m.handed,undefined,mode);assert.ok(m.dirty.rec,mode);
    if(mode==="cancel")assert.equal(m.asked,undefined);
    if(mode==="gesture"){await p.locator("#rbShare").click();await says(p,"端末の外に保存できましたか？");const s=await p.evaluate(()=>__shared);assert.equal(s.length,2);assert.equal(s[0].text,s[1].text);assert.equal(s[0].type,"text/plain")}
    if(mode==="ok"){assert.equal((await meta(p)).handed,undefined);await p.locator("#rbNo").click();await says(p,"未バックアップのまま");assert.equal((await meta(p)).handed,undefined);await p.locator(MAKE).click();await says(p,"端末の外に保存できましたか？");await p.locator("#rbYes").click();await says(p,"外部に保存したと記録");m=await meta(p);assert.ok(m.handed);assert.equal(m.dirty.rec,undefined);assert.equal(m.confirmed,undefined)}
    assert.ok(!/バックアップ成功|保存完了/.test(await p.locator("body").innerText()));assert.deepEqual(c.errors,[]);await c.close();
  }
  const {c,p}=await ready({},{share:"hang"});await toNote(p);await p.locator(MAKE).click();await says(p,"共有先を選んで");
  await p.evaluate(()=>document.dispatchEvent(new Event("visibilitychange")));await H.wait(3300);await says(p,"端末の外に保存できましたか？");assert.equal((await meta(p)).handed,undefined);
  await p.locator("#rbNo").click();await p.evaluate(()=>__resolveShare());await H.wait(300);assert.equal((await meta(p)).handed,undefined);await c.close();
});

test("画面を行き来しても操作欄は消えない：貯玉画面は開くたびに中身が作り直される",async()=>{
  const {c,p}=await ready();await toNote(p);
  for(let i=0;i<3;i++){
    await p.locator("#nStock").click();await p.locator("#scStock:not(.hide)").waitFor();await H.wait(150);
    assert.equal(await p.locator("#scStock #rbPanel").count(),0);
    await toNote(p);await H.wait(150);assert.equal(await p.locator("#rbPanel").count(),1,"往復"+(i+1)+"回目");
  }
  await toSetup(p);await toNote(p);await make(p);await says(p,"端末の外に保存できましたか？");assert.ok(await p.locator("#rbYes").isVisible());
  await p.locator("#nStock").click();await p.locator("#scStock:not(.hide)").waitFor();await H.wait(150);assert.ok(await p.locator("#rbYes").isVisible(),"質問中に貯玉画面へ移っても答えられる");
  await p.locator("#rbYes").click();await says(p,"外部に保存したと記録");assert.ok((await meta(p)).handed);
  assert.deepEqual(c.errors,[]);await c.close();
});

test("作成後に直した分は、後から「外部に保存した」と答えても未バックアップのまま",async()=>{
  const {c,p}=await ready();await toNote(p);await make(p);await p.evaluate(()=>{__rec.S.entries[0].memo="後から訂正";__rec.save()});await settled(p);
  await p.locator("#rbYes").click();await says(p,"外部に保存したと記録");const m=await meta(p);assert.ok(m.handed);assert.ok(m.dirty.rec);
  await says(p,"未バックアップの変更があります：実戦記録","#rbStatus");await c.close();
});

test("ファイルの確認：今と同じ・渡した後に変更・古い、を分ける",async()=>{
  const {c,p}=await ready();const a=await hand(p);await H.wait(1100);
  await p.evaluate(()=>{__rec.S.settings.lend=50;__rec.save()});await settled(p);const b=await hand(p);
  await pick(p,"#rbVerifyOpen",b);await says(p,"現在の記録と一致しています");await p.locator("#rbVerifyExternal").click();await says(p,"外部から選び直したファイルを確認");const good=(await meta(p)).confirmed;assert.equal(good.external,true);
  await pick(p,"#rbVerifyOpen",a);await says(p,"現在の記録とは異なります");await p.locator("#rbVerifyExternal").click();await says(p,"古いファイル");assert.deepEqual((await meta(p)).confirmed,good);
  await p.evaluate(()=>{__rec.S.settings.lend=51;__rec.save()});await settled(p);await pick(p,"#rbVerifyOpen",b);await says(p,"最後に渡したファイルです");assert.ok((await meta(p)).dirty.rec);
  const old=await p.evaluate(()=>JSON.stringify({sessions:[],entries:[]},null,2));await pick(p,"#rbVerifyOpen",{name:"jissen-20261230.json",content:old});await says(p,"以前の一括保存は");
  await pick(p,"#rbVerifyOpen",{name:"x.json",content:'{"sessions":[]}'});await says(p,"以前の一括保存は");
  assert.deepEqual(c.errors,[]);await c.close();
});

test("翌日の黄色い案内",async t=>{
  const D1="2026-12-30T12:00:00.000Z",N1="2026-12-30T15:10:00.000Z",D2="2026-12-31T01:00:00.000Z",D3="2027-01-01T01:00:00.000Z"; // 日本時間 30日21時・31日0:10・31日10時・1日10時
  const go=async(c,p,time)=>{await c.clock.setSystemTime(new Date(time));await open(p);await settled(p);await H.wait(700)};
  const each=(name,fn,o)=>t.test(name,async()=>{const {c,p}=await ready(o||{},{time:D1,tz:o?.tz});await H.wait(500);await fn(c,p);assert.deepEqual(c.errors,[]);await c.close()});
  await each("渡していなければ翌日に出て、その日は「あとで」で消え、次の日また出る",async(c,p)=>{await toSetup(p);assert.equal(await yellow(p),false);await go(c,p,D2);assert.equal(await yellow(p),"前回の記録が未バックアップです");await p.locator("#rbLater").click();await toSetup(p);assert.equal(await yellow(p),false);await go(c,p,D3);assert.ok(await yellow(p))});
  await each("端末の時刻帯が違っても日本時間で判定",async(c,p)=>{await go(c,p,N1);assert.ok(await yellow(p))},{tz:"America/Los_Angeles"});
  await each("渡して変更がなければ出ない",async(c,p)=>{await hand(p);await go(c,p,D2);assert.equal(await yellow(p),false)});
  for(const [n,js] of [["訂正","__rec.S.sessions[0].events[0].text='直した'"],["削除","__rec.S.sessions.splice(0,1)"],["台帳の編集","__rec.S.ledger.events[0].edits.push({at:'2026-12-30T12:00:00.000Z',field:'amount',from:500,to:501})"],["店舗","__rec.S.stores[0].name='改名'"],["設定","__rec.S.settings.lend=52"],["タグの順序","__rec.S.settings.tagList.reverse()"],["出来事の順序","__rec.S.sessions[0].events.reverse()"]])
    await each("渡した後の"+n+"は翌日に出る",async(c,p)=>{await hand(p);await H.wait(20);await p.evaluate(js+";__rec.save()");await settled(p);await go(c,p,D2);assert.ok(await yellow(p))});
  await each("直して元に戻したら出ない",async(c,p)=>{await hand(p);await p.evaluate(()=>{__rec.S.settings.lend=52;__rec.save();__rec.S.settings.lend=47;__rec.save()});await settled(p);await go(c,p,D2);assert.equal(await yellow(p),false)});
  await each("自動預入の追加だけでは出ず、編集すると出る",async(c,p)=>{await hand(p);const add=e=>p.evaluate(e=>{__rec.S.ledger.events=__rec.S.ledger.events.filter(x=>x.id!==e.id);__rec.S.ledger.events.push(e);__rec.save()},e);
    const e={id:"auto:x",type:"autoDeposit",storeId:"st1",condId:"c1",dayKey:"2026-12-22",amount:1,at:D1,createdAt:D1,updatedAt:D1,status:"active",verified:true,edits:[]};e.id=await p.evaluate(()=>"auto:"+"st1"+"|"+"c1"+":2026-12-22");
    await add(e);await settled(p);await toSetup(p);assert.equal((await meta(p)).dirty.rec,undefined);await add({...e,amount:2,edits:[{at:D1,field:"amount",from:1,to:2}]});await settled(p);await toSetup(p);assert.ok((await meta(p)).dirty.rec)});
  await each("0時を過ぎてからの最初の変更は、その日には出ない",async(c,p)=>{await hand(p);await c.clock.setSystemTime(new Date(N1));await p.evaluate(()=>{__rec.S.settings.lend=52;__rec.save()});await settled(p);await toSetup(p);assert.equal(await yellow(p),false);await go(c,p,D3);assert.ok(await yellow(p))});
  await each("周期ラベルだけの変更も翌日に出る",async(c,p)=>{await hand(p);await toSetup(p);await p.locator(".cycle-label-options button[data-value=through]").click();assert.ok((await meta(p)).dirty.cycle);await go(c,p,D2);assert.ok(await yellow(p))});
  await each("ダウンロードしただけなら翌日も出る",async(c,p)=>{await toNote(p);await make(p);await p.locator("#rbClose").click();await go(c,p,D2);assert.ok(await yellow(p))});
  await each("管理用の記録が壊れていても記録は保存でき、案内は安全側",async(c,p)=>{await p.evaluate(k=>localStorage.setItem(k,"{壊れた"),BK);await p.evaluate(()=>{__rec.S.settings.lend=53;__rec.save()});await settled(p);assert.equal((await disk(p)).settings.lend,53);await go(c,p,D2);assert.ok(await yellow(p))});
  const N=(rev,o)=>({nisshi:diary(rev,o)});
  const setRev=(p,rev,dayRow)=>p.evaluate(async([rev,d])=>{const db=await new Promise(r=>{const q=indexedDB.open("slot-tools-nisshi");q.onsuccess=()=>r(q.result)});await new Promise(r=>{const t=db.transaction(["meta","days"],"readwrite");t.objectStore("meta").put({key:"revision",value:rev});if(d)t.objectStore("days").put(d);t.oncomplete=r});db.close()},[rev,dayRow]);
  await each("日誌だけを昨日変え、今日初めて開いた当日に出る",async(c,p)=>{await hand(p);await p.goto(H.origin+"/empty");await setRev(p,"2026-12-30T13:00:00.000Z-b");await go(c,p,D2);assert.equal(await yellow(p),"稼働日誌が未バックアップです")},N("2026-12-28T01:00:00.000Z-a"));
  await each("日誌を昨日と今日の両方で書いた場合も出る",async(c,p)=>{await hand(p);await p.goto(H.origin+"/empty");await setRev(p,"2026-12-31T00:30:00.000Z-c",{date:"2026-12-30",diary:"昨日の分",updatedAt:"2026-12-30T13:00:00.000Z"});await go(c,p,D2);assert.ok(await yellow(p))},N("2026-12-28T01:00:00.000Z-a"));
  await each("日誌を今日だけ変えたなら出ない",async(c,p)=>{await hand(p);await p.goto(H.origin+"/empty");await setRev(p,"2026-12-31T00:30:00.000Z-c",{date:"2026-12-31",diary:"今日",updatedAt:"2026-12-31T00:30:00.000Z"});await go(c,p,D2);assert.equal(await yellow(p),false)},N("2026-12-28T01:00:00.000Z-a"));
});

test("取得状況：日誌が開けない・取得中に変わる・存在しない、を区別し、未保存を消さない",async()=>{
  for(const mode of ["failed","changed","absent"]){
    const {c,p}=await ready(mode==="absent"?{}:{nisshi:diary()});await toNote(p);await H.wait(500);
    await p.evaluate(mode=>{const o=IDBFactory.prototype.open;let n=0;IDBFactory.prototype.open=function(name,...a){if(name==="slot-tools-nisshi"&&mode==="failed")throw new DOMException("x","UnknownError");return o.call(this,name,...a)};
      if(mode==="changed"){const g=IDBObjectStore.prototype.getAll;IDBObjectStore.prototype.getAll=function(...a){const r=g.apply(this,a);if(this.name==="meta"&&this.transaction.db.name==="slot-tools-nisshi"){const s=Object.getOwnPropertyDescriptor(IDBRequest.prototype,"result").get;const k=++n;Object.defineProperty(r,"result",{get(){return s.call(this).map(x=>x.key==="revision"?{...x,value:"2026-12-28T01:00:00.000Z-"+k}:x)}})}return r}}},mode);
    let b;if(mode==="absent")b=await make(p);else{await p.locator(MAKE).click();await says(p,"このファイルには入っていません：稼働日誌");b=await make(p,"#rbDownload")}
    const {h,p:pl}=parse(b.content);assert.equal(pl.sources.nisshi,mode);assert.equal(h.sources.nisshi,mode);assert.equal(pl.nisshi,null);
    await p.locator("#rbYes").click();await says(p,"外部に保存したと記録");const m=await meta(p);assert.equal(!!m.dirty.nisshi,mode!=="absent",mode);assert.equal(m.dirty.rec,undefined);await c.close();
  }
});

test("作れない状態では作らず、二重押しは1回になる",async()=>{
  const {c,p}=await ready();await toNote(p);
  const q=await c.newPage();await open(q);await q.evaluate(()=>{__rec.S.settings.lend=60;__rec.save()});await settled(q);
  await p.waitForFunction(()=>__rec.stale);let made=0;p.on("download",()=>made++);await p.evaluate(s=>document.querySelector(s).click(),MAKE);await H.wait(600);assert.equal(made,0);assert.equal(await p.locator("#staleWarn").isVisible(),true);
  await toNote(q);let n=0;q.on("download",()=>n++);await q.evaluate(s=>{const b=document.querySelector(s);b.click();b.click();b.click()},MAKE);await says(q,"ダウンロードを開始しました");await H.wait(400);assert.equal(n,1);await c.close();
});

test("540台・字下げなし7.2MB以上と14.4MB以上：CPUを6分の1にして共有まで5秒以内、復元後も全件一致",async()=>{
  for(const [ev,min] of [[24,7.2e6],[48,14.4e6]]){
    const c=await context({share:"ok"}),p=await c.newPage();await p.goto(H.origin+"/empty");
    await p.addScriptTag({url:H.origin+"/js/rec-store.js"});
    await p.evaluate(async([ev,proto])=>{const rows=Array.from({length:540},(_,i)=>({...proto,id:"b"+String(i).padStart(4,"0"),startAt:new Date(1.78e12+i*1e6).toISOString(),endAt:new Date(1.78e12+i*1e6+5e5).toISOString(),events:Array.from({length:ev},(_,j)=>({id:i+"-"+j,at:new Date(1.78e12+i*1e6+j).toISOString(),type:"memo",text:"架空の履歴 "+j+" "+"示唆".repeat(40),realG:j,lcdG:j,c3:1,note:"補足".repeat(25),tags:["設定示唆"],snap:{}}))}));
      await RecStore.commit("slot-tools-rec",{put:rows,del:[]},1);localStorage.setItem("slot-tools-rec",JSON.stringify({version:3,sessionsIn:"idb",gen:1,outbox:{put:[],del:[]},settings:{lend:46},cur:null,stores:[],entries:[]}))},[ev,H.session("x")]);
    await open(p);await settled(p);await toNote(p);await H.wait(1500);const cdp=await c.newCDPSession(p);await cdp.send("Emulation.setCPUThrottlingRate",{rate:6});
    const ms=await p.evaluate(async s=>{const t=performance.now();document.querySelector(s).click();while(!window.__shared.length)await new Promise(r=>setTimeout(r,20));return performance.now()-t},MAKE);
    await cdp.send("Emulation.setCPUThrottlingRate",{rate:1});const f=(await p.evaluate(()=>__shared[0]));const {h,p:pl}=parse(f.text);
    console.log("  "+h.payloadBytes+" bytes 作成から共有まで（CPU 1/6）"+Math.round(ms)+"ms");assert.ok(h.payloadBytes>=min);assert.equal(h.counts.ended,540);assert.ok(ms<5000,String(ms));
    const d=await context(),q=await d.newPage();await open(q);await settled(q);await pick(q,"#rbEmptyRestore",{name:f.name,content:f.text});await q.locator("#rbRestoreConfirm").click();await says(q,"記録本体を読み戻しました","#rbRecoveryMessage");
    assert.deepEqual(await H.body(q),sorted(pl.rec));assert.deepEqual([...c.errors,...d.errors],[]);await c.close();await d.close();
  }
});

test("既存の書き出し・取り込みは main と同じ",async()=>{
  const out={};for(const [name,url] of [["old",H.OLD],["new",REC]]){
    const c=await context(),p=await c.newPage();await c.clock.setFixedTime(new Date("2026-12-30T05:00:00.000Z"));await seed(p,dataset(["generic","vivy","karakuri2"],{cur:true}));await open(p,url);await settled(p);await toNote(p);const o=out[name]={};
    await p.evaluate(()=>document.querySelector("#n93export").open=true);
    const norm=s=>s.replace(/"exportedAt": *"[^"]+"/g,'"exportedAt":""');
    for(const id of ["nExpText","nExpJson","nExpNote"]){await p.locator("#"+id).click();o[id]=norm(await p.locator("#shBody textarea").inputValue());await p.locator("#shClose").click()}
    for(const id of ["nDl","nDlNote"]){const b=await make(p,"#"+id);o[id]=norm(b.content.toString());o[id+"N"]=b.name}
    await p.locator("#nSelectStart").click();await p.locator("#nSelectAll").click();o.select=norm((await make(p,"#nSelectSave")).content.toString());
    const d=await context(),q=await d.newPage();await d.clock.setFixedTime(new Date("2026-12-30T05:00:00.000Z"));await open(q,url);await settled(q);await toNote(q);await q.evaluate(()=>document.querySelector("#nImpOpen").click());await q.locator("#shBody textarea").fill(o.nDl);await q.locator("#shBody button.go").click();await H.wait(600);await settled(q);const x=await H.body(q);o.imported=JSON.stringify(x);await c.close();await d.close();
  }
  for(const k of Object.keys(out.old))assert.equal(out.new[k],out.old[k],k);
});

test("画面：320〜1280pxではみ出さず、入力画面の既存ボタンは main と同じ位置。押しやすい大きさ",async()=>{
  for(const width of [320,360,390,412,530,1280]){
    const pos={};for(const [n,url] of [["old",H.OLD],["new",REC]]){const c=await context({width}),p=await c.newPage();await seed(p,dataset(["generic"]));await open(p,url);await settled(p);await H.wait(500);
      pos[n]=await p.evaluate(()=>[...document.querySelectorAll("#scMain button")].filter(b=>!b.dataset.rbAction&&b.getClientRects().length).map(b=>{const r=b.getBoundingClientRect();return [b.id||b.textContent,r.x,r.y,r.width,r.height]}));
      if(n==="new")for(const s of ["showSetup","showNote"]){await p.evaluate(s=>{__rec[s]();document.querySelector("#rbReminder").classList.remove("hide");document.querySelector("#rbPanel").classList.remove("hide");document.querySelectorAll("#rbPanel button,#n93export button").forEach(b=>b.classList.remove("hide"));document.querySelector("#n93export").open=true},s);
        const m=await p.evaluate(()=>({over:document.documentElement.scrollWidth-innerWidth,bad:[...document.querySelectorAll("#rbReminder button,#rbPanel button,.rb-action")].filter(b=>b.getClientRects().length).map(b=>[b.textContent,b.getBoundingClientRect().height,parseFloat(getComputedStyle(b).fontSize)]).filter(x=>x[1]<48||x[2]<16)}));assert.ok(m.over<=0,width+s+m.over);assert.deepEqual(m.bad,[])}
      assert.deepEqual(c.errors,[]);await c.close()}
    assert.deepEqual(pos.new,pos.old,"width "+width);
  }
});

test("保存キーの漏れ：リポジトリ内のキーはすべて、入れる・入れないのどちらかに決まっている",()=>{
  const files=execFileSync("git",["ls-files","*.html","*.js"],{cwd:H.root}).toString().trim().split("\n").filter(f=>!f.startsWith("tests/")&&f!=="js/rec-backup.js"&&!/tools\/rec\/(acct-test|history-test|sync-test|backup-test|r107)/.test(f)),keys=new Map();
  for(const f of files){const s=fs.readFileSync(path.join(H.root,f),"utf8");
    const consts=Object.fromEntries([...s.matchAll(/([A-Za-z_$][\w$]*)\s*=\s*(["'`])((?:(?!\2)[^\n\\])*)\2/g)].map(m=>[m[1],m[3]]));
    const add=k=>{if(k&&!/^[\s:]*$/.test(k))keys.set(k,f)};
    for(const m of s.matchAll(/localStorage\.(?:get|set|remove)Item\(\s*(["'`])((?:(?!\1)[^\n])*)\1/g))add(m[2]);
    for(const m of s.matchAll(/localStorage\.(?:get|set|remove)Item\(\s*([A-Za-z_$][\w$]*)\s*[,)]/g))if(Object.hasOwn(consts,m[1])&&/key|store|storage|checker|backup|transfer/i.test(m[1]))add(consts[m[1]]);
    for(const m of s.matchAll(/storageKey\s*[:=]\s*(["'])([^"']+)\1/g))add(m[2]);
    for(const m of s.matchAll(/STORAGE_PREFIX\s*\+\s*["']([^"']+)["']/g))add("ytv3:"+m[1])}
  assert.ok(keys.size>60,String(keys.size));
  const own=new Set([KEY,KEY+":cycleLabel"]),bad=[];
  const B=globalThis.RecBackup;for(const [k,f] of keys){if(/^\$\{[^}]+\}$/.test(k))continue;const x=k.replace(/\$\{[^}]+\}/g,"x");if(!own.has(x)&&!B.allowed(x)&&!B.excluded(x))bad.push(k+" ("+f+")")}
  assert.deepEqual(bad,[]);
});

test("試験ページ：本番から機械的に作った版と一致し、本番のキーを読みも書きもしない",async()=>{
  assert.equal(fs.readFileSync(path.join(H.root,"tools/rec/backup-test.html"),"utf8"),build());
  const c=await context(),p=await c.newPage();await seed(p,dataset(),{tools:H.TOOLS,cycle:"through",nisshi:diary(),my:[{id:"u"}]});const before=await H.all(p);
  await c.addInitScript(()=>{window.audit=[];const P=Storage.prototype;for(const n of ["getItem","setItem","removeItem","key","clear"]){const f=P[n];P[n]=function(...a){if(this===localStorage)audit.push([n,String(a[0])]);return f.apply(this,a)}}const l=Object.getOwnPropertyDescriptor(P,"length");Object.defineProperty(P,"length",{...l,get(){if(this===localStorage)audit.push(["length",""]);return l.get.call(this)}});for(const n of ["open","databases","deleteDatabase"]){const f=IDBFactory.prototype[n];IDBFactory.prototype[n]=function(...a){audit.push([n,String(a[0])]);return f.apply(this,a)}}});
  await open(p,TESTPAGE);await settled(p,TEST);const log=[];const keep=async()=>log.push(...await p.evaluate(()=>audit.splice(0)));
  await p.locator("#rbSeed").click();await settled(p,TEST);await p.locator("#scNote:not(.hide)").waitFor();const b=await make(p);await p.locator("#rbYes").click();
  await pick(p,"#rbVerifyOpen",b);await says(p,"現在の記録と一致");await pick(p,'#n93export [data-rb-action="restore"]',b);await says(p,"この端末には記録があるため");
  await p.evaluate(()=>{for(const m of ["karakuri2","vivy"])if(__rec.MACHINES[m]){}});
  await p.evaluate(()=>__rec.showSetup());await p.locator(".cycle-label-options button[data-value=through]").click();await p.locator("#stMachine").fill("からくりサーカス2");await p.locator("#stStart").click();if(!await p.evaluate(()=>!!__rec.cur))await p.locator("#stStart").click();
  await p.evaluate(()=>{for(const b of [...document.querySelectorAll("#scMain #bHint,#scMain #bUtil")]){b.click();document.querySelector("#shClose")?.click()}});await H.wait(400);await keep();
  const x=await context();const q=await x.newPage();await x.addInitScript(()=>{});await open(q,TESTPAGE);await settled(q,TEST);await pick(q,"#rbEmptyRestore",b);await q.locator("#rbRestoreConfirm").click();await says(q,"記録本体を読み戻しました","#rbRecoveryMessage");await x.close();
  const bad=log.filter(([op,k])=>["key","length","databases","clear"].includes(op)||!k.startsWith(TEST));assert.ok(log.length>50);assert.deepEqual(bad,[]);
  await p.goto(H.origin+"/empty");const now=await H.all(p);for(const k of Object.keys(now.ls))if(k.startsWith(TEST))delete now.ls[k];assert.deepEqual(now,before);assert.deepEqual(c.errors,[]);await c.close();
});
