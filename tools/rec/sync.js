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
 const check=$('Check'),pendingKey=key+':syncPending';
 if(!check)return;
 const pending=()=>{try{return JSON.parse(localStorage.getItem(pendingKey)||'null')}catch{return null}};
 const lastKey=key+':lastSync';
 const warning='送信後に未送信の変更があります。最新の記録を残すには、もう一度同期してください。';
 const uncertain='端末の最新状態は未確認です。記録を確認してから同期してください。';
 function refresh(){
  const p=pending();check.hidden=!p;
  if(busy)return;
  if(!p){
   try{
    const last=JSON.parse(localStorage.getItem(lastKey)||'null');
    if(last?.localStatus==='changed')show(warning);
    else if(last?.localStatus==='unknown')show(uncertain);
    else if(last&&msg.textContent?.includes('前回の保存結果は未確認'))show('前回の送信分は照合済みです。')
   }catch{}
   return
  }
  show('前回の保存結果は未確認です。再送せず「保存結果を確認」を押してください。')
 }
 refresh();
 if(typeof window.addEventListener==='function')window.addEventListener('storage',e=>{if(e.key===pendingKey)refresh()});
 btn.onclick=()=>run(false);
 check.onclick=()=>run(true);
 async function run(lookup){
  if(busy||!opt.checked)return;
  if(location.origin!==REC)return show('記録ツールの正規ページから開いてください');
  const prior=pending();
  if(lookup&&!prior)return refresh();
  const resume=location.hash==='#sync-resume'&&window.opener&&!window.opener.closed;
  busy=check.disabled=$('Memo').disabled=btn.disabled=opt.disabled=true;
  let changed,sentGen,w,t,poll,step='start',r,meta,buf,verified=false;
  let n=nonce(),ids,approved=false;
  async function complete(receipt){
   step='comparing';clearTimeout(t);clearInterval(poll);removeEventListener('message',recv);
   // Compare the requested snapshot, even when Drive reused an older copy.
   // Ignore the clock and local preferences excluded from the export.
   const requested=lookup?prior:meta;
   let localStatus='unknown';
   try{
    const before=generation();
    if(!lookup&&before===sentGen&&!guard())localStatus='same';
    else{
     const doc={...get(),exportedAt:requested.exportedAt};
     const hash=await sha(new TextEncoder().encode(JSON.stringify(doc,null,2)));
     if(before!==generation()||hash!==requested.sha256)localStatus='changed';
     else if(!guard())localStatus='same'
    }
   }catch{}

   const ticket=lookup?prior.ticket:n;
   if(pending()?.ticket!==ticket)return finish('別の送信があります。最新の保存結果を確認してください。');
   const saved=lookup?{...prior}:meta;delete saved.ticket;
   let tip=lookup?'前回の送信分：原本照合済み・分析完了':'同期成功　原本照合済み・分析完了';
   if(receipt&&/^[a-f0-9]{64}$/.test(receipt.sha256)&&Number.isFinite(Date.parse(receipt.exportedAt))){
    if(saved.sha256!==receipt.sha256)tip+='（原本は保存済み）';
    saved.sha256=receipt.sha256;saved.exportedAt=receipt.exportedAt
   }
   if(localStatus!=='same')tip='送信分の原本照合・分析は完了しました。\n'+(localStatus==='changed'?warning:uncertain);
   try{localStorage.setItem(lastKey,JSON.stringify({...saved,localStatus,at:Date.now()}));localStorage.removeItem(pendingKey)}catch{tip+='（日時の端末保存に失敗）'}
   finish(tip)
  }
  function finish(tip){
   $('Send').textContent='確認して送信';$('Actions').hidden=true;step='end';clearTimeout(t);clearInterval(poll);removeEventListener('message',recv);
   busy=check.disabled=$('Memo').disabled=btn.disabled=opt.disabled=false;
   check.hidden=!pending();buf=ids=null;show(tip)
  }
  function wait(ms,tip){clearTimeout(t);t=setTimeout(()=>finish(tip),ms)}
  function post(type,extra={},transfer=[]){w.postMessage({type,v:1,nonce:n,...extra},RCV,transfer)}
  function recv(e){
   const ok=(type,...args)=>match(e,RCV,w,type,...args);
   try{
    if(step==='ready'&&ok('ready')&&(!e.data.nonce||e.data.nonce===n)){
     clearTimeout(t);
     if(lookup){
      step='lookup';post('lookup',{ticket:prior.ticket,sha256:prior.sha256});show('保存結果を確認中。再送はしません。');
      return wait(120000,'まだ結果を確認できません。保存結果を再確認してください。')
     }
     if(changed())return finish('状態が変わりました。再試行してください');
     step='accept';post('offer',{...meta,ids,memo:$('Memo').checked});
     show('前回の記録を確認中。まだ保存していません。');
     wait(120000,'前回の記録を確認できません。未送信です。')
    }else if(step==='lookup'&&ok('result',n)&&e.data.ticket===prior.ticket&&e.data.sha256===prior.sha256){
     if(e.data.receipt?.complete)return complete(e.data.receipt);
     finish(e.data.receipt?'原本照合済み・分析結果は未確認':'前回の結果はまだ未確認です。時間をおいて再確認できます。')
    }else if(step==='accept'&&ok('reject',n)){
     finish('前回の原本を確認できません。未送信です。')
    }else if(step==='accept'&&ok('accept',n)&&hex(e.data.rnonce)&&Array.isArray(e.data.missing)){
     if(changed())return finish('端末の状態が変わりました。再試行してください');
     r=e.data.rnonce;
     if(e.data.missing.length){
      clearTimeout(t);step='missing';
      show('前回から消えた記録が'+e.data.missing.length+'件あります。自分で削除した場合だけ続けてください。');
      $('Actions').hidden=false;$('Send').textContent='削除を確認して送信';
      post('foreground',{rnonce:r});return
     }
     transmit()
    }else if(step==='sent'&&ok('stage',n,r)&&e.data.sha256===meta.sha256){
     const s=e.data.stage;
     if(s==='received'&&resume&&e.data.temporary&&pending()?.ticket===n){
      show('受取済み。保存画面に戻ってください。');
      try{w.focus();if(!changed())window.close()}catch{}
     }
     if(s==='unknown'&&verified)return finish('原本照合済み・分析結果は未確認です。保存結果を確認してください。');
     if(s==='failed')return finish(verified?'原本照合済み・分析未完了':'同期中断・原本未確認');
     if(s==='original-verified'){verified=true;show('原本照合済み・分析待ち')}
     if(s==='analysis-done'&&verified)complete(e.data.receipt)
    }
   }catch{finish('通信を中断しました。再試行してください')}
  }
  function transmit(){
   if(changed()||!w||w.closed)return finish('未送信です。状態が変わりました。');
   const current=pending();
   if(current?.ticket!==prior?.ticket)return finish('別の送信があります。保存結果を確認してください。');
   try{localStorage.setItem(pendingKey,JSON.stringify({...meta,ticket:n}))}
   catch{return finish('確認用の番号を保存できないため未送信です。')}
   step='sent';post('data',{rnonce:r,approved,buf},[buf]);
   show('データ送信済み。保存画面を開いたままにしてください。');
   wait(120000,'保存結果は未確認です。再送せず「保存結果を確認」を押してください。')
  }
  try{
   changed=()=>localStorage.getItem(optKey)!=='on';
   if(!lookup){
   const why=guard();if(why)return finish(why);
   const d=get();
   if(d.storageKey!==key||!d.sessions.length)return finish('終了した台がありません');
   ids=[...records(d.sessions,d.cur).ids];
   sentGen=generation();
   changed=()=>guard()||generation()!==sentGen||localStorage.getItem(optKey)!=='on';
   buf=new TextEncoder().encode(JSON.stringify(d,null,2)).buffer;
   if(buf.byteLength>=12000000)return finish('原本が12MB以上です。手動のJSON書き出しを使ってください');
   meta={sha256:await sha(buf),bytes:buf.byteLength,counts:counts(d),exportedAt:d.exportedAt};
   let [a,b,c,l,k]=meta.counts;
   if(changed())return finish('状態が変わりました。再試行してください');
   show('終了 '+a+'台・稼働中 '+b+'台・出来事 '+c+'件・入出金 '+l+'件・店舗 '+k+'件\n'+(buf.byteLength/1e6).toFixed(2)+' MB ／ '+new Date(meta.exportedAt).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo'})+' 日本時間 ／ '+meta.sha256.slice(0,8));
   $('Actions').hidden=false;
   if(prior)show(msg.textContent+'\n前回の結果は未確認です。新しく送ると確認対象が切り替わります。');
   }
   $('Cancel').onclick=()=>{
    if(['start','retry','missing'].includes(step)){
     try{if(w)post('cancel')}catch{}
     finish('キャンセルしました。保存していません。')
    }
   };
   $('Send').onclick=()=>{
    if(step==='missing'){
     approved=true;$('Actions').hidden=true;try{transmit()}catch{finish('送信中断・結果未確認')}return
    }
    if(step==='retry'){
     $('Actions').hidden=true;
     try{
      if(!w||w.closed||changed())return finish('送信を中止しました。最初からやり直してください');
      step='ready';n=nonce();post('retry');
      wait(30000,'接続できません。受信画面を開き直してください。今回のデータは未送信です。');
     }catch{finish('送信を中止しました')}
     return
    }
    if(step!=='start')return;
    $('Actions').hidden=true;
    try{
     if(changed())return finish('状態が変わりました。再試行してください');
     step='ready';addEventListener('message',recv);
     w=resume?window.opener:window.open(RCV+'/receive','_blank');
     if(resume)post('resume');
     if(!w)return finish('ポップアップが拒否されました。手動のJSON書き出しを使ってください');
     t=setTimeout(()=>{
      if(step!=='ready')return finish('受信ページの準備ができませんでした');
      step='retry';show('未送信です。受信タブでGoogle接続が終わったら、タブを閉じずにここに戻ってください。');
      $('Actions').hidden=false;$('Send').textContent=lookup?'保存結果を再確認':'接続を再確認して送信';
      clearTimeout(t)
     },30000);
     poll=setInterval(()=>{if(w.closed)finish(step==='sent'?'受信画面が閉じました。結果未確認':'受信画面で「記録ツールを開き直す」を押してください。画面を閉じた場合はもう一度押してください')},500)
    }catch{finish('受信画面を開けませんでした')}
   };
   if(lookup)$('Send').onclick();
  }catch{finish('データの確認に失敗しました')}
 }
}
return {mount,match,compare,counts,sha,hex,nonce,block,REC,RCV}
})();
if(typeof module!=='undefined')module.exports=RecSync;
