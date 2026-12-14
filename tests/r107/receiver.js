'use strict';
// Called only on the protected page after owner and private file checks.
function receive107(storage,show){
 const {REC,nonce,match,hex,sha,counts,compare}=RecSync;
 if(location.origin!==RecSync.RCV)return;
 let peer=window.opener,temporary=false,phase='offer',offer,r,prior,missing,lock;
 const used=new Set();
 const post=(type,extra={})=>peer.postMessage({type,v:1,...extra},REC);
 function stage(stage,receipt){
  try{post('stage',{stage,receipt,nonce:offer.nonce,rnonce:r,temporary,sha256:offer.sha256})}catch{}
 }
 function end(t){phase='end';offer=r=prior=missing=undefined;show(t)}
 function reopen(){
  show('接続を再開できます。送信または保存結果の確認を選んでください。');
  const button=document.createElement('button');
  button.type='button';button.textContent='記録ツールを開き直す';
  button.onclick=()=>{
   const next=window.open(REC+'/tools/rec/index.html#sync-resume','_blank');
   if(!next)return show('ポップアップを許可してください');
   peer=next;temporary=true;button.remove();show('記録ツールからの操作待ち');
  };
  document.body.prepend(button)
 }
 async function keepAwake(){
  if(phase!=='verify'||lock||typeof document==='undefined'||document.hidden)return;
  try{const l=await navigator.wakeLock.request('screen');
   if(phase!=='verify'||lock){await l.release();return}
   lock=l;l.addEventListener('release',()=>{if(lock===l)lock=null})
  }catch{} // Optional. Never gate a save on screen power policy.
 }
 async function onData(e){
  const m=e.data;
  if(!match(e,REC,peer,m?.type)||!hex(m.nonce)||phase==='verify'||phase==='lookup')return;
  if(m.type==='cancel'&&offer?.nonce===m.nonce){end('キャンセルしました。保存していません。');return}
  if(phase==='data'&&match(e,REC,peer,'foreground',offer.nonce,r)){
   try{peer.focus()}catch{}return
  }
  if(used.has(m.nonce)&&m.type!=='data')return;
  if(m.type==='retry'||m.type==='resume'){
   phase='offer';offer=r=prior=missing=undefined;post('ready',{nonce:m.nonce});return
  }
  if(phase==='offer'&&m.type==='lookup'&&hex(m.ticket)&&/^[a-f0-9]{64}$/.test(m.sha256)){
   used.add(m.nonce);phase='lookup';show('保存結果を確認中。再送はしません。');
   let receipt;
   try{receipt=await storage.lookup(m.ticket,m.sha256)}catch{}
   if(phase!=='lookup')return;
   post('result',{nonce:m.nonce,ticket:m.ticket,sha256:m.sha256,receipt});
   end(receipt?.complete?'原本照合済み・分析完了':receipt?'原本照合済み・分析結果は未確認':'一致する保存結果はまだ確認できません。');return
  }
  if(phase==='offer'&&m.type==='offer'&&Number.isSafeInteger(m.bytes)&&m.bytes>0&&m.bytes<12000000&&/^[0-9a-f]{64}$/.test(m.sha256)){
   used.add(m.nonce);offer=m;r=nonce();phase='checking';show('前回の原本を確認中');
   try{
    const prev=await storage.previous();
    if(offer!==m)return;
    prior=prev;
    const ids=new Set(m.ids);
    if(!Array.isArray(m.ids)||ids.size!==m.counts[0]+m.counts[1]||ids.size!==m.ids.length)throw Error();
    missing=[...prev.rows,...(prev.doc?.cur?[prev.doc.cur]:[])].filter(x=>!ids.has(x.id)).map(x=>x.id);
    phase='data';show(missing.length?'記録ツールに戻り、消えた記録を確認してください。':'送信待ち');
    post('accept',{nonce:m.nonce,rnonce:r,missing})
   }catch{if(offer===m){post('reject',{nonce:m.nonce});end('前回の原本を確認できません。未送信です。')}}
   return
  }
  if(phase!=='data'||!match(e,REC,peer,'data',offer.nonce,r))return;
  phase='verify';let verified=false;
  try{
   const buf=m.buf;
   if(!(buf instanceof ArrayBuffer)||buf.byteLength!==offer.bytes||await sha(buf)!==offer.sha256)throw Error();
   const d=JSON.parse(new TextDecoder().decode(buf));
   if(d.exportedAt!==offer.exportedAt||d.storageKey!=='slot-tools-rec'||JSON.stringify(counts(d))!==JSON.stringify(offer.counts))throw Error();
   const prev=prior;
   const actual=compare(d,prev.rows,prev.doc?.cur).map(x=>x.id);
   if(JSON.stringify(missing)!==JSON.stringify(actual)||(actual.length&&m.approved!==true))throw Error();
   const repeat=prev.hash===offer.sha256||!!(prev.doc&&JSON.stringify({...d,exportedAt:prev.doc.exportedAt})===JSON.stringify(prev.doc));
   const receipt={sha256:repeat?prev.hash:offer.sha256,exportedAt:repeat?prev.doc.exportedAt:d.exportedAt};
   stage('received');show('受取済み。原本の保存中。この画面を開いたままにしてください。');
   keepAwake();
   const confirmBackup=async()=>{
    if((await storage.previous()).hash!==receipt.sha256)throw Error();
    verified=true;stage('original-verified');show('原本照合済み・分析待ち');
   };
   await storage.commit({buf,doc:d,notes:offer.memo===true,previous:prev.hash,repeat,confirmBackup,ticket:offer.nonce,requested:offer.sha256,receipt});
   if(!verified)throw Error();
   stage('analysis-done',repeat?receipt:undefined);end((repeat?'保存済み・':'')+'原本照合済み・分析完了'+(temporary?'。送信後の変更は含まれません。記録ツールの「保存結果を確認」で確認できます。':''))
  }catch(error){
   if(verified&&error?.resultUnknown){stage('unknown');end('原本照合済み・分析結果は未確認');return}
   stage('failed');end(verified?'原本照合済み・分析未完了':'同期中断・原本未確認')}
  finally{const l=lock;lock=null;try{await l?.release()}catch{}}
 }
 // The sender owns retry timing. Do not discard a late Google login.
 addEventListener('message',onData);
 if(typeof document!=='undefined')document.addEventListener('visibilitychange',keepAwake);
 if(!peer||peer.closed)reopen();else post('ready')
}
