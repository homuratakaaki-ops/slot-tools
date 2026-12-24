'use strict';
// Read-only projection of completed nisshi records. No storage or mutation.
(function(root){
  const count=(v)=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0?v:null;
  const plate=v=>Number.isInteger(v)&&v>=1&&v<=18?v:null;
  const diff=(end,start)=>count(end)!==null&&count(start)!==null&&end>=start?end-start:null;
  const ratio=(n,d)=>d?n/d:null;
  const causes=['cycle','ex','ac','ceiling','unknown'];
  const dateOf=p=>p.date||'';
  const isVivy=p=>p?.raw?.machineId==='vivy'||p?.raw?.envelope?.payload?.machineDef==='vivy'||[p?.machine,p?.raw?.machine].some(n=>typeof n==='string'&&/^(?:l|スマスロ)?vivy$/i.test(n.normalize('NFKC').replace(/\s/g,'')));
  const structured=p=>p?.source==='rec'&&(p.raw?.machineId==='vivy'||p.raw?.envelope?.payload?.machineDef==='vivy')&&Array.isArray(p.events);
  function classify(e,kind,acEnd){
    if(e.trig==='AC'||e.acId!=null||acEnd?.result==='at')return (e.acExAt??acEnd?.exAt)!=null?'ex':'ac';
    const g=count(e.lcdG);
    if(g!==null&&((kind==='reset'&&g>=500)||(kind==='afterAt'&&g>=800)))return 'ceiling';
    if(['前兆ステージ中','アーカイブモード中','前兆中','規定到達中'].includes(e.trig)||['前兆ステージ','アーカイブモード','前兆','規定到達'].includes(e.zenFrom))return 'cycle';
    return 'unknown';
  }
  function extract(p){
    const raw=p.raw||{},setup=raw.setup||raw.envelope?.payload?.setup||{},events=p.events||[],segments=[];
    let seg=null,cy=null,active=false,acEnd=null;
    const start=(kind,origin,g,realG,num,startPlate,pt,at,index,stock)=>{
      seg={playId:p.id,date:dateOf(p),at:at||p.startAt||p.date,kind,origin,startG:count(g),startRealG:count(realG),startCycle:count(num)||null,stock:stock?'yes':'unrecorded',cycles:[],cause:null,g:null,realG:null,second:null,needsCheck:false};
      segments.push(seg);active=true;acEnd=null;openCycle(num,g,realG,startPlate,pt,index);
    };
    const openCycle=(n,g,r,pl,pt,index)=>{
      cy={number:count(n)||null,startG:count(g),startRealG:count(r),plate:plate(pl),pt:count(pt),index,g:null,realG:null,result:null,ac:[],cards:[],talk:false,reg:[],needsCheck:false};
      seg.cycles.push(cy);if(cy.startG===null||cy.number===null)seg.needsCheck=true;
    };
    const closeCycle=(g,r,result)=>{
      cy.endG=count(g);cy.g=diff(g,cy.startG);cy.realG=diff(r,cy.startRealG);cy.result=result;
      cy.needsCheck=cy.g===null||cy.realG===null||cy.g!==cy.realG;
      if(cy.needsCheck)seg.needsCheck=true;
    };
    const close=(g,r,cause)=>{
      closeCycle(g,r,cause||'stop');seg.g=diff(g,seg.startG);seg.realG=diff(r,seg.startRealG);seg.cause=cause;
      if(seg.g===null||seg.realG===null||seg.g!==seg.realG)seg.needsCheck=true;active=false;
    };
    const memoHasStock=e=>typeof e==='string'&&e.includes('ストック');
    const seat=setup.seatState==='reset'?'reset':setup.seatState==='afterAt'?'afterAt':'unknown';
    start(seat,'seat',raw.startLcdG,raw.startRealG,setup.c3,setup.plate,setup.pt,p.startAt,-1,memoHasStock(raw.startNote)||!!raw.envelope?.payload?.logs?.some(e=>typeof e.text==='string'&&e.text.startsWith('打ち始め ')&&memoHasStock(e.text)));
    for(let i=0;i<events.length;i++){
      const e=events[i];if(!e||typeof e!=='object')continue;
      if(e.type==='hitEnd'&&e.hit==='AT'){
        if(!active)start('afterAt','own',e.toG?.lcdG,e.toG?.realG,e.c3,e.plate,e.pt,e.at,i,memoHasStock(e.note));
        continue;
      }
      if(!active)continue;
      // Manual cycle-counter edits have no separate event. A changed stamp is
      // not evidence of a completed cycle; retain the observed current number.
      const stamped=count(e.c3);
      if(stamped&&stamped!==cy.number&&!['vZenFail','zenchouEnd','hitEnd'].includes(e.type)&&e.mode!=='at'){
        if(seg.second?.cycle===cy&&stamped!==2)seg.second=null;
        cy.number=stamped;seg.needsCheck=true;
      }
      // A memo is eligible only at the beginning of normal play, not later in the interval.
      if(e.type==='memo'&&e.mode!=='at'&&count(e.lcdG)!==null&&e.lcdG===seg.startG&&memoHasStock(e.text||e.note))seg.stock='yes';
      if(e.type==='acStart'){cy.ac.push(diff(e.lcdG,cy.startG));acEnd=null;}
      if(e.type==='acEnd'){if(e.result==='end'&&e.card!=null)cy.cards.push(e.card);acEnd=e;}
      if(e.type==='extra'&&e.extra==='会話演出')cy.talk=true;
      if(e.type==='zenchou'&&typeof e.text==='string'&&/^(?:規定到達|前兆)(?!ステージ)/.test(e.text))cy.reg.push(diff(e.lcdG,cy.startG));
      if(e.type==='pt'&&cy.index>=0&&cy.number===2&&e.lcdG===cy.startG&&i===cy.index+1){cy.pt=count(e.pt);cy.ptStale=false;}
      if(e.type==='vZenFail'){
        const prior=cy,next=count(e.c3);
        closeCycle(e.lcdG,e.realG,'miss');
        if(next===null||prior.number===null||next!==prior.number+1){seg.needsCheck=true;prior.number=null;}
        openCycle(next,e.lcdG,e.realG,e.plate,e.pt,i);
        if(next===2&&prior.number===1){
          // 失敗を押す前に、同じGでptを下げて直していれば訂正済み。
          const fixed=events.slice(Math.max(0,prior.index),i).some(x=>x?.type==='pt'&&x.lcdG===e.lcdG&&count(x.pt)===cy.pt&&count(x.prevPt)!==null&&x.prevPt>x.pt);
          cy.ptStale=cy.pt!==null&&cy.pt===count(e.prevPt)&&!fixed;
          seg.second={previous:prior,cycle:cy};
        }
        acEnd=null;
      }else if(e.type==='hitStart'&&e.hit==='AT'){
        const matching=acEnd&&(e.acId!=null?acEnd.acId===e.acId:acEnd.op!=null&&acEnd.op===e.op)?acEnd:null;
        close(e.lcdG,e.realG,classify(e,seg.kind,matching));
      }
    }
    if(active)close(raw.lcdG,raw.realG,null);
    for(const s of segments){
      if(s.second){
        const {previous:a,cycle:b}=s.second, cards=a.cards, white2=cards.filter(c=>c==='w2').length;
        const pno=b.plate, tail=diff(s.cycles.at(-1)?.endG,b.startG);
        const acKnown=b.ac.some(g=>g!==null&&g<=10),regKnown=b.reg.some(g=>g!==null&&g<=10)&&!acKnown;
        const cycleDone=b.result!=='stop',instantAc=acKnown?'yes':b.ac.includes(null)||b.g===null||(!cycleDone&&b.g<10)?'unknown':'no';
        const instantReg=regKnown?'yes':b.reg.includes(null)||b.g===null||(!cycleDone&&b.g<10)?'unknown':'no';
        const c3=s.cycles.find(c=>c.number===3),candidates=[b,c3].filter(Boolean);
        const within=candidates.some(c=>c.result==='cycle')?'cycle':candidates.some(c=>causes.includes(c.result)&&c.result!=='cycle')?'other':b.result==='miss'&&c3?.result==='miss'?'miss':'untracked';
        const stop=s.cause?'hit':tail!==null&&tail<=10&&!s.cycles.slice(s.cycles.indexOf(b)).some(c=>c.ac.length)?'immediate':'partial';
        const odPlate=pno===11?'50':pno===12?'75':pno>=13&&pno<=15?'strong':null;
        const odCards=[...new Set(cards.filter(c=>['b2','r2','gold'].includes(c)))];
        const od=odPlate==='strong'||odCards.some(c=>c==='r2'||c==='gold')?'strong':odPlate|| (odCards.includes('b2')?'unknownStrength':null);
        Object.assign(s.second,{playId:s.playId,date:s.date,at:s.at,kind:s.kind,origin:s.origin,plate:pno,pt:b.pt,ptNeedsCheck:b.pt===null||!!b.ptStale,firstG:a.g,talk:a.talk?'yes':s.date>='2026-12-04'?'no':'unknown',white2,bHint:pno===2||white2>0,bStrong:pno===3,od,odPlate,odCards,matsumoto:pno>=16&&pno<=18,instantAc,instantReg,followG:tail,stop,within,cause:s.cause,secondResult:b.result,secondG:b.g});
        if(s.second.ptNeedsCheck)s.needsCheck=true;
      }
    }
    return segments;
  }
  function cycleStats(cycles){
    const completed=cycles.filter(c=>c.result==='miss'||c.result==='cycle'),hits=completed.filter(c=>c.result==='cycle').length,known=completed.filter(c=>c.g!==null);
    return {total:cycles.length,completed:completed.length,hits,rate:ratio(hits,completed.length),g:known.reduce((s,c)=>s+c.g,0),gCount:known.length,average:ratio(known.reduce((s,c)=>s+c.g,0),known.length),excluded:cycles.length-completed.length,results:Object.fromEntries(['miss','cycle','ex','ac','ceiling','unknown','stop'].map(k=>[k,cycles.filter(c=>c.result===k).length]))};
  }
  function performance(segments){
    const known=segments.filter(s=>s.g!==null),g=known.reduce((n,s)=>n+s.g,0),hits=segments.filter(s=>s.cause!==null).length,rateHits=known.filter(s=>s.cause!==null).length;
    const first=segments.filter(s=>s.startCycle===1).flatMap(s=>s.cycles.filter(c=>c.number===1)),all=segments.flatMap(s=>s.cycles);
    const chronological=segments.filter(s=>s.startCycle===1&&s.cycles[0]?.number===1&&['miss','cycle'].includes(s.cycles[0]?.result)).sort((a,b)=>String(a.at).localeCompare(String(b.at)));
    const batches=[];for(let i=0;i<chronological.length;i+=10){const part=chronological.slice(i,i+10);batches.push({from:i+1,to:i+part.length,start:part[0].date,end:part.at(-1).date,...cycleStats(part.map(s=>s.cycles[0]))});}
    return {count:segments.length,g,hits,rateHits,probability:ratio(g,rateHits),missingG:segments.length-known.length,needsCheck:segments.filter(s=>s.needsCheck).length,causes:Object.fromEntries(causes.map(k=>[k,segments.filter(s=>s.cause===k).length])),first:cycleStats(first),cycles:[...new Set(all.map(c=>c.number).filter(n=>n!==null))].sort((a,b)=>a-b).map(n=>({number:n,...cycleStats(all.filter(c=>c.number===n))})),batches};
  }
  function followStats(rows){
    const second=cycleStats(rows.map(r=>({result:r.secondResult,g:r.secondG}))),known=rows.filter(r=>r.followG!==null),g=known.reduce((n,r)=>n+r.followG,0),hits=rows.filter(r=>r.cause!==null).length,rateHits=known.filter(r=>r.cause!==null).length,cycleRateHits=known.filter(r=>r.cause==='cycle').length;
    const within=Object.fromEntries(['cycle','other','miss','untracked'].map(k=>[k,rows.filter(r=>r.within===k).length]));
    return {count:rows.length,continued:rows.filter(r=>r.stop!=='immediate').length,immediate:rows.filter(r=>r.stop==='immediate').length,partial:rows.filter(r=>r.stop==='partial').length,second,g,hits,missingG:rows.length-known.length,rateHits,cycleRateHits,probability:ratio(g,rateHits),cycleProbability:ratio(g,cycleRateHits),within,lower:ratio(within.cycle,rows.length),upper:ratio(within.cycle+within.untracked,rows.length),causes:Object.fromEntries(causes.map(k=>[k,rows.filter(r=>r.cause===k).length]))};
  }
  function groups(rows){
    const make=(label,filter)=>{const matches=rows.filter(filter);return {label,rows:matches,...followStats(matches)}};
    const plates=[...Array.from({length:18},(_,i)=>i+1),null].map(n=>make(n===null?'未入力':'No.'+n,r=>r.plate===n));
    const conditions=[
      ['通常B示唆',r=>r.bHint],['通常B濃厚',r=>r.bStrong],['白② 1回',r=>r.white2===1],['白② 2回以上',r=>r.white2>=2],
      ['会話あり',r=>r.talk==='yes'],['会話なし',r=>r.talk==='no'],['会話不明',r=>r.talk==='unknown'],
      ['OD 約50%（プレート）',r=>r.odPlate==='50'],['OD 約75%（プレート）',r=>r.odPlate==='75'],['OD 濃厚（プレート）',r=>r.odPlate==='strong'],
      ['1周期目 OD 青②',r=>r.odCards.includes('b2')],['1周期目 OD 赤②・金',r=>r.odCards.some(c=>c==='r2'||c==='gold')],['マツモト No.16〜18',r=>r.matsumoto],
      ...[['即AC', 'instantAc'],['即規定到達','instantReg']].flatMap(([label,key])=>[['yes','あり'],['no','なし'],['unknown','未確認']].map(([v,t])=>[label+' '+t,r=>r[key]===v]))
    ].map(([label,filter])=>make(label,filter));
    return {plates,conditions};
  }
  function aggregate(plays,{from='',to='',afterOrigin='all',followKind='all'}={}){
    const seen=new Set(),segments=[];let targets=0,excluded=0;
    for(const p of plays){
      if(!p||!isVivy(p)||p.hidden||p.deleted||p.videoReview||p.raw?.videoReview||p.raw?.envelope?.payload?.videoReview||!p.endAt||from&&p.date<from||to&&p.date>to||seen.has(p.id))continue;
      seen.add(p.id);if(!structured(p)){excluded++;continue;}targets++;
      segments.push(...extract(p));
    }
    const reset=segments.filter(s=>s.kind==='reset'),afterAll=segments.filter(s=>s.kind==='afterAt'),after=afterAll.filter(s=>afterOrigin==='all'||s.origin===afterOrigin),unknown=segments.filter(s=>s.kind==='unknown');
    const rows=[...reset,...afterAll].filter(s=>followKind==='all'||s.kind===followKind).flatMap(s=>s.second?[s.second]:[]).sort((a,b)=>String(a.at).localeCompare(String(b.at)));
    return {targets,excluded,unknown:unknown.length,needsCheck:segments.filter(s=>s.needsCheck).length,reset:performance(reset),after:performance(after),stock:performance(after.filter(s=>s.stock==='yes')),unrecorded:performance(after.filter(s=>s.stock!=='yes')),rows,follow:followStats(rows),...groups(rows)};
  }
  const api={isVivy,extract,aggregate,performance,followStats,cycleStats};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.VivyStats=api;
})(typeof globalThis!=='undefined'?globalThis:this);
