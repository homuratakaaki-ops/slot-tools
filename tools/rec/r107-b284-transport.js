'use strict';
// In production this page is inert anywhere except the exact dedicated origin/path.
window.B284Transport=(()=>{
 const origin='https://slot-tools.jp', path='/tools/rec/r107-b284-test.html';
 const client='931700843211-vipl02iggi3b780a0663dkgs4l8s4qpg.apps.googleusercontent.com';
 const scope='https://www.googleapis.com/auth/drive.file';
 const pinned='c268b25c74813943400b65045b1bd4556b968e3853209b28318ee16425d5e0b8';
 const drive='https://www.googleapis.com', sheets='https://sheets.googleapis.com';
 const dp='/drive/v3/files',sp='/sheets/v4/spreadsheets',fields='id,name,mimeType,ownedByMe,shared,trashed,size,driveId,owners(me,permissionId),permissions(id,type,role,deleted),appProperties';
 let token=null,expiry=0,owner=null,active=false,loaded=false;
 const assert=(x,m)=>{if(!x)throw Error(m)};
 const validOrigin=()=>location.origin===origin&&location.pathname===path&&location.search===''&&window.top===window;
 const pause=ms=>new Promise(r=>setTimeout(r,ms));
 const hash=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x))),v=>v.toString(16).padStart(2,'0')).join('');
 const ledger={read:[],write:[]};
 async function throttle(kind){
  const a=ledger[kind];while(a.length&&Date.now()-a[0]>=61000)a.shift();
  if(a.length>=45){const until=a[0]+61000;while(Date.now()<until){assert(token&&Date.now()+15000<expiry,'Googleの認証期限が近いため再接続してください');await pause(Math.min(1000,until-Date.now()))}return throttle(kind)}
  a.push(Date.now());
 }
 function clear(){token=null;expiry=0;owner=null;active=false}
 window.addEventListener('pagehide',clear);
 async function prepare(){assert(validOrigin(),'試験専用の正規ページ以外では開始しません');if(loaded)return;
  await new Promise((ok,no)=>{const script=document.createElement('script');let done=false;const finish=error=>{if(done)return;done=true;clearTimeout(timer);error?no(Error(error)):ok()};const timer=setTimeout(()=>finish('Google認証の読み込みが中断しました'),30000);
   script.src='https://accounts.google.com/gsi/client';script.async=true;script.onload=()=>{if(!window.google?.accounts?.oauth2)finish('Google認証を使用できません');else finish()};script.onerror=()=>finish('Google認証の読み込みに失敗');document.head.append(script)});
  loaded=true;
 }
 // This call MUST run directly from click, before any await that loses activation.
 function authenticate(){assert(loaded&&validOrigin(),'正規ページ・認証準備を確認してください');clear();const api=window.google.accounts.oauth2;
  return new Promise((ok,no)=>{let done=false;const finish=(err,r)=>{if(done)return;done=true;clearTimeout(timer);if(err){clear();no(Error(err));return}try{assert(typeof r?.access_token==='string'&&r.access_token.length>0&&!r.error&&api.hasGrantedAllScopes(r,scope),'必要なGoogleアクセス許可がありません');
    assert(typeof r.scope==='string'&&r.scope.trim()===scope,'想定外のGoogleアクセス許可です');
    const seconds=Number(r.expires_in);assert(Number.isFinite(seconds)&&seconds>30,'認証期限が不正です');assert(validOrigin(),'起点不一致');token=r.access_token;expiry=Date.now()+Math.min(seconds,3600)*1000;active=true;ok()}catch(e){clear();no(e)}};
   const timer=setTimeout(()=>finish('Google認証の応答がありません'),180000);
   try{api.initTokenClient({client_id:client,scope,prompt:'select_account',include_granted_scopes:false,error_callback:()=>finish('Google認証が中断されました'),callback:r=>finish(null,r)}).requestAccessToken()}catch{finish('Google認証を開始できません')}
  });
 }
 function endpoint(p,method){
  const u=new URL(p,drive);assert(p.startsWith('/')&&!p.startsWith('//')&&u.origin===drive&&!u.hash&&!u.username&&!u.password,'許可されていない通信先');const x=u.pathname;
  const id='[A-Za-z0-9_-]{1,180}',file=new RegExp('^/drive/v3/files/'+id+'$'),sheet=new RegExp('^/sheets/v4/spreadsheets/('+id+')(?::batchUpdate|/values:batchGet|/values/[^/]+)?$');
  let url;
  if(method==='GET'&&(x===dp||x===dp+'/generateIds'||file.test(x)||x==='/drive/v3/about'))url=u;
  else if(method==='POST'&&(x==='/upload/drive/v3/files'||x===dp))url=u;
  else if(sheet.test(x)&&(method==='GET'&&!x.endsWith(':batchUpdate')||method==='POST'&&x.endsWith(':batchUpdate'))){url=new URL(x.replace('/sheets','')+u.search,sheets)}
  else throw Error('許可されていないAPI経路');
  return url;
 }
 async function request(p,opts={},missing=false){
  assert(validOrigin()&&active&&token&&Date.now()+15000<expiry,'Googleに再接続してください');const method=opts.method||'GET',url=endpoint(p,method);
  if(url.origin===sheets)await throttle(method==='GET'?'read':'write');
  opts.beforeSend?.();
  assert(token&&Date.now()+15000<expiry,'Googleに再接続してください');
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),45000);let r;
  try{r=await fetch(url.href,{method,headers:{...(opts.headers||{}),Authorization:'Bearer '+token},body:opts.body,cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:controller.signal});
   // Read body within the timeout; never return a live stream to caller.
   if(missing&&r.status===404)return null;
   if(!r.ok){if(r.status===401)clear();throw Error(r.status===429?'Googleの通信回数制限。1分ほど待って再開してください':'Google HTTP '+r.status+'。保存状態を確認して再開してください')}
   return new Response(await r.arrayBuffer(),{status:200,headers:{'Content-Type':r.headers.get('Content-Type')||'application/json'}})
  }catch(e){if(e.name==='AbortError')throw Error('通信時間切れ。保存状態を確認して再開してください');if(e instanceof TypeError)throw Error('通信が中断しました。保存状態を確認して再開してください');throw e}finally{clearTimeout(timer)}
 }
 const get=async p=> (await request(p)).json();
 function ownerOnly(f){return typeof owner==='string'&&f?.ownedByMe===true&&f.shared===false&&f.trashed===false&&!f.driveId&&Array.isArray(f.owners)&&f.owners.length===1&&f.owners[0].me===true&&f.owners[0].permissionId===owner&&Array.isArray(f.permissions)&&f.permissions.length===1&&f.permissions[0].type==='user'&&f.permissions[0].role==='owner'&&f.permissions[0].id===owner&&f.permissions[0].deleted!==true}
 async function verifyOwner(){
  const a=await get('/drive/v3/about?fields=user(permissionId)');assert(typeof a?.user?.permissionId==='string'&&a.user.permissionId.length>0,'Google利用者の識別に失敗');owner=a.user.permissionId;
  const q=new URLSearchParams({q:"trashed=false and 'me' in owners and mimeType='application/vnd.google-apps.spreadsheet' and name='R107-B 架空534台 保存試験'",spaces:'drive',corpora:'user',pageSize:'100',fields:'incompleteSearch,nextPageToken,files('+fields+')'});
  const a2=await get(dp+'?'+q);assert(a2.incompleteSearch===false&&!a2.nextPageToken&&Array.isArray(a2.files)&&a2.files.length===1,'本人確認用の試験ファイルが一意ではありません');
  const f=a2.files[0];assert(f.name==='R107-B 架空534台 保存試験'&&f.mimeType==='application/vnd.google-apps.spreadsheet'&&ownerOnly(f)&&await hash(f.id)===pinned,'本人確認ができません。書き込みは行いません');
 }
 return Object.freeze({prepare,authenticate,verifyOwner,request,ownerOnly,clear,fields,validOrigin});
})();
