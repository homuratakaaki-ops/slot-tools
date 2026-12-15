window.check218=async({b,old,local,actions,token})=>{
const assert=v=>{if(!v)throw Error('invalid')}
assert.equal=(x,y)=>assert(x===y)
assert.deepEqual=(x,y)=>assert(JSON.stringify(x)===JSON.stringify(y))
const digest=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(x)))),v=>v.toString(16).padStart(2,'0')).join('')
const stamps=new Map(),H=([sid,e])=>{const v=stamps.get(JSON.stringify([sid,e.id]));assert(v);return v}
const source=await digest(old),input=await digest(local)
const fields=['text','tags','note','uncertain']
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
function ensure(x,s){if(!x)throw Error(s)}
function map(list){
 const out=new Map()
 for(const r of list){ensure(typeof r.id==='string'&&r.id.trim()&&!out.has(r.id),'id');out.set(r.id,r)}
 return out
}
const stamp=(s,e)=>({session:s.id,id:e.id,digest:H([s.id,e])})
function remove(doc,i,j){
 const t=doc.sessions[i],e=t.events[j]
 doc.sync117.deleted.push(stamp(t,e));t.events.splice(j,1)
}
function merge(base,incoming,local){
 const {base:root}=base.sync117
 ensure(root&&[incoming,local].every(d=>d.sync117.base===root),'base')
 const out=structuredClone(local),audit=[],aa=map(incoming.sessions),bb=map(out.sessions)
 for(const s of base.sessions){
 const a=aa.get(s.id),b=bb.get(s.id)
 ensure(a&&b&&a.startAt===s.startAt&&b.startAt===s.startAt,'session')
 const before=map(s.events),left=map(a.events),right=map(b.events),drops=new Set()
 const refs=new Set([s,a,b].flatMap(t=>t.events.map(e=>e.fixOf)))
 const prior=t=>t.events.filter(e=>before.has(e.id)).map(e=>e.id)
 for(const [t,m] of [[a,left],[b,right]])ensure(eq(prior(t),s.events.filter(e=>m.has(e.id)).map(e=>e.id)),'order')
 for(const [id,e] of before){
 const x=left.get(id),y=right.get(id)
 const log=(result,extra=[])=>audit.push({sid:s.id,id,result,extra})
 if(eq(e,x)&&eq(e,y))continue
 const valid=(d,v)=>{const evidence=d.sync117.deleted.filter(z=>z.session===s.id&&z.id===id);return v?evidence.length===0:evidence.length===1&&eq(evidence[0],stamp(s,e))}
 if(!valid(incoming,x)||!valid(local,y)){log('unproven');continue}
 if(e.type!=='memo'||refs.has(id)||[e,x,y].some(r=>r&&(r.tk||r.fixOf||r.edId||r.acId))){log('linked');continue}
 if(eq(x,y)){log('same');continue}
 if(eq(e,x)){log('local');continue}
 if(!x||!y){
 if(!x&&eq(y,e)){drops.add(id);out.sync117.deleted.push(stamp(s,e));log('delete')}
 else log('conflict')
 continue
 }
 const rest=r=>Object.fromEntries(Object.entries(r).filter(([k])=>!fields.includes(k)&&k!=='edited'))
 if(!eq(rest(e),rest(x))||!eq(rest(e),rest(y))){log('structural');continue}
 const diff=fields.filter(k=>!eq(e[k],x[k])&&!eq(x[k],y[k]))
 const conflict=diff.filter(k=>!eq(e[k],y[k]))
 if(conflict.length){log('conflict',conflict);continue}
 for(const k of diff)if(Object.hasOwn(x,k))y[k]=structuredClone(x[k]);else delete y[k]
 if(diff.length)y.edited=true
 log('combine',diff)
 }
 for(const [id] of left)if(!before.has(id))audit.push({sid:s.id,id,result:'addition-review'})
 b.events=b.events.filter(e=>!drops.has(e.id))
 }
 out.sync117.rev++
 return {out,audit,token:root}
}
const key=(s,id)=>JSON.stringify([s.id,id]),clone=structuredClone
function prepare(b,a,l){
 const idx=new Map(),base=map(b.sessions)
 for(const s of b.sessions)for(const e of s.events)idx.set(key(s,e.id),[s,e])
 for(const d of [a,l]){
 const sessions=map(d.sessions),seen=new Set()
 assert.equal(base.size,sessions.size)
 for(const v of d.sync117.deleted){
 const k=key({id:v.session},v.id)
 assert(idx.has(k)&&!seen.has(k));seen.add(k)
 const [s,e]=idx.get(k)
 assert.equal(v.digest,H([s.id,e]))
 assert(!sessions.get(s.id).events.some(x=>x.id===e.id))
 }
 }
 const {out,audit,token}=merge(b,a,l),old=map(a.sessions),local=map(l.sessions),queue=[]
 for(const r of audit){
 if(['same','local','delete','combine'].includes(r.result))continue
 assert.equal(r.result,'conflict')
 const k=key({id:r.sid},r.id),[s,e]=idx.get(k)
 const find=src=>src.get(s.id).events.find(x=>x.id===e.id)
 const x=find(old),y=find(local)
 assert(!!x!==!!y)
 const edit=x||y
 assert.equal(edit.type,'memo');assert.equal(edit.at,e.at)
 const fixed=v=>Object.fromEntries(Object.entries(v).filter(([f])=>!['edited','text','note','tags','uncertain'].includes(f)))
 assert.deepEqual(fixed(edit),fixed(e))
 queue.push({k,sid:s.id,id:e.id,deletedBy:x?'local':'old',edit:clone(edit),stamp:{session:s.id,id:e.id,digest:H([s.id,e])}})
 }
 return {token,queue,out}
}
function resolve(b,a,l,plan,actions){

 const p=prepare(b,a,l);assert.deepEqual(p.queue,plan.queue);assert(actions.length===p.queue.length)
 const m=new Map(p.queue.map(r=>[r.k,r])),selected=new Map()
 for(const [k,op] of actions){assert(m.has(k)&&!selected.has(k)&&['keep','delete'].includes(op));selected.set(k,op)}
 const sessions=map(p.out.sessions),stamps=new Map(p.out.sync117.deleted.map(x=>[key({id:x.session},x.id),x]))
 const by=map(b.sessions),groups=new Map()
 for(const [k,op] of selected){
 const r=m.get(k)
 if(!groups.has(r.sid))groups.set(r.sid,map(sessions.get(r.sid).events))
 const events=groups.get(r.sid)
 if(op==='keep'){events.set(r.id,r.edit);stamps.delete(k)}
 else{events.delete(r.id);stamps.set(k,r.stamp)}
 }
 for(const [sid,events] of groups){
 const s=sessions.get(sid),ordered=by.get(sid).events.map(e=>events.get(e.id)).filter(Boolean)
 assert.equal(ordered.length,events.size)
 s.events=ordered
 }
 p.out.sync117.deleted=[...stamps.values()]
 p.out.sync117.pendingDelete=p.queue.filter(r=>!selected.has(r.k))
 return p.out
}
const copy=structuredClone
function make(b,old,local){
 const stripped=copy(local),extras=[]
 for(let i=0;i<b.sessions.length;i++){
 const s=stripped.sessions[i],base=b.sessions[i]
 assert.equal(s.id,base.id)
 const ids=new Set(base.events.map(e=>e.id))
 const tail=s.events.findIndex(e=>!ids.has(e.id))
 const rows=tail<0?[]:s.events.splice(tail)
 for(const e of rows){
 assert(e.id&&e.type==='memo'&&!ids.has(e.id)&&!e.fixOf&&!e.acId&&!e.tk&&!e.edId)
 assert(!old.sessions[i].events.some(x=>x.id===e.id))
 ids.add(e.id)
 }
 extras.push(rows)
 }
 const plan=prepare(b,old,stripped)
 plan.out=null
 const items=plan.queue.map((x,i)=>{
 const row=b.sessions.find(s=>s.id===x.sid),base=row.events.find(e=>e.id===x.id)
 return {...x,base,label:row.machine+' '+row.startAt+' '+base.text,i:i+1,fields:['text','note','tags','uncertain'].filter(f=>JSON.stringify(base[f])!==JSON.stringify(x.edit[f]))}
 })
 const meta={items,token,source,input}
 Object.defineProperties(meta,{
 packBackup:{value:async(snapshot,actions,created,key)=>{
   assert(snapshot.digest===input&&snapshot.str===JSON.stringify(local))
   assert(await digest([b,old,local])===token)
   const valid=new Set(items.map(row=>row.k))
   for(const pair of actions)assert(Array.isArray(pair)&&pair.length===2&&valid.delete(pair[0])&&['keep','delete'].includes(pair[1]))
   return keys198.pack({b,old,local:snapshot.str,actions,created,token},key)
 }},
 run:{value:async(id,actions)=>{
 assert(id===token&&await digest([b,old,local])===token)
 assert(actions.every(x=>Array.isArray(x)&&x.length===2))
 const result=resolve(b,old,stripped,plan,actions)
 assert(!result.sync117.pendingDelete.length)
 result.sessions.forEach((s,i)=>s.events.push(...extras[i]))
 return result
 }},
 rebuild:{value:async(str,id)=>{
 assert(id===token&&await digest([b,old,local])===token)
 const fresh=JSON.parse(str)
 const next=await check218({b,old,local:fresh,actions:[],token:await digest([b,old,fresh])})
 return next.meta
 }}
 })
 return meta
}

