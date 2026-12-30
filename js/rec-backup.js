/* REC-BACKUP-1230 — local-only backup and recovery; no Google/API/network access. */
(function (root) {
"use strict";
const FORMAT="slot-tools-rec-backup", VERSION=1, UI="REC-BACKUP-1230";
const MAX_BYTES=100000000, NISS="slot-tools-nisshi", MY="juggler-myhorepo";
const scopes=["rec","cycle","nisshi","tools","myhorepo"];
const diaryStores={plays:"id",days:"date",stores:"id",tagDefs:"id",imports:"id",meta:"key",aliases:"id"};
const exact=new Set(["slot-tools-rec-kanokari","slot-tools-rec-kanokari-broken","slot-tools-rec-kit","slot-tools-rec-kit-broken","slot-tools-rec-broken","slot-tools-jissen-log","nerai_record_v1","nerai_record_v1_last_good","nerai_record_v1_premigrate","nerai_record_v1_prerestore","nerai_record_v1_checkpoint","nerai_record_v1_daily_backup_date","nerai_pool_v1","nrBattleMemoDraft","neraiOrganizedViewFilters","neraiOrganizedShowChainModeHints","kadonote_sessions_v1","kadonote_stamp_visible_v1","juggler-mylog:v1","abechi_session","abechi_presets","sf6_record_v1","sf6_last_session_info","slot-tools-stores-v1","slot-tools:last-shop","pachiEvCalc.v2","mhsunbreak-checker-v1-bztransfer-backup","mhsunbreak-next-bz-transfer-v1","mhsunbreak-next-bz-recording-v1"]);
const prefixes=["juggler-record:","myhorepo:","ytv3:","sr_final_","settei-estimator:","zencho-map-"];
const excluded=k=>typeof k!=="string"||k.includes("-test")||/^(slot-tools-rec-sync|r107|R107)/.test(k)||["slot-tools-rec","slot-tools-rec:cycleLabel","slot-tools-rec:backup","slot-tools-rec:restoring","banchobd-checker-v3-review","__slot_tools_storage_probe__"].includes(k)||/(?:token|credential|secret|password|oauth|auth)/i.test(k);
const allowed=k=>!excluded(k)&&(exact.has(k)||prefixes.some(x=>k.startsWith(x))||/^[a-zA-Z0-9_-]+-checker-v\d+(?:-bak|-rec-bak)?$/.test(k)||/^banchobd-checker-v4-review(?:-bak|-rec-bak)?$/.test(k));
const object=x=>!!x&&typeof x==="object"&&!Array.isArray(x);
const fail=message=>{throw Error(message)};
const enc=new TextEncoder();
const bytes=s=>enc.encode(s);
const sha=async s=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",typeof s==="string"?bytes(s):s))].map(x=>x.toString(16).padStart(2,"0")).join("");
const shaOK=s=>typeof s==="string"&&/^[0-9a-f]{64}$/.test(s);
const now=()=>new Date().toISOString();
const day=t=>{const n=Date.parse(t);return Number.isFinite(n)?new Date(n+32400000).toISOString().slice(0,10):null};
const localTime=t=>new Date(Date.parse(t)+32400000).toISOString().slice(0,19)+"+09:00";
const EPOCH="1970-01-01T00:00:00.000Z";
// 付属データ1項目ごとの状態。SETTLED は片付いた項目で、二度と書かない。UNSURE は「書く直前に記録し、結果の記録がない」＝書けたか分からない項目で、自動では書かない。
const SETTLED=["復元","一致","端末を保持","変更あり・端末を保持"], UNSURE="戻せたか不明";
function safeJSON(v){
  if(v===null||typeof v==="string"||typeof v==="boolean")return true;
  if(typeof v==="number")return Number.isFinite(v);
  if(Array.isArray(v))return v.every(safeJSON);
  if(!object(v)||Object.getPrototypeOf(v)!==Object.prototype&&Object.getPrototypeOf(v)!==null)return false;
  return Object.keys(v).every(k=>k!=="__proto__"&&safeJSON(v[k]));
}
function canonical(v){
  if(Array.isArray(v))return "["+v.map(canonical).join(",")+"]";
  // JSON にした時に消える undefined は、最初から無いものとして比べる
  if(object(v))return "{"+Object.keys(v).sort().filter(k=>v[k]!==undefined).map(k=>JSON.stringify(k)+":"+canonical(v[k])).join(",")+"}";
  return JSON.stringify(v)??"null";
}
const same=(a,b)=>canonical(a)===canonical(b);
function stateBody(s){const {gen,version,sessionsIn,outbox,restore,...rec}=s;return rec}
const byID=a=>[...a].sort((x,y)=>String(x.id).localeCompare(String(y.id)));
const recordCompare=s=>({...stateBody(s),sessions:byID(s.sessions||[])});
function normalCompare(s){
  const a=recordCompare(s);
  if(Array.isArray(a.entries))a.entries=byID(a.entries);
  if(a.ledger&&Array.isArray(a.ledger.events))a.ledger={...a.ledger,events:a.ledger.events.filter(x=>!(x?.type==="autoDeposit"&&x.status==="active"&&Array.isArray(x.edits)&&x.edits.length===0))};
  return a;
}
const unique=(rows,key="id")=>Array.isArray(rows)&&rows.every(r=>object(r)&&typeof r[key]==="string"&&!!r[key])&&new Set(rows.map(r=>r[key])).size===rows.length;
const revision=n=>n?.meta?.find(x=>x.key==="revision")?.value??null;
const counts=p=>({ended:p.rec.sessions.length,running:p.rec.cur?1:0,events:[...p.rec.sessions,...(p.rec.cur?[p.rec.cur]:[])].reduce((n,s)=>n+s.events.length,0),entries:p.rec.entries?.length||0,stores:p.rec.stores?.length||0,ledger:p.rec.ledger?.events?.length||0,quarantine:p.rec.ledger?.quarantine?.length||0,diaryPlays:p.nisshi?.plays?.length||0,diaryDays:p.nisshi?.days?.length||0,tools:Object.keys(p.tools||{}).length});
const empty=s=>!!s&&Array.isArray(s.sessions)&&!s.sessions.length&&!s.cur&&["entries","stores"].every(k=>!s[k]?.length)&&!s.ledger?.events?.length&&!s.ledger?.quarantine?.length;
const dateRevision=r=>typeof r==="string"?day(r.slice(0,24)):null;
function unknown(rec,known){return [...new Set([...rec.sessions,...(rec.cur?[rec.cur]:[])].flatMap(s=>s.machineId&&!known(s.machineId)?[s.machineId]:[]))].sort()}
const diaryRows=n=>object(n)&&safeJSON(n)&&Object.entries(diaryStores).every(([k,id])=>unique(n[k],id));
const diaryOK=n=>diaryRows(n)&&n.format==="slot-tools-nisshi"&&n.ver===2&&n.version===2;
// 他ツールの控えの取得状況。未知キーは数だけ（名前も中身もファイルに入れない）。
const toolsInfoOK=p=>{const t=p.toolsInfo;return object(t)&&Object.keys(t).sort().join()==="failedKeys,included,unknownCount"&&t.included===Object.keys(p.tools).length&&Array.isArray(t.failedKeys)&&new Set(t.failedKeys).size===t.failedKeys.length&&t.failedKeys.every(k=>allowed(k)&&!Object.hasOwn(p.tools,k))&&Number.isSafeInteger(t.unknownCount)&&t.unknownCount>=0&&!(t.failedKeys.length&&["ok","absent"].includes(p.sources.tools))};
const missing=sources=>scopes.filter(k=>!["ok","absent"].includes(sources[k]));
// 起動時に受け付ける状態なので止めない。件数だけ知らせ、加工しない。
function notes(p){
  const dup=a=>{const x=(a||[]).map(r=>r?.id);return x.length-new Set(x).size}, r=p.rec, out=[];
  for(const [name,n] of [["簡易収支のID重複",dup(r.entries)],["店舗のID重複",dup(r.stores)],["台帳のID重複",dup(r.ledger?.events)],["終了日時の食い違い",r.sessions.filter(s=>!s.endAt).length+(r.cur?.endAt?1:0)]])if(n)out.push(name+" "+n+"件");
  return out;
}
function validatePayload(p,opts){
  if(!safeJSON(p)||!object(p)||!object(p.rec)||!object(p.sources)||!Array.isArray(p.unknownMachines))fail("ファイルの構造が不正です");
  const r=p.rec;
  if(!Object.hasOwn(r,"cur")||!opts.validState(r)||!unique(r.sessions)||!r.sessions.every(opts.validSessionShape)||r.cur&&(!opts.validSessionShape(r.cur)||r.sessions.some(x=>x.id===r.cur.id)))fail("台の形式またはIDが不正です");
  if(!object(r.settings)||!object(r.ledger)||r.ledger.ver!==1||!Array.isArray(r.ledger.events)||!Array.isArray(r.ledger.quarantine)||["restore","gen","version","sessionsIn","outbox"].some(k=>Object.hasOwn(r,k)))fail("記録の保存形式が不正です");
  if(p.unknownMachines.some(x=>typeof x!=="string")||unknown(r,opts.knownMachine).some(x=>!p.unknownMachines.includes(x)))fail("未登録の機種定義があります。ページを更新してください");
  for(const k of scopes)if(!["ok","absent","failed","changed"].includes(p.sources[k]))fail("取得状況が不正です");
  if(p.sources.rec!=="ok")fail("記録本体がありません");
  if(![null,"cycle","through"].includes(p.cycleLabel)||p.sources.cycle==="ok"&&p.cycleLabel===null||p.sources.cycle!=="ok"&&p.cycleLabel!==null)fail("周期ラベルが不正です");
  if(!object(p.tools)||Object.entries(p.tools).some(([k,v])=>!allowed(k)||typeof v!=="string")||p.sources.tools!=="ok"&&Object.keys(p.tools).length)fail("対象外の保存キーが含まれています");
  if(!toolsInfoOK(p))fail("他ツールの取得状況が不正です");
  if(p.sources.nisshi==="ok"){
    if(!diaryOK(p.nisshi))fail("稼働日誌の形式が不正です");
  }else if(p.nisshi!==null)fail("稼働日誌の取得状況が不正です");
  if(p.sources.myhorepo==="ok"?!Array.isArray(p.myhorepo):p.myhorepo!==null)fail("myhorepoの形式が不正です");
  return p;
}
async function pack(p,opts,at=now()){
  validatePayload(p,opts);
  const body=JSON.stringify(p), b=bytes(body), digest=await sha(b);
  const h={format:FORMAT,ver:VERSION,createdAt:at,createdAtJst:localTime(at),ui:UI,payloadBytes:b.length,payloadSha256:digest,counts:counts(p),sources:p.sources,toolsInfo:p.toolsInfo,unknownMachines:p.unknownMachines};
  const content=JSON.stringify(h)+"\n"+body;
  if(bytes(content).length>MAX_BYTES)fail("ファイルが100MBを超えています");
  return {header:h,payload:p,content,hash:await sha(content),name:"jissen-full-"+h.createdAtJst.slice(0,10).replace(/-/g,"")+"-"+h.createdAtJst.slice(11,19).replace(/:/g,"")+"-"+h.counts.ended+"dai.txt"};
}
async function unpack(file,opts){
  if(!file||file.size>MAX_BYTES)fail("ファイルは100MB以内にしてください");
  const buffer=await file.arrayBuffer();
  if(buffer.byteLength>MAX_BYTES)fail("ファイルは100MB以内にしてください");
  let content;try{content=new TextDecoder("utf-8",{fatal:true,ignoreBOM:true}).decode(buffer)}catch(e){fail("UTF-8ではありません")}
  if(content.startsWith("\uFEFF")||content.includes("\r"))fail("ファイル形式が違います");
  const l=content.split("\n");
  if(l.length!==2)fail(l.length>2||/^\s*\{\s*"sessions"\s*:/.test(content)?"丸ごとバックアップの形式ではありません。以前の一括保存は「JSONを取り込む」から行えます":"バックアップが途中で切れています");
  let h,p;try{h=JSON.parse(l[0]);p=JSON.parse(l[1])}catch(e){fail("ファイルを読み取れません")}
  if(!safeJSON(h)||h.format!==FORMAT||h.ver!==VERSION||!shaOK(h.payloadSha256)||!Number.isFinite(Date.parse(h.createdAt))||h.createdAtJst!==localTime(h.createdAt)||h.payloadBytes!==bytes(l[1]).length||await sha(l[1])!==h.payloadSha256)fail("ファイルが破損しているか、対応していない版です");
  validatePayload(p,opts);
  if(!same(h.counts,counts(p))||!same(h.sources,p.sources)||!same(h.toolsInfo,p.toolsInfo)||!same(h.unknownMachines,p.unknownMachines))fail("件数または取得状況が一致しません");
  return {header:h,payload:p,content,hash:await sha(buffer),name:file.name};
}
function create(opts){
  const storage=opts.storage||root.localStorage, dbapi=opts.idb||root.indexedDB, key=opts.key, dbName=opts.dbName;
  const metaKey=key+":backup", cycleKey=key+":cycleLabel", test=!!opts.test;
  const diaryDB=test?key+":nisshi":NISS, myDB=test?key+":myhorepo":MY;
  const testToolNames=["slot-tools-rec-kit","nerai_record_v1","juggler-mylog:v1"];
  const toolKey=k=>test?key+":tool:"+k:k;
  let running=false, cache=null;
  // 管理情報は壊れていることがある。形を確かめられた項目だけ使い、残りは「未確認」として扱う（記録本体には触れない）。
  const isTime=t=>typeof t==="string"&&Number.isFinite(Date.parse(t));
  const isFileInfo=x=>object(x)&&shaOK(x.hash)&&isTime(x.createdAt)&&object(x.values)&&object(x.sources);
  function cleanMeta(m){
    const out={schema:1,dirty:{}};
    if(!object(m)||m.schema!==1)return out;
    if(object(m.dirty))for(const k of scopes)if(m.dirty[k]!==undefined)out.dirty[k]=isTime(m.dirty[k])?m.dirty[k]:EPOCH;
    if(isFileInfo(m.asked)&&typeof m.asked.via==="string"){
      const after={};if(object(m.asked.after))for(const k of scopes)if(m.asked.after[k]!==undefined)after[k]=isTime(m.asked.after[k])?m.asked.after[k]:EPOCH;
      out.asked={...m.asked,after};
    }
    for(const k of ["handed","confirmed","confirmedPart"])if(isFileInfo(m[k])&&isTime(m[k].at))out[k]=m[k];
    if(out.confirmed&&missing(out.confirmed.sources).length)delete out.confirmed;
    if(typeof m.snoozedDay==="string")out.snoozedDay=m.snoozedDay;
    if(object(m.nisshiSeen))out.nisshiSeen=m.nisshiSeen;
    for(const k of ["persist","persistAsked"])if(typeof m[k]==="boolean")out[k]=m[k];
    if(Number.isSafeInteger(m.restoredBoot))out.restoredBoot=m.restoredBoot;
    if(object(m.restored)&&shaOK(m.restored.hash))out.restored=m.restored;
    if(object(m.extras)&&shaOK(m.extras.hash)&&typeof m.extras.remaining==="boolean"&&(m.extras.cycleBefore===null||typeof m.extras.cycleBefore==="string")&&Array.isArray(m.extras.toolsBefore)&&object(m.extras.result))
      out.extras={...m.extras,result:Object.fromEntries(Object.entries(m.extras.result).map(([k,v])=>[k,[...SETTLED,"未復元"].includes(v)?v:UNSURE]))};
    return out;
  }
  const readMeta=()=>{try{return cleanMeta(JSON.parse(storage.getItem(metaKey)||"null"))}catch(e){return cleanMeta(null)}};
  const editMeta=fn=>{try{const m=readMeta();fn(m);storage.setItem(metaKey,JSON.stringify(m));return true}catch(e){return false}};
  function mark(scope,at=now()){
    cache=null;
    const m=readMeta();
    if(m.dirty[scope]&&(!m.asked||m.asked.after?.[scope]))return;
    editMeta(x=>{x.dirty[scope] ||= at;if(x.asked)(x.asked.after ||= {})[scope] ||= at});
    opts.changed?.();
  }
  function raw(){return storage.getItem(key)}
  function disk(s=raw()){const x=JSON.parse(s||"null");if(!object(x)||x.version!==3||x.sessionsIn!=="idb"||!Array.isArray(x.outbox?.put)||!Array.isArray(x.outbox?.del))fail("保存先の準備ができていません");return x}
  function isRestoring(){try{return running||!!JSON.parse(raw()||"null")?.restore}catch(e){return running}}
  // Reading an absent DB must never create or upgrade it.
  function existing(name){
    return new Promise((resolve,reject)=>{
      let finished=false, absent=false, req;
      const finish=(e,d)=>{if(finished){d?.close();return}finished=true;clearTimeout(timer);e?reject(e):resolve(d)};
      const timer=setTimeout(()=>finish(Error("保存先の読み取り時間切れ")),3000);
      try{req=dbapi.open(name)}catch(e){finish(e);return}
      req.onupgradeneeded=()=>{absent=true;req.transaction.abort()};
      req.onerror=()=>absent?finish(null,null):finish(req.error||Error("保存先の読み取り失敗"));
      req.onblocked=()=>finish(Error("別の画面が保存先を使用中です"));
      req.onsuccess=()=>finish(null,req.result);
    });
  }
  async function readStores(name,names,optional=false){
    const db=await existing(name);if(!db){if(optional)return null;fail("保存先がありません")}
    return new Promise((resolve,reject)=>{
      let tx;const data={};
      try{if(names.some(k=>!db.objectStoreNames.contains(k)))fail("保存形式が異なります");tx=db.transaction(names,"readonly");for(const k of names){const q=tx.objectStore(k).getAll();q.onsuccess=()=>{data[k]=q.result}}}
      catch(e){db.close();reject(e);return}
      tx.oncomplete=()=>{db.close();resolve(data)};tx.onabort=()=>{db.close();reject(tx.error||Error("読み取り中断"))};tx.onerror=()=>{};
    });
  }
  async function mainRead(r=raw()){
    const d=disk(r), v=await readStores(dbName,["sessions","meta"]);
    return {d,rec:{...stateBody(d),sessions:v.sessions},gen:v.meta.find(x=>x.key==="gen")?.gen||0};
  }
  function localRead(){
    const rec=raw(), tools={}, unknownKeys=[], failedKeys=[];
    let cycle=null,cycleStatus="absent",toolStatus="absent",names=[];
    try{cycle=storage.getItem(cycleKey);cycleStatus=cycle===null?"absent":["cycle","through"].includes(cycle)?"ok":"failed"}catch(e){cycleStatus="failed"}
    try{names=test?testToolNames:Array.from({length:storage.length},(_,i)=>storage.key(i)).filter(Boolean)}catch(e){toolStatus="failed"}
    for(const k of names){if(allowed(k)){try{const v=storage.getItem(toolKey(k));if(v!==null)tools[k]=v}catch(e){failedKeys.push(k)}}
      else if(!test&&!excluded(k)&&k!==key&&k!==metaKey&&k!==cycleKey)unknownKeys.push(k)}
    if(failedKeys.length)toolStatus="failed";else if(toolStatus!=="failed"&&Object.keys(tools).length)toolStatus="ok";
    return {rec,cycle,cycleStatus,tools,toolStatus,unknownKeys,failedKeys};
  }
  // 付属データの形がおかしい時は、その範囲だけ「読めなかった」にする。記録本体の保存は止めない。
  async function optional(name,names,valid=safeJSON){
    try{const v=await readStores(name,names,true),ok=v!==null&&valid(v);return {status:v===null?"absent":ok?"ok":"failed",v:ok?v:null}}
    catch(e){return {status:"failed",v:null}}
  }
  async function takeSnapshot(){
    for(let n=0;n<2;n++){
      await opts.gate();
      const l=localRead(), main=await mainRead(l.rec);
      if(main.d.restore||main.d.outbox.put.length||main.d.outbox.del.length||!same(recordCompare(main.rec),recordCompare(opts.memory())))fail("保存中の変更があります。少し待ってからもう一度お試しください");
      const [di,my]=await Promise.all([optional(diaryDB,Object.keys(diaryStores),diaryRows),optional(myDB,["units"])]);
      const l2=localRead(), gen2=(await readStores(dbName,["meta"])).meta.find(x=>x.key==="gen")?.gen||0, di2=di.status==="failed"?di:await optional(diaryDB,["meta"]), my2=await optional(myDB,["units"]);
      const changes={rec:l.rec!==l2.rec||main.gen!==gen2,cycle:l.cycleStatus!==l2.cycleStatus||l.cycle!==l2.cycle,tools:l.toolStatus!==l2.toolStatus||!same(l.tools,l2.tools),nisshi:di.status!==di2.status||di.status==="ok"&&revision(di.v)!==revision(di2.v),myhorepo:my.status!==my2.status||!same(my.v,my2.v)};
      if(Object.values(changes).some(Boolean)&&n===0)continue;
      if(changes.rec)fail("別の画面で変更されました。もう一度お試しください");
      const sources={rec:"ok",cycle:changes.cycle?"changed":l.cycleStatus,nisshi:changes.nisshi?"changed":di.status,tools:changes.tools?"changed":l.toolStatus,myhorepo:changes.myhorepo?"changed":my.status};
      const at=now(), p={rec:main.rec,cycleLabel:sources.cycle==="ok"?l.cycle:null,nisshi:sources.nisshi==="ok"?{format:"slot-tools-nisshi",version:2,ver:2,exportedAt:at,...di.v}:null,tools:sources.tools==="ok"?l.tools:{},myhorepo:sources.myhorepo==="ok"?my.v.units:null,sources,unknownMachines:unknown(main.rec,opts.knownMachine)};
      p.toolsInfo={included:Object.keys(p.tools).length,failedKeys:l.failedKeys,unknownCount:l.unknownKeys.length};
      const b=await pack(p,opts,at);b.values=await values(p);b.gen=main.d.gen;b.unknownKeys=l.unknownKeys;b.failedKeys=l.failedKeys;return b;
    }
  }
  async function snapshot(){
    if(root.navigator?.locks?.request)return root.navigator.locks.request(key+":restore",{ifAvailable:true},lock=>{if(!lock)fail("別の画面でバックアップ・復元中です");return takeSnapshot()});
    return takeSnapshot();
  }
  async function values(p){
    return {rec:await sha(canonical(normalCompare(p.rec))),cycle:p.cycleLabel,nisshi:p.sources.nisshi==="ok"?revision(p.nisshi):null,tools:await sha(canonical(p.tools)),myhorepo:p.sources.myhorepo==="ok"?await sha(canonical(p.myhorepo)):null};
  }
  function descriptor(b){return {hash:b.hash,payloadSha256:b.header.payloadSha256,name:b.name,createdAt:b.header.createdAt,values:b.values,sources:b.payload.sources,counts:b.header.counts,gen:b.gen,after:{}}}
  function ask(b,via){return editMeta(m=>{m.asked={...descriptor(b),via}})}
  function handed(b,via){
    const a=descriptor(b);return setHanded(a,via);
  }
  function setHanded(a,via){return editMeta(m=>{
    const previous=m.handed||{values:{},sources:{}};
    if(previous.createdAt&&previous.createdAt>a.createdAt){if(m.asked?.hash===a.hash)delete m.asked;return}
    const old=m.asked?.hash===a.hash?m.asked:null;
    const after={...a.after,...old?.after};
    m.handed={...a,at:now(),via,values:{...previous.values},sources:{...previous.sources}};
    for(const k of scopes)if(["ok","absent"].includes(a.sources[k])){
      m.handed.values[k]=a.values[k];m.handed.sources[k]=a.sources[k];
      if(after[k]||m.dirty[k]>a.createdAt)m.dirty[k]=after[k]||m.dirty[k];else delete m.dirty[k];
    }else if(["rec","cycle","nisshi"].includes(k))m.dirty[k] ||= a.createdAt;
    if(old)delete m.asked;
  })}
  function answer(yes){const a=readMeta().asked;if(!a)return false;return yes?setHanded(a,"本人確認"):editMeta(m=>{if(m.asked)m.asked.via="端末内・未確定"})}
  function cancel(b){return editMeta(m=>{if(m.asked?.hash===b.hash)delete m.asked})}
  async function verify(file){
    const b=await unpack(file,opts);b.values=await values(b.payload);return b;
  }
  // 確認は「ファイルに入っている範囲」についてだけ言える。入っていない範囲がある時は全体の確認にしない。
  async function confirmFile(b,external=false){
    const current=await status(), before=readMeta(), lacks=missing(b.payload.sources),
      currentSame=scopes.filter(k=>!lacks.includes(k)).every(k=>current.values[k]===b.values[k]&&current.sources[k]===b.payload.sources[k]),
      waiting=before.asked?.hash===b.hash;
    if(external&&(waiting||currentSame||before.handed?.hash===b.hash))setHanded(waiting?before.asked:descriptor(b),"外部ファイルを本人選択");
    // 渡した記録を更新した後の状態で判定する（作った後に記録が増えていても、このファイルを渡したことは変わらない）
    const matched=readMeta().handed?.hash===b.hash, recent=matched||currentSame, slot=lacks.length?"confirmedPart":"confirmed";
    let saved=true;
    if(recent)saved=editMeta(x=>{const old=x[slot];if(!old||old.createdAt<=b.header.createdAt)x[slot]={...descriptor(b),at:now(),external:!!external||old?.hash===b.hash&&old.external===true}});
    return {currentSame,matched,waiting:waiting&&!external,recent,missing:lacks,saved};
  }
  async function status(){
    const m=readMeta(), at=now(), today=day(at);let rec=opts.memory(), recValue, cycle=null, localTools={},cycleStatus="failed",toolStatus="failed";
    try{
      const l=localRead();cycle=l.cycle;localTools=l.tools;cycleStatus=l.cycleStatus;toolStatus=l.toolStatus;
      const signature=l.rec;
      if(cache?.signature===signature)recValue=cache.value;
      else{recValue=await sha(canonical(normalCompare(rec)));cache={signature,value:recValue}}
    }catch(e){recValue=null}
    const d=await optional(diaryDB,Object.keys(diaryStores),diaryRows);
    const rd=revision(d.v), vals={rec:recValue,cycle,nisshi:rd,tools:await sha(canonical(localTools)),myhorepo:null};
    const my=await optional(myDB,["units"]);if(my.status==="ok")vals.myhorepo=await sha(canonical(my.v.units));
    const sources={rec:recValue===null?"failed":"ok",cycle:cycleStatus,nisshi:d.status,tools:toolStatus,myhorepo:my.status};
    const hd=m.handed, dirty={...m.dirty};let changed={}, remind=[];
    for(const k of scopes){
      changed[k]=sources[k]==="failed"||sources[k]==="changed"||(hd?hd.sources[k]!==sources[k]||hd.values[k]!==vals[k]:k==="rec"?!empty(rec):sources[k]==="ok");
      if(!["rec","cycle","nisshi"].includes(k))continue;
      if(!changed[k]){delete dirty[k];continue}
      if(!dirty[k]){
        if(!hd)dirty[k]=at;
        else if(k==="nisshi"&&sources.nisshi==="ok"&&!rd){dirty[k]=EPOCH}
        else if(k==="nisshi"&&rd){
          const old=hd?.createdAt||"0000", ts=[...d.v.plays,...d.v.days,...d.v.imports].map(x=>x.updatedAt||x.at).filter(x=>typeof x==="string"&&x>old&&day(x)<today).sort()[0];
          const dt=dateRevision(rd);dirty[k]=ts|| (dt&&dt<today?rd.slice(0,24):dt?at:EPOCH);
        }else dirty[k]=EPOCH;
      }
      if(!day(dirty[k])||day(dirty[k])<today)remind.push(k);
    }
    if(!same(m.dirty,dirty)||m.nisshiSeen?.revision!==rd)editMeta(x=>{if(same(x.dirty,m.dirty))x.dirty=dirty;x.nisshiSeen={revision:rd,at}});
    return {meta:readMeta(),values:vals,sources,changed,remind:m.snoozedDay===today?[]:remind,empty:empty(rec)};
  }
  function snooze(){return editMeta(m=>{m.snoozedDay=day(now())})}
  // The restore journal is part of the primary state. Do not trust a journal
  // whose shape or content differs from what was written, or whose rows changed.
  const replaceRaw=(expected,next)=>{if(raw()!==expected)fail("別の画面で記録が変更されました。復元を停止しました");storage.setItem(key,next);if(raw()!==next)fail("復元の保存を確認できません")};
  function marker(r=raw()){let d;try{d=JSON.parse(r||"null")}catch(e){return null}return d?.restore?{r,d,j:d.restore}:null}
  function checkJournal(m){
    if(!m||!object(m.j)||!["claimed","written","rollback"].includes(m.j.phase)||!shaOK(m.j.hash)||!shaOK(m.j.completedHash)||!Number.isSafeInteger(m.j.gen)||!Number.isSafeInteger(m.j.oldGen)||!Array.isArray(m.j.rows)||!unique(m.j.rows)||!m.j.rows.every(x=>shaOK(x.hash))||typeof m.j.old!=="string"||m.d.gen!==m.j.gen)fail("復元中の印を確認できません。元データを書き出してください");
    const start=disk(m.j.old);
    if(start.restore||start.outbox.put.length||start.outbox.del.length||!empty({...start,sessions:[]}))fail("復元開始時の状態が不明です");
    return m.j;
  }
  const bare=d=>{const {restore,...x}=d;return x};
  async function hashes(rows){return Promise.all(rows.map(async x=>({id:x.id,hash:await sha(canonical(x))})))}
  const sameRows=(a,b)=>same(byID(a),byID(b));
  async function verifyMarker(m){
    const j=checkJournal(m), v=await mainRead(m.r);
    const have=await hashes(v.rec.sessions), all=sameRows(have,j.rows), zero=!have.length;
    const expected=j.phase!=="written"?{...disk(j.old),gen:j.gen}:null;
    const bodyOK=j.phase!=="written"?same(bare(m.d),expected):await sha(canonical(bare(m.d)))===j.completedHash;
    if(raw()!==m.r||!bodyOK||!(j.phase==="written"?(all&&v.gen===j.gen):((zero&&v.gen===j.oldGen)||(all&&v.gen===j.gen)||(j.phase==="rollback"&&zero&&v.gen===j.gen))))fail("復元中に別の変更が見つかりました。削除せず停止します");
    return {j,v,all,zero};
  }
  // Atomic IDB condition + write; LS is a separate store, so all later writes
  // recheck the exact journal text. Any mismatch is a safe stop, not a merge.
  async function rowsWrite(expected,expectedGen,target,gen,expectedRaw){
    const db=await existing(dbName);if(!db)fail("保存先がありません");
    return new Promise((resolve,reject)=>{
      let tx,err=null;
      try{tx=db.transaction(["sessions","meta"],"readwrite");const ss=tx.objectStore("sessions"),ms=tx.objectStore("meta"),a=ss.getAll(),b=ms.get("gen");let complete=0;
        const step=()=>{if(++complete!==2)return;try{
          if(raw()!==expectedRaw||!sameRows(a.result,expected)||(b.result?.gen||0)!==expectedGen)fail("別画面の変更がありました。復元を停止しました");
          const ids=new Set(target.map(x=>x.id));for(const x of a.result)if(!ids.has(x.id))ss.delete(x.id);
          for(const x of target)ss.put(x);ms.put({key:"gen",gen});
        }catch(e){err=e;tx.abort()}};
        a.onsuccess=step;b.onsuccess=step;
      }catch(e){db.close();reject(e);return}
      tx.oncomplete=()=>{db.close();resolve()};tx.onabort=()=>{db.close();reject(err||tx.error||Error("保存できませんでした"))};tx.onerror=()=>{};
    });
  }
  function completed(b,j){return {...b.payload.rec,sessions:undefined,version:3,sessionsIn:"idb",outbox:{put:[],del:[]},gen:j.gen}}
  function completedBody(b,j){const x=completed(b,j);delete x.sessions;return x}
  async function locked(fn){
    if(running||!root.navigator?.locks?.request)fail("復元には対応ブラウザと1つの画面が必要です");
    return root.navigator.locks.request(key+":restore",{ifAvailable:true},async lock=>{
      if(!lock)fail("別の画面で復元しています");running=true;
      try{return await fn()}finally{running=false}
    });
  }
  // 確認画面に出した時点の端末の状態。本人が見て決めたのはこの内容なので、復元はこれと照合する。
  function preview(b){return {raw:raw(),cycle:storage.getItem(cycleKey),tools:Object.keys(b.payload.tools).filter(k=>storage.getItem(toolKey(k))!==null)}}
  async function prepareRestore(b,seen){
    // Caller must have obtained an affirmative confirmation and closed other tabs.
    if(!object(seen)||typeof seen.raw!=="string"||!(seen.cycle===null||typeof seen.cycle==="string")||!Array.isArray(seen.tools))fail("復元の確認画面をもう一度開いてください");
    return locked(async()=>{
      await opts.gate({restore:true});
      const original=raw();
      if(original!==seen.raw)fail("確認画面を出した後に、端末の設定や記録が変わりました。もう一度ファイルを選んで確認してください");
      const v=await mainRead(original);
      if(v.d.restore||v.d.outbox.put.length||v.d.outbox.del.length||!empty(v.rec))fail("この端末には記録があるため、戻せません");
      const gen=Math.max(v.d.gen||0,v.gen)+1000;
      if(!Number.isSafeInteger(gen))fail("保存世代が不正です");
      const j={phase:"claimed",hash:b.hash,old:original,oldGen:v.gen,gen,at:now(),rows:await hashes(b.payload.rec.sessions)};
      j.completedHash=await sha(canonical(completedBody(b,j)));
      j.cycleBefore=seen.cycle;j.toolsBefore=seen.tools;
      const claim=JSON.stringify({...v.d,gen,restore:j});
      if(opts.missedSave?.())fail("復元の準備中に記録の変更がありました。復元していません");
      replaceRaw(original,claim);
      return continueRestore(b,marker());
    });
  }
  async function continueRestore(b,m){
    const st=await verifyMarker(m);
    if(st.j.hash!==b.hash)fail("復元を始めた時と同じファイルを選んでください");
    const j=st.j;
    if(j.phase==="rollback")fail("元に戻す操作を続けてください");
    if(j.phase==="written")return finishCore(m,b);
    if(!st.all||st.v.gen!==j.gen)await rowsWrite(st.v.rec.sessions,st.v.gen,b.payload.rec.sessions,j.gen,m.r);
    const verified=await verifyMarker(m);
    if(!verified.all||verified.v.gen!==j.gen)fail("台を読み戻せません");
    const body=completedBody(b,j);
    if(await sha(canonical(body))!==j.completedHash)fail("復元する本体が一致しません");
    const written=JSON.stringify({...body,restore:{...j,phase:"written"}});
    replaceRaw(m.r,written);return finishCore(marker(),b);
  }
  async function finishCore(m,b){
    const st=await verifyMarker(m);
    if(st.j.phase!=="written"||!st.all||st.v.gen!==st.j.gen)fail("本体を読み戻せません");
    const j=st.j;
    // Persist a separate resume pointer BEFORE removing journal. No existing
    // extra keys are changed yet. If journal state is uncertain, don't clear it.
    const saved=editMeta(x=>{x.extras={hash:j.hash,cycleBefore:j.cycleBefore??null,toolsBefore:j.toolsBefore||[],remaining:true,result:{}};x.restoredBoot=j.gen;if(b){x.restored={hash:b.hash,createdAt:b.header.createdAt}}});
    if(!saved)fail("復元後の確認情報を保存できません。容量を確認してください");
    replaceRaw(m.r,JSON.stringify(bare(m.d)));
    if(b){try{return extrasRun(b)}catch(e){return {core:true,extrasPending:true,error:e.message}}}
    return {core:true,extrasPending:true};
  }
  async function resume(b){return locked(()=>continueRestore(b,marker()))}
  async function finishWritten(){return locked(()=>finishCore(marker(),null))}
  async function rollback(){return locked(async()=>{
    let m=marker(), st=await verifyMarker(m);
    if(!["claimed","rollback"].includes(st.j.phase))fail("変更が混在したため、元に戻せません");
    if(!st.zero&&!st.all)fail("変更が混在したため、元に戻せません");
    if(st.j.phase==="claimed"){replaceRaw(m.r,JSON.stringify({...m.d,restore:{...st.j,phase:"rollback"}}));m=marker();st=await verifyMarker(m)}
    if(!st.zero||st.v.gen!==st.j.gen)await rowsWrite(st.v.rec.sessions,st.v.gen,[],st.j.gen,m.r);
    const v=await mainRead(m.r);
    if(v.rec.sessions.length||v.gen!==st.j.gen)fail("別画面の変更がありました");
    const original=disk(st.j.old);replaceRaw(m.r,JSON.stringify({...original,gen:st.j.gen}));return true;
  })}
  // 付属データ（周期ラベルと他ツールの控え）を1項目ずつ戻す。
  // 書く前に「これから書く」を保存して読み戻す。保存できなければ、その項目もその先も書かない。
  // decide：書けたか分からない項目について本人が選んだ答え（"restore"＝ファイルの内容で戻す／"keep"＝今のまま）。無ければ触らない。
  function extrasRun(b,decide){
    const pending=readMeta().extras;
    if(pending?.hash!==b.hash)fail("本体を戻した時と同じファイルを選んでください");
    if(!pending.remaining)fail("付属データの復元は終わっています");
    const done=pending.result, has=k=>Object.hasOwn(done,k);
    const note=(k,v)=>{done[k]=v;return editMeta(m=>{if(m.extras?.hash===b.hash)m.extras.result[k]=v})&&readMeta().extras?.result[k]===v};
    const items=[];
    if(b.payload.sources.cycle==="ok")items.push(["cycle",cycleKey,b.payload.cycleLabel]);
    for(const [k,v] of Object.entries(b.payload.tools)){if(!allowed(k))fail("対象外キー");items.push([k,toolKey(k),v])}
    let stopped=false;
    for(const [k,dest,v] of items){
      if(has(k)&&SETTLED.includes(done[k]))continue;
      const unsure=has(k)&&done[k]===UNSURE;
      let result;
      try{
        if(unsure&&storage.getItem(dest)===v)result="一致";
        else if(unsure&&!decide)continue;
        else if(unsure&&decide==="keep")result="端末を保持";
      }catch(e){continue}
      if(!result){
        const old=has(k)?done[k]:null;
        if(!note(k,UNSURE)){if(old===null)delete done[k];else done[k]=old;stopped=true;break}
        try{
          const current=storage.getItem(dest);
          if(current===v)result="一致";
          else if(k==="cycle"?current!==pending.cycleBefore:pending.toolsBefore.includes(k)&&current===null)result="変更あり・端末を保持";
          else if(k!=="cycle"&&current!==null)result="端末を保持";
          else{
            try{storage.setItem(dest,v);result=storage.getItem(dest)===v?"復元":UNSURE}
            catch(e){result=storage.getItem(dest)===current?"未復元":UNSURE}
          }
        }catch(e){result=UNSURE}
      }
      // 結果を記録できなければ、端末には「戻せたか不明」が残る。先へは進まない。
      if(!note(k,result)){done[k]=UNSURE;stopped=true;break}
    }
    const result=Object.fromEntries(items.map(([k])=>[k,has(k)?done[k]:"未着手"])), unknown=items.map(([k])=>k).filter(k=>result[k]===UNSURE);
    const remaining=stopped||Object.values(result).some(x=>!SETTLED.includes(x));
    const noted=editMeta(m=>{if(m.extras?.hash!==b.hash)return;m.extras.remaining=remaining;m.restored={hash:b.hash,createdAt:b.header.createdAt,result}});
    return {core:true,extrasPending:remaining||!noted,stopped:stopped||!noted,unknown,result,diary:b.payload.nisshi,myhorepo:b.payload.myhorepo};
  }
  async function extras(b,decide){
    if(!root.navigator?.locks?.request)fail("復元には対応ブラウザが必要です");
    return root.navigator.locks.request(key+":restore",{ifAvailable:true},lock=>{if(!lock)fail("別の画面でバックアップ・復元中です");return extrasRun(b,decide)});
  }
  async function emergency(){
    const l=raw(), rows=await readStores(dbName,["sessions","meta"]).catch(()=>null);
    return JSON.stringify({localStorage:l,db:rows},null,2);
  }
  return {snapshot,preview,verify,status,mark,ask,handed,answer,cancel,confirmFile,snooze,meta:readMeta,isRestoring,marker,prepareRestore,resume,finishWritten,rollback,extras,emergency,empty,requestPersist:()=>!readMeta().persistAsked&&editMeta(m=>{m.persistAsked=true}),notePersist:v=>editMeta(m=>{m.persist=v}),consumeRestoredBoot:()=>{const m=readMeta();if(m.restoredBoot===undefined)return false;editMeta(x=>{delete x.restoredBoot});return true},abandonExtras:()=>editMeta(m=>{if(m.extras)m.extras.remaining=false})};
}
root.RecBackup={create,notes,allowed,excluded,pack,unpack,counts,normalCompare,canonical,sha,day,dateRevision,empty,missing,validatePayload,UI,VERSION};
})(globalThis);
