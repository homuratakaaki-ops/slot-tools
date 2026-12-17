/* Personal rec synchronization. This module never opens the rec database. */
(function(root){
'use strict';
const DB='slot-tools-rec-sync',LOCK=DB;
function canonical(value){
  if(value===null||typeof value!=='object')return JSON.stringify(value);
  if(Array.isArray(value))return '['+value.map(v=>canonical(v)??'null').join(',')+']';
  return '{'+Object.keys(value).sort().filter(k=>value[k]!==undefined).map(k=>JSON.stringify(k)+':'+canonical(value[k])).join(',')+'}';
}
async function sha(text){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))].map(b=>b.toString(16).padStart(2,'0')).join('');}
function readRegistration(id){
  return new Promise((resolve,reject)=>{
    const q=indexedDB.open(DB);
    const fail=()=>reject(Error('同期の登録情報を読み込めません'));
    q.onupgradeneeded=()=>q.transaction.abort();
    q.onerror=q.onblocked=fail;
    q.onsuccess=()=>{
      const db=q.result;
      try{
        assert(db.version===1&&db.objectStoreNames.contains('jobs'),'DB');
        const tx=db.transaction('meta','readonly'),req=tx.objectStore('meta').get('registration');
        tx.onabort=fail;
        tx.oncomplete=()=>{
          try{
            const r=req.result;registered(r);
            assert(r.datasetId===id,'登録');fileId(r.folderId);fileId(r.sheetId);resolve(r);
          }catch{fail();}
        };
      }catch{fail();}finally{db.close();}
    };
  });
}
function open(){return new Promise((resolve,reject)=>{
  const q=indexedDB.open(DB,1);
  q.onupgradeneeded=()=>{const db=q.result;db.createObjectStore('meta',{keyPath:'key'});db.createObjectStore('jobs',{keyPath:'jobId'});};
  q.onerror=()=>reject(q.error);q.onblocked=()=>reject(Error('同期DBを開けません。別のタブを閉じてください'));
  q.onsuccess=()=>{q.result.onversionchange=()=>q.result.close();resolve(q.result);};
});}
async function transaction(store,mode,work){const db=await open();return new Promise((resolve,reject)=>{
  let tx,q;try{tx=db.transaction(store,mode);q=work(tx.objectStore(store));}catch(e){db.close();reject(e);return;}
  tx.oncomplete=()=>{db.close();resolve(q?.result);};tx.onabort=()=>{db.close();reject(tx.error||Error('同期DBの保存に失敗しました'));};tx.onerror=()=>{};
});}
const getMeta=key=>transaction('meta','readonly',s=>s.get(key));
const putMeta=(key,value)=>transaction('meta','readwrite',s=>s.put({...value,key}));
const jobs=()=>transaction('jobs','readonly',s=>s.getAll());
const putJob=job=>transaction('jobs','readwrite',s=>s.put(job));
const getJob=id=>transaction('jobs','readonly',s=>s.get(id));
const unfinished=job=>job.stage!=='完了';
async function locked(work){
  if(!navigator.locks)throw Error('この環境では同期ロックを使えません');
  return navigator.locks.request(LOCK,{ifAvailable:true},lock=>{if(!lock)throw Error('別のタブで同期中です');return work();});
}
function byId(rows){
  if(!Array.isArray(rows))throw Error('記録の一覧がありません');
  const map=new Map();for(const row of rows){if(!row||typeof row.id!=='string'||!row.id||map.has(row.id))throw Error('記録IDの欠け・重複があります');map.set(row.id,canonical(row));}return map;
}
function equalRecords(a,b){const x=byId(a),y=byId(b);return x.size===y.size&&[...x].every(([id,value])=>y.get(id)===value);}
function matches(copy,disk,rawRows){
  byId(rawRows); // mergeRecState uses a Map, so detect duplicate disk IDs before merging.
  if(!equalRecords(copy.sessions,disk.sessions)||!equalRecords(copy.entries,disk.entries))return false;
  if(copy.cur)byId([copy.cur]);if(disk.cur)byId([disk.cur]);
  if(copy.cur&&copy.sessions.some(s=>s.id===copy.cur.id)||disk.cur&&disk.sessions.some(s=>s.id===disk.cur.id))return false;
  for(const key of ['cur','stores','ledger'])if(canonical(copy[key]??null)!==canonical(disk[key]??null))return false;
  for(const key of ['tagList','areaOrder'])if(canonical(copy[key])!==canonical(disk.settings?.[key]))return false;
  return true;
}
async function makeJob(copy,projection){
  if(!projection.complete)throw Error('分析行が完成していません');
  const raw=JSON.stringify(copy,null,2),{exportedAt,...content}=copy;
  const job={schemaVer:1,jobId:crypto.randomUUID(),createdAt:new Date().toISOString(),stage:'固定済み',raw,rawBytes:new TextEncoder().encode(raw).length,
    rawSha256:await sha(raw),contentDigest:await sha(canonical(content)),projVer:projection.projVer,rows:projection.tabs,counts:projection.counts};
  await putJob(job);if(canonical(await getJob(job.jobId))!==canonical(job))throw Error('同期DBの読み戻しが一致しません');return job;
}
const TABS=['T','E','S','M','P','X'];
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const FILE=/^[A-Za-z0-9_-]{1,200}$/;
const META_FIELDS='id,name,mimeType,parents,size,ownedByMe,shared,trashed,driveId,owners(me,permissionId),permissions(id,type,role,deleted),appProperties';
const FOLDER='application/vnd.google-apps.folder',SHEET='application/vnd.google-apps.spreadsheet';
const assert=(ok,message)=>{if(!ok)throw Error(message);};
const enc=encodeURIComponent;
const generation=g=>String(g).padStart(6,'0');
const cell=value=>value===null?{}:{userEnteredValue:typeof value==='number'?{numberValue:value}:{stringValue:value}};
const update=(sheetId,rows,startRow=0)=>({updateCells:{start:{sheetId,rowIndex:startRow,columnIndex:0},rows:rows.map(row=>({values:row.map(cell)})),fields:'userEnteredValue'}});
const add=(sheetId,title,rowCount,columnCount)=>({addSheet:{properties:{sheetId,title,gridProperties:{rowCount,columnCount}}}});
const fileProps=(registration,kind)=>({stRecSync:'v1',stRecEnv:'prod',stRecDataset:registration.datasetId,stRecKind:kind});
const registrationRow=r=>['stRecSync-v1',r.datasetId,r.writerId,r.ownerHash,'prod'];
function registered(r){assert(r&&UUID.test(r.datasetId)&&UUID.test(r.writerId)&&/^[a-f0-9]{64}$/.test(r.ownerHash)&&r.env==='prod','この端末は登録されていません');}
function fileId(id){assert(FILE.test(id||'')&&!/r107b2\d\d/i.test(id),'ファイル識別子が不正です');return enc(id);}
function fileOK(file,r,kind,transport){
  const props=file?.appProperties;
  assert(file&&FILE.test(file.id)&&transport.ownerOnly(file)&&props?.stRecSync==='v1'&&props.stRecEnv==='prod'&&props.stRecDataset===r.datasetId&&props.stRecKind===kind&&!Object.keys(props).some(k=>/^r107b2\d\d/i.test(k)),'所有者・共有状態・本番識別子を確認できません');
  assert(file.mimeType===(kind==='folder'?FOLDER:kind==='analysis'?SHEET:'application/json'),'ファイルの種類が一致しません');
  if(kind!=='folder')assert(file.parents?.length===1&&file.parents[0]===r.folderId,'保存先フォルダが一致しません');
}
const fileGet=(t,id)=>t.request('drive','/files/'+fileId(id)+'?fields='+enc(META_FIELDS));
async function maybeFile(t,id){try{return await fileGet(t,id);}catch(e){if(e.status===404)return null;throw e;}}
const sheetGet=(t,id,range)=>t.request('sheets','/spreadsheets/'+fileId(id)+'?includeGridData=true'+(range?'&ranges='+enc(range):''));
async function headerBook(t,id){
  const book=await t.request('sheets','/spreadsheets/'+fileId(id)+'?includeGridData=false');
  const index=findSheet(book,2);
  if(index){const part=findSheet(await sheetGet(t,id,"'INDEX'!A1:AS2"),2);assert(part,'INDEXがありません');index.data=part.data;}
  book.headersOnly=true;return book;
}
function columnName(n){let s='';while(n){n--;s=String.fromCharCode(65+n%26)+s;n=Math.floor(n/26);}return s;}
async function readBlock(t,id,c,start,count){
  const book=await sheetGet(t,id,"'"+c.title+"'!A"+(start+1)+':'+columnName(c.m)+(start+count));
  const sheet=findSheet(book,c.id);assert(sheet,'候補タブがありません');
  assert(sheet.properties.title===c.title&&sheet.properties.gridProperties.rowCount===c.n&&sheet.properties.gridProperties.columnCount===c.m,'候補タブの寸法が一致しません');
  return rowsOf(sheet,start,count);
}
const batch=(t,id,requests)=>t.request('sheets','/spreadsheets/'+fileId(id)+':batchUpdate','POST',{requests});
function rowsOf(sheet,start=0,count=sheet.properties.gridProperties.rowCount){
  const {rowCount,columnCount}=sheet.properties.gridProperties;
  const rows=Array.from({length:count},()=>Array(columnCount).fill(null));
  for(const block of sheet.data||[])for(let i=0;i<(block.rowData||[]).length;i++)for(let j=0;j<(block.rowData[i].values||[]).length;j++){
    const c=block.rowData[i].values[j],v=c.userEnteredValue??c.effectiveValue;
    assert(!v||!Object.hasOwn(v,'formulaValue')&&!Object.hasOwn(v,'boolValue')&&!Object.hasOwn(v,'errorValue'),'セルの型が一致しません');
    const y=(block.startRow||0)+i,x=(block.startColumn||0)+j;
    assert(y<rowCount&&x<columnCount,'セルが寸法を超えています');
    if(y>=start&&y<start+count)rows[y-start][x]=v?.numberValue??v?.stringValue??null;
  }
  return rows;
}
const findSheet=(book,id)=>book.sheets?.find(s=>s.properties.sheetId===id);
function latest(book){const s=findSheet(book,2);assert(s,'INDEXがありません');const row=rowsOf(s)[1];return row?.[0]==='stRecSync-v1'?row.slice(0,45):null;}
function historyRows(book){const s=findSheet(book,3);assert(s,'HISTORYがありません');return rowsOf(s).filter(row=>row[0]==='stRecSync-v1').map(row=>row.slice(0,45));}
async function verifyRecord(book,record){
  assert(Array.isArray(record)&&record.length===45&&record[0]==='stRecSync-v1'&&Number.isSafeInteger(record[1])&&record[1]>=1,'確定記録が不正です');
  const marker=findSheet(book,1000000000+record[1]);
  assert(marker&&marker.properties.title==='COMMIT_g'+generation(record[1])&&marker.properties.gridProperties.rowCount===1&&marker.properties.gridProperties.columnCount===45&&canonical(rowsOf(marker)[0])===canonical(record),'確定マーカーが一致しません');
  assert(canonical(latest(book))===canonical(record),'INDEXが一致しません');
  const history=historyRows(book).filter(r=>r[1]===record[1]);assert(history.length===1&&canonical(history[0])===canonical(record),'HISTORYが一致しません');
  for(let i=0;i<6;i++){
    const [id,title,n,m,digest]=record.slice(15+i*5,20+i*5),s=findSheet(book,id);
    assert(s&&s.properties.title===title&&s.properties.gridProperties.rowCount===n&&s.properties.gridProperties.columnCount===m,'候補タブの寸法が一致しません');
    assert(await sha(canonical(rowsOf(s)))===digest,'候補タブのセルdigestが一致しません');
  }
  return record;
}
async function verifiedLatest(t,r,book){if(book.headersOnly)book=await sheetGet(t,r.sheetId);const record=latest(book);if(!record)return null;await verifyRecord(book,record);const again=await headerBook(t,r.sheetId);assert(canonical(latest(again))===canonical(record),'照合中に最新世代が変わりました');return record;}
async function ownership(t,r){registered(r);assert(await t.identify()===r.ownerHash,'Google所有者が一致しません');fileOK(await fileGet(t,r.folderId),r,'folder',t);fileOK(await fileGet(t,r.sheetId),r,'analysis',t);}
async function checkWriter(t,r,job){
  await ownership(t,r);const book=await headerBook(t,r.sheetId),index=findSheet(book,2);
  assert(index&&canonical(rowsOf(index)[0].slice(0,5))===canonical(registrationRow(r)),'書込端末・登録情報が一致しません');
  const last=latest(book);
  if(job&&job.parentGen!==undefined)assert((last?.[1]||0)===job.parentGen&&(last?.[4]||null)===job.parentGenKey,'別の更新があります');
  return book;
}
function preflight(job,book,last){
  assert(job.rawBytes<=4500000,'原本が大きくなりました（別の対応が必要です）');
  if(!last)assert(job.rawBytes<=3000000,'初回の原本が3MBを超えています。別仕様での対応が必要です');
  assert(last||job.counts.sessions>0,'記録がありません');
  const existing=(book.sheets||[]).reduce((n,s)=>n+s.properties.gridProperties.rowCount*s.properties.gridProperties.columnCount,0);
  const candidates=TABS.reduce((n,k)=>n+job.rows[k].length*job.rows[k][0].length,0);
  // Already allocated candidate tabs must not be counted a second time on resume.
  const allocated=(job.candidates||[]).reduce((n,c)=>{const s=findSheet(book,c.id);return n+(s?s.properties.gridProperties.rowCount*s.properties.gridProperties.columnCount:0);},0);
  const projected=existing+candidates-allocated+90;
  assert(projected<=9000000,'分析表の容量が上限に近いため停止しました');
  const decrease=[];
  if(last)for(const [key,col,label] of [['sessions',10,'記録'],['events',11,'出来事'],['entries',12,'簡易収支']]){
    const before=last[col],after=job.counts[key],delta=before-after;
    if(delta>0&&(delta>=20||delta/before>=.1||after===0))decrease.push(label+'が'+before+'件→'+after+'件に減っています');
  }
  return {projected,decrease};
}
function actualRows(job){const rows=structuredClone(job.rows);rows.X[1][1]=job.gen;rows.X[2][1]=job.candidateAt;return rows;}
function randomSheetId(used){let id;do{id=crypto.getRandomValues(new Uint32Array(1))[0]%1999999999+1;}while(used.has(id)||id>=1000000000&&id<=1000999999);used.add(id);return id;}
function chunks(rows,id){
  const out=[];for(let start=0;start<rows.length;){let end=Math.min(rows.length,start+1000);
    while(new TextEncoder().encode(JSON.stringify({requests:[update(id,rows.slice(start,end),start)]})).length>2000000){end=start+Math.floor((end-start)/2);assert(end>start,'1行が送信上限を超えています');}
    out.push({start,rows:rows.slice(start,end)});start=end;
  }return out;
}
async function cleanup(t,r,job){
  const book=await sheetGet(t,r.sheetId),last=latest(book);assert(last&&last[1]===job.gen,'片付け前に世代が変わりました');
  const current=new Set(TABS.map((_,i)=>last[15+i*5])),deletions=[],known=new Set();let warnings=0;
  for(const row of historyRows(book))for(let i=0;i<6;i++){
    const [id,title,n,m]=row.slice(15+i*5,19+i*5);known.add(id);if(row[1]>job.gen-3)continue;
    const s=findSheet(book,id);if(!s)continue;
    if(!current.has(id)&&/^G\d{6}_[TESMPX]$/.test(title)&&title==='G'+generation(row[1])+'_'+TABS[i]&&s.properties.title===title&&s.properties.gridProperties.rowCount===n&&s.properties.gridProperties.columnCount===m)deletions.push({deleteSheet:{sheetId:id}});else warnings++;
  }
  for(const s of book.sheets||[])if(![2,3].includes(s.properties.sheetId)&&s.properties.title!=='README'&&!/^COMMIT_g\d{6}$/.test(s.properties.title)&&!known.has(s.properties.sheetId))warnings++;
  if(deletions.length){await checkWriter(t,r,{parentGen:job.gen,parentGenKey:job.genKey});await batch(t,r.sheetId,deletions);}
  return warnings;
}
async function synchronize(t,job,options={}){
  const report=options.report||(()=>{}),checkpoint=()=>assert(!options.stopped?.(),'本人の操作で停止しました。続きから再開できます');
  const persist=async stage=>{job.stage=stage;await putJob(job);report(stage,job);if(stage!=='完了')checkpoint();};
  let r=await getMeta('registration');registered(r);assert(/Android/i.test(navigator.userAgent),'書込みは登録済みのAndroid端末で行ってください');
  assert(t.validOrigin(),'正規の同期ページから開いてください');
  assert(job.rawBytes===new TextEncoder().encode(job.raw).length&&job.rawSha256===await sha(job.raw),'固定コピーが破損しています');
  const {exportedAt,...content}=JSON.parse(job.raw);assert(job.contentDigest===await sha(canonical(content)),'固定コピーの内容が一致しません');
  const key=await sha(job.contentDigest+'\n'+job.projVer);if(job.genKey)assert(job.genKey===key,'ジョブの識別子が一致しません');job.genKey=key;
  let book=await checkWriter(t,r),last=latest(book);checkpoint();
  if(!last)assert(!book.sheets.some(s=>/^COMMIT_g\d{6}$/.test(s.properties.title)),'INDEXと確定マーカーが一致しません');
  // Resolve a lost commit response before checking the old parent generation.
  if(job.gen&&findSheet(book,1000000000+job.gen)){
    assert(job.record&&canonical(latest(book))===canonical(job.record),'既存の確定記録がこのジョブと一致しません');
    await verifiedLatest(t,r,book);await persist('確定済み');
  }else{
    if(last&&last[4]===job.genKey){await verifiedLatest(t,r,book);job.gen=last[1];job.unchanged=true;job.record=last;await putMeta('last',{gen:last[1],genKey:last[4],markerSheetId:1000000000+last[1],committedAt:last[14]});await persist('完了');return job;}
    if(job.parentGen===undefined){job.parentGen=last?.[1]||0;job.parentGenKey=last?.[4]||null;await putJob(job);}
    assert((last?.[1]||0)===job.parentGen&&(last?.[4]||null)===job.parentGenKey,'別の更新があります');
    if(last)await verifiedLatest(t,r,book);
    const check=preflight(job,book,last);job.capacity=check.projected;
    if(check.decrease.length&&!options.confirmDecrease){const error=Error(check.decrease.join('／')+'。このまま同期しますか');error.confirmDecrease=true;throw error;}
    checkpoint();
    if(job.gen===undefined)job.gen=job.parentGen+1;
    assert(job.gen===job.parentGen+1,'世代番号が一致しません');
    assert(job.gen<=999999,'世代番号の上限です');
    if(job.rawId===undefined){
      assert(job.stage==='固定済み'&&!job.record&&!job.candidateAt&&!job.attemptId&&!job.candidates&&!job.uploadStarted,'原本の送信状態が不明です');
      await checkWriter(t,r,job);const ids=await t.request('drive','/files/generateIds?count=1&space=drive');job.rawId=ids.ids?.[0];fileId(job.rawId);await putJob(job);}
    await persist('原本保存中');
    let rawFile=await maybeFile(t,job.rawId);
    if(!rawFile){
      await checkWriter(t,r,job);checkpoint();
      const metadata={id:job.rawId,name:'rec-raw-g'+generation(job.gen)+'.json',mimeType:'application/json',parents:[r.folderId],appProperties:{...fileProps(r,'raw'),stRecGen:String(job.gen),stRecSha:job.rawSha256}};
      job.uploadStarted=true;await putJob(job);
      await t.uploadRaw(metadata,new TextEncoder().encode(job.raw),async()=>{
        checkpoint();await checkWriter(t,r,job);checkpoint();
        return !!await maybeFile(t,job.rawId);
      },checkpoint);
      rawFile=await fileGet(t,job.rawId);
    }
    fileOK(rawFile,r,'raw',t);assert(rawFile.id===job.rawId&&rawFile.name==='rec-raw-g'+generation(job.gen)+'.json'&&rawFile.appProperties.stRecGen===String(job.gen)&&rawFile.appProperties.stRecSha===job.rawSha256&&Number(rawFile.size)===job.rawBytes,'原本の識別子・寸法が一致しません');
    assert(await sha(await t.request('drive','/files/'+fileId(job.rawId)+'?alt=media'))===job.rawSha256,'原本の読み戻しが一致しません');
    await persist('原本確認済み');
    if(!job.candidates){
      const used=new Set(book.sheets.map(s=>s.properties.sheetId));
      job.candidateAt=new Date().toISOString();
      job.candidates=TABS.map(k=>({key:k,id:randomSheetId(used),title:'G'+generation(job.gen)+'_'+k,n:job.rows[k].length,m:job.rows[k][0].length}));
      // Persist both generation and timestamp before the very first addSheet.
      await putJob(job);
    }
    assert(typeof job.candidateAt==='string'&&Number.isFinite(Date.parse(job.candidateAt)),'候補作成日時がありません');
    const rows=actualRows(job),blocks=job.candidates.flatMap(c=>chunks(rows[c.key],c.id).map(b=>({...b,c})));
    job.progress={done:0,total:blocks.length};
    for(const c of job.candidates){
      book=await checkWriter(t,r,job);checkpoint();const existing=findSheet(book,c.id);
      if(!existing)await batch(t,r.sheetId,[add(c.id,c.title,c.n,c.m)]);
      else assert(existing.properties.title===c.title&&existing.properties.gridProperties.rowCount===c.n&&existing.properties.gridProperties.columnCount===c.m,'候補タブの識別子が一致しません');
    }
    await persist('候補書込中');
    for(const {c,start,rows:block} of blocks){
      await checkWriter(t,r,job);checkpoint();
      if(canonical(await readBlock(t,r.sheetId,c,start,block.length))!==canonical(block)){
        await batch(t,r.sheetId,[update(c.id,block,start)]);
        assert(canonical(await readBlock(t,r.sheetId,c,start,block.length))===canonical(block),'ブロックの読み戻しが一致しません');
      }
      job.progress.done++;await putJob(job);report(job.stage,job);checkpoint();
    }
    await checkWriter(t,r,job);book=await sheetGet(t,r.sheetId);const details=[];
    for(const c of job.candidates){const sheet=findSheet(book,c.id);assert(sheet&&sheet.properties.gridProperties.rowCount===c.n&&sheet.properties.gridProperties.columnCount===c.m&&canonical(rowsOf(sheet))===canonical(rows[c.key]),'全セルの読み戻しが一致しません');details.push(c.id,c.title,c.n,c.m,await sha(canonical(rowsOf(sheet))));}
    if(!job.record)job.record=['stRecSync-v1',job.gen,job.parentGen,job.parentGenKey,job.genKey,job.contentDigest,job.projVer,job.rawId,job.rawSha256,job.rawBytes,job.counts.sessions,job.counts.events,job.counts.entries,r.writerId,new Date().toISOString(),...details];
    else assert(canonical(job.record.slice(15))===canonical(details),'再開時のセルdigestが一致しません');
    await persist('確定待ち');await checkWriter(t,r,job);checkpoint();
    await batch(t,r.sheetId,[add(1000000000+job.gen,'COMMIT_g'+generation(job.gen),1,45),update(1000000000+job.gen,[job.record]),update(2,[job.record],1),{appendCells:{sheetId:3,rows:[{values:job.record.map(cell)}],fields:'userEnteredValue'}}]);
    await verifiedLatest(t,r,await sheetGet(t,r.sheetId));await persist('確定済み');
  }
  try{job.cleanupWarnings=await cleanup(t,r,job);}catch(e){job.cleanupWarning=e.message;}
  await putMeta('last',{gen:job.gen,genKey:job.genKey,markerSheetId:1000000000+job.gen,committedAt:job.record[14]});
  await persist('完了');return job;
}
const README=[
  '本人用 実戦分析。原本と分析表は同じ確定世代を参照してください。',
  '1. INDEXの最新行（45値）を読む。',
  '2. COMMIT_gの45値とINDEXが完全一致することを確認する。',
  '3. タブのsheetId・タイトル・行数・列数を確認し、全体を読んだ場合はセルdigestも照合する。計算できない場合はdigest未確認と回答に記す。',
  '4. 最後にINDEXを再読し、世代が変わっていたら最初からやり直す。',
  '5. 不一致・未確認の場合、その世代を最新と言わずに停止し、不一致を伝える。',
  '6. Gで始まっていてもINDEXが参照していない候補は読まない。',
  '7. 回答には第g世代・同期日時・記録数と、根拠の記録ID・出来事の順を書く。',
  '8. 除外件数や文章のみ（非掲載）の出来事がある。無い情報を推測で埋めない。'
];
async function register(t,options={}){
  assert(t.validOrigin(),'正規の同期ページから開いてください');assert(/Android/i.test(navigator.userAgent),'登録はAndroid端末で行ってください');
  assert(options.consent,'書込み端末として登録する確認が必要です');assert(!await getMeta('registration'),'既に登録されています');
  const ownerHash=await t.identify();let r=await getMeta('registering');
  const report=options.report||(()=>{});
  const search=async query=>{
    const out=[];let pageToken;
    do{const result=await t.request('drive','/files?q='+enc(query)+'&fields='+enc('files('+META_FIELDS+'),nextPageToken')+(pageToken?'&pageToken='+enc(pageToken):''));out.push(...(result.files||[]));pageToken=result.nextPageToken;}while(pageToken);
    return out;
  };
  if(!r){
    const files=await search("appProperties has { key='stRecSync' and value='v1' } and appProperties has { key='stRecEnv' and value='prod' }");
    assert(files.length===0,'既にデータセットがあります。個別対応が必要です');
    r={datasetId:crypto.randomUUID(),writerId:crypto.randomUUID(),ownerHash,env:'prod',startedAt:new Date().toISOString()};await putMeta('registering',r);
  }
  registered(r);assert(r.ownerHash===ownerHash,'登録中のGoogle所有者が一致しません');report('登録中');
  if(!r.folderId){r.folderId=(await t.request('drive','/files/generateIds?count=1&space=drive')).ids?.[0];fileId(r.folderId);await putMeta('registering',r);}
  let folder=await maybeFile(t,r.folderId);
  if(!folder){await t.request('drive','/files?fields='+enc(META_FIELDS),'POST',{id:r.folderId,name:'slot-tools 実戦同期（本人用）',mimeType:FOLDER,appProperties:fileProps(r,'folder')});folder=await fileGet(t,r.folderId);}
  fileOK(folder,r,'folder',t);
  if(!r.sheetId){
    let shouldCreate=!r.sheetPending;
    if(options.recreate){assert(r.sheetPending?.exhausted,'再検索が終わるまで作り直せません');shouldCreate=true;}
    if(shouldCreate){r.sheetPending={attemptId:crypto.randomUUID(),startedAt:new Date().toISOString()};await putMeta('registering',r);
      // Sheets reservation is unverified. Use the specified attempt-id recovery path.
      try{const file=await t.request('drive','/files?fields='+enc(META_FIELDS),'POST',{name:'slot-tools 実戦分析（本人用）',mimeType:SHEET,parents:[r.folderId],appProperties:{...fileProps(r,'analysis'),stRecAttempt:r.sheetPending.attemptId}});r.sheetId=file.id;await putMeta('registering',r);}catch(e){report('分析表の作成結果を確認中');}
    }
    for(const delay of [0,30000,90000,180000]){
      if(r.sheetId)break;if(delay)await t.pause(delay);
      const files=await search("trashed = false and 'me' in owners and appProperties has { key='stRecDataset' and value='"+r.datasetId+"' } and appProperties has { key='stRecAttempt' and value='"+r.sheetPending.attemptId+"' }");
      assert(files.length<=1,'分析表が複数見つかりました。個別対応が必要です');
      if(files.length===1){fileOK(files[0],r,'analysis',t);r.sheetId=files[0].id;await putMeta('registering',r);}
    }
    if(!r.sheetId){r.sheetPending.exhausted=true;await putMeta('registering',r);const error=Error('分析表の作成結果を確認できません。再検索するか、作り直す操作を選んでください');error.recreate=true;throw error;}
  }
  fileOK(await fileGet(t,r.sheetId),r,'analysis',t);
  // Search the dataset as well, so a late file from an older attempt is not silently adopted.
  const all=await search("trashed = false and 'me' in owners and appProperties has { key='stRecDataset' and value='"+r.datasetId+"' } and appProperties has { key='stRecKind' and value='analysis' }");
  assert(all.length===1&&all[0].id===r.sheetId,'分析表の識別が一意ではありません');
  let book=await sheetGet(t,r.sheetId);
  if(!findSheet(book,2)&&!findSheet(book,3)){
    assert(book.sheets.length===1,'分析表の初期状態が一致しません');const id=book.sheets[0].properties.sheetId;assert(id!==2&&id!==3,'既定タブの識別子が競合しています');
    await batch(t,r.sheetId,[{updateSheetProperties:{properties:{sheetId:id,title:'README',gridProperties:{rowCount:README.length,columnCount:1}},fields:'title,gridProperties'}},update(id,README.map(s=>[s])),add(2,'INDEX',2,45),add(3,'HISTORY',1,45),update(2,[registrationRow(r)])]);
    book=await sheetGet(t,r.sheetId);
  }
  assert(findSheet(book,2)&&findSheet(book,3)&&canonical(rowsOf(findSheet(book,2))[0].slice(0,5))===canonical(registrationRow(r)),'登録情報の読み戻しが一致しません');
  const readme=book.sheets.find(s=>s.properties.title==='README');assert(readme&&canonical(rowsOf(readme))===canonical(README.map(s=>[s])),'READMEの読み戻しが一致しません');
  const saved={datasetId:r.datasetId,writerId:r.writerId,ownerHash:r.ownerHash,folderId:r.folderId,sheetId:r.sheetId,registeredAt:new Date().toISOString(),env:'prod'};
  await putMeta('registration',saved);assert(canonical(await getMeta('registration'))===canonical({...saved,key:'registration'}),'登録の保存が一致しません');
  try{
    const k='slot-tools-rec-sync:registered';localStorage.setItem(k,saved.datasetId);
    if(localStorage.getItem(k)!==saved.datasetId)throw Error();
  }catch{throw Object.assign(Error('登録済みです。目印を保存できません。再登録せず、この端末の保存設定を確認してください'),{markerFailed:true});}
  return saved;
}
root.RecSyncClient=Object.freeze({DB,LOCK,readRegistration,canonical,sha,open,transaction,getMeta,putMeta,jobs,putJob,getJob,unfinished,locked,byId,equalRecords,matches,makeJob,TABS,rowsOf,verifyRecord,verifiedLatest,preflight,actualRows,chunks,synchronize,register});

