import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../tools/rec/sync-transport.js',import.meta.url),'utf8');
const url='https://www.googleapis.com/upload/drive/v3/files?upload_id=synthetic';
const start=(location=url)=>new Response(null,{headers:{Location:location}});
const ack=range=>new Response(null,{status:308,headers:range?{Range:range}:{}});
const done=(id='reserved')=>Response.json({id},{status:201});
const status=n=>new Response(null,{status:n});
function harness(dispatch){
  const calls=[],waits=[];
  const ctx={window:{addEventListener(){}},document:{querySelector(){return null;}},URL,Uint8Array,AbortSignal,
    setTimeout:(f,n)=>{waits.push(n);f();},
    async fetch(dest,opts){
      calls.push({dest,...opts});return dispatch(opts,calls.length);
    }};
  vm.runInNewContext(source.replace('let token=null,expires=0','let token="synthetic",expires=Infinity'),ctx);
  const run=(bytes=new Uint8Array(5),exists=async()=>false,check=()=>{})=>ctx.RecSyncTransport.uploadRaw({id:'reserved'},bytes,exists,check);
  return {calls,waits,run};
}
for(const size of [1,1048575,1048576,1048577,3833135,10000000,15000000,20000000])test('S3-R exact bytes '+size,async()=>{
  const bytes=Uint8Array.from({length:size},(_,i)=>i%253),saved=Buffer.alloc(size);
  let n=0;
  const h=harness(({headers,method,body})=>{
    if(method==='POST'){
      assert.equal(headers['X-Upload-Content-Length'],String(size));assert.equal(JSON.parse(body).id,'reserved');return start();
    }
    assert.equal(method,'PUT');assert.ok(body instanceof Uint8Array);
    assert.equal(headers['Content-Range'],'bytes '+n+'-'+(n+body.length-1)+'/'+size);
    assert.equal(body.length,Math.min(size-n,1048576));
    saved.set(body,n);n+=body.length;return n===size?done():ack('bytes=0-'+(n-1));
  });
  await h.run(bytes);assert.equal(n,size);assert.ok(saved.equals(bytes));
});
function scripted(...steps){return harness(()=>{const s=steps.shift();if(!s)throw Error('lost');return s;});}
test('S3-R lost response resumes at confirmed offset',async()=>{
  const h=scripted(start(),ack('bytes=0-1'),null,ack('bytes=0-1'),done());
  await h.run();assert.deepEqual(h.calls.slice(1).map(c=>c.headers['Content-Range']),['bytes 0-4/5','bytes 2-4/5','bytes */5','bytes 2-4/5']);
});
for(const partial of [false,true])test('S3-R no readable Range never resets offset, partial='+partial,async()=>{
  const h=scripted(start(),...(partial?[ack('bytes=0-1')]:[]),ack(),ack(),ack('bytes=0-2'),done());
  let checks=0;
  await assert.rejects(h.run(undefined,async()=>{checks++;return false;}),/送信状態/);
  assert.equal(checks,1);assert.equal(h.calls.at(-1).body,null);
  await h.run();
  assert.deepEqual(h.calls.slice(1).map(c=>c.headers['Content-Range']),['bytes 0-4/5',...(partial?['bytes 2-4/5']:[]),'bytes */5','bytes */5','bytes 3-4/5']);
});
test('S3-R unknown position checks reserved file before handoff to readback',async()=>{
  const h=scripted(start(),ack(),ack());let checks=0;
  await h.run(undefined,async()=>{checks++;return true;});
  assert.equal(checks,1);assert.equal(h.calls.length,3);assert.equal(h.calls[2].body,null);
});
test('S3-R a missing header cannot erase confirmed progress',async()=>{
  const h=scripted(start(),ack('bytes=0-2'),ack(),ack('bytes=0-1'));
  await assert.rejects(h.run(),/送信状態/);assert.equal(h.calls.length,4);
});
for(const r of ['bytes=1-2','bytes=0-5','bytes=0-4','bytes=0--1','invalid'])test('S3-R reject '+r,async()=>{
  await assert.rejects(scripted(start(),ack(r)).run());
});
test('S3-R impossible progress and backwards acknowledgement',async()=>{
  await assert.rejects(scripted(start(),ack('bytes=0-1048576')).run(new Uint8Array(1048578)));
  await assert.rejects(scripted(start(),ack('bytes=0-2'),ack('bytes=0-1')).run());
});
test('S3-R final response lost, status confirms',async()=>{
  const h=scripted(start(),null,done());await h.run();assert.equal(h.calls[2].headers['Content-Range'],'bytes */5');
});
test('S3-R five retries then same tab queries before sending',async()=>{
  const h=scripted(start(),...Array.from({length:6},()=>status(503)),ack('bytes=0-2'),done());
  await assert.rejects(h.run());assert.deepEqual(h.waits,[1000,2000,4000,8000,16000]);
  await h.run();assert.equal(h.calls.at(-2).headers['Content-Range'],'bytes */5');assert.equal(h.calls.at(-1).body.length,2);
});
test('S3-R expired URL and tab replacement keep reserved ID',async()=>{
  const h=scripted(start(),status(404),start(),done());await h.run();
  assert.equal(h.calls[0].body,h.calls[2].body);
  const fresh=scripted(start(),done());await fresh.run();assert.equal(fresh.calls[0].body,h.calls[0].body);
});
test('S3-R conflict or expiration returns only to mandatory readback',async()=>{
  for(const seq of [[status(409)],[start(),status(404)]]){
    let checked=0;await scripted(...seq).run(undefined,async()=>{checked++;return true;});assert.equal(checked,1);
  }
  await assert.rejects(scripted(status(409)).run());
  await assert.rejects(scripted(start(),status(404)).run(undefined,async()=>{throw Error('owner changed');}),/owner changed/);
});
test('S3-R 401 requires explicit resume, 403 quota queries before resuming',async()=>{
  const h=scripted(start(),status(401),Response.json({error:{errors:[{reason:'rateLimitExceeded'}]}},{status:403}),done());
  await assert.rejects(h.run());await h.run();assert.equal(h.calls[2].headers['Content-Range'],'bytes */5');assert.deepEqual(h.waits,[1000]);
});
test('S3-R foreign location, wrong ID, permission and user stop',async()=>{
  for(const seq of [[start('https://other.invalid/')],[start(),done('wrong')],[start(),status(403)],[start(),status(400)]]){
    const h=scripted(...seq);await assert.rejects(h.run(),e=>!e.message.includes('upload_id'));assert.equal(h.calls.length,seq.length);
  }
  const h=scripted(start());await assert.rejects(h.run(undefined,undefined,()=>{throw Error('stop');}));assert.equal(h.calls.length,0);
});
