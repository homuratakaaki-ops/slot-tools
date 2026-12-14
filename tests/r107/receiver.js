'use strict';
// Called only inside the protected page after Google owner and private file checks.
function receive107(storage,show){
const {REC,nonce,match,hex,sha,counts,compare}=RecSync,peer=window.opener;
let phase='offer',offer,r,timeout;
function stage(stage){try{peer.postMessage({type:'stage',stage,v:1,nonce:offer.nonce,rnonce:r},REC)}catch{}}
function end(t){phase='end';clearTimeout(timeout);removeEventListener('message',onData);show(t)}
async function onData(e){
 const m=e.data;
 if(phase==='offer'&&match(e,REC,peer,'retry')){
  peer.postMessage({type:'ready',v:1},REC);return
 }
 if(phase==='offer'&&match(e,REC,peer,'offer')&&hex(m.nonce)&&Number.isSafeInteger(m.bytes)&&m.bytes>0&&m.bytes<12000000&&/^[0-9a-f]{64}$/.test(m.sha256)){
  offer=m;r=nonce();phase='data';peer.postMessage({type:'accept',v:1,nonce:m.nonce,rnonce:r},REC);return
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
  const missing=compare(d,prev.rows);
  if(missing.length&&!confirm('前回から消えた記録 '+missing.length+'件\n'+missing.map(x=>new Date(x.startAt).toLocaleDateString('ja-JP',{timeZone:'Asia/Tokyo'})+' '+x.machine).join('\n')+'\n続けますか？'))throw Error();
  const repeat=prev.hash===offer.sha256;
  show('原本の保存中');
  const confirmBackup=async()=>{
   if((await storage.previous()).hash!==offer.sha256)throw Error();
   verified=true;stage('original-verified');show('原本照合済み・分析待ち');
  };
  await storage.commit({buf,doc:d,notes:offer.memo===true,previous:prev.hash,repeat,confirmBackup});
  if(!verified)throw Error();
  stage('analysis-done');end((repeat?'保存済み・':'')+'原本照合済み・分析完了\n'+offer.counts[0]+'台 ／ '+offer.counts[2]+'件');
 }catch{stage('failed');end(verified?'原本照合済み・分析未完了':'同期中断・原本未確認')}
}
if(location.origin!==RecSync.RCV||!peer)end('記録ツールに戻ってもう一度押してください');
else{addEventListener('message',onData);timeout=setTimeout(()=>end('送信元が閉じました。再試行してください'),60000);peer.postMessage({type:'ready',v:1},REC)}
}