async function initUI(){
  const app=document.getElementById('syncApp');if(!app)return;
  const t=root.RecSyncTransport,$=id=>document.getElementById(id);let busy=false,prepared=false,stop=false,confirmDecrease=false,recreate=false,current=null;
  const status=(text,job)=>{
    $('status').textContent=text;$('progress').textContent=job?.progress?job.progress.done+' / '+job.progress.total:'0 / 0';
    const next={'登録中':'登録情報を確認しています。完了までお待ちください','分析表の作成結果を確認中':'分析表を再検索しています。結果を確認するまで新しく作りません','原本保存中':'原本を保存・照合しています。中断する場合は「安全に中断」を押してください','原本確認済み':'分析表の候補を準備しています。中断する場合は「安全に中断」を押してください','候補書込中':'ブロックごとに書込みと照合を進めています。中断後も続きから再開できます','確定待ち':'全セルの照合が終わり、世代の確定を確認しています','確定済み':'確定しました。古い候補の片付けを確認しています'}[text];
    if(next)$('next').textContent=next;
  };
  function finished(job){status(job.unchanged?'変更はありません（第'+job.gen+'世代のまま）':'第'+job.record[1]+'世代を確定しました',job);$('detail').textContent='記録'+job.record[10]+'件・出来事'+job.record[11]+'件／原本 '+(job.record[9]/1000000).toFixed(2)+'MB。前の世代も保持しています。'+(job.capacity>7000000?' 分析表の容量が7割を超えました。':'')+(job.cleanupWarning?' 片付けは未完了です。次回に再試行します。':'')+(job.cleanupWarnings?' 手動追加など'+job.cleanupWarnings+'タブを残しました。':'');$('next').textContent='実戦記録へ戻って続けられます';}
  async function refresh(){
    if(!t?.validOrigin()){status('正規の同期ページから開いてください');$('connect').disabled=true;return;}
    const registration=await getMeta('registration'),all=await jobs(),pending=all.filter(unfinished);assert(pending.length<=1,'未完了ジョブが複数あります。個別対応が必要です');current=pending[0]||null;
    $('registerBox').hidden=!!registration;
    if(current){$('preflight').textContent='原本 '+current.rawBytes.toLocaleString('ja-JP')+' バイト／分析表 '+TABS.reduce((n,k)=>n+current.rows[k].length*current.rows[k][0].length,0).toLocaleString('ja-JP')+' セル';status(current.stage,current);$('next').textContent='送る前の確認後、Googleに接続して続きから進めます';}
    else{const done=all.filter(j=>j.stage==='完了').sort((a,b)=>(a.record?.[1]||0)-(b.record?.[1]||0)||String(a.createdAt).localeCompare(String(b.createdAt))).at(-1);if(done)finished(done);else status(registration?'同期する記録はありません。実戦記録から同期を押してください':'この端末は登録されていません');}
    if(registration&&!current){
      let ok=false;try{ok=localStorage.getItem('slot-tools-rec-sync:registered')===registration.datasetId;}catch{}
      if(!ok)status('登録済みですが同期の目印がありません。再登録せず、この端末の保存設定を確認してください');
    }
    $('connect').disabled=!!registration&&!current;$('connect').textContent=prepared?'本人確認して'+(registration?'続きから':'登録'):'Googleに接続';
  }
  $('stop').onclick=()=>{stop=true;$('next').textContent='現在の照合が終わったところで停止します';};
  $('confirmDecrease').onclick=()=>{confirmDecrease=true;$('confirmDecrease').hidden=true;$('next').textContent='減少を確認しました。続きから進めてください';};
  $('recreate').onclick=()=>{recreate=true;$('recreate').hidden=true;$('next').textContent='新しい作成を選びました。本人確認して登録してください';};
  $('connect').onclick=async()=>{
    if(busy)return;busy=true;stop=false;let registeredNow=false;$('connect').disabled=true;$('stop').disabled=false;$('detail').textContent='';status(prepared?'本人確認中':'Google本人確認の準備中',current);
    try{
      assert(t.validOrigin(),'正規の同期ページから開いてください');
      const registration=await getMeta('registration');
      $('stop').disabled=!registration||!prepared;
      if(!registration)assert($('consent').checked,'この端末を書込み端末として登録する確認が必要です');
      if(!prepared){await t.prepare();prepared=true;status('本人確認を待っています',current);$('next').textContent='本人確認ボタンでGoogleアカウントを選んでください';}
      else await locked(async()=>{
        const pending=(await jobs()).filter(unfinished);assert(pending.length<=1,'未完了ジョブが複数あります');
        if(registration&&!pending.length){status('同期する記録はありません');return;}
        await t.authenticate();
        if(!registration){await register(t,{consent:$('consent').checked,recreate,report:status});registeredNow=true;$('registerBox').hidden=true;status('登録しました');$('next').textContent='実戦記録の移動メニューから同期を始めてください';}
        else{current=pending[0];await synchronize(t,current,{confirmDecrease,stopped:()=>stop,report:status});finished(current);}
      });
    }catch(e){if(e.markerFailed){registeredNow=true;$('registerBox').hidden=true;}status('停止'+(current?'：'+current.stage:''),current);$('detail').textContent=(e.message||'処理を続けられません')+'。前回の確定を保持しています。';$('next').textContent=e.markerFailed?'登録情報は端末に保存されています。':'原因を確認して「続きから」を押してください';$('confirmDecrease').hidden=!e.confirmDecrease;$('recreate').hidden=!e.recreate;}
    finally{busy=false;$('stop').disabled=true;$('connect').disabled=registeredNow||current?.stage==='完了';$('connect').textContent=prepared?'本人確認して続きから':'Googleに接続';}
  };
  try{await refresh();}catch(e){status('停止');$('detail').textContent=e.message;$('connect').disabled=true;}
}
if(typeof document!=='undefined')void initUI();
})(globalThis);
