const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {match,block,compare,nonce,counts,sha,demo,REC,RCV,mount}=require('../../tools/rec/sync-test.js');
const src=fs.readFileSync('tools/rec/sync-test.html','utf8'),source=fs.readFileSync('tools/rec/index.html','utf8');
const build=src.match(/function buildExport.*$/m)[0];
const S={sessions:demo(),cur:null,settings:{tagList:['架空'],areaOrder:['店']},stores:[],entries:[],ledger:{events:[]}};
const ctx={S,KEY:'slot-tools-rec-sync-test',nowISO:()=>new Date(0).toISOString()};
test('既存の一括保存と同じ文字列',async()=>{
 const expr=source.split('el("nDl").addEventListener("click",()=>dlJson(')[1].split(',"jissen-"')[0];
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
 const env={location:{origin:REC},document:{getElementById:k=>elements[k]??={}},localStorage:{getItem:()=>1,setItem:(...a)=>writes.push(a)},window:{open:()=>{opens++;return w}},addEventListener:(t,f)=>handler=f,removeEventListener:()=>{},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},crypto,TextEncoder};
 vm.runInNewContext(fs.readFileSync('tools/rec/sync-test.js','utf8')+';this.api=SyncA',env);
 env.api.mount({key:ctx.KEY,get:()=>{checks++;return {...S,storageKey:ctx.KEY}},guard:()=>''});
 await Promise.all([elements.aGo.onclick(),elements.aGo.onclick()]);assert.equal(checks,1);
 elements.aSend.onclick();elements.aSend.onclick();assert.equal(opens,1);
 const msg=(type,extra={})=>handler({origin:RCV,source:w,data:{v:1,type,...extra}});
 msg('ready');const ns={nonce:sent[0].nonce,rnonce:nonce()};msg('accept',ns);msg('accept',ns);assert.equal(sent.length,2);
 const stage=stage=>msg('stage',{...ns,stage});stage('analysis-done');assert.equal(writes.length,0);
 stage('original-verified');assert.equal(writes.length,0);stage('analysis-done');assert.equal(writes.length,1)
});
