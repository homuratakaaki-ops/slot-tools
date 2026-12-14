'use strict';
// Called only inside the protected page after Google owner and private file checks.
function receive107(storage,show){
const {REC,nonce,match,hex,sha,counts,compare}=RecSync;
let peer=window.opener;
const used=new Set();
if(location.origin!==RecSync.RCV)return;
const reset=()=>{phase='offer';offer=r=undefined;clearTimeout(timeout)};
function reopen(){
 reset();
 show('接続を再開できます。開き直した画面で送信内容を確認してください。');
 const button=document.createElement('button');
 button.type='button';button.textContent='記録ツールを開き直す';
 button.onclick=()=>{
  const next=window.open(REC+'/tools/rec/index.html#sync-resume','_blank');
  if(!next)return show('新しいタブを開けませんでした。ポップアップを許可してください');
  peer=next;button.remove();show('記録ツールからの送信待ち');
  listen(180000)
 };
 document.body.prepend(button)
}
function listen(ms){
 addEventListener('message',onData);
 timeout=setTimeout(()=>{removeEventListener('message',onData);reopen()},ms)
}
let phase='offer',offer,r,timeout;
function stage(stage,receipt){try{peer.postMessage({receipt,type:'stage',stage,v:1,nonce:offer.nonce,rnonce:r},REC)}catch{}}
function end(t){phase='end';clearTimeout(timeout);offer=r=undefined;show(t)}
async function onData(e){
 const m=e.data;
 if(phase==='end'&&match(e,REC,peer,'resume')&&hex(m.nonce)&&!used.has(m.nonce))reset();
 if(phase==='offer'&&(match(e,REC,peer,'retry')||match(e,REC,peer,'resume')&&hex(m.nonce))){
  clearTimeout(timeout);listen(60000);
  peer.postMessage({type:'ready',v:1},REC);return
 }
 if(phase==='offer'&&match(e,REC,peer,'offer')&&hex(m.nonce)&&!used.has(m.nonce)&&Number.isSafeInteger(m.bytes)&&m.bytes>0&&m.bytes<12000000&&/^[0-9a-f]{64}$/.test(m.sha256)){
  used.add(m.nonce);offer=m;r=nonce();phase='data';peer.postMessage({type:'accept',v:1,nonce:m.nonce,rnonce:r},REC);return
 }
 if(phase!=='data'||!match(e,REC,peer,'data',offer.nonce,r))return;
 clearTimeout(timeout);phase='verify';
 let verified=false;
 try{
  const buf=m.buf;
  if(!(buf instanceof ArrayBuffer)||buf.byteLength!==offer.bytes||await sha(buf)!==offer.sha256)throw Error();
  const d=JSON.parse(new TextDecoder().decode(buf));
  if(d.exportedAt!==offer.exportedAt||d.storageKey!=='slot-tools-rec'||JSON.stringify(counts(d))!==JSON.stringify(offer.counts))throw Error();
  const prev=await storage.previous();
  const missing=compare(d,prev.rows,prev.doc?.cur);
  if(missing.length&&!confirm('前回から消えた記録 '+missing.length+'件\n'+missing.map(x=>new Date(x.startAt).toLocaleDateString('ja-JP',{timeZone:'Asia/Tokyo'})+' '+x.machine).join('\n')+'\n続けますか？'))throw Error();
  // A new export timestamp alone must not evict the older recovery copy.
  const repeat=prev.hash===offer.sha256||!!(prev.doc&&
   JSON.stringify({...d,exportedAt:prev.doc.exportedAt})===JSON.stringify(prev.doc));
  show('原本の保存中');
  const confirmBackup=async()=>{
   if((await storage.previous()).hash!==(repeat?prev.hash:offer.sha256))throw Error();
   verified=true;stage('original-verified');show('原本照合済み・分析待ち');
  };
  await storage.commit({buf,doc:d,notes:offer.memo===true,previous:prev.hash,repeat,confirmBackup});
  if(!verified)throw Error();
  stage('analysis-done',repeat&&prev.doc?{sha256:prev.hash,exportedAt:prev.doc.exportedAt}:undefined);end((repeat?'保存済み・':'')+'原本照合済み・分析完了\n'+offer.counts[0]+'台 ／ '+offer.counts[2]+'件');
 }catch{stage('failed');end(verified?'原本照合済み・分析未完了':'同期中断・原本未確認')}
}
if(!peer||peer.closed)reopen();
else{listen(60000);peer.postMessage({type:'ready',v:1},REC)}
}
