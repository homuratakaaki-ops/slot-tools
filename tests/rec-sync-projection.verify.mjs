import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import '../js/rec-sync-projection.js';
import {realFunctions,actualDefinitions,readInventory,setPath,date,session,allCells,frozen} from './rec-sync-support.mjs';
import {makeLarge} from './fixtures/rec-sync/large.mjs';
const P=globalThis.RecSyncProjection,fns=realFunctions();
const project=copy=>P.project(copy,realFunctions(copy.entries||[]));

test('v02: all 488 permission paths, range codes and destinations match independently parsed Markdown',()=>{
  const md=readInventory().filter(a=>a[8]==='許可').map(a=>[a[0],a[5],a[7]]).sort();
  assert.equal(md.length,488);assert.deepEqual(P.ALLOW.map(r=>[r.path,r.code,r.dest]).sort(),md);
  assert.ok(P.ALLOW.every(r=>!r.path.includes('{')));
  for(const a of readInventory().filter(a=>a[8]==='許可'&&['ENUM','CONST'].includes(a[5]))){
    const text=a[6].split(' / ')[0],value=JSON.parse(text.slice(text.indexOf('：')+1));
    assert.deepEqual(P.ALLOW.find(r=>r.path===a[0]).values,Array.isArray(value)?value:[value],a[0]);
  }
});
test('T/E/S/M headers and column counts match specification tables',()=>{
  const spec=fs.readFileSync(new URL('../docs/specs/rec-sync-spec-v01.md',import.meta.url),'utf8');
  for(const [tab,n] of Object.entries({T:34,E:21,S:5,M:20})){
    const section=spec.split(new RegExp('### 5-\\d タブ '+tab+'[^\\n]*\\n'))[1].split('### ')[0];
    const headings=[...section.matchAll(/^\| \d+ \| ([^|]+) \|/gm)].map(m=>m[1].trim());
    assert.equal(headings.length,n);assert.deepEqual(P.HEADERS[tab],headings);
  }
});
const rangeCases={
  INT0:[[0,12,Number.MAX_SAFE_INTEGER],[-1,1.5,'1',true,NaN,Infinity,Number.MAX_SAFE_INTEGER+1]],
  INT:[[-3,0,Number.MAX_SAFE_INTEGER],[1.5,'-1',true,NaN,Infinity]],
  NUM:[[-1.25,0,1.2],[NaN,Infinity,'1',false]],
  POS:[[0.1,50],[0,-1,NaN,Infinity,'50',true]],
  ENUM:[['a',1],[true,'1','b',{},[]]],CONST:[[true],[false,1,'true']],
  BOOL:[[true,false],[0,1,'true','false',{}]],
  ISO:[[date,'2024-02-29T12:34:56+09:00'],['2023-02-29T00:00:00Z','2024-04-31T00:00:00Z','2024-01-01T24:00:00Z','2024-01-01','bad',123]],
  DATE:[['2024-02-29','2026-12-16'],['2023-02-29','2026-04-31','2026-1-01','2026-01-01T00:00:00Z',1]],
  ID:[['a','legacy-ID-1','A'.repeat(64)],['','a_b','a/b','A'.repeat(65),123]],
  NAME:[['=架空😀',' 😀 ','😀'.repeat(200)],['x\ny','x\ty','\u0000x','x\u007fy','x\u0085y','😀'.repeat(201),123,true]]
};
for(const [code,[good,bad]] of Object.entries(rangeCases))test('range '+code+' strict values',()=>{
  const choices=code==='CONST'?[true]:['a',1];
  for(const v of good)assert.equal(P.validate(code,v,choices).ok,true,code+' '+String(v));
  for(const v of bad)assert.deepEqual(P.validate(code,v,choices),{ok:false,value:null},code+' '+String(v));
});

