'use strict';
const O='5cfbef218081cd302ae46b5e938a5a492416077ad822e3f022f0f2b59c46d599',P='4e7a30d2b44570753426436b67cb82a2dd28d3c43490d213f411c1fcfd05ce80',ROOT='B284-GENESIS',BASE=284000000,INDEX=28400;
const c='live-03',rawName='R107-B284-live-03-架空原本.json',sheetName='R107-B284-live-03-架空分析',T=window.B284Transport,tag='r107B284',rawTag='live-03-raw',sheetTag='live-03-sheet';
const $=id=>document.getElementById(id),go=$('go'),stop=$('stop'),status=$('status'),detail=$('detail'),mode=$('mode'),enc=new TextEncoder();
let aborted=false;
const guard=(ok,m)=>{if(!ok)throw Error(m)};
const sha=async v=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',typeof v==='string'?enc.encode(v):v)),n=>n.toString(16).padStart(2,'0')).join('');
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const checkStop=()=>guard(!aborted,'安全に中断しました');
function display(id,msg,good=false){const el=$(id);el.textContent=msg;el.className=good?'ok':''}
const note=(msg,desc='')=>{status.textContent=msg;detail.textContent=desc};
function dbOpen(){return new Promise((resolve,reject)=>{const r=indexedDB.open('R107-B284-TEST-ONLY',1);r.onupgradeneeded=()=>r.result.createObjectStore('jobs');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function io(write,value){const db=await dbOpen();try{return await new Promise((resolve,reject)=>{const t=db.transaction('jobs',write?'readwrite':'readonly'),s=t.objectStore('jobs'),r=write?s.put(value,c):s.get(c);t.oncomplete=()=>resolve(write?undefined:r.result);t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error||Error('端末保存が中断されました'));})}finally{db.close()}}
const save=async j=>{await io(true,j);const q=await io(false);guard(same(q,j),'端末保存の読み戻し不一致')};
async function req(path,options={},missing=false){checkStop();return T.request(path,{...options,beforeSend:checkStop},missing)}
const json=async(path,body,missing=false)=>{const r=await req(path,body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)},missing);return r?await r.json():null};
const dp='/drive/v3/files',sp='/sheets/v4/spreadsheets',mimeRaw='application/json',mimeSheet='application/vnd.google-apps.spreadsheet';
const idOk=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,180}$/.test(x);
const creationAllowed=()=>guard(creation,'新規作成は最初の1端末のみ。既存の試験ファイルが見つからないため停止します。');
const getMeta=async(id,missing=false)=>{guard(idOk(id),'ファイルID不正');return json(dp+'/'+encodeURIComponent(id)+'?fields='+encodeURIComponent(T.fields),undefined,missing)};
function fileOK(f,name,mime,kind,rawId){return idOk(f?.id)&&T.ownerOnly(f)&&f.name===name&&f.mimeType===mime&&f.appProperties?.[tag]===kind&&f.appProperties?.r107B284Hash===O&&(kind===rawTag?Number(f.size)===1448658:f.appProperties?.r107B284Raw===rawId)}
async function find(name,mime,kind,rawId){const u=new URLSearchParams({q:"trashed = false and (name = '"+name+"' or appProperties has { key='"+tag+"' and value='"+kind+"' })",spaces:'drive',corpora:'user',fields:'nextPageToken,incompleteSearch,files('+T.fields+')',pageSize:'100'});const a=await json(dp+'?'+u);guard(a.incompleteSearch===false&&!a.nextPageToken&&Array.isArray(a.files)&&a.files.length<=1,'試験ファイルの検索が一意ではありません');if(!a.files.length)return null;const f=a.files[0];guard(fileOK(f,name,mime,kind,rawId),'試験ファイルの所有条件・識別子が不一致');return f}
async function rawVerify(id){const f=await getMeta(id,true);if(!f)return false;guard(f.id===id&&fileOK(f,rawName,mimeRaw,rawTag),'原本の所有条件・サイズ不一致');const b=await(await req(dp+'/'+encodeURIComponent(id)+'?alt=media')).arrayBuffer();guard(await sha(b)===O,'原本照合不一致');return true}
async function rawStage(j){const found=await find(rawName,mimeRaw,rawTag);if(found){guard(!j.rawId||j.rawId===found.id,'原本ID競合');j.rawId=found.id;await save(j)}else if(!j.rawId){creationAllowed();const r=await json(dp+'/generateIds?count=1&space=drive&type=files');guard(r.ids?.length===1&&idOk(r.ids[0]),'予約ID不一致');j.rawId=r.ids[0];await save(j)}
if(!await rawVerify(j.rawId)){guard(!j.rawDone,'保存確認済み原本が見つかりません');creationAllowed();guard(!await find(rawName,mimeRaw,rawTag),'原本の作成競合');const boundary='B284_'+crypto.randomUUID().replaceAll('-','');const meta={id:j.rawId,name:rawName,mimeType:mimeRaw,appProperties:{[tag]:rawTag,r107B284Hash:O}};const body='--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify(meta)+'\r\n--'+boundary+'\r\nContent-Type: application/json\r\n\r\n'+j.raw+'\r\n--'+boundary+'--\r\n';const r=await req('/upload/drive/v3/files?uploadType=multipart&fields=id',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+boundary},body});const f=await r.json();guard(f.id===j.rawId,'原本保存応答不一致');guard(await rawVerify(j.rawId),'原本保存の確認ができません')}
guard((await find(rawName,mimeRaw,rawTag))?.id===j.rawId,'原本検索の読み戻し不一致');j.rawDone=true;await save(j);display('raw','保存・照合済み',true)}
async function sheetPrivate(id,rawId){const f=await getMeta(id);guard(f.id===id&&fileOK(f,sheetName,mimeSheet,sheetTag,rawId),'分析表の所有条件・原本識別子不一致');return f}
let activeJob=null,creation=false;
async function sheetStage(j){const found=await find(sheetName,mimeSheet,sheetTag,j.rawId);if(found){guard(!j.sheetId||j.sheetId===found.id,'分析表ID競合');j.sheetId=found.id;await save(j)}else{guard(!j.sheetId&&!j.sheetPending,'分析表作成結果が不明です。自動再作成しません');creationAllowed();j.sheetPending=true;await save(j);guard(!await find(sheetName,mimeSheet,sheetTag,j.rawId),'分析表の作成競合');const r=await json(dp+'?fields=id',{name:sheetName,mimeType:mimeSheet,appProperties:{[tag]:sheetTag,r107B284Hash:O,r107B284Raw:j.rawId}});guard(idOk(r.id),'分析表作成応答不一致');j.sheetId=r.id;await save(j)}
await sheetPrivate(j.sheetId,j.rawId);guard((await find(sheetName,mimeSheet,sheetTag,j.rawId))?.id===j.sheetId,'分析表検索の読み戻し不一致');activeJob=j;
const m=await meta(j.sheetId);const index=m.find(x=>x.sheetId===INDEX||x.title==='B284_INDEX');
if(!index){guard(m.length===1&&m[0].sheetType==='GRID','新規分析表に想定外のタブがあります');const z=m[0];guard(z.sheetId!==INDEX&&z.gridProperties?.rowCount>=1&&z.gridProperties?.columnCount>=1,'初期タブ不一致');
// The file is tagged and owner-only; preserve its default tab, never delete it.
const initial=await json(sheetPath(j.sheetId)+'/values/'+encodeURIComponent("'"+z.title.replaceAll("'","''")+"'")+'?valueRenderOption=UNFORMATTED_VALUE&fields=values');
guard(!initial.values||initial.values.every(r=>r.every(v=>v===''||v===null)),'初期タブにデータがあります。書き込みません');
await batch(j.sheetId,[add(INDEX,'B284_INDEX',2,3)])}
const check=await meta(j.sheetId);validateMeta(check.find(x=>x.sheetId===INDEX),INDEX,'B284_INDEX',2,3)}
const sh=['記録ID','店舗名','台番号','機種','開始','終了','開始実G','開始液晶G','実G','液晶G','周期等','投資円','再プレイ','差枚等','収支円','期待値円','開始メモ','終了メモ','開始総G','終了総G','状態'];
const eh=['記録ID','順','時刻','種別','実G','液晶G','周期等','モード','pt','プレート','内容','メモ','不確か','選択','当選選択','タグ'];
function project(raw){const d=JSON.parse(raw),table=[sh],events=[eh],ids=new Set(),eids=new Set();for(const s of d.sessions){guard(!ids.has(s.id),'記録ID重複');ids.add(s.id);const tr=Array(21).fill(null);tr[0]=s.id;tr[3]=s.machine;tr[4]=s.startAt;table.push(tr);for(let i=0;i<s.events.length;i++){const e=s.events[i],k=JSON.stringify([s.id,e.id]);guard(!eids.has(k),'履歴ID重複');eids.add(k);const row=Array(16).fill(null);row[0]=s.id;row[1]=i+1;row[2]=e.at;row[3]=e.type;events.push(row)}}return{table,events}}
const col=n=>{let s='';for(;n;n=Math.floor((n-1)/26))s=String.fromCharCode(65+(n-1)%26)+s;return s};
const sheetPath=id=>sp+'/'+encodeURIComponent(id);
const meta=async id=>{const m=await json(sheetPath(id)+'?fields=spreadsheetId,properties(title),sheets(properties(sheetId,title,sheetType,gridProperties(rowCount,columnCount)) )'.replaceAll(' ',''));guard(m.spreadsheetId===id&&m.properties?.title===sheetName&&Array.isArray(m.sheets),'分析表不一致');return m.sheets.map(s=>s.properties)};
function normalize(r,n,w){guard(!r.values||Array.isArray(r.values)&&r.values.length<=n,'読取範囲不一致');return Array.from({length:n},(_,i)=>{const row=r.values?.[i]||[];guard(Array.isArray(row)&&row.length<=w,'列数不一致');return Array.from({length:w},(_,j)=>row[j]===''||row[j]===undefined?null:row[j])})}
const rangeOf=(title,start,n,w)=>title+'!A'+(start+1)+':'+col(w)+(start+n);
async function values(id,title,start,n,w){const r=await json(sheetPath(id)+'/values/'+encodeURIComponent(rangeOf(title,start,n,w))+'?valueRenderOption=UNFORMATTED_VALUE&majorDimension=ROWS&fields=range,majorDimension,values');return normalize(r,n,w)}
async function grouped(id,blocks){const q=new URLSearchParams({valueRenderOption:'UNFORMATTED_VALUE',majorDimension:'ROWS',fields:'valueRanges(range,majorDimension,values)'});for(const b of blocks)q.append('ranges',rangeOf(b.title,b.start,b.rows.length,b.rows[0].length));const r=await json(sheetPath(id)+'/values:batchGet?'+q);guard(Array.isArray(r.valueRanges)&&r.valueRanges.length===blocks.length,'一括読取範囲の不一致');return blocks.map((b,i)=>{const v=r.valueRanges[i];guard(v.range===rangeOf(b.title,b.start,b.rows.length,b.rows[0].length)||v.range===rangeOf("'"+b.title+"'",b.start,b.rows.length,b.rows[0].length),'返却範囲の不一致');return normalize(v,b.rows.length,b.rows[0].length)})}
const slot=g=>{guard(Number.isSafeInteger(g)&&g>=1&&g<=999,'世代範囲不正');return BASE+g},markerName=g=>'B284_COMMIT_'+String(g).padStart(6,'0');
const add=(id,title,r,w)=>({addSheet:{properties:{sheetId:id,title,gridProperties:{rowCount:r,columnCount:w,hideGridlines:true}}}});
const put=(id,start,rows)=>({updateCells:{range:{sheetId:id,startRowIndex:start,endRowIndex:start+rows.length,startColumnIndex:0,endColumnIndex:rows[0].length},rows:rows.map(r=>({values:r.map(v=>v===null?{}:{userEnteredValue:typeof v==='number'?{numberValue:v}:{stringValue:String(v)}})})),fields:'userEnteredValue'}});
const batch=async(id,requests)=>{guard(activeJob&&id===activeJob.sheetId,'書き込み対象不一致');checkStop();await sheetPrivate(id,activeJob.rawId);if(requests.some(r=>r.addSheet?.properties?.sheetId>BASE&&r.addSheet.properties.sheetId<=BASE+999)){guard((await find(rawName,mimeRaw,rawTag))?.id===activeJob.rawId&&(await find(sheetName,mimeSheet,sheetTag,activeJob.rawId))?.id===id,'確定前の試験ファイル識別子不一致')}checkStop();return json(sheetPath(id)+':batchUpdate',{requests})};
const names=j=>['B284_T_'+j.job,'B284_E_'+j.job];
const marker=j=>['B284-v1',j.gen,j.parent,j.job,j.tableId,j.eventId,536,13276,P];
const markerHash=row=>sha(JSON.stringify(row));
function validateMeta(s,id,title,r,w){guard(s&&s.sheetId===id&&s.title===title&&s.gridProperties?.rowCount===r&&s.gridProperties?.columnCount===w,'候補タブの識別子または寸法不一致')}
async function chain(id,known){const m=await meta(id),index=m.find(s=>s.sheetId===INDEX);validateMeta(index,INDEX,'B284_INDEX',2,3);const markers=m.filter(s=>(s.sheetId>BASE&&s.sheetId<=BASE+999)||s.title.startsWith('B284_COMMIT_')).sort((a,b)=>a.sheetId-b.sheetId);let last=ROOT;const history=[],jobs=new Set();for(let i=0;i<markers.length;i++){const g=i+1,s=markers[i];validateMeta(s,slot(g),markerName(g),1,9);const [r]=await values(id,s.title,0,1,9);guard(r[0]==='B284-v1'&&r[1]===g&&r[2]===last&&/^[a-f0-9]{32}$/.test(r[3])&&!jobs.has(r[3])&&Number.isSafeInteger(r[4])&&Number.isSafeInteger(r[5])&&r[6]===536&&r[7]===13276&&r[8]===P,'確定世代の連鎖不一致');validateMeta(m.find(x=>x.sheetId===r[4]),r[4],'B284_T_'+r[3],536,21);validateMeta(m.find(x=>x.sheetId===r[5]),r[5],'B284_E_'+r[3],13276,16);last=await markerHash(r);history.push({row:r,digest:last});jobs.add(r[3])}
if(known)guard(history[known.gen-1]?.digest===known.digest,'以前の確定版が失われています');return{m,gen:history.length,digest:last,history}}
function specs(j,p){const [t,e]=names(j),b=[{title:t,id:j.tableId,start:0,rows:p.table}];for(let i=0;i<p.events.length;i+=1000)b.push({title:e,id:j.eventId,start:i,rows:p.events.slice(i,i+1000)});return b}
async function readBlock(id,b){return values(id,b.title,b.start,b.rows.length,b.rows[0].length)}
async function verify(j,p){const b=specs(j,p),out={table:null,events:[]};for(let offset=0;offset<b.length;offset+=5){const v=await grouped(j.sheetId,b.slice(offset,offset+5));for(let k=0;k<v.length;k++){const i=offset+k;guard(same(v[k],b[i].rows),'分析候補の内容・順序不一致 '+(i+1));if(i===0)out.table=v[k];else out.events.push(...v[k]);display('blocks',(i+1)+' / 15',i===14);$('progress').value=i+1}}guard(await sha(JSON.stringify(out))===P,'分析全体照合不一致')}
// Test-only gate: never inject a network error, never issue a candidate write while waiting.
async function offlineTrial(j,q,next){
 guard(same(await readBlock(j.sheetId,q),q.rows),'5ブロック目の読み戻し不一致');
 note('通信切断の操作待ち','機内モードをON（Wi-FiもOFF）にして、この画面へ戻ってください。120秒以内に回線切断を検出します。まだ再開しないでください。');
 const until=Date.now()+120000;
 while(navigator.onLine!==false){checkStop();guard(Date.now()<until,'回線切断を確認できませんでした。保存状態を確認して再開してください');await new Promise(r=>setTimeout(r,200))}
 checkStop();note('実通信断を確認中','次の分析ブロックのGoogle読取が失敗することを確認します。通信を切ったまま待ってください。');
 try{await readBlock(j.sheetId,next)}catch(e){
  checkStop();guard(navigator.onLine===false,'通信切断状態を維持できませんでした。保存状態を確認して再開してください');
  guard(/^(通信が中断しました。|通信時間切れ。)/.test(String(e.message||e)),'実通信断の確認に失敗：'+String(e.message||e));
  throw Error('実通信断を検出：5ブロック保存・次の読取失敗。通信を戻して、この停止画面を報告してください。')
 }
 throw Error('読取が成功したため実通信断は確認できません。追加書込は行いません。')
}
async function analyse(j,p){let ch=await chain(j.sheetId,j.known);if(!j.job){guard(ch.gen===0,'別の試験版が既に確定されています');const uuid=crypto.randomUUID().replaceAll('-','');j.job=uuid;j.gen=ch.gen+1;j.parent=ch.digest;j.tableId=10000000+parseInt(uuid.slice(0,8),16)%100000000;j.eventId=120000000+parseInt(uuid.slice(8,16),16)%100000000;await save(j)}
const row=marker(j),digest=await markerHash(row);
if(ch.gen>=j.gen){guard(ch.history[j.gen-1]?.digest===digest,'別の候補が先に確定しました。上書きしません');guard(ch.gen===j.gen,'この版より新しい版が確定済みです');await verify(j,p);return finish(j,digest)}
guard(ch.gen===j.gen-1&&ch.digest===j.parent,'親世代不一致');const [t,e]=names(j);let a=ch.m.find(x=>x.sheetId===j.tableId||x.title===t),b=ch.m.find(x=>x.sheetId===j.eventId||x.title===e);
if(!a&&!b){await batch(j.sheetId,[add(j.tableId,t,536,21),add(j.eventId,e,13276,16)]);ch=await chain(j.sheetId,j.known);a=ch.m.find(x=>x.sheetId===j.tableId);b=ch.m.find(x=>x.sheetId===j.eventId)}
validateMeta(a,j.tableId,t,536,21);validateMeta(b,j.eventId,e,13276,16);
const chunks=specs(j,p);for(let i=0;i<chunks.length;i++){checkStop();const q=chunks[i],prior=await readBlock(j.sheetId,q);if(!same(prior,q.rows)){guard(prior.every(r=>r.every(v=>v===null)),'異なる分析候補には上書きしません');await batch(j.sheetId,[put(q.id,q.start,q.rows)])}
display('blocks',(i+1)+' / 15',i===14);$('progress').value=i+1;if(mode.value==='5'&&i===4)throw Error('計画中断：5ブロック目で停止');if(mode.value==='offline5'&&i===4)await offlineTrial(j,q,chunks[i+1])}
await verify(j,p);if(mode.value==='commit')throw Error('計画中断：確定直前');ch=await chain(j.sheetId,j.known);if(ch.gen===j.gen&&ch.history[j.gen-1]?.digest===digest){await verify(j,p);return finish(j,digest)}
guard(ch.gen===j.gen-1&&ch.digest===j.parent,'別の候補が先に確定しました。上書きしません');
await batch(j.sheetId,[add(slot(j.gen),markerName(j.gen),1,9),put(slot(j.gen),0,[row]),put(INDEX,0,[[j.gen,j.job,digest]])]);
ch=await chain(j.sheetId,j.known);guard(ch.gen===j.gen&&ch.history[j.gen-1]?.digest===digest,'確定の読み戻し不一致');await verify(j,p);await finish(j,digest)}
async function finish(j,digest){const v=await values(j.sheetId,'B284_INDEX',0,1,3);guard(same(v,[[j.gen,j.job,digest]]),'閲覧索引不一致');j.known={gen:j.gen,digest};j.done=true;await save(j);display('commit','確定・全セル一致',true);note('同期試験合格','535台・13,275件／223,672セル一致。原本は照合済み。')}
async function run(){await T.verifyOwner();checkStop();let j=await io(false);if(j){guard(j.schema==='B284-v1'&&j.case===c&&typeof j.raw==='string'&&await sha(j.raw)===O,'端末の復元結果または再開情報が不一致');display('restore','4項目合格',true);display('local','保存済み',true)}else{display('restore','確認中');const raw=await restoreB276(msg=>{display('restore',msg);return Promise.resolve()});guard(await sha(raw)===O,'復元後原本の照合不一致');j={schema:'B284-v1',case:c,raw};await save(j);display('restore','4項目合格',true);display('local','保存・照合済み',true)}
checkStop();const p=project(j.raw);guard(p.table.length===536&&p.events.length===13276&&await sha(JSON.stringify(p))===P,'分析投影不一致');await rawStage(j);if(mode.value==='raw')throw Error('計画中断：原本確認後');await sheetStage(j);await analyse(j,p)}
go.onclick=async()=>{if(go.disabled)return;go.disabled=true;stop.disabled=false;mode.disabled=true;$('newfiles').disabled=true;creation=$('newfiles').checked;aborted=false;activeJob=null;note('Google本人確認中…','認証後は架空試験データだけを処理します。');try{guard(navigator.locks,'この環境では安全な同時起動制御を使用できません');const auth=T.authenticate();await auth;await navigator.locks.request('R107-B284-TEST-'+c,{ifAvailable:true},async lock=>{guard(lock,'別のタブが試験中です');await run()})}catch(e){note('停止・再確認が必要',String(e.message||e));display('commit','未確定・要確認')}finally{T.clear();activeJob=null;creation=false;go.textContent='本人確認して再開';go.disabled=false;stop.disabled=true;mode.disabled=false;$('newfiles').checked=false;$('newfiles').disabled=false}};
stop.onclick=()=>{aborted=true;stop.disabled=true;note('中断を受け付けました','実行中の通信が終わった後、安全に停止します。')};
(async()=>{try{guard(T.validOrigin(),'専用の正規ページ以外では開始できません');guard(crypto.subtle&&navigator.locks&&indexedDB,'必要なブラウザ機能がありません');const j=await io(false);await T.prepare();if(j){go.textContent='本人確認して再開';note('端末に再開情報があります','原本を再照合してから分析だけ再開します。')}else note('準備完了','本人確認後に架空試験を開始します。初回作成は1端末だけで許可してください。');go.disabled=false}catch(e){note('開始できません',e.message)}})();
