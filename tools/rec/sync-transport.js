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
async function request(service,path,method='GET',body,headers={}){
  requireOrigin();if(!BASE[service]||!path.startsWith('/')||path.includes('..'))throw Error('通信先が不正です');
  if(!token||Date.now()+15000>=expires)throw Error('Google本人確認の期限が近いため、続きから接続してください');
  const response=await fetch(BASE[service]+path,{method,headers:{Authorization:'Bearer '+token,...(body!==undefined?{'Content-Type':'application/json'}:{}),...headers},body:body===undefined?undefined:typeof body==='string'?body:JSON.stringify(body),redirect:'error',credentials:'omit',cache:'no-store'});
  if(!response.ok){const error=Error('Google通信が停止しました（'+response.status+'）');error.status=response.status;throw error;}
  if(response.status===204)return null;
  return path.includes('alt=media')?response.text():response.json();
}
async function identify(){const data=await request('drive','/about?fields=user(permissionId)');owner=data.user?.permissionId;if(typeof owner!=='string'||!owner)throw Error('Google所有者を確認できません');return RecSyncClient.sha(owner);}
function ownerOnly(f){return !!owner&&f?.ownedByMe===true&&f.shared===false&&f.trashed===false&&!f.driveId&&Array.isArray(f.owners)&&f.owners.length===1&&f.owners[0].me===true&&f.owners[0].permissionId===owner&&Array.isArray(f.permissions)&&f.permissions.length===1&&f.permissions[0].type==='user'&&f.permissions[0].role==='owner'&&f.permissions[0].id===owner&&f.permissions[0].deleted!==true;}
window.addEventListener('pagehide',clear);
root.RecSyncTransport=Object.freeze({validOrigin,prepare,authenticate,identify,ownerOnly,request,pause,clear});
})(globalThis);