test('all allowed paths reject wrong type without coercion',()=>{
  for(const r of P.ALLOW)for(const bad of [Object.create(null),[],null,undefined]){
    assert.equal(P.validatePath(r.path,bad,{session:{machineId:'generic'}}).ok,false,r.path);
  }
});
test('invalid scalar values project to blank and increment exclusion count, all 11 codes',()=>{
  const cases=[['realG','12'],['expected',Infinity],['lend',0],['id','bad id'],['machine','bad\nname'],['startAt','2023-02-29T00:00:00Z'],['ticket','true'],['mode','alien'],['follow[0].amount',1.25],['money.replays[0].migrated',false]];
  for(const [path,bad] of cases){const s=session({money:{startMedal:0,endMedal:null,replays:[],spends:[]}});setPath(s,path,bad);const result=project({sessions:[s]});assert.equal(result.tabs.T[1][33],1,path);const rule=P.ALLOW.find(r=>r.path==='session.'+path.replace(/\[\d+\]/g,'[]'));if(/^T\d+$/.test(rule.dest))assert.equal(result.tabs.T[1][+rule.dest.slice(1)-1],null,path);else assert.ok(!result.tabs.S.some(row=>row[2]===path),path);}
  const r=project({entries:[{date:'2026-02-30'}]});assert.equal(r.tabs.M[1][1],null);assert.equal(r.counts.excluded,1);
});

test('independent complete expected T/E/S/M tables: amounts, legacy event, selection, names, linked entries',()=>{
  const copy={sessions:[session({shop:' =店😀 ',dai:'=007',mid:'s0003',storeId:'store-a',condId:'cond-a',
    startRealG:10,startLcdG:20,realG:30,lcdG:40,c3:2,totalStart:100,totalEnd:300,expected:1000,
    follow:[{amount:-200,at:date,note:'excluded-follow'}],setup:{c3:2},
    events:[{id:'ev-a',op:'op-a',at:date,type:'rare',realG:30,lcdG:40,c3:2,mode:'normal',rareKey:'cherry',phase:'normal',cr:123,text:'excluded-body'},
      {at:date,type:'memo',text:'old-text-only'}]})],
    entries:[{id:'entry-a',date:'2026-01-02',kind:'slot',machine:'=簡易😀',mid:'s0003',storeId:'store-a',storeName:'=店別😀',
      cond:{kind:'slot',lend:50,exchPer1000:50},cashIn:1000,cashOut:3000,withdraw:100,deposit:400,linkedSessionId:'s-one',createdAt:date,updatedAt:date}],
    stores:[{id:'store-a',name:'=店舗😀',conds:[]}]};
  const before=Buffer.from(JSON.stringify(copy));frozen(copy);const r=project(copy);
  const expected={
    T:[['記録ID','状態','開始日時','終了日時','機種名','機種定義ID','機種マスタID','店名','台番号','店舗ID','条件ID','貸し枚数','交換（1000円あたり）','開始実G','開始液晶G','最終実G','最終液晶G','周期等','総回転_開始','総回転_終了','開始メダル','終了メダル','投資円','再プレイ','差枚','収支円','想定期待値','フォロー合計','期待値合計','紐付き簡易収支ID','収支の数え先','出来事数','補足件数','除外件数'],
      ['s-one','終了',date,'2026-01-02T04:04:05.000Z','架空台','generic','s0003','=店😀','=007','store-a','cond-a',50,null,10,20,30,40,2,100,300,100,600,2000,50,350,7000,1000,-200,800,'entry-a','簡易収支',2,5,4]],
    E:[['記録ID','順','出来事ID','操作ID','時刻','種別','実G','液晶G','周期等','モード','pt','プレート','区分','選択種別','選択キー','選択ラベル','数値','クレジット','補足件数','除外件数','構造化'],
      ['s-one',1,'ev-a','op-a',date,'rare',30,40,2,'normal',null,null,null,null,null,null,null,123,2,1,'あり'],
      ['s-one',2,null,null,date,'memo',null,null,null,null,null,null,null,null,null,null,null,null,0,1,'文章のみ（非掲載）']],
    S:[['記録ID','出来事の順','項目','値','型'],['s-one',null,'follow[0].at',date,'string'],['s-one',null,'money.replays[0].amount',50,'number'],['s-one',null,'setup.c3',2,'number'],['s-one',1,'phase','normal','string'],['s-one',1,'rareKey','cherry','string']],
    M:[['簡易収支ID','実戦日','種類','機種名','機種マスタID','店舗ID','店名','貸し','交換（1000円あたり）','現金投資','現金回収','貯玉引出','貯玉預入','現金収支円','貯玉増減','貯玉円換算','合計円','紐付き記録ID','作成日時','更新日時'],
      ['entry-a','2026-01-02','slot','=簡易😀','s0003','store-a','=店別😀',50,50,1000,3000,100,400,2000,300,6000,8000,'s-one',date,date]]
  };
  for(const k of Object.keys(expected))assert.deepEqual(r.tabs[k],expected[k],k);
  assert.deepEqual(Buffer.from(JSON.stringify(copy)),before);
});

