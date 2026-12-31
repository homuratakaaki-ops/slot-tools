// REC-BACKUP-1230 の実ブラウザ試験の土台。架空データだけを使う。
// CHROME_PATH と、playwright がリポジトリ外にある場合は PLAYWRIGHT_DIR を指定する。
import fs from "node:fs";
import path from "node:path";
import {createRequire} from "node:module";
import {execFileSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {build} from "./rec-backup-build-test-page.mjs";
export const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const require=createRequire(process.env.PLAYWRIGHT_DIR?path.join(process.env.PLAYWRIGHT_DIR,"x.js"):import.meta.url);
const {chromium}=require("playwright");
export const BASE=process.env.REC_BACKUP_BASE||"867d5646caf96eca89e68e55b9fadfc9f1a5169c";
export const origin="https://rec-backup.test",KEY="slot-tools-rec",TEST=KEY+"-backup-test";
export const REC="/tools/rec/index.html",OLD="/old/tools/rec/index.html",TESTPAGE="/tools/rec/backup-test.html";
// 公開用の一時HTMLは本番反映時に削除する。テスト内の隔離オリジンでだけ生成する。
const testFile=path.join(root,TESTPAGE);
export const testPage=fs.existsSync(testFile)?fs.readFileSync(testFile,"utf8"):build();
const cache=new Map();
function old(p){if(!cache.has(p)){let v=null;try{v=execFileSync("git",["show",BASE+":"+p],{cwd:root,maxBuffer:1e8,stdio:["ignore","pipe","ignore"]})}catch(e){}cache.set(p,v)}return cache.get(p)}
const types={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".mjs":"text/javascript",".json":"application/json",".css":"text/css"};
const expose=html=>{const a="const RecAPI=";if(html.split(a).length!==2)throw Error("RecAPI の目印がありません");return html.replace(a,()=>'window.__rec={get S(){return S},MACHINES,mark:()=>mark(),push:(...a)=>push(...a),save:()=>save(),acctAutoDeposit:()=>acctAutoDeposit(),flush:()=>flushOutbox(),get stale(){return staleShown},get saveOK(){return saveOK},showSetup:()=>showSetup(),showNote:()=>showNote(),get cur(){return S.cur}};const RecAPI=')};
export const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:["--no-sandbox"]});
export async function context({share="none",width=390,height=844,time=null,tz="Asia/Tokyo"}={}){
  const ctx=await browser.newContext({viewport:{width,height},acceptDownloads:true,timezoneId:tz,locale:"ja-JP"});
  ctx.errors=[];ctx.dialogs=[];ctx.refuse=null;   // refuse に合う質問だけ「キャンセル」を押す
  await ctx.route("**/*",r=>{
    const u=new URL(r.request().url());if(u.origin!==origin)return r.abort();
    if(u.pathname==="/empty")return r.fulfill({contentType:"text/html",body:"<!doctype html><title>e</title>"});
    const isOld=u.pathname.startsWith("/old/"),rel=decodeURIComponent(isOld?u.pathname.slice(5):u.pathname.slice(1));
    let body;if(isOld)body=old(rel);else if(u.pathname===TESTPAGE)body=testPage;else{const f=path.resolve(root,rel);body=f.startsWith(root+path.sep)&&fs.existsSync(f)&&fs.statSync(f).isFile()?fs.readFileSync(f):null}
    if(!body)return r.fulfill({status:404,body:""});
    if(/tools\/rec\/(index|backup-test)\.html$/.test(rel))body=expose(body.toString("utf8"));
    return r.fulfill({contentType:types[path.extname(rel)]||"application/octet-stream",body});
  });
  await ctx.addInitScript(({share})=>{
    // 共有メニューの代わり。結果は __share に入れた値で決まる（実機ではない模擬）
    if(share==="none")Object.defineProperty(navigator,"canShare",{value:()=>false,configurable:true});
    else{Object.defineProperty(navigator,"canShare",{value:()=>true,configurable:true});window.__share=share;window.__shared=[];
      Object.defineProperty(navigator,"share",{configurable:true,value:async d=>{const f=d.files[0];window.__shared.push({name:f.name,type:f.type,text:await f.text()});const m=window.__share;
        if(m==="ok")return;if(m==="hang")return new Promise(r=>{window.__resolveShare=r});if(m==="gesture"){window.__share="ok";throw new DOMException("x","NotAllowedError")}throw new DOMException("x",m==="cancel"?"AbortError":"DataError")}})}
  },{share});
  ctx.on("page",p=>{p.on("pageerror",e=>ctx.errors.push(e.message));p.on("dialog",d=>{ctx.dialogs.push(d.message());(ctx.refuse?.test(d.message())?d.dismiss():d.accept()).catch(()=>{})})});
  if(time)await ctx.clock.setSystemTime(new Date(time));
  return ctx;
}
export const wait=ms=>new Promise(r=>setTimeout(r,ms));
export async function open(p,url=REC){await p.goto(origin+url);await p.waitForFunction(()=>!document.body.inert&&!!document.querySelector("#scSetup:not(.hide),#scMain:not(.hide),#scNote:not(.hide),#rbRecovery:not([hidden]),#missingDefinition"))}
// 再読み込みは、新しいページの起動が終わるまで待つ（古い画面や起動途中の画面を「準備できた」と見誤らない）
export async function reloadBy(p,act){await p.evaluate(()=>{window.__before=true});await act();await p.waitForFunction(()=>!window.__before&&!!document.body&&!document.body.inert&&!!document.querySelector("#scSetup:not(.hide),#scMain:not(.hide),#scNote:not(.hide)"))}
export const settled=(p,key=KEY)=>p.waitForFunction(k=>{const d=JSON.parse(localStorage.getItem(k)||"null");return d?.version===3&&!d.outbox.put.length&&!d.outbox.del.length},key);
export const disk=(p,key=KEY)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
export const meta=(p,key=KEY)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k+":backup")||"null"),key);
export async function idb(p,name){return p.evaluate(async name=>{if(!(await indexedDB.databases()).some(d=>d.name===name))return null;const db=await new Promise((r,j)=>{const q=indexedDB.open(name);q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});const out={};for(const n of [...db.objectStoreNames])out[n]=await new Promise(r=>{const q=db.transaction(n).objectStore(n).getAll();q.onsuccess=()=>r(q.result)});db.close();return out},name)}
export async function all(p,except=[]){const ls=await p.evaluate(()=>Object.fromEntries(Array.from({length:localStorage.length},(_,i)=>localStorage.key(i)).sort().map(k=>[k,localStorage.getItem(k)])));for(const k of except)delete ls[k];return {ls,rec:await idb(p,KEY),nisshi:await idb(p,"slot-tools-nisshi"),my:await idb(p,"juggler-myhorepo")}}
export async function body(p,key=KEY){const {gen,version,sessionsIn,outbox,restore,...x}=await disk(p,key);const rows=(await idb(p,key)).sessions;return {...x,sessions:rows.sort((a,b)=>a.id<b.id?-1:1)}}
export const sorted=rec=>({...rec,sessions:[...rec.sessions].sort((a,b)=>a.id<b.id?-1:1)});
export const parse=c=>{const [h,p]=c.toString().split("\n").map(x=>JSON.parse(x));return {h,p}};
export async function make(p,sel='#scNote > .rb-card [data-rb-action="make"]'){const d=p.waitForEvent("download",{timeout:60000});await p.locator(sel).first().click();const f=await d;return {name:f.suggestedFilename(),content:fs.readFileSync(await f.path())}}
export async function pick(p,trigger,b){const c=p.waitForEvent("filechooser");await p.evaluate(s=>{const e=document.querySelector(s);e.closest("details")?.setAttribute("open","");e.click()},trigger);await (await c).setFiles({name:b.name||"a.txt",mimeType:"text/plain",buffer:Buffer.from(b.content)})}
export const msg=p=>p.locator("#rbMessage").textContent();
export const says=(p,t,sel="#rbMessage")=>p.waitForFunction(([s,t])=>document.querySelector(s)?.textContent.includes(t),[sel,t],{timeout:20000});
export async function seed(p,data,{tools={},cycle,nisshi,my}={}){
  await p.goto(origin+"/empty");
  await p.evaluate(async({KEY,data,tools,cycle,nisshi,my})=>{
    localStorage.setItem(KEY,JSON.stringify(data));for(const [k,v] of Object.entries(tools))localStorage.setItem(k,v);if(cycle)localStorage.setItem(KEY+":cycleLabel",cycle);
    const mk=(name,ver,stores,rows)=>new Promise((r,j)=>{const q=indexedDB.open(name,ver);q.onupgradeneeded=()=>{for(const [n,k] of Object.entries(stores)){const s=q.result.createObjectStore(n,{keyPath:k});if(n==="plays")for(const i of ["date","machine","shop","source"])s.createIndex(i,i);if(n==="imports")s.createIndex("at","at");if(n==="units"){s.createIndex("date","date");s.createIndex("shop","shop")}}};q.onerror=()=>j(q.error);q.onsuccess=()=>{const t=q.result.transaction(Object.keys(stores),"readwrite");for(const n in stores)for(const x of rows[n]||[])t.objectStore(n).put(x);t.oncomplete=()=>{q.result.close();r()}}});
    if(nisshi)await mk("slot-tools-nisshi",2,{plays:"id",days:"date",stores:"id",tagDefs:"id",imports:"id",meta:"key",aliases:"id"},nisshi);
    if(my)await mk("juggler-myhorepo",1,{units:"id"},{units:my});
  },{KEY,data,tools,cycle,nisshi,my});
}
const T="2026-12-20T03:00:00.000Z",at=(d,m=0)=>new Date(Date.parse(T)+d*864e5+m*6e4).toISOString();
const money=()=>({cash:[{at:at(0),amount:1000}],deposits:[],spends:[{at:at(0),amount:1000}],replays:[{at:at(0),amount:92}],startMedal:0,startReplay:0,credit:20,endMedal:300,endReplay:0});
export function session(id,machineId="generic",o={}){return {id,machineId,machine:"架空"+machineId,startAt:at(0),endAt:at(0,60),lend:46,setup:{},startRealG:0,startLcdG:0,realG:200,lcdG:200,c3:1,shop:"架空店",dai:"12",startNote:"",expected:1000,rare:{},events:[{id:id+"-e1",at:at(0,1),type:"memo",text:"弱🍒 ＝SUM(A1)\n2行目",realG:10,lcdG:10,c3:1,tags:["設定示唆"],note:"補足",snap:{}},{id:id+"-e2",at:at(0,2),type:"memo",text:"長文"+"あ".repeat(300),realG:20,lcdG:20,c3:1,uncertain:true,uncertainAt:{g:true},snap:{}}],follow:[],tags:{},money:money(),endNote:"ヤメ",...o}}
export function dataset(machines=["generic"],{cur=true}={}){
  const cond={id:"c1",kind:"slot",lend:46,exchPer1000:50,exch:20};
  const ev=(id,o={})=>({id,type:"balanceSet",storeId:"st1",condId:"c1",dayKey:"2026-12-20",amount:500,at:at(0),createdAt:at(0),updatedAt:at(0),status:"active",verified:true,edits:[],...o});
  const sessions=machines.map((m,i)=>session("s-"+m,m,{startAt:at(0,i),endAt:at(0,60+i)}));
  sessions.push(session("s-video","generic",{videoReview:true}),session("s-unknown","generic",{futureField:{deep:[1,null,"x"]}}),session("s-old","generic",{setup:undefined,rare:undefined}));
  return {version:2,settings:{lend:47,tagList:["設定示唆","独自タグ🎰"],tagAuto:{hint:"設定示唆",mode:"モード示唆"},areaOrder:["北","南"],lastShop:"架空店",lastStoreId:"st1",lastEntryKind:"slot",futureSetting:{a:1}},sessions,
    cur:cur?{...session("cur-1","generic",{endAt:null,endNote:""}),_steps:[{k:"realG",prev:5}],events:[{id:"c-e1",at:at(0,5),type:"memo",text:"途中",realG:5,lcdG:5,c3:1,snap:{realG:3,lcdG:3}}]}:null,
    entries:[{id:"en1",kind:"pachinko",machine:"架空P",date:"2026-12-19",cashIn:1000,cashOut:500,withdraw:0,deposit:0,cond:null,storeId:null,storeName:"架空店",linkedSessionId:null,memo:"メモ"}],
    stores:[{id:"st1",name:"架空店",area:"北",conds:[cond]}],
    ledger:{ver:1,events:[ev("b1"),ev("b2",{status:"void",edits:[{at:at(1),field:"status",from:"active",to:"void"}]}),ev("b3",{amount:700,at:at(1),dayKey:"2026-12-21",edits:[{at:at(2),field:"amount",from:600,to:700}]})],quarantine:[{id:"bad",reason:"不正な形"}]},futureTop:{keep:true}};
}
export function diary(rev="2026-12-28T01:00:00.000Z-aaaa",o={}){
  const play=(n,x={})=>({id:"rec:n"+n,source:"rec",sourceId:"n"+n,date:"2026-12-2"+n,startAt:null,endAt:null,kind:"slot",machine:"架空機",shop:"架空店",dai:"1",money:{cashIn:1000,cashOut:0,withdraw:0,deposit:100,unit:"枚"},cond:null,yen:null,units:100,expected:null,events:null,raw:{id:"n"+n},aim:null,tags:[],q1:"",q2:"",hidden:false,diary:"台の日記"+n,marks:[],mergedFrom:[],importedAt:"2026-12-21T00:00:00.000Z",updatedAt:"2026-12-21T00:00:00.000Z",...x});
  return {plays:[play(1),play(2)],days:[{date:"2026-12-21",diary:"日記📔",updatedAt:"2026-12-21T00:00:00.000Z"}],stores:[{id:"ns1",name:"架空店",conds:[]}],tagDefs:[{id:"aim-composite",kind:"aim",name:"複合",scope:"all"},{id:"t1",kind:"tag",name:"独自",scope:"all"}],imports:[{id:"i1",at:"2026-12-21T00:00:00.000Z",from:["rec"],counts:{},merged:0,candidates:0,unconverted:0}],meta:[...Object.entries({startDate:"2026-09-01",minorThreshold:3,favorites:[],deletedIds:["rec:gone"],notSame:[],notSameName:[],manualMerges:[],aimSeeded:true}).map(([key,value])=>({key,value})),{key:"revision",value:rev}],aliases:[],...o};
}
export const TOOLS={"nerai_record_v1":'{"a":"狙い目 "}',"ytv3:data":"遊タイム\n生文字列","vivy-checker-v1":'{"x":1}',"banchobd-checker-v4-review":"{}","juggler-mylog:v1":"[]"};
