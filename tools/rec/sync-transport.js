/* Google boundary. Tokens stay in memory and are cleared on page exit. */
(function(root){
'use strict';
const ORIGIN='https://slot-tools.jp',PATH='/tools/rec/sync.html';
// Production OAuth client is not specified in R107-B295. Never inherit a trial ID.
const CLIENT=document.querySelector('meta[name="google-signin-client_id"]')?.content||'';
const SCOPE='https://www.googleapis.com/auth/drive.file';
const BASE={drive:'https://www.googleapis.com/drive/v3',upload:'https://www.googleapis.com/upload/drive/v3',sheets:'https://sheets.googleapis.com/v4'};
let token=null,expires=0,owner=null,prepared=false;
const validOrigin=()=>location.origin===ORIGIN&&location.pathname===PATH&&!location.search&&!location.hash&&window.top===window;
const clear=()=>{token=null;expires=0;owner=null;};
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function requireOrigin(){if(!validOrigin())throw Error('正規の同期ページから開いてください');}
async function prepare(){
  requireOrigin();if(prepared)return;
  if(!/^[A-Za-z0-9-]+\.apps\.googleusercontent\.com$/.test(CLIENT))throw Error('本番用Google認証の設定が未確定です。通信は開始していません');
  await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.onload=resolve;s.onerror=()=>reject(Error('Google本人確認を読み込めません'));document.head.append(s);});
  prepared=true;
}
function authenticate(){
  requireOrigin();clear();if(!prepared)throw Error('Google本人確認の準備が必要です');
  return new Promise((resolve,reject)=>{
    const api=google.accounts.oauth2;
    api.initTokenClient({client_id:CLIENT,scope:SCOPE,include_granted_scopes:false,prompt:'select_account',
      error_callback:()=>{clear();reject(Error('Google本人確認が中断しました'));},
      callback:r=>{
        if(r.error||!r.access_token||r.scope?.trim()!==SCOPE||!api.hasGrantedAllScopes(r,SCOPE)||!Number.isFinite(+r.expires_in)||+r.expires_in<=30){clear();reject(Error('Googleアクセス許可を確認できません'));return;}
        token=r.access_token;expires=Date.now()+Math.min(+r.expires_in,3600)*1000;resolve();
      }}).requestAccessToken();
  });
}
// Session URL never leaves this closure. On re-entry query acknowledged bytes first.
let session;
async function uploadRaw(meta,bytes,exists,checkpoint){
  const total=bytes.length,key=JSON.stringify([meta,total]);
  const stop=()=>{throw Error('原本の送信状態を確認できません。続きから再開してください');};
  if(!total||!meta.id||!(bytes instanceof Uint8Array))stop();
  if(session?.key!==key)session=null;
  let probe=!!session,attempts=0,expired=false;
  async function retry(){
    if(attempts>=5){if(await exists()){session=null;return true;}stop();}
    await pause(1000*2**attempts++);checkpoint();probe=!!session;return false;
  }
  for(;;){
    checkpoint();
    if(!token||Date.now()+15000>=expires)throw Error('Google本人確認の期限です。続きから接続してください');
    const start=!session,offset=session?.offset||0,end=Math.min(total,offset+1048576);
    const headers={Authorization:'Bearer '+token};
    if(start)Object.assign(headers,{'Content-Type':'application/json','X-Upload-Content-Type':'application/json','X-Upload-Content-Length':String(total)});
    else{
      headers['Content-Range']=probe?'bytes */'+total:'bytes '+offset+'-'+(end-1)+'/'+total;
      if(!probe){headers['Content-Type']='application/json';session.high=Math.max(session.high,end);}
    }
    let res;
    try{
      res=await fetch(start?BASE.upload+'/files?uploadType=resumable&fields=id':session.url,{
        method:start?'POST':'PUT',headers,body:start?JSON.stringify(meta):probe?null:bytes.subarray(offset,end),
        redirect:'error',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(60000)});
    }catch{if(await retry())return;continue;}
    let limited=res.status===429;
    if(res.status===403){
      const info=await res.json().catch(()=>null);
      limited=['rateLimitExceeded','userRateLimitExceeded'].includes(info?.error?.errors?.[0]?.reason);
    }
    if(limited||res.status>=500||res.status===408){if(await retry())return;continue;}
    if(res.status===409||(!start&&res.status===404)){
      if(await exists()){session=null;return;}
      if(res.status!==404||expired)stop();
      expired=true;session=null;probe=false;continue;
    }
    if(start){
      const url=res.headers.get('Location');
      if(res.status!==200||!url?.startsWith(BASE.upload+'/')||new URL(url).pathname!=='/upload/drive/v3/files'||url.includes('#'))stop();
      session={key,url,offset:0,high:0};probe=false;continue;
    }
    if(res.status===200||res.status===201){
      const file=await res.json().catch(()=>null);
      if(!file){if(await retry())return;continue;}
      if(file.id!==meta.id)stop();
      session=null;return;
    }
    if(res.status!==308)stop();
    const range=res.headers.get('Range'),match=/^bytes=0-(\d+)$/.exec(range);
    // A missing Range and a CORS-hidden Range look identical. Never infer zero.
    if(range===null){
      if(!probe){probe=true;continue;}
      if(await exists()){session=null;return;} // caller verifies metadata and full SHA
      stop();
    }
    if(!match)stop();
    const next=Number(match[1])+1;
    if(next>session.high||next>=total||next<offset)stop();
    if(next===offset&&!probe){if(await retry())return;continue;}
    session.offset=next;probe=false;
  }
}
async function request(service,path,method='GET',body,headers={}){
  requireOrigin();if(!BASE[service]||!path.startsWith('/')||path.includes('..'))throw Error('通信先が不正です');
  if(!token||Date.now()+15000>=expires)throw Error('Google本人確認の期限が近いため、続きから接続してください');
  const response=await fetch(BASE[service]+path,{method,headers:{Authorization:'Bearer '+token,...(body!==undefined?{'Content-Type':'application/json'}:{}),...headers},body:body===undefined?undefined:typeof body==='string'?body:JSON.stringify(body),redirect:'error',credentials:'omit',cache:'no-store'});
  if(!response.ok){const error=Error('Google通信が停止しました（'+response.status+'）');error.status=response.status;throw error;}
  if(response.status===204)return null;
  return path.includes('alt=media')?new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(await response.arrayBuffer()):response.json();
}
async function identify(){const data=await request('drive','/about?fields=user(permissionId)');owner=data.user?.permissionId;if(typeof owner!=='string'||!owner)throw Error('Google所有者を確認できません');return RecSyncClient.sha(owner);}
function ownerOnly(f){return !!owner&&f?.ownedByMe===true&&f.shared===false&&f.trashed===false&&!f.driveId&&Array.isArray(f.owners)&&f.owners.length===1&&f.owners[0].me===true&&f.owners[0].permissionId===owner&&Array.isArray(f.permissions)&&f.permissions.length===1&&f.permissions[0].type==='user'&&f.permissions[0].role==='owner'&&f.permissions[0].id===owner&&f.permissions[0].deleted!==true;}
window.addEventListener('pagehide',()=>{session=null;clear();});
root.RecSyncTransport=Object.freeze({validOrigin,prepare,authenticate,identify,ownerOnly,uploadRaw,request,pause,clear});
})(globalThis);