const sessions=map(b.sessions),todo=new Map()
for(const doc of [old,local]){
 assert(Array.isArray(doc.sync117.deleted))
 for(const d of doc.sync117.deleted){
 const e=sessions.get(d.session)?.events.find(e=>e.id===d.id)
 assert(e);todo.set(JSON.stringify([d.session,d.id]),[d.session,e])
 }
}
const pairs=[...todo]
for(let i=0;i<pairs.length;i+=64)await Promise.all(pairs.slice(i,i+64).map(async([k,v])=>stamps.set(k,await digest(v))))
const meta=make(b,old,local),keys=new Set(meta.items.map(r=>r.k))
const evidence=[]
for(let i=0;i<meta.items.length;i+=64)evidence.push(...await Promise.all(meta.items.slice(i,i+64).map(async r=>[r.k,await digest([r.base,r.edit,r.deletedBy,r.stamp])])))
Object.defineProperty(meta,'evidence',{value:evidence})
assert(actions.length<=keys.size)
for(const pair of actions)assert(Array.isArray(pair)&&pair.length===2&&keys.delete(pair[0])&&['keep','delete'].includes(pair[1]))
return {meta,local,actions,token}
}

;
(()=>{
const text=new TextEncoder(),head=text.encode('R107/TRIAL186/GZIP\n'),subtle=crypto.subtle,limit=48*1024*1024
const check=b=>{if(!b)throw Error('確認できません')}
const bytes=b=>new Uint8Array(b)
const b64=b=>btoa(String.fromCharCode(...b)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
const checksum=async b=>b64(bytes(await subtle.digest('SHA-256',b)).slice(0,6))
const key=async b=>subtle.importKey('raw',b,'AES-GCM',false,['encrypt','decrypt'])
let local
async function create(){
 const raw=crypto.getRandomValues(new Uint8Array(32))
 const code='R107.'+b64(raw)+'.'+await checksum(raw)
 const k=await key(raw);raw.fill(0)
 return {code,k}
}
async function parse(s){
 const parts=s.trim().split('.')
 check(parts.length===3&&parts[0]==='R107'&&/^[A-Za-z0-9_-]{43}$/.test(parts[1]))
 const raw=Uint8Array.from(atob(parts[1].replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
 try{check(raw.length===32&&b64(raw)===parts[1]&&await checksum(raw)===parts[2]);return await key(raw)}finally{raw.fill(0)}
}
async function unzip(z){
 const reader=new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip')).getReader()
 let n=0;const parts=[],decoder=new TextDecoder('utf-8',{fatal:true})
 try{
 for(;;){const {done,value}=await reader.read();if(done)break;n+=value.length;check(n<=limit);parts.push(decoder.decode(value,{stream:true}))}
 parts.push(decoder.decode())
 return JSON.parse(parts.join(''))
 }catch(e){await reader.cancel().catch(()=>{});throw e}
}
async function pack(doc,k){
 const {local,actions,token,created}=doc
 async function* fields(){
 yield '{"b":'
 for(const field of ['b','old']){
 if(field==='old')yield ',"old":'
 // Serialize one authenticated input at a time. The account data stays in this browser.
 const str=JSON.stringify(doc[field])
 check(str&&str.length<=limit)
 for(let i=0;i<str.length;i+=131072)yield str.slice(i,i+131072)
 }
 yield ',"local":'
 for(let i=0;i<local.length;i+=131072)yield local.slice(i,i+131072)
 yield ',"actions":'+JSON.stringify(actions)+',"token":'+JSON.stringify(token)+',"created":'+created+'}'
 }
 const it=fields()
 let n=0
 const stream=new ReadableStream({async pull(c){const r=await it.next();if(r.done)c.close();else c.enqueue(r.value)},cancel(){return it.return()}})
 const bound=new TransformStream({transform(u,c){n+=u.byteLength;check(n<=limit);c.enqueue(u)}})
 const gz=await new Response(stream.pipeThrough(new TextEncoderStream()).pipeThrough(bound).pipeThrough(new CompressionStream('gzip'))).arrayBuffer()
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const body=await subtle.encrypt({name:'AES-GCM',iv,additionalData:head},k,gz)
 return new Blob([head,iv,body])
}
async function unpack(file,k){
 check(file.size<=limit+65536&&file.size>head.length+28)
 const buf=bytes(await file.arrayBuffer())
 check(head.every((n,i)=>buf[i]===n))
 const raw=await subtle.decrypt({name:'AES-GCM',iv:buf.slice(head.length,head.length+12),additionalData:head},k,buf.subarray(head.length+12))
 const x=await unzip(raw)
 check(x.b&&x.old&&x.local&&Array.isArray(x.actions)&&x.token)
 const h=bytes(await subtle.digest('SHA-256',text.encode(JSON.stringify([x.b,x.old,x.local]))))
 check(Array.from(h,v=>v.toString(16).padStart(2,'0')).join('')===x.token)
 return x
}
window.keys198={create,parse,pack,unpack,maxFileBytes:limit+65536}
})()

;
window.restoreB276=async function restoreB276(pass){
const check=v=>{if(!v)throw Error("復元の照合不一致")};
const hash=async v=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(JSON.stringify(v)))),n=>n.toString(16).padStart(2,"0")).join("");
const count=d=>d.sessions.reduce((n,s)=>n+s.events.length,0);
 const b={sessions:[],sync117:{base:'trial272',rev:0,deleted:[]}}
 let n=0
 for(let i=0;i<535;i++){
  const s={id:'s'+i,machine:'架空台'+i,startAt:'2026-12-15T00:00:00.000Z',events:[]}
  b.sessions.push(s)
  for(let j=0;j<28+(i<320?1:0);j++)s.events.push({id:'m'+n++,at:s.startAt,type:'memo',text:'架空メモ'+i+'-'+j})
 }
 check(n===15300)
 const local=structuredClone(b),old=structuredClone(b),expected=structuredClone(b.sessions)
 for(let i=0;i<534;i++){
  const s=b.sessions[i]
  const proofs=await Promise.all(s.events.slice(0,4).map(e=>hash([s.id,e])))
  for(let j=3;j>=0;j--){
    const [del,edit]=j%2?[local,old]:[old,local]
    const e=s.events[j]
    del.sync117.deleted.push({session:s.id,id:e.id,digest:proofs[j]})
    del.sessions[i].events.splice(j,1)
    const modified=edit.sessions[i].events[j]
    modified.note='試験追記'+i+'-'+j;modified.edited=true
    if(i*4+j<111)expected[i].events[j]=structuredClone(modified)
    else expected[i].events.splice(j,1)
  }
 }
 const token=await hash([b,old,local]),{meta}=await check218({b,old,local,actions:[],token})
 check(meta.items.length===2136)
 await pass('2,136件を照合')
 const actions=meta.items.slice(0,111).map(r=>[r.k,'keep'])
 const k=await keys198.create(),blob=await meta.packBackup({digest:meta.input,str:JSON.stringify(local)},actions,Date.now(),k.k)
 const decoded=await keys198.unpack(blob,await keys198.parse(k.code))
 check(decoded.token===token&&JSON.stringify(decoded.actions)===JSON.stringify(actions))
 await pass('111件が一致')
 const raw=new Uint8Array(await blob.arrayBuffer());raw[raw.length-1]^=1
 let rejected=false
 try{await keys198.unpack(new Blob([raw]),k.k)}catch(e){rejected=e.name==='OperationError'}
 check(rejected)
 await pass('破損を検出')
 const restored=(await check218(decoded)).meta
 const output=await restored.run(token,[...decoded.actions,...restored.items.slice(111).map(r=>[r.k,'delete'])])
 check(count(output)===13275&&output.sync117.deleted.length===2025&&await hash(output.sessions)===await hash(expected)&&await hash([b,old,local])===token)
 await pass('全行・順番一致');return JSON.stringify(output)
}