test('finished/interrupted/live ordering, zero vs absent, no invented old event IDs',()=>{
  const a=session({id:'b',startAt:date,endAt:null,money:{endMedal:null,spends:[],replays:[]}});
  const b=session({id:'a',startAt:date,expected:0});const c=session({id:'live',startAt:'2025-01-01T00:00:00Z',endAt:null});
  const r=project({sessions:[a,b],cur:c});assert.deepEqual(r.tabs.T.slice(1).map(x=>[x[0],x[1]]),[['a','終了'],['b','途中'],['live','稼働中']]);
  assert.equal(r.tabs.T[1][26],0);assert.equal(r.tabs.T[2][26],null);assert.equal(r.tabs.T[2][25],null);
});
test('all seven machines: independent full data rows for T/E/S/M, entries linked/unlinked/pachinko',()=>{
  const samples=[['generic','cherry'],['karakuri2','melon'],['hibireturn','cherry'],['tokyoghoul','kakugan'],['banchobd','bento'],['zegapain','zegaRare4'],['vivy','matsumoto']];
  const sessions=samples.map(([id,key])=>session({id,machine:'架空-'+id,machineId:id,money:{startMedal:0,endMedal:100,spends:[],replays:[]},setup:{c3:2},events:[{type:'rare',at:date,rareKey:key,text:'非掲載'}]}));
  const entries=[{id:'linked',date:'2026-01-02',kind:'slot',linkedSessionId:'generic',cashIn:1000,cashOut:2000,withdraw:0,deposit:0},
    {id:'pachi',kind:'pachinko',cond:{kind:'pachinko',lend:250,exchPer1000:250},cashIn:1000,cashOut:2000,withdraw:100,deposit:600},
    {id:'no-cond',kind:'slot',cashIn:500,cashOut:0,withdraw:2,deposit:10}];
  const result=project({sessions,entries});
  // Expected rows are written from fixture facts and hand arithmetic, not project/fns.
  const expectedT=samples.slice().sort(([a],[b])=>a<b?-1:1).map(([id])=>[id,'終了',date,'2026-01-02T04:04:05.000Z','架空-'+id,id,null,null,null,null,null,50,null,null,null,null,null,null,null,null,0,100,0,0,100,2000,null,null,null,id==='generic'?'linked':null,id==='generic'?'簡易収支':'台別',1,2,1]);
  const expectedE=samples.slice().sort(([a],[b])=>a<b?-1:1).map(([id])=>[id,1,null,null,date,'rare',null,null,null,null,null,null,null,null,null,null,null,null,1,1,'あり']);
  const expectedS=samples.slice().sort(([a],[b])=>a<b?-1:1).flatMap(([id,key])=>[[id,null,'setup.c3',2,'number'],[id,1,'rareKey',key,'string']]);
  const expectedM=[['linked','2026-01-02','slot',null,null,null,null,null,null,1000,2000,0,0,1000,0,null,1000,'generic',null,null],
    ['pachi',null,'pachinko',null,null,null,null,250,250,1000,2000,100,600,1000,500,2000,3000,null,null,null],
    ['no-cond',null,'slot',null,null,null,null,null,null,500,0,2,10,-500,8,null,-500,null,null,null]];
  for(const [tab,rows] of Object.entries({T:expectedT,E:expectedE,S:expectedS,M:expectedM}))assert.deepEqual(result.tabs[tab].slice(1),rows,tab);
});
test('E21: fields or containers alone are not structured; every allowed selection/n/S is',()=>{
  const events=[{type:'memo',fields:{n:456},sel:{},hitSel:{}},{type:'memo',sel:{unknown:true}},{type:'memo',text:'legacy'},
    {type:'extra',n:0},{type:'hitStart',hitSel:{type:'BIG'}},{type:'rare',rareKey:'cherry'},{type:'memo',extra:'喰種対決'}];
  const r=project({sessions:[session({events})]});assert.deepEqual(r.tabs.E.slice(1).map(x=>x[20]),['文章のみ（非掲載）','文章のみ（非掲載）','文章のみ（非掲載）','あり','あり','あり','文章のみ（非掲載）']);
  assert.equal(r.counts.textOnly,4);
});
test('containers themselves excluded zero times; rejected leaves counted once',()=>{
  const r=project({sessions:[{id:'s',machineId:'generic',setup:{},money:{},follow:[],events:[{sel:{},hitSel:{},fields:{a:99,b:true},snap:{c:88}}]}]});
  assert.equal(r.tabs.E[1][19],3);assert.equal(r.tabs.T[1][33],3);
});

