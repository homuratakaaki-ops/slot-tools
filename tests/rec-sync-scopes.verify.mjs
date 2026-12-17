import test from 'node:test';
import assert from 'node:assert/strict';
import '../js/rec-sync-projection.js';
import {actualDefinitions,realFunctions,session,setPath,allCells} from './rec-sync-support.mjs';
const P=globalThis.RecSyncProjection,defs=actualDefinitions(),allow=new Map(P.ALLOW.map(r=>[r.path,r]));
const optionValues=o=>Array.isArray(o)?[o[0]]:o&&typeof o==='object'?[o.l,o.k,o.label,o.key].filter(v=>v!=null):[o];
const cases=[];
function add(path,value,ctx){const r=allow.get(path);if(r?.values?.includes(value))cases.push({path,value,ctx});}
function groups(groups,pre,ctx,d){
  for(const g of groups||[]){
    const options=typeof g.options==='string'?d[g.options]:g.options;
    for(const o of options||[]){
      const sel={...(ctx.event?.[pre==='ev.hitSel.'?'hitSel':'sel']||{})};
      if(g.showWhen)sel[g.showWhen.key]=g.showWhen.in[0];if(o?.showWhen)sel[o.showWhen.key]=o.showWhen.in[0];
      const label=optionValues(o)[0];sel[g.key]=label;
      const context={...ctx,event:{...ctx.event,[pre==='ev.hitSel.'?'hitSel':'sel']:sel}};
      for(const value of optionValues(o))add(pre+g.key,value,context);
      if(o?.k!=null)add(pre+'_key_'+g.key,o.k,context);
      for(const [key,value] of Object.entries(o?.set||{}))add(pre+'_set_'+g.key+'.'+key,value,context);
    }
  }
}
for(const [id,d] of Object.entries(defs)){
  const base={session:{machineId:id}};
  for(const g of d.setup||[]){const options=typeof g.options==='string'?d[g.options]:g.options;for(const o of options||[])for(const value of optionValues(o))add('session.setup.'+g.key,value,base);}
  for(const h of d.hits||[]){
    const ctx={...base,event:{type:'hitStart',hit:h.label,hitSel:{type:h.label}}};
    add('ev.hitSel.type',h.label,ctx);add('ev.hit',h.label,ctx);
    for(const o of d.hitTriggersBy?.[h.label]||d.hitTriggers||[])for(const v of optionValues(o))add('ev.hitSel.trig',v,ctx);
    groups(d.hitExtraGroups,'ev.hitSel.',ctx,d);
    groups(h.atStart?.groups,'ev.sel.',{...base,event:{type:'atStart',hit:h.label}},d);
    const end=h.kind==='cz'?(h.czEnd==='std'||h.czEnd?.std?d.czEndStd:h.czEnd||d.czEndStd):h.atEnd||d.atEnd;
    groups(end?.groups,'ev.sel.',{...base,event:{type:'hitEnd',hit:h.label}},d);
  }
  for(const x of [...d.extras||[],...d.atExtras||[]]){
    const ctx={...base,event:{type:'extra',extra:x.label}};add('ev.extra',x.label,ctx);groups(x.groups,'ev.sel.',ctx,d);
    for(const item of x.items||[])for(const g of item.groups||[])for(const o of g.options||[]){
      const context={...base,event:{type:'extra',extra:x.label,sel:{kind:item.kind,key:o.k,label:o.l}}};
      add('ev.sel.kind',item.kind,context);add('ev.sel.key',o.k,context);add('ev.sel.label',o.l,context);
    }
  }
  for(const p of d.parallel||[]){groups(p.start?.groups,'ev.sel.',{...base,event:{type:'parStart',par:p.key}},d);groups(p.end?.groups,'ev.sel.',{...base,event:{type:'parEnd',par:p.key}},d);}
  groups([{key:'stage',options:d.stages?.options},{key:'sub',options:d.stages?.sub?.options}],'ev.sel.',{...base,event:{type:'stage'}},d);
  groups(d.zenchou?.outGroups,'ev.sel.',{...base,event:{type:'zenchouEnd'}},d);
  for(const rare of d.rares||[])if(rare.ask)groups([rare.ask],'ev.sel.',{...base,event:{type:'rare',rareKey:rare.key}},d);
}
// Mirrored beforeSel and keys must retain the source definition's scope.
for(const c of cases.slice())if(c.path.startsWith('ev.sel.')){
  const source={...c.ctx.event,id:'source'},fix={type:'extraFix',fixOf:'source',beforeSel:source.sel};
  add(c.path.replace('ev.sel.','ev.beforeSel.'),c.value,{...c.ctx,event:fix,events:[source,fix]});
  if(c.path.startsWith('ev.sel._key_'))add(c.path.replace('ev.sel._key_','ev.keys.'),c.value,c.ctx);
}
for(const [id] of Object.entries(defs))test('source-derived valid ENUM/CONST contexts: '+id,()=>{
  const failures=[];const mine=cases.filter(c=>c.ctx.session.machineId===id);
  for(const c of mine)if(!P.validatePath(c.path,c.value,c.ctx).ok)failures.push(c.path+' '+JSON.stringify(c.value)+' '+JSON.stringify(c.ctx.event));
  assert.deepEqual(failures,[]);console.log('SCOPED_POSITIVES',id,mine.length);
});
test('all source-derived event enums reject values on a different event type (memo)',()=>{
  let n=0;for(const c of cases)if(c.path.startsWith('ev.')){
    assert.equal(P.validatePath(c.path,c.value,{...c.ctx,event:{...c.ctx.event,type:'memo'}}).ok,false,c.path+' '+c.value);n++;
  }console.log('WRONG_EVENT_CANARIES',n);
});
test('extraFix selection uses original event definition via fixOf, never a global selection union',()=>{
  const events=[{id:'source',type:'extra',extra:'フェザーランプ',sel:{color:'虹'}},{type:'extraFix',fixOf:'source',beforeSel:{color:'青',flash:'3回'}}];
  const r=P.project({sessions:[session({machineId:'hibireturn',money:{},events})]},realFunctions());
  assert.ok(r.tabs.S.some(x=>x[2]==='beforeSel.color'&&x[3]==='青'));assert.ok(!r.tabs.S.some(x=>x[3]==='3回'));
});
test('all 488 permission paths: invalid scalar is excluded at projection boundary',()=>{
  for(const r of P.ALLOW){
    const prefix=r.path.split('.')[0],target=prefix==='session'?{money:{},machineId:'generic'}:{};
    const value=r.code==='NAME'?123456.25:'CANARY invalid \n';setPath(target,r.path.slice(prefix.length+1),value);
    const copy=prefix==='session'?{sessions:[target]}:prefix==='ev'?{sessions:[{money:{},machineId:'generic',events:[target]}]}:prefix==='entry'?{entries:[target]}:{stores:[target]};
    const result=P.project(copy,realFunctions());assert.ok(result.counts.excluded>=1,r.path);assert.ok(!allCells(result).includes(value),r.path);
    if(/^T\d+$/.test(r.dest)&&r.dest!=='T28')assert.equal(result.tabs.T[1][+r.dest.slice(1)-1],null,r.path);
    if(/^E\d+$/.test(r.dest))assert.equal(result.tabs.E[1][+r.dest.slice(1)-1],null,r.path);
    if(/^M\d+$/.test(r.dest))assert.equal(result.tabs.M[1][+r.dest.slice(1)-1],null,r.path);
  }
});
test('literal dotted/bracketed imported keys cannot impersonate approved paths',()=>{
  const r=P.project({sessions:[{money:{},machineId:'hibireturn','setup.stage0':'リセット後',events:[{type:'hitStart','hitSel.type':'BIG'}]}]},realFunctions());
  assert.ok(!allCells(r).includes('リセット後'));assert.ok(!allCells(r).includes('BIG'));assert.equal(r.tabs.T[1][33],2);
});
test('extension definitions: reset/over/rare buttons and Zegapain kind-key-label pairs',()=>{
  const samples=[
    ['tokyoghoul','リセット判定',{kind:'resetJudge',key:'resetConfirmed',label:'リセット確認',from:'resetGuess'}],
    ['tokyoghoul','獲得枚数示唆',{kind:'over',key:'o666',label:'666 OVER'}],
    ['tokyoghoul','精神世界',{kind:'spirit',key:'g13',label:'残り10G'}],
    ['zegapain','subLcdFrame',{kind:'subLcdFrame',key:'frame5',label:'サブ液晶 枠色：赤'}],
    ['zegapain','subLcdChar',{kind:'subLcdChar',key:'char0',label:'サブ液晶 キャラ：キョウ'}],
    ['zegapain','zegaCzLevel',{kind:'zegaCzLevel',key:'開始Lv 1',label:'CZレベル：開始Lv 1'}],
    ['zegapain','zegaAtEvent',{kind:'zegaAtEvent',key:'ゼーガアタック',label:'AT中の契機：ゼーガアタック'}]
  ];
  for(const [machineId,extra,sel] of samples){const ctx={session:{machineId},event:{type:'extra',extra,sel}};
    for(const [k,v] of Object.entries(sel))assert.equal(P.validatePath('ev.sel.'+k,v,ctx).ok,true,machineId+' '+extra+' '+k);
    // Crossing menu definitions within the same machine must fail too.
    assert.equal(P.validatePath('ev.sel.key','frame5',{...ctx,event:{...ctx.event,type:'memo'}}).ok,false);
  }
  const ctx={session:{machineId:'zegapain'},event:{type:'extra',extra:'subLcdFrame',sel:{kind:'subLcdFrame',key:'char0'}}};
  assert.equal(P.validatePath('ev.sel.key','char0',ctx).ok,false);assert.equal(P.validatePath('ev.sel.label','サブ液晶 キャラ：キョウ',ctx).ok,false);
  const duel={session:{machineId:'banchobd'},event:{type:'extra',extra:'対決',sel:{event:'shodo',grade:'normal'}}};
  assert.equal(P.validatePath('ev.sel.opponent','チャッピー',duel).ok,true);
  assert.equal(P.validatePath('ev.sel.opponent','サキ',duel).ok,false);
});
test('atStart resolves only a preceding explicit hitStart; current session hit is not historical evidence',()=>{
  const events=[{type:'hitStart',hit:'AT'},{id:'start',type:'atStart',sel:{stage:'勝'}},{type:'extraFix',fixOf:'start',beforeSel:{stage:'鳴海'}}];
  const r=P.project({sessions:[session({machineId:'karakuri2',hit:{label:'上位AT'},money:{},events})]},realFunctions());
  assert.ok(r.tabs.S.some(x=>x[1]===2&&x[2]==='sel.stage'&&x[3]==='勝'));
  assert.ok(r.tabs.S.some(x=>x[1]===3&&x[2]==='beforeSel.stage'&&x[3]==='鳴海'));
  const orphan=P.project({sessions:[session({machineId:'karakuri2',hit:{label:'AT'},money:{},events:[events[1]]})]},realFunctions());
  assert.ok(!allCells(orphan).includes('勝'));assert.equal(orphan.tabs.E[1][19],1);
});
