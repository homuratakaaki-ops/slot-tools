// Local, synthetic Drive/Sheets API. Atomic batch application including duplicate sheetId rejection.
import {createHash} from 'node:crypto';
const clone=structuredClone;
const failure=(message,status)=>Object.assign(Error(message),{status});
export class MockGoogle{
  constructor(){this.files=new Map();this.books=new Map();this.nextId=1;this.log=[];this.fault=null;this.blocks=0;this.pauses=[];this.owner='synthetic-owner';this.hold=null;}
  source(origin){return `(function(){
    let identified=false;
    window.RecSyncTransport=Object.freeze({
      validOrigin:()=>location.origin===${JSON.stringify(origin)}&&location.pathname==='/tools/rec/sync.html'&&!location.search&&!location.hash&&window.top===window,
      prepare:async()=>{},authenticate:async()=>{},identify:async()=>{identified=true;return RecSyncClient.sha('synthetic-owner');},
      ownerOnly:f=>identified&&f?.ownedByMe===true&&f.shared===false&&f.trashed===false&&!f.driveId&&f.owners?.length===1&&f.owners[0].me===true&&f.owners[0].permissionId==='synthetic-owner'&&f.permissions?.length===1&&f.permissions[0].id==='synthetic-owner'&&f.permissions[0].role==='owner'&&f.permissions[0].type==='user'&&f.permissions[0].deleted!==true,
      request:async(...args)=>{const r=await window.__mockRequest(...args);if(r.error)throw Object.assign(Error(r.error),{status:r.status});return r.value;},
      pause:async ms=>{const r=await window.__mockRequest('pause',String(ms));if(r.error)throw Error(r.error);},clear:()=>{}
    });})();`;}
  owned(meta){return {...clone(meta),ownedByMe:true,shared:false,trashed:false,owners:[{me:true,permissionId:this.owner}],permissions:[{id:this.owner,type:'user',role:'owner'}]};}
  fail(label,when='after'){this.fault={label,when};}
  snapshot(){return JSON.stringify({files:[...this.files],books:[...this.books]});}
  writes(){return this.log.filter(l=>l.method!=='GET'&&l.service!=='pause').length;}
  hash(value){return createHash('sha256').update(value).digest('hex');}
  classify(service,path,method,body){
    if(service==='upload')return 'rawCreate';
    if(service==='drive'&&method==='POST'&&body?.mimeType==='application/vnd.google-apps.spreadsheet')return 'analysisCreate';
    if(service==='drive'&&method==='POST')return 'folderCreate';
    if(service==='sheets'&&method==='POST'){
      const requests=body.requests||[];
      if(requests.some(r=>r.addSheet?.properties.title.startsWith('COMMIT_')))return 'commit';
      if(requests.some(r=>r.deleteSheet))return 'cleanup';
      if(requests.length===1&&requests[0].updateCells){this.blocks++;return 'block'+this.blocks;}
      if(requests.length===1&&requests[0].addSheet)return 'candidate';
      return 'initialize';
    }
    return 'read';
  }
  async request(service,path,method='GET',body,headers){
    if(service==='pause'){this.pauses.push(+path);return null;}
    const label=this.classify(service,path,method,body),entry={service,path,method,body:clone(body),label};this.log.push(entry);
    const fault=this.fault?.label===label?this.fault:null;if(fault)this.fault=null;
    if(this.hold?.label===label){this.hold.reached=true;await new Promise(resolve=>this.hold.release=resolve);}
    if(fault?.when==='before')throw failure('模擬：未到達 '+label,0);
    const result=this.handle(service,path,method,body,headers);
    if(fault?.when==='after')throw failure('模擬：成功応答喪失 '+label,0);
    return clone(result);
  }
  handle(service,path,method,body,headers){
    const url=new URL(path,'http://mock'),pathname=url.pathname;
    if(service==='drive'&&pathname==='/about')return {user:{permissionId:this.owner}};
    if(service==='drive'&&pathname==='/files/generateIds')return {ids:['file-'+this.nextId++]};
    if(service==='drive'&&pathname==='/files'&&method==='GET'){
      const query=url.searchParams.get('q')||'',props=[...query.matchAll(/key='([^']+)' and value='([^']+)'/g)];
      return {files:[...this.files.values()].filter(f=>(!query.includes('trashed = false')||!f.trashed)&&props.every(([,k,v])=>f.appProperties?.[k]===v))};
    }
    if(service==='drive'&&pathname==='/files'&&method==='POST'){
      const id=body.id||'file-'+this.nextId++;if(this.files.has(id))throw failure('duplicate file',409);
      const f=this.owned({...body,id});this.files.set(id,f);
      if(f.mimeType==='application/vnd.google-apps.spreadsheet')this.books.set(id,{spreadsheetId:id,sheets:[this.newSheet(0,'Sheet1',1000,26)]});return f;
    }
    if(service==='upload'&&method==='POST'){
      const boundary=headers['Content-Type'].split('boundary=')[1],parts=body.split('--'+boundary),metadata=JSON.parse(parts[1].split('\r\n\r\n')[1].trim()),raw=parts[2].split('\r\n\r\n').slice(1).join('\r\n\r\n').replace(/\r\n$/,'');
      if(this.files.has(metadata.id))throw failure('duplicate file',409);
      const f=this.owned({...metadata,size:String(Buffer.byteLength(raw)),raw});this.files.set(f.id,f);return f;
    }
    if(service==='drive'&&pathname.startsWith('/files/')&&method==='GET'){
      const id=decodeURIComponent(pathname.slice(7)),f=this.files.get(id);if(!f)throw failure('not found',404);return url.searchParams.get('alt')==='media'?f.raw:f;
    }
    if(service==='sheets'){
      const id=decodeURIComponent(pathname.split('/')[2].replace(':batchUpdate','')),book=this.books.get(id);if(!book)throw failure('not found',404);
      if(method==='GET'){
        if(url.searchParams.get('includeGridData')==='false')return {...book,sheets:book.sheets.map(s=>({properties:s.properties}))};
        const range=url.searchParams.get('ranges');if(!range)return book;
        const match=/^'([^']+)'!A(\d+):([A-Z]+)(\d+)$/.exec(range);if(!match)throw failure('unsupported range '+range,400);
        const sheet=book.sheets.find(s=>s.properties.title===match[1]);if(!sheet)throw failure('range missing',400);
        const start=+match[2]-1,end=+match[4];return {spreadsheetId:id,sheets:[{properties:sheet.properties,data:[{startRow:start,startColumn:0,rowData:sheet.data[0].rowData.slice(start,end)}]}]};
      }
      if(method==='POST'){
        const next=clone(book);for(const request of body.requests)this.apply(next,request);this.books.set(id,next);return {replies:body.requests.map(()=>({}))};
      }
    }
    throw failure('unsupported mock endpoint '+service+' '+path,400);
  }
  newSheet(sheetId,title,rowCount,columnCount){return {properties:{sheetId,title,gridProperties:{rowCount,columnCount}},data:[{startRow:0,startColumn:0,rowData:[]}]};}
  apply(book,r){
    if(r.addSheet){const p=r.addSheet.properties;if(book.sheets.some(s=>s.properties.sheetId===p.sheetId||s.properties.title===p.title))throw failure('duplicate sheetId/title',400);book.sheets.push(this.newSheet(p.sheetId,p.title,p.gridProperties.rowCount,p.gridProperties.columnCount));return;}
    if(r.deleteSheet){const i=book.sheets.findIndex(s=>s.properties.sheetId===r.deleteSheet.sheetId);if(i<0)throw failure('missing sheet',400);book.sheets.splice(i,1);return;}
    if(r.updateSheetProperties){const p=r.updateSheetProperties.properties,s=book.sheets.find(s=>s.properties.sheetId===p.sheetId);if(!s)throw failure('missing sheet',400);Object.assign(s.properties,p);return;}
    const a=r.updateCells||r.appendCells;if(!a)throw failure('unsupported batch request',400);
    const id=a.start?.sheetId??a.sheetId,s=book.sheets.find(s=>s.properties.sheetId===id);if(!s)throw failure('missing sheet',400);
    const rows=s.data[0].rowData,start=r.appendCells?rows.length:a.start.rowIndex||0,col=a.start?.columnIndex||0;
    if(r.appendCells)s.properties.gridProperties.rowCount=Math.max(s.properties.gridProperties.rowCount,start+a.rows.length);
    if(start+a.rows.length>s.properties.gridProperties.rowCount)throw failure('row overflow',400);
    a.rows.forEach((row,i)=>{if(col+row.values.length>s.properties.gridProperties.columnCount)throw failure('column overflow',400);rows[start+i]||={values:[]};row.values.forEach((cell,j)=>{rows[start+i].values[col+j]=clone(cell);});});
  }
  latest(){const book=[...this.books.values()][0],s=book?.sheets.find(s=>s.properties.sheetId===2);return s?.data[0].rowData[1]?.values.map(c=>c.userEnteredValue?.numberValue??c.userEnteredValue?.stringValue??null);}
}
