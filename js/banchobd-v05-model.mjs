'use strict';
import CounterData from '../checker-data/banchobd-v05.mjs?v=20261222-card';
const CounterModel=(()=>{
  const Data=CounterData;
  const bands=[50,100,200,300,400,500,600,700,800,900];
  const labels={event:{cz:'CZ・初当りCCC',at:'CZを経由せずAT',return:'引き戻し',end:'当選せず終了',voice:'番番ゾーン終了ボイス',card:'番長カード'},context:{usual:'通常時',reset:'設定変更後',after:'AT後'},cause:{zone:'規定pt',rare:'強レア役',unknown:'不明'},kind:{challenge:'チャレンジ',battle:'バトル',ccc:'初当りCCC'},color:{unknown:'不明',white:'白',blue:'青',yellow:'黄',green:'緑',red:'赤',rainbow:'虹'},result:{success:'成功',failure:'失敗',pending:'未確認'},zone:{miss:'否定',hit:'当選',pending:'不明',skip:'対象外'},destination:{normal:'通常AT',upper:'上位AT',unknown:'未確認'},atRoute:{ceiling:'AT天井',banzone:'番番ゾーン中の強レア役',special:'特殊契機',unknown:'契機不明'},specialCause:{kakutei:'確定役',freeze:'ロングフリーズ',other:'その他',unknown:'不明'},bonus:{super:'超番長あり',none:'超番長なし',unknown:'未確認'},ceiling:{normal:'通常天井 999G＋α',short:'短縮天井 599G＋α',unknown:'種別不明'},shortReason:{reset:'設定変更後',noWin:'対決未勝利のAT後',upper:'上位AT後',unknown:'不明'}};
  const fresh=()=>({event:'cz',context:'usual',points:'',normalG:'',atG:'',cause:'zone',kind:'challenge',color:'unknown',result:'pending',destination:'unknown',atRoute:'unknown',specialCause:'unknown',bonus:'unknown',ceiling:'unknown',shortReason:'unknown',target:null,customBand:'',overrides:{},endScreen:'unknown'});
  const numeric=v=>v!==''&&Number.isInteger(Number(v))&&Number(v)>=0&&Number(v)<=9999;
  const valid=f=>['points','normalG','atG'].every(k=>f[k]===''||numeric(f[k]))&&(f.target!=='custom'||(numeric(f.customBand)&&Number(f.customBand)>0&&(f.points===''||Number(f.customBand)<=Number(f.points))));
  const candidate=f=>f.points===''?null:bands.filter(b=>b<=Number(f.points)).at(-1)??null;
  const target=f=>f.target==='custom'?(numeric(f.customBand)&&Number(f.customBand)>0?Number(f.customBand):null):f.target??candidate(f);
  function zoneValues(f){if(f.points===''||!numeric(f.points))return {};const t=target(f),eligible=[...bands.filter(b=>b<=Number(f.points))];if(f.event==='cz'&&f.cause==='zone'&&t!==null&&t<=Number(f.points)&&!eligible.includes(t))eligible.push(t);eligible.sort((a,b)=>a-b);const out={};for(const b of eligible){let value;if(f.event==='cz'&&f.kind==='ccc')value='pending';else if(f.event==='cz'&&f.cause==='zone')value=t===null?'pending':b<t?'miss':b===t?'hit':'skip';else value=b<candidate(f)?'miss':'pending';out[b]=f.overrides[b]??value}return out}
  function counts(f){const isCz=f.event==='cz',ccc=isCz&&f.kind==='ccc';return {challenge:Number(isCz&&f.kind==='challenge'),battle:Number(isCz&&f.kind==='battle'),ccc:Number(ccc),at:Number(f.event==='at'||(isCz&&(ccc?f.result!=='pending':f.result==='success'))),banzone:Number(f.event==='at'&&f.atRoute==='banzone'),ceiling:Number(f.event==='at'&&f.atRoute==='ceiling'),special:Number(f.event==='at'&&f.atRoute==='special'),unknownAt:Number(f.event==='at'&&f.atRoute==='unknown'),returns:Number(f.event==='return'),upperReturn:Number(f.event==='return'&&f.destination==='upper'),end:Number(f.event==='end')}}
  const hasAT=f=>counts(f).at>0||f.event==='return';
  function aggregate(records){const total=Object.fromEntries(Object.keys(counts(fresh())).map(k=>[k,0]));const zones={};const colors={};let g=0,missingG=0;for(const r of records){if(['voice','card','reporter'].includes(r.form.event))continue;const add=counts(r.form);for(const k in total)total[k]+=add[k];if(r.form.normalG==='')missingG++;else g+=Number(r.form.normalG);for(const [b,value] of Object.entries(r.zones)){zones[b]??={usual:[0,0],opening:[0,0],pending:0,skip:0};const z=zones[b];if(value==='pending')z.pending++;else if(value==='skip')z.skip++;else{const column=r.form.context==='usual'?'usual':'opening';z[column][1]++;if(value==='hit')z[column][0]++}}if(r.form.event==='cz'&&r.form.kind==='challenge'&&r.form.color!=='unknown'&&r.form.result!=='pending'){const c=r.form.color;colors[c]??=[0,0];colors[c][1]++;if(r.form.result==='success')colors[c][0]++}}return {total,zones,colors,g,missingG}}
  function hintTotals(records){const screens={},voices={},cards={},reporters={};let rank=0;for(const r of records){const f=r.form;if(f.event==='voice'){voices[f.voice]=(voices[f.voice]??0)+1;if(Data)rank=Math.max(rank,Data.voices[f.voice]?.rank??0)}else if(f.event==='card'){cards[f.card]=(cards[f.card]??0)+1;if(Data)rank=Math.max(rank,Data.cards[f.card]?.rank??0)}else if(f.event==='reporter'){const key=f.mode+'_'+f.photoColor;reporters[key]=(reporters[key]??0)+1}else if(hasAT(f)&&f.endScreen&&f.endScreen!=='unknown'){screens[f.endScreen]=(screens[f.endScreen]??0)+1;if(Data)rank=Math.max(rank,Data.screens[f.endScreen]?.rank??0)}}return {screens,voices,cards,reporters,rank}}
  function groupByAT(records){
    const groups=[];
    let current={index:1,previousAT:null,ending:null,records:[]};
    for(const record of records){
      current.records.push(record);
      if(hasAT(record.form)){
        current.ending=record;current.key='at-'+record.id;groups.push(current);
        current={index:current.index+1,previousAT:record,ending:null,records:[]};
      }
    }
    if(current.records.length){current.key='pending-after-'+(current.previousAT?.id??'start');groups.push(current)}
    return groups;
  }
  const ORIGINAL="番長番付\n\n■AT初当たり▶︎ 0/0\n■AT直撃🌈  ▶︎ 0回\n■AT引き戻し▶︎ 0/0\n\n■通常時のモード(変更/AT後以外)\n50pt▶︎   0/0 ・100pt▶︎ 0/0\n200pt▶︎ 0/0 ・300pt▶︎ 0/0\n400pt▶︎ 0/0 ・500pt▶︎ 0/0\n600pt▶︎ 0/0 ・700pt▶︎ 0/0\n800pt▶︎ 0/0 ・900pt▶︎ 0/0\n\n■設定変更/AT後\n50pt▶︎   0/0 ・100pt▶︎ 0/0\n200pt▶︎ 0/0 ・300pt▶︎ 0/0\n400pt▶︎ 0/0 ・500pt▶︎ 0/0\n600pt▶︎ 0/0 ・700pt▶︎ 0/0\n800pt▶︎ 0/0 ・900pt▶︎ 0/0\n\n■番番ゾーン終了セリフ(設定示唆のみ)\n\n🐼キュー！             ▶ 0回\n↪︎2以上\nゴーゴー！その調子▶︎ 0回\n↪︎設定5期待度up\n応援するね！            ▶ 0回\n↪︎4以上\nぐわ〜はっは            ▶︎ 0回\n↪︎設定6\n\n■CZ漢磨きﾁｬﾚﾝｼﾞ▶︎ 0回\n⚪️▶︎ 0/0・🔵▶︎ 0/0・🟡▶︎ 0/0\n🟢▶︎ 0/0・🔴▶︎ 0/0・🌈▶︎ 0/0\n↪︎後半3gﾚｱ役成立は成功濃厚\n\n■上位CZ漢磨きﾊﾞﾄﾙ▶︎ 0回\n\n■番長カード\n舎弟       ▶︎ 0回・牡丹  ▶︎ 0回\n舞衣       ▶︎ 0回・ﾗｲﾊﾞﾙ▶︎ 0回\nﾄﾄﾞﾛｷﾝｸﾞ▶︎ 0回・ﾁｱ     ▶︎ 0回\n🌈鋼鉄  ▶︎ 0回\n\n■番記者モード\nろっきー\n↪︎番番ｿﾞｰﾝ当選率up\nパンダ\n↪︎CZ当選時1/2 漢磨きﾊﾞﾄﾙ\n宗次郎\n↪︎規定ﾎﾟｲﾝﾄ450以内短縮\n鏡\n↪︎初当たりCCCｼﾞｬｯｼﾞﾒﾝﾄ\n仁王\n↪︎初当たり青V揃い\n\n■CCCｼﾞｬｯｼﾞﾒﾝﾄ突入抽選\n500枚▶︎ 0/0\n↪︎設定1約33%\n\n■伍王像 継続期待度\nﾚﾍﾞﾙ①▶︎ 0/0回・ﾚﾍﾞﾙ②▶︎ 0/0回\nﾚﾍﾞﾙ③▶︎ 0/0回・ﾚﾍﾞﾙ④▶︎ 0/0回\nﾚﾍﾞﾙ⑤▶︎ 0回\n\n■ﾋﾞｸﾄﾘｰﾁｬｰｼﾞ金ﾊﾟﾈﾙ\n書道▶︎ 0/0・ﾛﾎﾞｺﾝ▶︎ 0/0\n↪︎昇格ではなく初期ﾊﾟﾈﾙ\n\n■鏡対決選択率▶︎ 0/0\n↪︎上位AT初戦は鏡確定/設定1約40%\n■絶拳ｲﾝﾊﾟｸﾄ▶︎ 0回\n\n■AT終了画面\nデフォルト　　　　　▶︎ 0回\n夕方(偶数)                   ▶︎ 0回\n応援団(高設定)            ▶︎ 0回\n牡丹サキ舎弟(456)     ▶︎ 0回\n舞衣 牡丹(設定5期待)▶︎ 0回\n操と雫(6確)                ▶︎ 0回\n\n⚡️稲妻(256pt or戻し)▶︎ 0回\n他、星空/花火(復活/ED専用)\n";
  const KEY='banchobd-checker-v5-review', OLD_KEY='banchobd-checker-v3-review';
  const emptyDetails=()=>({returnCheck:'unknown',ccc:'unknown',levels:[],gold:[],matches:[],impacts:0});
  const oneOf=(value,...options)=>options.includes(value);
  const yesNo=v=>oneOf(v,'yes','no','unknown');
  const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
  const inTable=(v,table)=>typeof v==='string'&&Object.hasOwn(table,v);
  const nonnegative=n=>Number.isSafeInteger(n)&&n>=0;
  function validDetails(d){
    if(!object(d)||!oneOf(d.returnCheck,'unknown','no')||!yesNo(d.ccc)||!nonnegative(d.impacts)||d.impacts>9999)return false;
    if(!Array.isArray(d.levels)||!d.levels.every(x=>object(x)&&[1,2,3,4,5].includes(x.level)&&oneOf(x.result,'success','failure','pending')))return false;
    if(!Array.isArray(d.gold)||!d.gold.every(x=>object(x)&&oneOf(x.charge,'shodo','robo')&&yesNo(x.initial)))return false;
    if(!Array.isArray(d.matches)||!d.matches.every(x=>object(x)&&(x.round===null||(nonnegative(x.round)&&x.round>0))&&oneOf(x.value,'kagami','strong','unknown')))return false;
    const rounds=d.matches.flatMap(x=>x.round===null?[]:[x.round]);
    return new Set(rounds).size===rounds.length;
  }
  function returnConflict(records){
    let previous;
    for(const {form:f} of records){
      if(!hasAT(f))continue;
      if(f.event==='return'&&previous?.atDetails?.returnCheck==='no')return true;
      previous=f;
    }
    return false;
  }
  function candidateRecords(records,id,replacement){
    const exists=records.some(r=>r.id===id);
    if(!exists&&!replacement)return null;
    const next=exists?records.flatMap(r=>r.id===id?(replacement?[replacement]:[]):[r]):[...records,replacement];
    return returnConflict(next)?null:next;
  }
  const entryKeys={counts:['at','returnAt','czChallenge','czBattle'],atEnd:['day','evening','cheer','botan','maiBotan','misaoShizuku'],zoneVoice:['copanda','mai','misao','kongou']};
  const knownLegacy=['counts','atEnd','zoneVoice','gameLog','pointObservations','atRoutes','challengeNotes','img','iconChoice'];
  // No timestamps exist in r1. Keep its snapshot separate, and never write the source key.
  function decodeLegacy(raw){
    let data;
    try{data=JSON.parse(raw);}catch{return null;}
    if(!object(data)||!Object.keys(data).some(k=>knownLegacy.slice(0,-2).includes(k)))return null;
    let warning=Object.keys(data).some(k=>!knownLegacy.includes(k));
    for(const [k,keys] of Object.entries(entryKeys)){
      if(Object.hasOwn(data,k)&&(!object(data[k])||Object.entries(data[k]).some(([id,n])=>!keys.includes(id)||!nonnegative(n))))warning=true;
    }
    const pickCounts=(k)=>Object.fromEntries(entryKeys[k].map(id=>[id,nonnegative(data[k]?.[id])?data[k][id]:0]));
    const counts=pickCounts('counts'),atEnd=pickCounts('atEnd'),zoneVoice=pickCounts('zoneVoice');
    const checked=(key,check,table=false)=>{
      const value=data[key];
      if(!Object.hasOwn(data,key))return table?{}:[];
      if(!(table?object(value):Array.isArray(value))){warning=true;return table?{}:[];}
      const source=table?Object.entries(value):value;
      const clean=source.filter(check);
      if(clean.length!==source.length)warning=true;
      return table?Object.fromEntries(clean):clean;
    };
    const gameLog=checked('gameLog',n=>nonnegative(n)&&n>0);
    const pointObservations=checked('pointObservations',x=>object(x)&&bands.includes(x.pt)&&oneOf(x.scope,'usual','opening')&&oneOf(x.result,'hit','miss','pending'))
      .map(({pt,scope,result})=>({pt,scope,result}));
    const isIndex=(k,limit)=>/^[1-9][0-9]*$/.test(k)&&Number(k)<=limit;
    const atRoutes=checked('atRoutes',([k,v])=>isIndex(k,counts.at)&&oneOf(v,'direct','cz'),true);
    const challengeNotes=checked('challengeNotes',([k,v])=>isIndex(k,counts.czChallenge)&&object(v)&&(v.color===''||inTable(v.color,labels.color))&&inTable(v.result,labels.result),true);
    for(const [k,{color,result}] of Object.entries(challengeNotes))challengeNotes[k]={color,result};
    return {data:{counts,atEnd,zoneVoice,gameLog,pointObservations,atRoutes,challengeNotes},warning};
  }
  function validForm(f){
    if(!object(f)||!inTable(f.context,labels.context))return false;
    if(f.event==='voice')return inTable(f.voice,Data.voices)&&(f.points===''||numeric(f.points));
    if(f.event==='card')return inTable(f.card,Data.cards)&&numeric(f.normalGame)&&(f.points===''||numeric(f.points));
    if(f.event==='reporter')return inTable(f.mode,Data.reporterModes)&&oneOf(f.photoColor,'blue','green','red');
    if(!inTable(f.event,labels.event)||!valid(f)||!inTable(f.endScreen,Data.screens)||!object(f.overrides))return false;
    const values=['cause','kind','color','result','destination','atRoute','specialCause','bonus','ceiling','shortReason'];
    if(!values.every(k=>inTable(f[k],labels[k]))||!(f.target===null||f.target==='custom'||bands.includes(f.target)))return false;
    return Object.entries(f.overrides).every(([b,v])=>/^[1-9][0-9]{0,3}$/.test(b)&&inTable(v,labels.zone))&&
      (!f.atDetails||(hasAT(f)&&validDetails(f.atDetails)));
  }
  function encode(records,legacy){
    return JSON.stringify({version:5,records:records.map(({id,form,createdAt})=>({id,form,createdAt})),legacy});
  }
  function load(raw){
    if(raw===null)return {records:[],legacy:null,error:false};
    try{
      const saved=JSON.parse(raw), ids=new Set();
      if(saved?.version!==5||!Array.isArray(saved.records))throw new Error();
      const records=saved.records.map(r=>{
        if(!nonnegative(r.id)||r.id===0||ids.has(r.id)||!validForm(r.form)||typeof r.createdAt!=='string'||!Number.isFinite(Date.parse(r.createdAt)))throw new Error();
        ids.add(r.id);
        return {id:r.id,form:r.form,zones:['voice','card','reporter'].includes(r.form.event)?{}:zoneValues(r.form),createdAt:r.createdAt};
      });
      const legacy=saved.legacy===null?null:decodeLegacy(JSON.stringify(saved.legacy?.data));
      if(saved.legacy!==null&&(!legacy||legacy.warning||typeof saved.legacy.warning!=='boolean'))throw new Error();
      if(legacy)legacy.warning=saved.legacy.warning;
      if(returnConflict(records))throw new Error();
      return {records,legacy,error:false};
    }catch{return {records:[],legacy:null,error:true};}
  }
  const inc=(map,key,delta=1)=>map[key]=(map[key]??0)+delta;
  function combined(records,legacy){
    const a=aggregate(records), h=hintTotals(records);
    const old=legacy?.data;
    if(old){
      a.g+=old.gameLog.reduce((sum,n)=>sum+n,0);
      for(const [k,oldKey] of Object.entries({at:'at',returns:'returnAt',challenge:'czChallenge',battle:'czBattle'}))a.total[k]+=old.counts[oldKey];
      // An explicit r1 "direct" excludes a CZ, but the exact sub-route wasn't recorded.
      a.total.unknownAt+=Object.values(old.atRoutes).filter(v=>v==='direct').length;
      for(const {pt,scope,result} of old.pointObservations){
        const z=a.zones[pt]??={usual:[0,0],opening:[0,0],pending:0,skip:0};
        if(result==='pending')z.pending++;
        else{z[scope][1]++;if(result==='hit')z[scope][0]++;}
      }
      for(const {color,result} of Object.values(old.challengeNotes)){
        if(!color||color==='unknown'||result==='pending')continue;
        const c=a.colors[color]??=[0,0]; c[1]++;if(result==='success')c[0]++;
      }
      for(const [k,n] of Object.entries(old.atEnd))if(n){inc(h.screens,k,n);h.rank=Math.max(h.rank,Data.screens[k].rank??0);}
      for(const [k,n] of Object.entries(old.zoneVoice))if(n){inc(h.voices,k,n);h.rank=Math.max(h.rank,Data.voices[k].rank??0);}
    }
    return {a,h};
  }
  function nanaTemplate(records,legacy=null){
    const {a,h}=combined(records,legacy),t=a.total;
    const fields=records.filter(r=>hasAT(r.form)).map(r=>r.form.atDetails??emptyDetails());
    const rows=k=>fields.flatMap(f=>f[k]);
    const fraction=(n,d)=>n+'/'+d, count=n=>(n??0)+'回';
    const ratio=(rows,key,win,lose)=>fraction(rows.filter(x=>x[key]===win).length,rows.filter(x=>x[key]===win||x[key]===lose).length);
    const values=[
      fraction(t.at,a.g),
      count(t.banzone+t.special+t.unknownAt)+'(番番'+t.banzone+'/特殊'+t.special+'/不明'+t.unknownAt+')',
      fraction(t.returns,t.returns+fields.filter(x=>x.returnCheck==='no').length),
      ...['usual','opening'].flatMap(k=>bands.map(pt=>(a.zones[pt]?.[k]??[0,0]).join('/'))),
      ...['copanda','mai','misao','kongou'].map(k=>count(h.voices[k])),
      count(t.challenge),
      ...['white','blue','yellow','green','red','rainbow'].map(k=>(a.colors[k]??[0,0]).join('/')),
      count(t.battle),
      ...['shatei','botan','mai','rival','todoroking','cheer','kongou'].map(k=>count(h.cards[k])),
      ratio(fields,'ccc','yes','no'),
      ...[1,2,3,4].map(level=>ratio(rows('levels').filter(r=>r.level===level),'result','success','failure')+'回'),
      count(rows('levels').filter(r=>r.level===5).length),
      ...['shodo','robo'].map(k=>ratio(rows('gold').filter(r=>r.charge===k),'initial','yes','no')),
      ratio(rows('matches').filter(r=>r.round>=2),'value','kagami','strong'),
      count(fields.reduce((sum,x)=>sum+x.impacts,0)),
      ...['day','evening','cheer','botan','maiBotan','misaoShizuku','lightning'].map(k=>count(h.screens[k]))
    ];
    let i=0;
    return ORIGINAL.replace(/0\/0回|0\/0|0回/g,()=>values[i++]);
  }

  function projection(S,records,legacy){
    const {a,h}=combined(records,legacy);
    return {...S,gameLog:[a.g],counts:{at:a.total.at,returnAt:a.total.returns,czChallenge:a.total.challenge,czBattle:a.total.battle},atEnd:h.screens,zoneVoice:h.voices};
  }
  return {bands,labels,fresh,valid,numeric,candidate,target,zoneValues,counts,aggregate,hasAT,hintTotals,groupByAT,emptyDetails,validDetails,returnConflict,candidateRecords,decodeLegacy,load,encode,nanaTemplate,projection,combined,KEY,OLD_KEY};
})();
export default CounterModel;
