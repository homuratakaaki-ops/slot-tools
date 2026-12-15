// All records are invented; deterministic generation never reads browser storage.
export function makeLarge(definitions){
  const ids=Object.keys(definitions).sort(),sessions=[];
  let remaining=13275;
  for(let i=0;i<535;i++){
    const machineId=ids[i%ids.length],d=definitions[machineId],count=Math.min(25,remaining);remaining-=count;
    const at=new Date(Date.UTC(2026,0,1,0,i)).toISOString();
    const events=Array.from({length:count},(_,j)=>({...(j%3?{id:'event-'+i+'-'+j}:{}),at,type:j%4===0?'memo':'rare',
      realG:j*10,lcdG:j*10,c3:0,...(j%4?{rareKey:d.rares[0].key}:{}),text:'架空ログ '+i+' / '+j,
      ...(j%7===0?{snap:{realG:999999.25,unknown:true}}:{})}));
    sessions.push({id:'synthetic-'+i,machine:'架空 '+d.name,machineId,startAt:at,
      ...(i%5?{endAt:new Date(Date.parse(at)+3600000).toISOString()}:{}),shop:'架空店舗',dai:String(i),lend:50,
      startRealG:0,startLcdG:0,realG:count*10,lcdG:count*10,c3:0,
      money:{startMedal:0,endMedal:i%5?1000:null,...(i%3===0?{cash:[{at,amount:1000}],startReplay:0,endReplay:0}:{spends:[{at,amount:1000}],deposits:[{at,amount:1000}]}),replays:[]},
      events,follow:[],setup:{},...(i%2?{cond:{kind:'slot',lend:50,exchPer1000:50}}:{})});
  }
  if(remaining!==0)throw Error('synthetic event count');
  const entries=Array.from({length:35},(_,i)=>({id:'entry-'+i,date:'2026-01-02',kind:i%2?'slot':'pachinko',machine:'架空簡易 '+i,
    cashIn:1000,cashOut:2000,withdraw:100,deposit:200,cond:{kind:i%2?'slot':'pachinko',lend:i%2?50:250,exchPer1000:i%2?50:250},
    ...(i%3===0?{linkedSessionId:'synthetic-'+i}:{}),createdAt:'2026-01-02T00:00:00.000Z',updatedAt:'2026-01-02T00:00:00.000Z'}));
  const cur=sessions.pop();cur.endAt=null;cur.money.endMedal=null;
  return {version:2,sessions,cur,entries,stores:[{id:'store-1',name:'架空店舗',conds:[{id:'cond-1',kind:'slot',lend:50,exchPer1000:50}]}]};
}
