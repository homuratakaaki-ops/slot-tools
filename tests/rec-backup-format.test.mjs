import test from "node:test";
import assert from "node:assert/strict";
import "../js/rec-backup.js";
const B=globalThis.RecBackup;
const validSessionShape=x=>x&&typeof x.id==="string"&&typeof x.machine==="string"&&Array.isArray(x.events)&&Number.isFinite(Date.parse(x.startAt))&&x.events.every(e=>Number.isFinite(Date.parse(e.at)));
const opts={validState:x=>x&&Array.isArray(x.sessions)&&(!x.cur||typeof x.cur==="object"),validSessionShape,knownMachine:x=>x==="generic"};
const at="2026-12-30T14:59:59.000Z";
function make(n=3,chars=2){return {rec:{sessions:Array.from({length:n},(_,i)=>({id:"f"+i,machine:"架空機種",machineId:"generic",startAt:at,endAt:at,events:[{at,text:"a".repeat(chars)}]})),cur:{id:"cur",machine:"架空",machineId:"generic",startAt:at,events:[{at,text:"途中"}],_steps:[{g:1}]},entries:[],stores:[],ledger:{ver:1,events:[{type:"test",status:"cancelled"}],quarantine:[{unknown:3}]},settings:{lend:46,tagList:["a","b"],unknown:{x:"keep"}}},cycleLabel:"through",nisshi:null,tools:{"slot-tools-rec-kit":"試験"},myhorepo:null,sources:{rec:"ok",cycle:"ok",nisshi:"absent",tools:"ok",myhorepo:"absent"},toolsInfo:{included:1,failedKeys:[],unknownCount:0},unknownMachines:[]}}
const file=(text,name="test.txt")=>new File([text],name,{type:"text/plain"});
async function tamper(b,change){const [h,p]=b.content.split("\n").map(JSON.parse);change(h,p);const s=JSON.stringify(p);h.payloadBytes=new TextEncoder().encode(s).length;h.payloadSha256=await B.sha(s);return file(JSON.stringify(h)+"\n"+s)}
test("pack, verify, UTF-8 bytes, count and exact original body",async()=>{
 const p=make(),b=await B.pack(p,opts,at);assert.equal(b.header.createdAtJst,"2026-12-30T23:59:59+09:00");assert.equal(b.header.counts.ended,3);assert.equal(b.header.counts.running,1);assert.equal(b.header.counts.events,4);assert.equal(b.name,"jissen-full-20261230-235959-3dai.txt");const r=await B.unpack(file(b.content),opts);assert.deepEqual(r.payload,p);assert.equal(r.hash,b.hash)
});
test("reject recomputed invalid files, not merely hash mismatch",async()=>{
 const b=await B.pack(make(),opts,at);
 for(const change of [
   (_,p)=>{p.tools["slot-tools-rec-sync:token"]="x"},(_,p)=>{p.tools["unknown-private"]="x"},
   (_,p)=>{p.tools["slot-tools-rec-kit"]=42},(_,p)=>{p.rec.sessions.push(p.rec.sessions[0])},
   (_,p)=>{p.rec.cur.id=p.rec.sessions[0].id},(_,p)=>{p.rec.settings=JSON.parse('{"__proto__":{}}')},
   (_,p)=>{p.rec.cur.events=null},(_,p)=>{delete p.sources.nisshi},(_,p)=>{p.cycleLabel="bad"},
   (_,p)=>{p.rec.sessions[0].machineId="missing"},(h)=>{h.ver=999},(h)=>{h.counts.ended=9},(h,p)=>{p.sources.rec="failed"},
   (_,p)=>{delete p.toolsInfo},(_,p)=>{p.toolsInfo.included=2},(_,p)=>{p.toolsInfo.unknownCount=-1},(_,p)=>{p.toolsInfo.failedKeys=["secret-token"]},(_,p)=>{p.toolsInfo.unknownKeys=["x"]},(h)=>{h.toolsInfo.unknownCount=5}
 ])await assert.rejects(B.unpack(await tamper(b,change),opts));
 for(const bad of [b.content+"\n",b.content.slice(0,-1),"\uFEFF"+b.content,b.content.replace("架空","改変")])await assert.rejects(B.unpack(file(bad),opts));
});
test("unknown supported fields / machine declared, duplicate non-session IDs preserved",async()=>{
 const p=make();p.rec.sessions[0].machineId="future";p.unknownMachines=["future"];p.rec.sessions[0].unknownField={e:1};p.rec.entries=[{id:"a"},{id:"a"}];p.rec.stores=[{id:"s"},{id:"s"}];delete p.rec.sessions[0].endAt;
 const b=await B.pack(p,opts,at);assert.deepEqual((await B.unpack(file(b.content),opts)).payload,p);
});
test("normal comparison ignores row and object ordering and unedited auto deposits only",()=>{
 const p=make().rec, q=structuredClone(p);q.sessions.reverse();q.entries.reverse();q.ledger.events.push({type:"autoDeposit",status:"active",edits:[]});
 assert.equal(B.canonical(B.normalCompare(p)),B.canonical(B.normalCompare(q)));
 q.ledger.events.at(-1).edits.push({at});assert.notEqual(B.canonical(B.normalCompare(p)),B.canonical(B.normalCompare(q)));
 q.ledger.events.pop();q.settings.tagList.reverse();assert.notEqual(B.canonical(B.normalCompare(p)),B.canonical(B.normalCompare(q)));
 assert.equal(B.day(at),"2026-12-30");assert.equal(B.day("2026-12-30T15:00:00.000Z"),"2026-12-31");
});
test("540 records, above 7.2MB and 14.4MB, intact",async()=>{
 for(const chars of [14000,28000]){const start=performance.now(),p=make(540,chars),b=await B.pack(p,opts,at);assert.ok(b.header.payloadBytes>=chars*540);const r=await B.unpack(file(b.content),opts);assert.deepEqual(r.payload,p);console.log("size",b.header.payloadBytes,"bytes; pack+verify",Math.round(performance.now()-start),"ms")}
});
test("explicit allowed keys and exclusions",()=>{
 for(const k of ["slot-tools-rec-kit","slot-tools-rec-broken","nerai_record_v1","juggler-record:xxx","abc-checker-v4-rec-bak","banchobd-checker-v4-review-bak"])assert.equal(B.allowed(k),true,k);
 for(const k of ["slot-tools-rec","slot-tools-rec:backup","slot-tools-rec-sync-token","r107xx","x-test-checker-v1","myhorepo:auth","evil","banchobd-checker-v3-review"])assert.equal(B.allowed(k),false,k)
});
