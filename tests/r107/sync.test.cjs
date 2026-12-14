const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {match,block,compare,nonce,counts,sha,REC,RCV,mount}=require('../../tools/rec/sync.js');
const demo=require('./demo.cjs');
const src=fs.readFileSync('tools/rec/index.html','utf8');
const build=src.match(/function buildExport.*$/m)[0];
const S={sessions:demo(),cur:null,settings:{tagList:['架空'],areaOrder:['店']},stores:[],entries:[],ledger:{events:[]}};
const ctx={S,KEY:'slot-tools-rec',nowISO:()=>new Date(0).toISOString()};
test('既存の一括保存と同じ文字列',async()=>{
 const expr='{sessions:S.sessions,cur:S.cur||null,entries:S.entries,stores:S.stores,ledger:S.ledger,storageKey:KEY,tagList:S.settings.tagList,...(Object.hasOwn(S.settings,"areaOrder")?{areaOrder:S.settings.areaOrder}:{}),exportedAt:nowISO()}';
 assert.match(src,/dlJson\(buildExport\(\),/);
 const a=vm.runInNewContext(build+';buildExport(S)',ctx),b=vm.runInNewContext('('+expr+')',ctx);
 assert.equal(JSON.stringify(a,null,2),JSON.stringify(b,null,2));
 assert.deepEqual(counts(a),[534,0,15299,0,0]);assert.equal(counts({...a,cur:{events:[]}})[1],1);
 const buf=Buffer.from(JSON.stringify(a,null,2));console.log('bytes',buf.length);assert.equal((await sha(buf)).length,64)
});
const safe={ok:true,disk:1,gen:1};
for(const k of ['start','broken','stale','missing','ok','flush','put','del','disk'])test('送信停止 '+k,()=>assert(block({...safe,[k]:k==='ok'?false:2})));
test('稼働中は許可',()=>assert.equal(block({...safe,cur:true}),''));
test('受け渡し両側で相手・合図を検査',()=>{
 for(const origin of [REC,RCV]){
 const source={},n=nonce(),r=nonce(),e={source,origin,data:{type:'data',v:1,nonce:n,rnonce:r}},ok=x=>match(x,origin,source,'data',n,r);
 assert(ok(e));for(const diff of [{origin:origin+'.invalid'},{source:{}},{source:null},...['nonce','rnonce','v','type'].map(k=>({data:{...e.data,[k]:nonce()}}))])assert(!ok({...e,...diff}))
 }
});
test('台の欠落・半分未満・空・重複',()=>{
 const prev=S.sessions.slice(0,4);
 assert.deepEqual(compare({sessions:prev.slice(1)},prev),[prev[0]]);
 for(const sessions of [[],prev.slice(0,1),[prev[0],prev[0]]])assert.throws(()=>compare({sessions},prev))
});
test('二重押しと偽の完了・受信合図の再利用を拒否',async()=>{
 const elements={},writes=[],sent=[];let handler,opens=0,checks=0;
 const w={postMessage:m=>sent.push(m)};
 const env={location:{origin:REC},document:{getElementById:k=>elements[k]??={}},localStorage:{getItem:k=>k.endsWith('OptIn')?'on':writes.find(v=>v[0]===k)?.[1],setItem:(...a)=>writes.push(a),removeItem(){}},window:{open:()=>{opens++;return w}},addEventListener:(t,f)=>handler=f,removeEventListener:()=>{},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},crypto,TextEncoder};
 vm.runInNewContext(fs.readFileSync('tools/rec/sync.js','utf8')+';this.api=RecSync',env);
 env.api.mount({generation:()=>1,key:ctx.KEY,get:()=>{checks++;return {...S,storageKey:ctx.KEY}},guard:()=>''});
 await Promise.all([elements.aGo.onclick(),elements.aGo.onclick()]);assert.equal(checks,1);
 elements.aSend.onclick();elements.aSend.onclick();assert.equal(opens,1);
 const msg=(type,extra={})=>handler({origin:RCV,source:w,data:{v:1,type,...extra}});
 msg('ready');const ns={nonce:sent[0].nonce,rnonce:nonce(),missing:[],sha256:sent[0].sha256};msg('accept',ns);msg('accept',ns);assert.equal(sent.length,2);
 const stage=stage=>msg('stage',{...ns,stage});stage('analysis-done');assert.equal(writes.length,1);
 stage('original-verified');assert.equal(writes.length,1);stage('analysis-done');assert.equal(writes.length,2)
});
test('稼働中の継続と終了は欠落扱いしない',()=>{
 const prev=S.sessions.slice(0,4),cur=S.sessions[4];
 assert.deepEqual(compare({sessions:prev,cur},prev,cur),[]);
 assert.deepEqual(compare({sessions:[...prev,cur],cur:null},prev,cur),[]);
 assert.deepEqual(compare({sessions:prev,cur:S.sessions[5]},prev,cur),[cur]);
});
test('前回・今回とも終了台と稼働中をまたぐ重複と不正IDを拒否',()=>{
 const prev=S.sessions.slice(0,4);
 for(const cur of [prev[0],{}, {id:' '}, {id:2}]){
  assert.throws(()=>compare({sessions:prev,cur},prev));
  assert.throws(()=>compare({sessions:prev},prev,cur));
 }
});
test('非公開受信画面の組み込み・原本の照合後だけ分析へ進む',async()=>{
 const integrate=require('./bridge.cjs');
 assert.throws(()=>integrate('unknown version'));
 const shell=`
 function attach110(cid,owner){
 const drive='fixture:',link={},memo={},file={},send={},state={},el=()=>({}),props=x=>x.appProperties;
 const out={},hash='b'.repeat(64);let token='fixture',id='test',data,busy=false;
 function lock(v){busy=v;link.disabled=v}
 async function check(){}
 function transform110(doc,notes){return {time:doc.exportedAt,notes}}
 async function backup107(){
 const f=file.files[0],time=Date.parse(data.time);
 let all=await list();
 await save(f)
 }
 send.onclick=async()=>{if(busy)return;lock(true);try{
 try{await backup107()}catch{return}
 if(!await analyze(data.notes))return;
 if(data.notes){el('preview').textContent='同期済み';}else{el('preview').textContent='同期済み';}
 }finally{lock(false)}};
 state.textContent='本人のみ・接続済み。';
 return state
 }
 this.start=attach110;`;
 const buildWorker=require('./build-worker.cjs');
 const gate="if(req.method==='GET'&&u.pathname==='/'){return 'login'}if(u.pathname!=='/verify')return 'reject';return screen";
 const worker='function route(req,u){'+gate+'}const stub=0,screen='+JSON.stringify(shell)+';';
 const built=buildWorker(worker);
 assert.throws(()=>buildWorker(built));
 for(const [path,method,result] of [['/receive','GET','login'],['/','GET','login'],['/receive','POST','reject'],['/receive/x','GET','reject']]){
  assert.equal(vm.runInNewContext(built+';route(req,u)',{req:{method},u:{pathname:path}}),result);
 }
 const d={sessions:demo().slice(0,4),storageKey:ctx.KEY,ledger:{events:[]},stores:[],entries:[],exportedAt:ctx.nowISO()};
 let bytes=Buffer.from(JSON.stringify({...d,old:true})),saved=0,analyzed=0,handler,state,finish;
 let receipt={},index='b'.repeat(64);
 const list=async()=>[{shared:false,ownedByMe:true,id:'a',appProperties:{...receipt,ready:'1',when:'1',sha:await sha(bytes)}}];
 const w={postMessage(m){if(m.type==='ready')return;
 if(m.type==='accept'){
  if(m.missing.length){prompts.push(m.missing);if(!approve){handler({source:w,origin:REC,data:{...m,type:'cancel'}});finish('cancel');return}}
  queueMicrotask(()=>handler({source:w,origin:REC,data:{...m,type:'data',buf,approved:approve}}))
 }
 if(m.type==='result')finish(m.receipt);
 if(m.stage==='analysis-done'||m.stage==='failed')finish(m.stage)}};
 const buf=new TextEncoder().encode(JSON.stringify(d)).buffer;
 const prompts=[];let approve=false;
 const env={confirm:msg=>{prompts.push(msg);return approve},list,save:async f=>{saved++;bytes=await f.arrayBuffer()},analyze:async notes=>{assert(notes);analyzed++;return true},
 fetch:async (url,opts)=>{if(opts.method==='PATCH')receipt=JSON.parse(opts.body).appProperties;
  return {ok:true,json:async()=>({values:[[index]],appProperties:receipt,files:await list()}),arrayBuffer:async()=>bytes}},

 File,location:{origin:RCV,pathname:'/receive'},window:{opener:w},addEventListener:(k,f)=>handler=f,removeEventListener(){},setTimeout,clearTimeout,queueMicrotask,crypto,TextDecoder,ArrayBuffer};
 vm.runInNewContext(integrate(shell),env);
 async function run(){
  const done=new Promise(r=>finish=r);
  state=env.start();await Promise.resolve();
  await handler({source:w,origin:REC,data:{type:'offer',v:1,nonce:nonce(),bytes:buf.byteLength,counts:counts(d),ids:d.sessions.map(x=>x.id),sha256:await sha(buf),exportedAt:d.exportedAt,memo:true}});
  return await done
 }
 for(let i=0;i<2;i++){
  assert.equal(await run(),'analysis-done');assert.match(state.textContent,/分析完了/);
 }
 assert.equal(saved,1);assert.equal(analyzed,2);assert.equal(prompts.length,0);
 async function lookup(ticket=receipt.syncTicket){
  const done=new Promise(r=>finish=r);
  env.start();await Promise.resolve();
  await handler({source:w,origin:REC,data:{type:'lookup',v:1,nonce:nonce(),ticket,sha256:receipt.syncRequest}});
  return await done
 }
 assert.equal((await lookup()).complete,true);
 assert.equal((await lookup(nonce())).complete,false);
 index='a'.repeat(64);assert.equal((await lookup()).complete,false);
 index='b'.repeat(64);
 const cur={id:'live',machine:'架空台',startAt:'2026-12-14T00:00:00Z',events:[]};
 bytes=Buffer.from(JSON.stringify({...d,cur}));
 assert.equal(await run(),'cancel');
 assert.equal(prompts.length,1);assert.equal(prompts[0][0],'live');
 assert.equal(saved,1);assert.equal(analyzed,2);
 approve=true;
 assert.equal(await run(),'analysis-done');
 assert.equal(prompts.length,2);assert.equal(saved,2);assert.equal(analyzed,3)
});