const names=['session.machine','session.shop','session.dai','entry.machine','entry.storeName','store.name'];
for(const path of names)test('NAME positive and negative: '+path,()=>{
  const prefix=path.split('.')[0];
  for(const value of ['=名前😀','+名前','-名前','@名前','😀'.repeat(200)]){
    assert.deepEqual(P.validatePath(path,' '+value+' ',{}),{ok:true,value});
    const target=prefix==='session'?session({money:{}}):{kind:'slot'};setPath(target,path.slice(prefix.length+1),value);
    const r=project({[prefix==='session'?'sessions':prefix==='store'?'stores':'entries']:[target]});
    assert.equal(allCells(r).filter(v=>v===value).length,1,path);
    const dest=P.ALLOW.find(r=>r.path===path).dest;assert.equal(r.tabs[dest[0]][1][(prefix==='store'?1:Number(dest.slice(1))-1)],value);
    assert.deepEqual(P.cell(value),{userEnteredValue:{stringValue:value}});
  }
  for(const value of ['bad\n','\tbad','bad\r','bad\x01','bad\x7f','x'.repeat(201),'😀'.repeat(201)]){
    assert.deepEqual(P.validatePath(path,value,{}),{ok:false,value:null});
    const obj=prefix==='session'?session({money:{}}):{};setPath(obj,path.slice(prefix.length+1),value);
    const r=project({[prefix==='session'?'sessions':prefix==='entry'?'entries':'stores']:[obj]});assert.equal(r.counts.excluded,1);assert.ok(!allCells(r).includes(value));
  }
});
test('medal positive exception: start/end/cr appear in exact columns',()=>{
  const r=project({sessions:[session({money:{startMedal:17,endMedal:29},events:[{type:'memo',cr:43}]})]});
  assert.equal(r.tabs.T[1][20],17);assert.equal(r.tabs.T[1][21],29);assert.equal(r.tabs.E[1][17],43);
});
test('legacy modeHint normalized once, unknown old text rejected, other machine rejected',()=>{
  for(const modern of [[],[{text:'通常C濃厚'}]]){
    const r=project({sessions:[session({machineId:'karakuri2',modeHint:'通常C濃厚',modeHints:modern,money:{}})]});
    assert.equal(r.tabs.S.filter(x=>x[3]==='通常C濃厚').length,1);assert.ok(r.tabs.S.every(x=>x[2]!=='modeHint'));
  }
  for(const [machineId,modeHint] of [['karakuri2','secret-old'],['generic','通常C濃厚']]){
    const r=project({sessions:[session({machineId,modeHint,money:{}})]});assert.equal(r.tabs.T[1][33],1);assert.ok(!allCells(r).includes(modeHint));
  }
});

