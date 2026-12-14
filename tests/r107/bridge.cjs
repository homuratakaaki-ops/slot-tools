'use strict';
// Offline build only. Input is the private, authenticated HTML, never the public login page.
const fs=require('node:fs'),path=require('node:path');
function integrate(html){
 function one(anchor,replacement){
  if(html.split(anchor).length!==2)throw Error('受信側の版を確認してください '+anchor.slice(0,22));
  html=html.replace(anchor,()=>replacement)
 }
 const src=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
 const start='function attach110(cid,owner){';
 one(start,src('../../tools/rec/sync.js')+'\n'+src('receiver.js')+'\n'+start+ `
 let direct107=null;
 function connect107(){
  if(location.pathname!=='/receive'||!id||!token||direct107)return;
  link.disabled=file.disabled=memo.disabled=send.disabled=true;
  direct107={done:false};
  state.textContent='本人確認済み。送信待ちです。元の画面で再確認が出たら押してください。';
  async function readIndex(){
   await check(id);
   const result=await fetch('https://sheets.googleapis.com/v4/spreadsheets/'+id+'/values/'+encodeURIComponent('索引!B9'),{headers:{Authorization:'Bearer '+token},cache:'no-store'});
   if(!result.ok)throw Error();
   return (await result.json()).values?.[0]?.[0]
  }
  receive107({
   async lookup(ticket,requested){
    const prev=await this.previous(),p=prev.file.appProperties;
    if(p.syncTicket!==ticket||p.syncRequest!==requested){
     if(prev.hash===requested)return {sha256:prev.hash,exportedAt:prev.doc.exportedAt,complete:false};
     return null
    }
    const receipt={sha256:prev.hash,exportedAt:prev.doc.exportedAt,complete:false};
    const index=await readIndex();
    receipt.complete=/^[0-9a-f]{64}$/.test(p.syncIndex)&&index===p.syncIndex;
    return receipt
   },
   previous:async()=>{
    await check(id);
    const q="trashed=false and appProperties has { key='backup107' and value='"+id+"' }";
    const response=await fetch(drive+'files?q='+encodeURIComponent(q)+'&fields=nextPageToken,incompleteSearch,files(id,shared,ownedByMe,appProperties)&pageSize=100',{headers:{Authorization:'Bearer '+token},cache:'no-store'});
    if(!response.ok)throw Error();
    const list=await response.json();
    if(list.nextPageToken||list.incompleteSearch)throw Error();
    const latest=list.files.filter(x=>x.appProperties?.ready==='1').sort((a,b)=>Number(b.appProperties.when)-Number(a.appProperties.when))[0];
    if(!latest||latest.shared!==false||!latest.ownedByMe)throw Error();
    const raw=await fetch(drive+'files/'+latest.id+'?alt=media',{headers:{Authorization:'Bearer '+token},cache:'no-store'});
    if(!raw.ok)throw Error();
    const bytes=await raw.arrayBuffer(),hash=await RecSync.sha(bytes);
    if(hash!==latest.appProperties.sha)throw Error();
    const old=JSON.parse(new TextDecoder().decode(bytes));
    if(old.storageKey!=='slot-tools-rec'||!Array.isArray(old.sessions)||!old.sessions.length)throw Error();
    return {rows:old.sessions,hash,doc:old,file:latest}
   },
   async commit({buf,doc,notes,previous,repeat,confirmBackup,ticket,requested,receipt}){
    el('backup').textContent=out.textContent=el('preview').textContent='';
    direct107.done=false;
    direct107.file=new File([buf],'sync.json',{type:'application/json'});
    direct107.previous=previous;
    direct107.confirmBackup=async()=>{
     await confirmBackup();
     el('backup').textContent=repeat?'保存済みの原本を照合しました。':'原本照合済み';
    };
    direct107.repeat=repeat;
    data=transform110(doc,notes);
    await send.onclick();
    if(!direct107.done)throw Error();
    try{
    const latest=await this.previous();
    if(latest.hash!==receipt.sha256||!direct107.index||await readIndex()!==direct107.index)throw Error();
    const props={syncTicket:ticket,syncRequest:requested,syncIndex:direct107.index};
    const result=await fetch(drive+'files/'+latest.file.id+'?fields=appProperties',{
     method:'PATCH',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
     body:JSON.stringify({appProperties:props})
    });
    if(!result.ok)throw Error();
    const saved=(await result.json()).appProperties;
    if(!Object.keys(props).every(k=>saved[k]===props[k]))throw Error()
    }catch{throw Object.assign(Error(),{resultUnknown:true})}
   }
  },t=>{
   if(t==='前回の原本を確認中'||t.startsWith('保存結果を確認中'))el('backup').textContent=out.textContent=el('preview').textContent='';
   state.textContent=t
  })
 }
 `);
 one('const f=file.files[0],time=Date.parse(data.time)',"const f=direct107?.file||file.files[0],time=Date.parse(data.time)");
 one('let all=await list();',`let all=await list();
 if(direct107&&props(all.find(x=>props(x).ready==='1')).sha!==direct107.previous)throw Error();`);
 one('try{await backup107()}catch','try{if(!direct107?.repeat)await backup107();if(direct107)await direct107.confirmBackup()}catch');
 const ok="el('preview').textContent='同期済み';";
 if(html.split(ok).length!==3)throw Error('status layout');
 html=html.replaceAll(ok,ok+'if(direct107){direct107.done=true;direct107.index=hash;}');
 one("state.textContent='本人のみ・接続済み。'","state.textContent='本人のみ・接続済み。';queueMicrotask(connect107)");
 one('function lock(v){','function lock(v){if(direct107){busy=v;link.disabled=file.disabled=memo.disabled=send.disabled=true;return}');
 return html
}
module.exports=integrate;
