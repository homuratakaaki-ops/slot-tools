'use strict';
// All Drive access stays on the authenticated receiver.
const RecSync=(()=>{
const REC='https://slot-tools.jp', RCV='https://vivy-sync-test.homuratakaaki.workers.dev';
const nonce=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
const sha=async buf=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buf)),x=>x.toString(16).padStart(2,'0')).join('');
const hex=x=>typeof x==='string'&&/^[a-f0-9]{32}$/.test(x);
function block(s){
 return s.start?'起動中です':s.broken?'破損したデータがあります':s.stale||s.gen!==s.disk?'別タブの更新を確認してください':s.missing?'機種情報が不足しています':!s.ok?'端末への保存に失敗しています':s.flush||s.put||s.del?'書き込み中です。少し待って再試行してください':'';
}
function counts(d){return [d.sessions.length,+!!d.cur,[...d.sessions,...(d.cur?[d.cur]:[])].reduce((n,s)=>n+s.events.length,0),d.ledger.events.length,d.stores.length]}
function records(sessions,cur){
 const rows=cur==null?sessions:[...sessions,cur];
 const ids=new Set();
 for(const row of rows){
  if(typeof row?.id!=='string'||!row.id.trim()||ids.has(row.id))throw Error('記録IDが不正または重複しています');
  ids.add(row.id)
 }
 return {rows,ids}
}
function compare(d,prev,prevCur){
 // Keep the volume guard on finished sessions. Identity spans both states.
 if(!d.sessions.length||d.sessions.length*2<prev.length)throw Error('0件、または前回の半分未満です');
 const {ids}=records(d.sessions,d.cur);
 return records(prev,prevCur).rows.filter(s=>!ids.has(s.id));
}
function match(e,origin,source,type,n,r){
 const m=e.data;
 return !!source&&e.source===source&&e.origin===origin&&m?.v===1&&m.type===type&&
 (n===undefined||hex(n)&&m.nonce===n)&&(r===undefined||hex(r)&&m.rnonce===r);
}
function mount({get,guard,key,generation}){
 const $=x=>document.getElementById('a'+x),opt=$('Opt'),btn=$('Go'),msg=$('Msg'),optKey=key+':syncOptIn';
 let busy=false;
 const show=t=>msg.textContent=t;
 try{opt.checked=localStorage.getItem(optKey)==='on'}catch{}
 $('Panel').hidden=!opt.checked;
 $('Box').hidden=!opt.checked&&location.hash!=='#sync-setup';
 opt.onchange=async()=>{
  $('Panel').hidden=!opt.checked;
  try{
   if(!opt.checked){localStorage.removeItem(optKey);show('同期をオフにしました');return}
   localStorage.setItem(optKey,'on');
   let ok=await navigator.storage?.persist?.();
   if(opt.checked) $('Persist').textContent=ok?'長期保存が許可されました':'長期保存の許可なしでも同期できます';
  }catch{$('Persist').textContent='保存許可の確認不可。同期は続けられます'}
 };
 btn.onclick=async()=>{
  if(busy||!opt.checked)return;
  if(location.origin!==REC)return show('記録ツールの正規ページから開いてください');
  busy=$('Memo').disabled=btn.disabled=opt.disabled=true;
  let changed,w,t,poll,step='start',r,meta,buf,verified=false;
  let n=nonce();
  function finish(tip){
   $('Send').textContent='確認して送信';$('Actions').hidden=true;step='end';clearTimeout(t);clearInterval(poll);removeEventListener('message',recv);
   busy=$('Memo').disabled=btn.disabled=opt.disabled=false;show(tip)
  }
  function wait(ms,tip){clearTimeout(t);t=setTimeout(()=>finish(tip),ms)}
  function post(type,extra={},transfer=[]){w.postMessage({type,v:1,nonce:n,...extra},RCV,transfer)}
  function recv(e){
   const ok=(type,...args)=>match(e,RCV,w,type,...args);
   try{
    if(step==='ready'&&ok('ready')){
     if(changed())return finish('状態が変わりました。再試行してください');
     step='accept';post('offer',{...meta,memo:$('Memo').checked})
    }else if(step==='accept'&&ok('accept',n)&&hex(e.data.rnonce)){
     if(changed())return finish('端末の状態が変わりました。再試行してください');
     step='sent';r=e.data.rnonce;post('data',{rnonce:r,buf},[buf]);
     show('データ送信済み。原本の照合待ち');wait(120000,'受信画面で結果を確認してください')
    }else if(step==='sent'&&ok('stage',n,r)){
     const s=e.data.stage;
     if(s==='failed')return finish(verified?'原本照合済み・分析未完了':'同期中断・原本未確認');
     if(s==='original-verified'){verified=true;show('原本照合済み・分析待ち')}
     if(s==='analysis-done'&&verified){
      let tip='同期成功　原本照合済み・分析完了';
      const receipt=e.data.receipt;
      if(receipt&&/^[a-f0-9]{64}$/.test(receipt.sha256)&&Number.isFinite(Date.parse(receipt.exportedAt))){
       meta.sha256=receipt.sha256;meta.exportedAt=receipt.exportedAt;tip+='（原本は保存済み）'
      }
      try{localStorage.setItem(key+':lastSync',JSON.stringify({...meta,at:Date.now()}))}catch{tip+='（日時の端末保存に失敗）'}
      finish(tip)
     }
    }
   }catch{finish('通信を中断しました。再試行してください')}
  }
  try{
   const why=guard();if(why)return finish(why);
   const d=get();
   if(d.storageKey!==key||!d.sessions.length)return finish('終了した台がありません');
   const gen=generation();
   changed=()=>guard()||generation()!==gen||localStorage.getItem(optKey)!=='on';
   buf=new TextEncoder().encode(JSON.stringify(d,null,2)).buffer;
   if(buf.byteLength>=12000000)return finish('原本が12MB以上です。手動のJSON書き出しを使ってください');
   meta={sha256:await sha(buf),bytes:buf.byteLength,counts:counts(d),exportedAt:d.exportedAt};
   let [a,b,c,l,k]=meta.counts;
   if(changed())return finish('状態が変わりました。再試行してください');
   show('終了 '+a+'台・稼働中 '+b+'台・出来事 '+c+'件・入出金 '+l+'件・店舗 '+k+'件\n'+(buf.byteLength/1e6).toFixed(2)+' MB ／ '+new Date(meta.exportedAt).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo'})+' 日本時間 ／ '+meta.sha256.slice(0,8));
   $('Actions').hidden=false;
   $('Cancel').onclick=()=>{if(step==='start'||step==='retry')finish('キャンセルしました')};
   $('Send').onclick=()=>{
    if(step==='retry'){
     $('Actions').hidden=true;
     try{
      if(!w||w.closed||changed())return finish('送信を中止しました。最初からやり直してください');
      step='ready';n=nonce();post('retry');
      wait(30000,'接続できませんでした。手動のJSON書き出しを使ってください');
     }catch{finish('送信を中止しました')}
     return
    }
    if(step!=='start')return;
    $('Actions').hidden=true;
    try{
     if(changed())return finish('状態が変わりました。再試行してください');
     step='ready';addEventListener('message',recv);
     const resume=location.hash==='#sync-resume'&&window.opener&&!window.opener.closed;
     w=resume?window.opener:window.open(RCV+'/receive','slot-sync');
     if(resume)post('resume');
     if(!w)return finish('ポップアップが拒否されました。手動のJSON書き出しを使ってください');
     t=setTimeout(()=>{
      if(step!=='ready')return finish('受信ページの準備ができませんでした');
      step='retry';show('未送信です。受信タブでGoogle接続が終わったら、タブを閉じずにここに戻ってください。');
      $('Actions').hidden=false;$('Send').textContent='接続を再確認して送信';
      wait(60000,'時間切れです。最初からやり直してください')
     },30000);
     poll=setInterval(()=>{if(w.closed)finish(step==='sent'?'受信画面が閉じました。結果未確認':'受信画面で「記録ツールを開き直す」を押してください。画面を閉じた場合はもう一度押してください')},500)
    }catch{finish('受信画面を開けませんでした')}
   };
  }catch{finish('データの確認に失敗しました')}
 }
}
return {mount,match,compare,counts,sha,hex,nonce,block,REC,RCV}
})();
if(typeof module!=='undefined')module.exports=RecSync;