test('D4 canaries: every inventoried free-input non-NAME path, synthetic text/number/boolean',()=>{
  const paths=readInventory().filter(a=>a[4].includes('自由入力')&&a[5]!=='NAME').map(a=>a[0]).filter(p=>!p.includes('{'));
  assert.ok(paths.length>15);
  let tested=0;
  for(const path of paths){
    if(!/^(session|ev|entry|store|ledger)(\.|$)/.test(path))continue;
    for(const canary of ['CANARY-'+tested+'-秘密',987654321.25+tested,true]){
      const prefix=path.split('.')[0],target={};setPath(target,path.replace(/^[^.]+\.?/,''),canary);
      const copy=prefix==='session'?{sessions:[{...session({money:{}}),...target}]}:prefix==='ev'?{sessions:[session({money:{},events:[{type:'memo',...target}]})]}:prefix==='entry'?{entries:[target]}:prefix==='store'?{stores:[target]}:{ledger:target};
      const r=project(copy);assert.ok(!allCells(r).includes(canary),path+' '+canary);assert.ok(!allCells(r).includes(String(canary)),path+' string');assert.ok(r.counts.excluded>0,path);tested++;
    }
  }
  console.log('FREE_INPUT_CANARIES',tested);
});
test('D4 numeric/boolean nested, array, ledger, compatibility and imported unknown canaries',()=>{
  const paths=['session.money.stockStart','session.money.startReplay','session.money.endReplay','session.money.credit','session.money.creditAt','session.money.deposits[].balance','session.money.spends[].unknown','session.machineTyped','entry.machineTyped','session.tags.secret','ev.tags.secret','session.unknown','session.setup.unknown','session.unknownArray[].secret','session._steps[].prev','ev.unknown','ev.sel.unknown','ev.fields.n','ev.snap.realG','ev.snap.unknown[].x','entry.unknown','store.unknown','ledger.events[].amount','ledger.events[].verified','settings.unknown','tagList[]','areaOrder[]','imported.unknown[].n'];
  let n=0;
  for(const path of paths)for(const value of ['SECRET-'+n,987654321.25+n,true,false]){
    const prefix=path.split(/[.[]/)[0],obj={};setPath(obj,path,value);
    const copy={sessions:[session({money:{}})]};
    if(prefix==='session')Object.assign(copy.sessions[0],obj.session);
    else if(prefix==='ev')copy.sessions[0].events=[{type:'memo',...obj.ev}];
    else if(prefix==='entry')copy.entries=[obj.entry];else if(prefix==='store')copy.stores=[obj.store];else Object.assign(copy,obj);
    const r=project(copy);assert.ok(!allCells(r).includes(value),path);assert.ok(!allCells(r).includes(String(value)),path);assert.ok(r.counts.excluded>0,path);n++;
  }
  console.log('NESTED_CANARIES',n);
});
test('D5 machine / event / definition discriminator boundaries',()=>{
  const probes=[
    ['generic',{type:'extra',extra:'喰種対決',sel:{opp:'有馬貴将'}},'有馬貴将'],
    ['tokyoghoul',{type:'memo',sel:{czCard:'有馬貴将'}},'有馬貴将'],
    ['tokyoghoul',{type:'hitEnd',hit:'AT',sel:{czCard:'有馬貴将'}},'有馬貴将'],
    ['tokyoghoul',{type:'hitEnd',hit:'レミニセンス',sel:{screen:'あんていく全員集合'}},'あんていく全員集合'],
    ['hibireturn',{type:'extra',extra:'トップランプ',sel:{color:'虹'}},'虹'],
    ['banchobd',{type:'extra',extra:'対決',sel:{trig:'超番長ボーナス'}},'超番長ボーナス'],
    ['generic',{type:'acStart',lamp:'rainbow'},'acStart'],
    ['tokyoghoul',{type:'hitStart',hit:'レミニセンス',hitSel:{type:'レミニセンス',trig:'リプレイ'}},'リプレイ']
  ];
  for(const [machineId,event,value] of probes){const r=project({sessions:[session({machineId,money:{},events:[event]})]});assert.ok(!allCells(r).includes(value),JSON.stringify(event));assert.ok(r.tabs.E[1][19]>0);}
  const ok=project({sessions:[session({machineId:'tokyoghoul',money:{},events:[{type:'hitEnd',hit:'レミニセンス',sel:{czCard:'有馬貴将'}}]})]});
  assert.ok(allCells(ok).includes('有馬貴将'));
});
test('P full cells: stored order, empty stores, invalid conditions still counted, NAME and exclusions',()=>{
  const copy={stores:[{id:'z',name:' =店😀 ',conds:[{id:'b',kind:'slot',lend:46,exchPer1000:56,label:'非掲載'},{id:'a',kind:'pachinko',lend:250,exchPer1000:280},{id:'bad id',kind:'alien',lend:0,exchPer1000:-1}],memo:'非掲載'}, {id:'a',name:'空店',conds:[]},{id:'n',name:'bad\n',conds:[]}]};
  const before=JSON.stringify(copy),r=project(frozen(copy));
  assert.deepEqual(r.tabs.P,[['店舗ID','店名','種類','条件の数','条件ID','貸し','交換'],
    ['z','=店😀','slot',3,'b',46,56],['z','=店😀','pachinko',3,'a',250,280],['z','=店😀',null,3,null,null,null],
    ['a','空店',null,0,null,null,null],['n',null,null,0,null,null,null]]);
  assert.equal(r.counts.excluded,7);assert.equal(JSON.stringify(copy),before);
});

test('X full cells: exact headings/order, statuses, real agg, text-only and exclusion totals',()=>{
  const sessions=[session({id:'closed',expected:1000,follow:[{amount:-200}],events:[{type:'memo',text:'非掲載'}]}),session({id:'open',endAt:null,money:{endMedal:null},events:[{type:'rare',rareKey:'cherry'}]})];
  const entries=[{id:'e',kind:'slot',cashIn:1000,cashOut:2000,withdraw:0,deposit:0}];
  const r=project({sessions,cur:session({id:'live',endAt:null}),entries,stores:[]});
  assert.deepEqual(r.tabs.X,[['項目','値'],['同期世代',null],['同期日時',null],['記録数_終了',1],['記録数_途中',1],['記録数_稼働中',1],['出来事数',2],['簡易収支数',1],['店舗数',0],['除外件数合計',3],['文章のみ（非掲載）の出来事数',1],['projVer','rec-sync-proj-2'],
    ['全期間agg（画面の期間別集計と一致するとは限らない）_n',2],['全期間agg（画面の期間別集計と一致するとは限らない）_nExp',1],['全期間agg（画面の期間別集計と一致するとは限らない）_exp',800],['全期間agg（画面の期間別集計と一致するとは限らない）_act',8000],['全期間agg（画面の期間別集計と一致するとは限らない）_medal',350],['全期間agg（画面の期間別集計と一致するとは限らない）_gap',7200],['全期間agg（画面の期間別集計と一致するとは限らない）_total',3],['全期間agg（画面の期間別集計と一致するとは限らない）_stockMedal',0],['全期間agg（画面の期間別集計と一致するとは限らない）_stockBall',0]]);
  assert.equal(r.tabs.X[10][1],r.tabs.E.slice(1).filter(row=>row[20]==='文章のみ（非掲載）').length);
  assert.equal(r.complete,true);
});

test('agg required, called once with all saved sessions/entries; missing results remain null',()=>{
  assert.throws(()=>P.project({}, {...fns,agg:undefined}),/Missing rec function: agg/);
  for(const result of [null,undefined,{n:null,nExp:undefined}]){
    let calls=0;const copy={sessions:[session()],cur:session({id:'live'}),entries:[{id:'e'}]};
    const r=P.project(copy,{...fns,agg:(sessions,entries)=>{calls++;assert.deepEqual(sessions,copy.sessions);assert.deepEqual(entries,copy.entries);return result;}});
    assert.equal(calls,1);assert.ok(r.tabs.X.slice(12).every(row=>row[1]===null));
    assert.equal(r.tabs.X[1][1],null);assert.equal(r.tabs.X[2][1],null);
  }
});

test('six tabs use null blanks; valid empty NAME remains string and typed distinctly',()=>{
  const r=project({sessions:[session({money:{},machine:'  '})],entries:[{}],stores:[{}]});
  assert.equal(allCells(r).filter(v=>v==='').length,1);assert.equal(r.tabs.T[1][4],'');
  assert.deepEqual(P.cell(null),{});assert.deepEqual(P.cell(''),{userEnteredValue:{stringValue:''}});
});

test('large synthetic preflight: 535 records / 13275 events / all machines / legacy / simple entries',()=>{
  const defs=actualDefinitions(),copy=makeLarge(defs),bytes=Buffer.byteLength(JSON.stringify(copy,null,2)),before=JSON.stringify(copy),r=project(copy);
  assert.equal(r.counts.sessions,535);assert.equal(r.counts.events,13275);assert.equal(r.counts.entries,35);
  assert.deepEqual([...new Set([...copy.sessions,copy.cur].map(s=>s.machineId))].sort(),Object.keys(defs).sort());
  assert.equal(JSON.stringify(copy),before);assert.equal(r.cellCounts.T,536*34);assert.equal(r.cellCounts.E,13276*21);assert.equal(r.cellCounts.M,36*20);
  console.log('LARGE_PREFLIGHT',JSON.stringify({originalBytes:bytes,compactBytes:Buffer.byteLength(before),cells:r.cellCounts,totalCells:Object.values(r.cellCounts).reduce((a,b)=>a+b,0),counts:r.counts}));
});
