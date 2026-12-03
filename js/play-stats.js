'use strict';
(function(root){
  const enabled=['tokyoghoul'];
  const defs={tokyoghoul:{
    id:'tokyoghoul',coinG:31,net:4.0,cz:['レミニセンス','大喰いの利世'],ep:'エピソードボーナス',at:'AT',judge:'有馬ジャッジメント',excludeAt:['死神後'],
    atCauses:{'レミニセンス':'レミ経由','大喰いの利世':'利世経由','EP後':'EP経由','リプレイ':'直撃（リプレイ）','レア役':'直撃（レア役）','規定G数':'直撃（契機不明）','精神世界中の弱🍒':'直撃（契機不明）','天井':'天井','引き戻し':'引き戻し','不明':'不明'},
    returnG:{'レミニセンス':0,'大喰いの利世':0,'有馬ジャッジメント':6,'AT':0},
    hitTriggers:['規定G数','レア役','精神世界中の弱🍒','天井','不明'],
    setup:[
      {key:'c3',label:'CZスルー回数',type:'num'},
      {key:'seatState',label:'着席時の状況',type:'select',options:['resetConfirmed','resetGuess','resetNoAt','keepConfirmed','unknown'],optionLabels:{resetConfirmed:'リセット確認',resetGuess:'リセット推定',resetNoAt:'リセット後・AT未当選（途中から）',keepConfirmed:'据え置き確認',unknown:'不明'}},
      {key:'lastHit',label:'前回の当選',type:'select',options:['czFail','atEnd','judgeFail','unknown'],optionLabels:{czFail:'CZ失敗',atEnd:'AT終了',judgeFail:'有馬失敗',unknown:'不明'}},
      {key:'prevCzTrig',label:'前回CZの当選契機',type:'select',optional:true,options:'hitTriggers',showWhen:{key:'lastHit',in:['czFail']}},
      {key:'prevCzRealG',label:'前回CZ当選時 データカウンタ',type:'num',optional:true,showWhen:{key:'lastHit',in:['czFail']}},
      {key:'prevCzLcdG',label:'前回CZ当選時 液晶G',type:'num',optional:true,showWhen:{key:'lastHit',in:['czFail']}},
      {key:'prevCzKiteiG',label:'前回CZの規定G数',type:'num',candsKey:'prevCzKiteiCands',optional:true,showWhen:{key:'prevCzTrig',in:['規定G数']}},
      {key:'prevAtResult',label:'前回ATの結果',type:'select',optional:true,options:['kakenuke','other'],optionLabels:{kakenuke:'駆け抜け',other:'駆け抜け以外'},showWhen:{key:'lastHit',in:['atEnd']}}
    ]
  }};
  const number=v=>v==null||v===''?null:Number.isFinite(Number(v))?Number(v):null;
  const count=()=>({count:0,success:0,failure:0,unknown:0});
  function defFor(play){if(play?.source!=='rec')return null;const id=play.raw?.machineId??play.raw?.envelope?.payload?.machineDef;return enabled.includes(id)?defs[id]:null}
  function effectiveSetup(play){
    const setup={...(play.raw?.setup??play.raw?.envelope?.payload?.setup??{}),...play.statsFix},def=defFor(play);
    if(Object.hasOwn(play.statsFix||{},'prevCzKiteiG'))delete setup.prevCzKiteiCands;
    for(const field of def?.setup||[])if(field.showWhen&&!field.showWhen.in.includes(setup[field.showWhen.key])){delete setup[field.key];if(field.candsKey)delete setup[field.candsKey]}
    return setup;
  }
  function extract(play,def=defFor(play)){
    if(!def)return null;
    const raw=play.raw||{},events=play.events||[],out={sessionId:play.sourceId||raw.id||play.id,normalG:0,cz:Object.fromEntries(def.cz.map(k=>[k,count()])),at:0,atCauses:Object.fromEntries(Object.values(def.atCauses).map(k=>[k,0])),ep:0,judge:count(),afterJudgeCz:0,medalDiff:null,estimated:false,corrected:false,inconsistent:false,setup:effectiveSetup(play),hits:[]};
    let normal=true,start=number(raw.startRealG)??0;
    const add=end=>{const n=number(end);if(n===null||n<start)out.inconsistent=true;else out.normalG+=n-start};
    events.forEach((e,i)=>{
      if(e.type==='gFix')out.corrected=true;
      if(e.type==='hitStart'){
        if(normal){add(e.realG);normal=false}
        const next=events.slice(i+1).find(x=>(x.type==='hitEnd'||x.type==='hitStart')&&x.hit===e.hit);
        const result=next?.type==='hitEnd'&&['成功','失敗'].includes(next.result)?next.result:'不明';
        const hit={index:i,hit:e.hit,trig:e.trig||'不明',kiteiG:number(e.kiteiG),...(e.kiteiCands?{kiteiCands:e.kiteiCands.slice()}:{}),lcdG:number(e.lcdG),realG:number(e.realG),result,endIndex:next?.type==='hitEnd'?events.indexOf(next):-1};out.hits.push(hit);
        const bucket=out.cz[e.hit]||(e.hit===def.judge?out.judge:null);
        if(bucket){bucket.count++;bucket[result==='成功'?'success':result==='失敗'?'failure':'unknown']++}
        if(out.cz[e.hit]&&e.afterMark==='有馬失敗後')out.afterJudgeCz++;
        if(e.hit===def.ep)out.ep++;
        if(e.hit===def.at&&!def.excludeAt.includes(e.trig)){out.at++;out.atCauses[def.atCauses[e.trig]||'不明']++}
      }
      // rec also stamps normal on an end immediately followed by a same-operation handoff.
      const handoff=e.op!=null&&events.slice(i+1).some(x=>x.op===e.op&&x.type==='hitStart');
      if(e.type==='hitEnd'&&e.mode==='normal'&&!handoff){
        normal=true;start=number(e.toG?.realG);
        if(start===null){start=def.returnG[e.hit]??0;out.estimated=true}
      }
    });
    if(normal)add(raw.realG);
    if(out.inconsistent)out.normalG=null;
    const m=raw.money||{},sum=a=>(a||[]).reduce((n,x)=>n+(number(x.amount)??0),0),cash=sum(Array.isArray(m.spends)?m.spends:m.cash),lend=number(raw.cond?.lend??raw.lend),end=number(m.endMedal);
    if(end!==null&&(!cash||lend>0))out.medalDiff=end-(number(m.startMedal)??0)-sum(m.replays)-Math.round(cash/1000*(lend||0));
    return out;
  }
  // confirmed entries use the extract result shape, plus sessionId. No derived data is persisted here.
  function selected(rows,def,confirmed){
    const entries=Array.isArray(confirmed)?confirmed:Object.entries(confirmed?.[def.id]||{}).map(([sessionId,r])=>({...r,sessionId}));
    const fixed=[...new Map(entries.filter(r=>!r.machineId||r.machineId===def.id).map(r=>[String(r.sessionId),r])).values()],ids=new Set(fixed.map(r=>String(r.sessionId)));
    return {fixed,auto:rows.filter(p=>defFor(p)===def&&!ids.has(String(p.sourceId||p.raw?.id||p.id)))};
  }
  function aggregate(rows,def=defs.tokyoghoul,confirmed=[]){
    const {fixed,auto}=selected(rows,def,confirmed);
    const times=p=>({startAt:p?.startAt,endAt:p?.endAt});
    const values=[...auto.map(p=>({...extract(p,def),...times(p)})),...fixed.map(r=>{
      const original=rows.find(p=>String(p.sourceId||p.raw?.id||p.id)===String(r.sessionId));
      return {...r,...(r.startAt==null&&r.endAt==null?times(original):{})};
    })];
    let rateG=0,rateMedal=0;
    const out={automatic:auto.length,confirmed:fixed.length,excluded:rows.filter(p=>!defFor(p)&&!fixed.some(r=>String(r.sessionId)===String(p.sourceId||p.raw?.id||p.id))).length,normalG:0,cz:Object.fromEntries([...def.cz,'total'].map(k=>[k,count()])),at:0,atCauses:Object.fromEntries(Object.values(def.atCauses).map(k=>[k,0])),ep:0,judge:count(),afterJudgeCz:0,estimated:0,corrected:0,inconsistent:0,medalTotal:0,medalCount:0,medalUnknown:0,wins:0,probabilityCounts:{at:0,...Object.fromEntries([...def.cz,'total'].map(k=>[k,0]))}};
    Object.assign(out,{playSeconds:0,playMedal:0,playCount:0,playMissing:0,machineRate:null});
    const add=(a,b)=>{for(const k of ['count','success','failure','unknown'])a[k]+=b?.[k]||0};
    for(const r of values){
      if(r.medalDiff!=null){
        const seconds=r.startAt&&r.endAt?(Date.parse(r.endAt)-Date.parse(r.startAt))/1000:NaN;
        if(Number.isFinite(seconds)&&seconds>0){out.playSeconds+=seconds;out.playMedal+=r.medalDiff;out.playCount++}else out.playMissing++;
        if(r.normalG!=null){rateG+=r.normalG;rateMedal+=r.medalDiff}
      }
      for(const k of ['estimated','corrected','inconsistent'])out[k]+=r[k]?1:0;
      for(const k of ['at','ep','afterJudgeCz'])out[k]+=r[k]||0;
      for(const k of Object.keys(out.atCauses))out.atCauses[k]+=r.atCauses?.[k]||0;
      add(out.judge,r.judge);
      for(const k of def.cz){add(out.cz[k],r.cz?.[k]);add(out.cz.total,r.cz?.[k])}
      if(r.normalG!=null){out.normalG+=r.normalG;out.probabilityCounts.at+=r.at||0;for(const k of def.cz){out.probabilityCounts[k]+=r.cz?.[k]?.count||0;out.probabilityCounts.total+=r.cz?.[k]?.count||0}}
      if(r.medalDiff==null)out.medalUnknown++;else{out.medalTotal+=r.medalDiff;out.medalCount++;if(r.medalDiff>0)out.wins++}
    }
    out.probabilities=Object.fromEntries(Object.entries(out.probabilityCounts).map(([k,n])=>[k,n?out.normalG/n:null]));
    for(const bucket of [...Object.values(out.cz),out.judge])bucket.rate=bucket.success+bucket.failure?bucket.success/(bucket.success+bucket.failure):null;
    if(def.coinG>0&&def.net>0){
      const atG=(rateG*50/def.coinG+rateMedal)/def.net;
      if(atG>=0&&rateG+atG>0)out.machineRate=100+rateMedal/((rateG+atG)*3)*100;
    }
    out.medalAverage=out.medalCount?out.medalTotal/out.medalCount:null;out.winRate=out.medalCount?out.wins/out.medalCount:null;
    return out;
  }
  function czRows(rows,def=defs.tokyoghoul,confirmed=[]){
    const groups=new Map(),details=[],next=[];
    for(const play of selected(rows,def,confirmed).auto){
      const r=extract(play,def),hits=r.hits,eligible=h=>def.cz.includes(h.hit)||h.hit===def.ep||(h.hit===def.at&&!def.excludeAt.includes(h.trig));
      const following=index=>{
        const next=hits.find(h=>h.index>index&&eligible(h));if(next)return next;
        const end=play.events?.[index],start=index<0?(number(play.raw?.startRealG)??0):(number(end?.toG?.realG)??def.returnG[end?.hit]??0),last=number(play.raw?.realG);
        return {hit:'ヤメ',normalG:last===null||last<start?null:last-start};
      };
      for(const h of hits.filter(h=>def.cz.includes(h.hit))){
        const key=JSON.stringify([h.hit,h.trig,h.kiteiG,h.kiteiCands]);if(!groups.has(key))groups.set(key,{hit:h.hit,trig:h.trig,kiteiG:h.kiteiG,...(h.kiteiCands?{kiteiCands:h.kiteiCands.slice(),kiteiLabel:'規定'+h.kiteiCands.join('・')+'G候補'}:{}),...count()});
        const group=groups.get(key);group.count++;group[h.result==='成功'?'success':h.result==='失敗'?'failure':'unknown']++;
        details.push({playId:play.id,date:play.date,...h});
        if(h.result==='失敗')next.push({playId:play.id,beforeSeat:false,from:h,to:following(h.endIndex)});
      }
      if(r.setup.lastHit==='czFail')next.push({playId:play.id,beforeSeat:true,from:{hit:'前回CZ',trig:r.setup.prevCzTrig||'不明',kiteiG:number(r.setup.prevCzKiteiG),...(r.setup.prevCzKiteiCands?{kiteiCands:r.setup.prevCzKiteiCands.slice()}:{}),lcdG:number(r.setup.prevCzLcdG)},to:following(-1)});
    }
    return {groups:[...groups.values()],details,next};
  }
  function importConfirmed(json,importSource=''){
    const errors=[],rows=[],keys=['normalG_estimated','cz_awards','normalCZ_awards','normalCZ_success','upperCZ_awards','upperCZ_success','at_awards','calculated_delta_medals','arima_judgment_success','arima_judgment_failure','arima_judgment_failure_inferred'];
    const totals=Object.fromEntries(keys.map(k=>[k,0]));totals.wins=0;totals.playCount=0;totals.playSeconds=0;
    const ids=new Set();
    if(!Array.isArray(json?.session_data))errors.push('台の一覧がありません');
    else json.session_data.forEach((r,i)=>{
      const label=(i+1)+'台目：',before=errors.length;
      if(!r||typeof r!=='object'){errors.push(label+'記録が読み取れません');return}
      if(typeof r.sessionId!=='string'||!r.sessionId.trim())errors.push(label+'台の番号がありません');
      else if(ids.has(r.sessionId))errors.push(label+'台の番号が重複しています');
      ids.add(r.sessionId);
      const labels=['通常G','CZ当選','通常CZ当選','通常CZ成功','上位CZ当選','上位CZ成功','AT初当たり','実差枚','有馬成功','有馬失敗','有馬失敗のうち推定'];
      keys.forEach((key,n)=>{if(!Number.isSafeInteger(r[key])||(key!=='calculated_delta_medals'&&r[key]<0))errors.push(label+labels[n]+'は'+(key==='calculated_delta_medals'?'整数':'0以上の整数')+'にしてください')});
      if(r.normalCZ_success>r.normalCZ_awards||r.upperCZ_success>r.upperCZ_awards)errors.push(label+'CZの成功数が当選数を超えています');
      if(r.cz_awards!==r.normalCZ_awards+r.upperCZ_awards)errors.push(label+'CZの合計が合いません');
      const d=new Date(r.original?.startedAt);
      if(!r.original?.startedAt||!Number.isFinite(+d))errors.push(label+'日付が読み取れません');
      const hasEnd=Object.hasOwn(r.original||{},'endedAt'),end=hasEnd?new Date(r.original.endedAt):null;
      if(hasEnd&&(!r.original.endedAt||!Number.isFinite(+end)||!(+d<+end)))errors.push(label+'終了時刻が読み取れません');
      if(errors.length!==before)return;
      const times=hasEnd?{startAt:d.toISOString(),endAt:end.toISOString()}:{};
      if(hasEnd){totals.playCount++;totals.playSeconds+=(end-d)/1000}
      const bucket=(count,success)=>({count,success,failure:count-success,unknown:0});
      rows.push({sessionId:r.sessionId,...times,date:`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,shop:r.storeNormalized==='店舗未記録'?'':String(r.storeNormalized||''),kind:'slot',normalG:r.normalG_estimated,cz:{'レミニセンス':bucket(r.normalCZ_awards,r.normalCZ_success),'大喰いの利世':bucket(r.upperCZ_awards,r.upperCZ_success)},at:r.at_awards,atCauses:Object.fromEntries(Object.values(defs.tokyoghoul.atCauses).map(k=>[k,0])),ep:0,judge:bucket(r.arima_judgment_success+r.arima_judgment_failure,r.arima_judgment_success),afterJudgeCz:0,medalDiff:r.calculated_delta_medals,estimated:false,corrected:false,inconsistent:false,setup:{},machineId:'tokyoghoul',importSource});
      for(const key of keys)totals[key]+=r[key];
      if(r.calculated_delta_medals>0)totals.wins++;
    });
    const compared=Object.keys(totals).filter(k=>Object.hasOwn(json?.summary||{},k));
    totals.summaryMismatches=compared.filter(k=>json.summary[k]!==totals[k]);
    totals.summaryMatched=compared.length?totals.summaryMismatches.length===0:null;
    totals.summaryUnchecked=Object.keys(json?.summary||{}).filter(k=>!Object.hasOwn(totals,k));
    return {rows:errors.length?[]:rows,totals,errors};
  }
  function hitMarks(events,setup={}){
    const marks={},reset=['resetConfirmed','resetNoAt'].includes(setup.seatState)?'R':setup.seatState==='resetGuess'?'R?':null;
    let firstAt=false,normal=(number(setup.startRealG)??0)<=100;
    const choices=[50,100,150,200,250,300,400,500,600];
    events.forEach((e,i)=>{
      if(e.type==='hitStart'){
        let within100=null;
        if(normal&&!['引き戻し','天井'].includes(e.trig)){
          if(e.trig==='規定G数'){
            const values=e.kiteiCands??(e.kiteiG!=null?[e.kiteiG]:[]);
            if(Array.isArray(values)&&values.length&&(e.kiteiCands?values.every(n=>Number.isInteger(n)&&n>=50&&n<=600):choices.includes(e.kiteiG)))within100=values.every(n=>n<=100)?'100':values.every(n=>n>=150)?'over':null;
          }else{const g=number(e.realG);if(g!==null)within100=g<=100?'100?':'over'}
        }
        marks[i]={reset:firstAt?null:reset,within100};normal=false;
        if(e.hit==='AT')firstAt=true;
      }
      const handoff=e.op!=null&&events.slice(i+1).some(x=>x.op===e.op&&x.type==='hitStart');
      if(e.type==='hitEnd'&&e.mode==='normal'&&!handoff)normal=true;
    });
    return marks;
  }
  // Read-only projection of rec sessions. Trials never cross a session boundary.
  function tgHanbetsu(sessions,def={}, {segment='all'}={}){
    const rows=sessions.slice().sort((a,b)=>new Date(a.startAt)-new Date(b.startAt));
    const atDef=def.hits?.find(h=>h.label==='AT'),options={
      screens:atDef?.atEnd?.groups?.find(g=>g.key==='screen')?.options||[],
      trophies:atDef?.atEnd?.groups?.find(g=>g.key==='trophy')?.options||[],
      invites:def.extras?.flatMap(x=>x.items||[]).find(x=>x.kind==='inviteSet')?.groups?.[0]?.options||[],
      czCards:def.hits?.find(h=>h.label==='レミニセンス')?.czEnd?.groups?.find(g=>g.key==='czCard')?.options||[],
      over:atDef?.overPick?.options||[],edCards:def.edCards?.cats||[]
    };
    const hintMenu=def.extras?.find(x=>x.type==='menu'&&x.label==='示唆');
    const otherItems=(hintMenu?.items||[]).filter(x=>x.kind!=='inviteSet');
    const otherHints=otherItems.map(item=>({label:item.label,counts:{}}));
    const rate=()=>({win:0,reach:0,recorded:false});
    const out={otherHints,sessions:rows.length,edRunsMissing:rows.filter(s=>!Object.hasOwn(s,'edRuns')).length,reset:({resetConfirmed:'リセット確認済み',resetGuess:'リセット推定',resetNoAt:'リセット後・AT未当選（途中から）',keepConfirmed:'据え置き確認',unknown:'不明'})[rows[0]?.setup?.seatState]||'未入力',counts:{cz:0,upperCz:0,at:0},czRate:{'レミニセンス':count(),'大喰いの利世':count()},rates:{weakCherryCz:rate(),spirit33:rate(),atReturn:rate(),cz100:{...rate(),winFixed:0,reachFixed:0}},hints:Object.fromEntries(Object.entries(options).map(([k,v])=>[k,Object.fromEntries(v.map(o=>[o.k,0]))])),options,spirit:{g13:0,g23:0,g33:0},hits:{hitCz:0,hitHighCz:0,hitEpisode:0,hitDirect:0},trophyHistory:[],hitHistory:[],summaryLines:[]};
    let probabilityG=0;const probabilityCounts={cz:0,upperCz:0,at:0};out.probabilityExcluded=0;
    const addHint=(group,key,label)=>{const k=key||options[group].find(o=>o.l===label)?.k;if(k)out.hints[group][k]=(out.hints[group][k]||0)+1};
    for(const s of rows){
      const events=s.events||[],marks=hitMarks(events,{...s.setup,startRealG:s.startRealG});
      const accepts=tgSegment(s,segment);
      const parsed=extract({source:'rec',raw:s,events},defs.tokyoghoul);
      if(parsed.normalG===null)out.probabilityExcluded++;
      else{probabilityG+=parsed.normalG;probabilityCounts.cz+=parsed.cz['レミニセンス'].count;probabilityCounts.upperCz+=parsed.cz['大喰いの利世'].count;probabilityCounts.at+=parsed.at}
      let normal=(number(s.startRealG)??0)<=100,firstAt=false;
      for(const h of parsed.hits){
        if(!accepts(h.index))continue;
        const e=events[h.index],mark=marks[h.index];
        out.hitHistory.push({at:e.at,hit:e.hit,via:e.trig||'不明',direct:e.via==='AT直撃',result:h.result,realG:h.realG,lcdG:h.lcdG,kiteiG:h.kiteiG,...(h.kiteiCands?{kiteiCands:h.kiteiCands.slice()}:{}),mark:{...mark}});
        if(e.trig==='精神世界中の弱🍒'){out.rates.weakCherryCz.win++;out.rates.weakCherryCz.reach++}
        if(!mark.reset&&mark.within100){const r=out.rates.cz100;r.reach++;if(mark.within100!=='over')r.win++;if(mark.within100==='100'||(mark.within100==='over'&&e.trig==='規定G数')){r.reachFixed++;if(mark.within100==='100')r.winFixed++}}
        if(e.hit==='AT'&&e.trig!=='死神後'){
          const k=({'レミニセンス':'hitCz','大喰いの利世':'hitHighCz','EP後':'hitEpisode'})[e.trig];
          if(k)out.hits[k]++;else if(e.via==='AT直撃'&&!['引き戻し','天井'].includes(e.trig))out.hits.hitDirect++;
        }
      }
      for(const h of parsed.hits.filter(h=>accepts(h.index))){
        if(h.hit==='レミニセンス')out.counts.cz++;if(h.hit==='大喰いの利世')out.counts.upperCz++;if(h.hit==='AT'&&events[h.index].trig!=='死神後')out.counts.at++;
        if(out.czRate[h.hit]){const bucket=out.czRate[h.hit];bucket.count++;bucket[h.result==='成功'?'success':h.result==='失敗'?'failure':'unknown']++}
      }
      events.forEach((e,i)=>{
        if(e.type==='hitStart'){normal=false;if(e.hit==='AT')firstAt=true}
        const handoff=e.op!=null&&events.slice(i+1).some(x=>x.op===e.op&&x.type==='hitStart');
        if(e.type==='hitEnd'&&e.mode==='normal'&&!handoff){
          normal=true;
          if(e.hit==='AT'&&accepts(i)){
            const next=events.slice(i+1).find(x=>x.type==='hitStart');
            if(next||number(s.realG)>=35){out.rates.atReturn.reach++;if(next?.hit==='AT'&&next.trig==='引き戻し')out.rates.atReturn.win++}
          }
        }
        if(!accepts(i))return;
        if(e.type==='hitEnd'&&e.hit==='AT'){
          addHint('screens',e.keys?.screen,e.sel?.screen);addHint('trophies',e.keys?.trophy,e.sel?.trophy);
          const trophy=e.sel?.trophy||options.trophies.find(o=>o.k===e.keys?.trophy)?.l||'未入力';
          out.trophyHistory.push({at:e.at,totalG:number(e.totalG),trophy});
        }
        if(e.type==='hitEnd'&&defs.tokyoghoul.cz.includes(e.hit))addHint('czCards',e.keys?.czCard,e.sel?.czCard);
        if(e.type==='extra'){
          // Current menu: extra=menu label, sel={kind,key,label}; legacy: item label and group fields.
          const itemIndex=otherItems.findIndex(item=>e.extra===item.label||(e.extra===hintMenu?.label&&e.sel?.kind===item.kind));
          if(itemIndex>=0){
            const item=otherItems[itemIndex],group=item.groups?.[0],sel=e.sel||{};
            const key=sel.key??sel['_key_'+group?.key],label=sel.label??sel[group?.key];
            const option=group?.options?.find(o=>key!=null?o.k===key:o.l===label);
            if(option){const counts=otherHints[itemIndex].counts;counts[option.l]=(counts[option.l]||0)+1}
          }
          if(e.sel?.kind==='inviteSet')addHint('invites',e.sel.key,e.sel.label);
          if(e.extra==='獲得枚数示唆')addHint('over',e.sel?.key,e.sel?.label);
          if(e.extra==='精神世界'){
            if(Object.hasOwn(out.spirit,e.sel?.key))out.spirit[e.sel.key]++;
            if(e.sel?.kind==='weakCherryMiss')out.rates.weakCherryCz.reach++;
          }
        }
      });
      const resetPending=['resetConfirmed','resetGuess','resetNoAt'].includes(s.setup?.seatState)&&!firstAt;
      if(accepts(events.length)&&normal&&!resetPending&&number(s.realG)>=101)out.rates.cz100.reach++;
      for(const run of (s.edRuns||[]).filter(run=>segment==='all'||accepts(events.findIndex(e=>e.edId===run.id))))for(const [k,v] of Object.entries(run.counts||{}))out.hints.edCards[k]=(out.hints.edCards[k]||0)+v;
      out.summaryLines.push((s.summaryLines||[]).slice());
    }
    out.probabilities=Object.fromEntries(Object.entries(probabilityCounts).map(([k,n])=>[k,segment==='all'&&n?probabilityG/n:null]));
    out.rates.spirit33.win=out.spirit.g33;out.rates.spirit33.reach=Object.values(out.spirit).reduce((a,b)=>a+b,0);
    for(const r of Object.values(out.rates))r.recorded=r.reach>0;
    out.hitHistory.sort((a,b)=>new Date(a.at)-new Date(b.at));out.trophyHistory.sort((a,b)=>new Date(a.at)-new Date(b.at));
    return out;
  }
  // Membership is based on original event indices; hit results and marks retain full context.
  function tgSegment(session,segment='all'){
    const events=session.events||[],reset=['resetConfirmed','resetNoAt','resetGuess'].includes(session.setup?.seatState),first=events.findIndex(e=>e.type==='hitStart'&&e.hit==='AT');
    return index=>segment==='all'||(segment==='reset')===(reset&&(first<0||index<=first));
  }
  function tgTrophyBands(sessions,def={}, {segment='all'}={}){
    const kinds=['bronze','silver','gold','ghoul','rainbow','black'],labels=['銅','銀','金','喰柄','虹','黒'],options=def.hits?.find(h=>h.label==='AT')?.atEnd?.groups?.find(g=>g.key==='trophy')?.options||[];
    const bands=[],empty=lower=>({lower,upper:lower+999,confirmed:0,appeared:0,rate:null,types:Object.fromEntries(kinds.map(k=>[k,0]))});let missing=0;
    for(const session of sessions){const accepts=tgSegment(session,segment);(session.events||[]).forEach((e,i)=>{
      if(!accepts(i)||e.type!=='hitEnd'||e.hit!=='AT'||!e.sel?.trophy)return;
      const label=e.sel.trophy,key=e.keys?.trophy||options.find(o=>o.l===label)?.k||(label==='なし'?'none':kinds[labels.indexOf(label)]),g=number(e.totalG);
      if(key!=='none'&&!kinds.includes(key))return;
      if(g!==null&&g>=0)while(bands.length<=Math.floor(g/1000))bands.push(empty(bands.length*1000));
      if(g===null||g<0){missing++;return}
      const band=bands[Math.floor(g/1000)];band.confirmed++;if(key!=='none'){band.appeared++;band.types[key]++}band.rate=band.appeared/band.confirmed;
    })}
    return {bands,missing};
  }
  // Display-only interpretation; aggregate counts and checker exports remain unchanged.
  function tgConfirmedSettings(result){
    const all=63,groups=['screens','trophies','invites','czCards','over','edCards'],byHint=new Map();
    for(const group of groups)for(const o of result.options[group]||[]){
      const n=result.hints[group]?.[o.k]||0,hint=o.h||'';if(n<1)continue;
      let mask,denied=null,m;
      if((m=/^設定([1-6])以上濃厚$/.exec(hint)))mask=all&~((1<<(Number(m[1])-1))-1);
      else if(/^設定6濃厚(?:（[^）]*）|\([^)]*\))?$/.test(hint))mask=32;
      else if(hint==='偶数設定濃厚')mask=42;
      else if((m=/^設定([1-6])否定$/.exec(hint)))denied=Number(m[1]);
      else continue;
      if(!byHint.has(hint))byHint.set(hint,{hint,mask,denied,items:[]});
      byHint.get(hint).items.push({label:o.l,count:n});
    }
    const entries=[...byHint.values()],likely=entries.filter(x=>x.denied===null),denials=entries.filter(x=>x.denied!==null).sort((a,b)=>a.denied-b.denied);
    const intersection=likely.reduce((mask,x)=>mask&x.mask,all);
    const remaining=denials.reduce((mask,x)=>mask&~(1<<(x.denied-1)),intersection),conflict=remaining===0;
    // Minimum cardinality first, definition order breaks ties deterministically.
    let chosen=[];
    if(conflict)chosen=likely;
    else if(likely.length){
      const search=(size,start,mask,rows)=>{
        if(!size)return mask===intersection?rows:null;
        for(let i=start;i<=likely.length-size;i++){const found=search(size-1,i+1,mask&likely[i].mask,[...rows,likely[i]]);if(found)return found}
        return null;
      };
      for(let size=1;size<=likely.length;size++){const found=search(size,0,all,[]);if(found){chosen=found;break}}
    }
    const rows=[...chosen,...denials.filter(x=>conflict||!likely.length||(intersection&(1<<(x.denied-1))))];
    return {conflict,rows:rows.map(({hint,items})=>({hint,items}))};
  }
  function tgCheckerState(result){
    const keys={screens:['kaneki','amonMado','suzuyaShinohara','rize','fueguchi','yomoItoriUta','kanekiKirishima','anteiku'],trophies:['bronze','silver','gold','ghoul','rainbow'],invites:['evenDinner','strangeScent','bookworm','booksGood','sorry','enjoy','specialNight'],czCards:['suzuya','owl','arima'],over:['o456','o666','o1000m7'],edCards:['edWhiteW','edWhiteS','edBlueW','edBlueS','edRedW','edRedS','edBrz1','edBrz2','edBrz3','edBrz4','edSilver','edGold4','edGold5','edRainbow']};
    return {games:0,...Object.fromEntries(Object.entries(keys).map(([group,ks])=>[group,Object.fromEntries(ks.map(k=>[k,result.hints[group]?.[k]||0]))])),rates:Object.fromEntries(['weakCherryCz','atReturn','cz100'].flatMap(k=>[[k+'r',result.rates[k].reach],[k+'w',result.rates[k].win]])),spirit:{...result.spirit},hits:{...result.hits},img:null,iconChoice:null};
  }
  const api={enabled,defs,defFor,extract,aggregate,czRows,effectiveSetup,importConfirmed,hitMarks,tgHanbetsu,tgCheckerState,tgConfirmedSettings,tgTrophyBands};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  root.PlayStats=api;
})(typeof globalThis!=='undefined'?globalThis:this);
