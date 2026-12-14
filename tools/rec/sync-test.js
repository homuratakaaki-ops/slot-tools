'use strict';
// R107-A only. No Drive token or production storage access.
const SyncA=(()=>{
const REC='https://slot-tools.jp', RCV='https://vivy-sync-test.homuratakaaki.workers.dev';
const nonce=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
const sha=async buf=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buf)),x=>x.toString(16).padStart(2,'0')).join('');
const hex=x=>typeof x==='string'&&/^[a-f0-9]{32}$/.test(x);
function block(s){
 return s.start?'起動中です':s.broken?'破損したデータがあります':s.stale||s.gen!==s.disk?'別タブの更新を確認してください':s.missing?'機種情報が不足しています':!s.ok?'端末への保存に失敗しています':s.flush||s.put||s.del?'書き込み中です。少し待って再試行してください':'';
}
function demo(){
 const time='2026-12-01T01:00:00.000Z';
 return Array.from({length:534},(_,i)=>({id:'demo-'+i,machine:i%2?'架空A':'架空B',startAt:time,endAt:time,events:Array.from({length:i<347?29:28},()=>({type:'memo',at:time,text:'架空'.repeat(65)}))}));
}
function counts(d){return [d.sessions.length,+!!d.cur,[...d.sessions,...(d.cur?[d.cur]:[])].reduce((n,s)=>n+s.events.length,0),d.ledger.events.length,d.stores.length]}
function compare(d,prev){
 if(!d.sessions.length||d.sessions.length*2<prev.length)throw Error('0件、または前回の半分未満です');
 const ids=new Set(d.sessions.map(s=>s.id));
 if(ids.size!==d.sessions.length)throw Error('IDが重複しています');
 return prev.filter(s=>!ids.has(s.id));
}
function match(e,origin,source,type,n,r){
 const m=e.data;
 return !!source&&e.source===source&&e.origin===origin&&m?.v===1&&m.type===type&&
 (n===undefined||hex(n)&&m.nonce===n)&&(r===undefined||hex(r)&&m.rnonce===r);
}
function mount({get,guard,key}){
 const $=x=>document.getElementById('a'+x),opt=$('Opt'),btn=$('Go'),msg=$('Msg'),optKey=key+':syncOptIn';
 let busy=false;
 const show=t=>msg.textContent=t;
 try{opt.checked=!!localStorage.getItem(optKey)}catch{}
 btn.hidden=!opt.checked;
 opt.onchange=async()=>{
  btn.hidden=!opt.checked;
  try{
   if(!opt.checked){localStorage.removeItem(optKey);show('同期をオフにしました');return}
   localStorage.setItem(optKey,'on');
   let ok=await navigator.storage?.persist?.();
   if(opt.checked) $('Persist').textContent=ok?'長期保存が許可されました':'長期保存の許可なしでも試験できます';
  }catch{$('Persist').textContent='保存許可の確認不可。試験は続けられます'}
 };
 btn.onclick=async()=>{
  if(busy||!opt.checked)return;
  if(location.origin!==REC)return show('試験サーバーから開いてください');
  busy=btn.disabled=opt.disabled=true;
  let w,t,poll,step='start',r,meta,buf,verified=false;
  const n=nonce();
  function finish(tip){
   step='end';clearTimeout(t);clearInterval(poll);removeEventListener('message',recv);
   busy=btn.disabled=opt.disabled=false;show(tip)
  }
  function wait(ms,tip){clearTimeout(t);t=setTimeout(()=>finish(tip),ms)}
  function post(type,extra={},transfer=[]){w.postMessage({type,v:1,nonce:n,...extra},RCV,transfer)}
  function recv(e){
   const ok=(type,...args)=>match(e,RCV,w,type,...args);
   try{
    if(step==='ready'&&ok('ready')){
     step='accept';post('offer',meta)
    }else if(step==='accept'&&ok('accept',n)&&hex(e.data.rnonce)){
     if(guard())return finish('端末の状態が変わりました。再試行してください');
     step='sent';r=e.data.rnonce;post('data',{rnonce:r,buf},[buf]);
     show('試験データ送信済み。原本の照合待ち');wait(120000,'受信画面で結果を確認してください')
    }else if(step==='sent'&&ok('stage',n,r)){
     const s=e.data.stage;
     if(s==='failed')return finish(verified?'原本照合済み・分析未完了':'試験中断・原本未確認');
     if(s==='original-verified'){verified=true;show('原本照合済み・分析待ち')}
     if(s==='analysis-done'&&verified){
      let tip='試験成功　原本照合済み・分析完了';
      try{localStorage.setItem(key+':lastSync',JSON.stringify({...meta,at:Date.now()}))}catch{tip+='（日時の端末保存に失敗）'}
      finish(tip)
     }
    }
   }catch{finish('通信を中断しました。再試行してください')}
  }
  try{
   const why=guard();if(why)return finish(why);
   const d=get();
   if(d.storageKey!=='slot-tools-rec-sync-test'||d.sessions.some(s=>!/^demo-\d+$/.test(s.id))||d.cur||d.entries.length||d.stores.length||d.ledger.events.length)return finish('架空の見本専用です');
   buf=new TextEncoder().encode(JSON.stringify(d,null,2)).buffer;
   meta={sha256:await sha(buf),bytes:buf.byteLength,counts:counts(d),exportedAt:d.exportedAt};
   let [a,b,c,l,k]=meta.counts;
   if(guard())return finish('状態が変わりました。再試行してください');
   show('終了 '+a+'台・稼働中 '+b+'台・出来事 '+c+'件・入出金 '+l+'件・店舗 '+k+'件\n'+(buf.byteLength/1e6).toFixed(2)+' MB ／ '+new Date(meta.exportedAt).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo'})+' 日本時間 ／ '+meta.sha256.slice(0,8));
   $('Send').hidden=false;
   $('Send').onclick=()=>{
    if(step!=='start')return;
    $('Send').hidden=true;
    try{
     if(guard())return finish('状態が変わりました。再試行してください');
     step='ready';addEventListener('message',recv);
     w=window.open(RCV+'/receive','slot-sync');
     if(!w)return finish('ポップアップが拒否されました。手動のJSON書き出しを使ってください');
     wait(30000,'受信ページの準備ができませんでした。ログイン後はもう一度押してください');
     poll=setInterval(()=>{if(w.closed)finish(step==='sent'?'受信画面が閉じました。結果未確認':'ログイン後はもう一度押してください')},500)
    }catch{finish('試験画面を開けませんでした')}
   };
  }catch{finish('データの確認に失敗しました')}
 }
}
return {mount,match,compare,counts,sha,hex,nonce,block,demo,REC,RCV}
})();
if(typeof module!=='undefined')module.exports=SyncA;
