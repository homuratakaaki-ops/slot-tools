/** R107-B291 工程1。ソースだけを読む。ブラウザ・保存データ・通信は使用しない。
 * 実行時定義の展開 + 保存先の字句走査 + 基準版で確認した経路の明示的写像。
 * 汎用JSデータフロー解析器ではない。未解決の動的キー/別名は閉じて報告する。
 * この表はレビュー用であり、同期実装や実行可能な許可リストではない。
 */
import {readFileSync, writeFileSync, readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const root=fileURLToPath(new URL('../',import.meta.url));
const base='22bb3888ce4afc464a27e3ab207adc905fb5b4bb';
const files=['tools/rec/index.html',...readdirSync(path.join(root,'js/defs')).filter(x=>x.endsWith('.js')).sort().map(x=>'js/defs/'+x),'js/machine-master.js','js/rec-store.js'];
const source=new Map(files.map(f=>[f,readFileSync(path.join(root,f),'utf8')]));
const html=source.get(files[0]);
const lineStarts=new Map([...source].map(([f,s])=>[f,[0,...[...s.matchAll(/\n/g)].map(m=>m.index+1)]]));
const line=(f,at)=>{const a=lineStarts.get(f);let lo=0,hi=a.length;while(lo<hi){const mid=(lo+hi)>>1;if(a[mid]<=at)lo=mid+1;else hi=mid;}return lo;};
function ref(f,needle){const at=source.get(f).indexOf(needle);assert(at>=0,`${f}: missing anchor ${needle}`);return `${f}:${line(f,at)}`;}
const ix=needle=>ref(files[0],needle);
const rows=new Map(), unresolved=new Set(), routes=new Set(), legacy=[];
const types=['number','boolean','string','object','array'];
const unique=a=>[...new Set(a)].sort();
const esc=s=>String(s).replace(/\|/g,'&#124;').replace(/\r?\n/g,'<br>').replace(/`/g,'&#96;');
function add(p,{type=[],origin='',input='',range='',dest='',decision='',reason=''}={}){
  if(!rows.has(p))rows.set(p,{p,type:new Set(),origin:new Set(),input:new Set(),range:new Set(),dest:new Set(),decision:'要確認',reason:new Set()});
  const r=rows.get(p);for(const [k,v] of Object.entries({type,origin,input,range,dest,reason}))for(const x of Array.isArray(v)?v:[v])if(x)r[k].add(x);
  if(decision)r.decision=decision;return r;
}
function known(p,type,input,range,origin,dest='S',reason='保存経路と値の生成元を確認',decision='許可'){
  return add(p,{type:type.split('/'),input,range,origin,dest,reason,decision});
}
// A small lexer: strings/comments/templates are indivisible, so their text cannot
// manufacture assignments. Delimiter pairs let object members be read at depth 1.
function lex(s){
  const out=[];let i=0;
  while(i<s.length){const start=i,c=s[i];if(/\s/.test(c)){i++;continue;}
    if(s.startsWith('//',i)){i=s.indexOf('\n',i);if(i<0)break;continue;}
    if(s.startsWith('/*',i)){const end=s.indexOf('*/',i+2);assert(end>=0);i=end+2;continue;}
    if(c==='"'||c==="'"||c==='`'){i++;while(i<s.length){if(s[i]==='\\'){i+=2;continue;}if(s[i++]===c)break;}const raw=s.slice(start,i);let value=raw.slice(1,-1);if(c==='"'){try{value=JSON.parse(raw);}catch{}}else if(c==="'")value=value.replace(/\\(['"\\])/g,'$1');
      out.push({v:value,kind:c==='`'?'template':'str',start,end:i});continue;}
    if(c==='/'&&(!out.length||['(','=',':',',','!','&&','||','return','=>','['].includes(out.at(-1).v))){
      i++;let cls=false;while(i<s.length){if(s[i]==='\\'){i+=2;continue;}if(s[i]==='[')cls=true;if(s[i]===']')cls=false;if(s[i++]==='/'&&!cls)break;}while(/[a-z]/i.test(s[i]||'')&&i<s.length)i++;out.push({v:s.slice(start,i),kind:'regex',start,end:i});continue;
    }
    const m=s.slice(i).match(/^(?:[A-Za-z_$][\w$]*|\d+(?:\.\d+)?|\?\.|\.\.\.|===|!==|=>|\|\|=|&&=|\?\?=|==|!=|>=|<=|\+\+|--|\+=|-=|\|\||&&|\?\?)/);
    const v=m?m[0]:c;i+=v.length;out.push({v,kind:/^\d/.test(v)?'num':'token',start,end:i});
  }
  const stack=[];for(let n=0;n<out.length;n++){const t=out[n];if(t.kind!=='token')continue;if(['(','[','{'].includes(t.v))stack.push(n);else if([')',']','}'].includes(t.v)){const a=stack.pop();if(a===undefined||'([{'.indexOf(out[a].v)!==')]}'.indexOf(t.v))throw Error('Unbalanced JS at '+t.start);out[a].pair=n;t.pair=a;}}
  assert.equal(stack.length,0);return out;
}
function parts(t,start,end){const a=[];let from=start;for(let i=start;i<end;i++){if(t[i].pair>i){i=t[i].pair;continue;}if(t[i].v===','){a.push([from,i]);from=i+1;}}if(from<end)a.push([from,end]);return a;}
const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].filter(m=>m[1].includes('const MACHINES='));assert.equal(scripts.length,1);
const script=scripts[0][1],scriptOffset=scripts[0].index+scripts[0][0].indexOf('>')+1;
const tokenFiles=new Map(files.filter(f=>f!==files[0]).map(f=>[f,{t:lex(source.get(f)),offset:0}]));tokenFiles.set(files[0],{t:lex(script),offset:scriptOffset});
const ht=tokenFiles.get(files[0]).t,mi=ht.findIndex((t,i)=>t.v==='MACHINES'&&ht[i+1]?.v==='='),mo=mi+2;
assert.equal(ht[mo].v,'{');
const ctx=vm.createContext({});ctx.window=ctx;
for(const f of files.filter(f=>f.startsWith('js/defs/')))vm.runInContext(source.get(f),ctx,{filename:f,timeout:1000});
vm.runInContext(source.get('js/machine-master.js'),ctx,{filename:'js/machine-master.js',timeout:1000});
const machines=vm.runInContext('('+script.slice(ht[mo].start,ht[ht[mo].pair].end)+')',ctx,{timeout:1000});
assert(Object.values(machines).every(Boolean),'A definition did not load');
const allIds=Object.keys(machines).sort();
const machineFile=id=>files.includes(`js/defs/${id}.js`)?`js/defs/${id}.js`:files[0];
const machineRanges=new Map(parts(ht,mo+1,ht[mo].pair).map(([a,b])=>[ht[a].v,[ht[a].start+scriptOffset,ht[b-1].end+scriptOffset]]));
function defRef(id,key){const f=machineFile(id),s=source.get(f),range=f===files[0]?machineRanges.get(id):[0,s.length],segment=s.slice(...range);
  const safe=key.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const m=new RegExp('(?:["\x27]?key["\x27]?\\s*:\\s*["\x27]'+safe+'["\x27]|["\x27]?'+safe+'["\x27]?\\s*:)').exec(segment);
  return `${f}:${line(f,range[0]+(m?.index||0))} (${id})`;
}
const values=options=>(options||[]).flatMap(o=>typeof o==='object'?(Array.isArray(o)?[o[0]]:[o.l,o.k,o.label,o.key].filter(v=>v!=null)):[o]);
function choice(p,opts,origin,dest='S'){const vs=unique(values(opts));if(!vs.length)return;known(p,unique(vs.map(v=>typeof v)).join('/'),'選択肢',JSON.stringify(vs),origin,dest,'定義の選択肢。機種・イベントの該当定義との一致が必要');}
const start=ix('S.cur={id:uid()'),pushRef=ix('function push(type'),fix=ix('function fixSession('),entryRef=ix('const e=entry||'),storeRef=ix('const st=store||');
// Reviewed fixed-column contracts. String fields that can be typed are NOT approved here.
const tcols={id:1,endAt:4,startAt:3,machine:5,machineId:6,mid:7,shop:8,dai:9,storeId:10,condId:11,lend:12,'cond.lend':12,'cond.exchPer1000':13,startRealG:14,startLcdG:15,realG:16,lcdG:17,c3:18,totalStart:19,totalEnd:20,'money.startMedal':21,'money.endMedal':22,expected:27,'follow[].amount':28};
const ecols={id:3,op:4,at:5,type:6,realG:7,lcdG:8,c3:9,mode:10,pt:11,plate:12,extra:13,'sel.kind':14,'sel.key':15,'sel.label':16,n:17,cr:18};
const mcols={id:1,date:2,kind:3,machine:4,mid:5,storeId:6,storeName:7,'cond.lend':8,'cond.exchPer1000':9,cashIn:10,cashOut:11,withdraw:12,deposit:13,linkedSessionId:18,createdAt:19,updatedAt:20};
const numeric=new Set('lend exch exchPer1000 startRealG startLcdG realG lcdG c3 totalStart totalEnd startMedal endMedal expected amount pt plate n cr cashIn cashOut withdraw deposit'.split(' '));
for(const [prefix,map,origin,tab] of [['session',tcols,start,'T'],['ev',ecols,pushRef,'E'],['entry',mcols,entryRef,'M']])for(const [key,col] of Object.entries(map)){
  const leaf=key.split('.').at(-1),num=numeric.has(leaf);
  known(prefix+'.'+key,num?'number':'string',num?'数値入力':'コード決定',num?'有限数（G・回数・枚数は0以上の整数、期待値は負も可）':/At$|^at$|^date$/.test(leaf)?'有効な保存日時・日付文字列':'コード生成IDまたは下記定義の値',origin,tab+col);
}
// Fixed computation columns are documented separately; do not invent stored paths for results.
for(const k of ['id','name','createdAt','updatedAt'])known('store.'+k,'string','コード決定',k.endsWith('At')?'有効なISO日時':'コード生成ID',storeRef,k==='id'||k==='name'?'P':'除外');
for(const pre of ['session.cond','entry.cond','store.conds[]']){
  for(const k of ['id','kind','label','lend','exchPer1000','exch','replayUnit','stockView'])known(pre+'.'+k,['lend','exchPer1000','exch','replayUnit'].includes(k)?'number':'string',['lend','exchPer1000','replayUnit'].includes(k)?'数値入力':'コード決定',['lend','exchPer1000','exch','replayUnit'].includes(k)?'有限数 > 0':k==='kind'?'slot / pachinko':k==='stockView'?'payable':'コード生成・選択',ix('function fixStores()'),pre.startsWith('store')?'P':'S');
  known(pre+'.replayLimit.mode','string','選択肢','unset / none / fixed',ix('function validReplayLimit'),pre.startsWith('store')?'P':'S');
  known(pre+'.replayLimit.value','number','数値入力','0以上の整数',ix('function validReplayLimit'),pre.startsWith('store')?'P':'S');
}
const conflicts=new Map();
function conflict(p,why){const r=rows.get(p)||add(p);r.decision='要確認';r.input.clear();r.input.add('自由入力');r.range.clear();r.range.add('入力欄由来の任意文字列');r.reason.add('固定列と規則の食い違い：'+why);conflicts.set(p,why);}
for(const [p,why,origin] of [
  ['session.machine','T5。機種検索で解決できなければ stMachine の入力文字列を保存。B289裁可と§5-5の例外範囲を要裁定',start],
  ['session.shop','T8。stShop は自由入力、店舗選択時も自由入力された店名をコピー',start],
  ['session.dai','T9。stDai の文字列を trim して保存。数値変換しない',start],
  ['entry.machine','M4。マスタ未解決時は machine 入力欄の typed を保存',entryRef],
  ['entry.storeName','M7。選択した店舗の自由入力名をコピー',entryRef],
  ['store.name','P。店舗名の input から保存',ix('st.name=')],
  ['store.conds[].label','P。lab.value.trim() を優先、空欄時だけコード生成',ix('o.label=lab.value')],
  ['session.money.startMedal','T21。開始時持ち高は§5-5の「ある時点の持ち高を除外」と衝突',start],
  ['session.money.endMedal','T22。終了時持ち高は残高除外の包括規則と衝突',start],
  ['ev.cr','E18。入力時点のクレジット（持ち高）で残高除外の包括規則と衝突',ix('function hitCreditField')]
]){conflict(p,why);rows.get(p).origin.add(origin);}
for(const p of ['session.money.startMedal','session.money.endMedal','ev.cr']){rows.get(p).input=new Set(['数値入力']);rows.get(p).range=new Set(['0以上の有限整数']);}
for(const p of ['session.cond.label','entry.cond.label'])known(p,'string','自由入力','任意文字列',ix('o.label=lab.value'),'除外','店舗条件ラベルのコピー','除外');
// Enumerate real definition objects after functions, maps and spreads have run.
function walkDef(id,node,loc=''){
  if(!node||typeof node!=='object')return;
  const origin=defRef(id,node.key||loc.split('.').at(-1)||'name');
  if(Array.isArray(node)){node.forEach((v,i)=>walkDef(id,v,loc+'['+i+']'));return;}
  if(node.key&&node.options){const opts=typeof node.options==='string'?machines[id][node.options]:node.options;
    if(loc.startsWith('setup['))choice('session.setup.'+node.key,opts,origin);
    else if(/groups\[|outGroups\[|hitExtraGroups\[|\.ask$/.test(loc)&&!/^extras\[\d+\]\.items\[/.test(loc)){
      const pre=loc.startsWith('hitExtraGroups')?'ev.hitSel.':'ev.sel.';choice(pre+node.key,opts,origin);
      const keys=values(opts).filter(x=>typeof x==='string');if((opts||[]).some(o=>o&&o.k)){choice(pre+'_key_'+node.key,opts.filter(o=>o&&o.k).map(o=>o.k),origin);choice('ev.keys.'+node.key,opts.filter(o=>o&&o.k).map(o=>o.k),origin);}
      for(const o of opts||[])if(o&&o.set)for(const [k,v] of Object.entries(o.set))known(pre+'_set_'+node.key+'.'+k,typeof v,'選択肢',JSON.stringify(v),origin);
      if(node.hintTag)known(pre+'_tag_'+node.key,'string','選択肢',JSON.stringify(node.hintTag),origin,'除外','タグ関連は除外','除外');
    }
  }
  if(node.key&&((loc.startsWith('setup[')&&node.type==='num')||/\.(nums|numsBefore|numsAfter|fields)\[/.test(loc))){known((loc.startsWith('setup[')?'session.setup.':'ev.')+node.key,'number','数値入力','0以上の安全な整数',origin);if(node.candsKey)known('session.setup.'+node.candsKey+'[]','number','選択肢',JSON.stringify(machines[id].kiteiChoices||[]),origin);}
  if(loc.endsWith('rewardSelect')){
    for(const [k,type] of [['key','number'],['tableKey','string'],['stageKey','number'],['endingKey','boolean']])if(node[k])known('ev.'+node[k],type,k==='key'?'数値入力':'選択肢',type==='number'?'0以上の安全な整数':type==='boolean'?'true / false':JSON.stringify((node.options||[]).map(o=>o.k)),origin);
  }
  if(/^extras\[\d+\]\.items\[\d+\]$/.test(loc)){
    choice('ev.sel.kind',[node.kind],origin,'E14');
    for(const g of node.groups||[]){choice('ev.sel.key',(g.options||[]).map(o=>o.k),origin,'E15');choice('ev.sel.label',(g.options||[]).map(o=>o.l),origin,'E16');}
  }
  for(const [k,v] of Object.entries(node))if(typeof v!=='function')walkDef(id,v,loc?loc+'.'+k:k);
}
for(const id of allIds){const d=machines[id];walkDef(id,d);
  const origin=defRef(id,'rares');
  for(const r of d.rares||[])for(const k of r.strong?['w','s']:['n','hit','nMission','nPending'])known(`session.rare.${r.key}.${k}`,'number','コード決定','0以上の安全な整数',origin);
  choice('session.machineId',[id],origin,'T6');choice('ev.rareKey',(d.rares||[]).map(r=>r.key),origin);
  choice('ev.hitSel.type',(d.hits||[]).map(h=>h.label),defRef(id,'hits'));choice('ev.hit',(d.hits||[]).map(h=>h.label),defRef(id,'hits'));
  for(const p of ['session.hit.label','session.hit.via','ev.via'])choice(p,(d.hits||[]).map(h=>h.label),defRef(id,'hits'));
  for(const p of ['ev.trig','ev.hitSel.trig','session.hit.trig'])choice(p,[...(d.hitTriggers||[]),...Object.values(d.hitTriggersBy||{}).flat()],defRef(id,'hitTriggers'));
  choice('ev.hitSel.where',d.hitWhere,origin);choice('ev.where',d.hitWhere,origin);
  for(const p of ['session.stage','session.prevStage','ev.sel.stage'])choice(p,d.stages?.options,defRef(id,'stages'));
  choice('ev.sel.sub',d.stages?.sub?.options,origin);choice('ev.chara',d.lcdAdd?.chars,origin);
  for(const p of d.parallel||[]){known('session.parallel.'+p.key,'boolean','コード決定','true / false',defRef(id,'parallel'));known('session.parCount.'+p.key,'number','コード決定','0以上の整数',defRef(id,'parallel'));choice('ev.par',[p.key],origin);}
  for(const cat of d.edCards?.cats||[])for(const pre of ['session.edRuns[].counts.','ev.before.','ev.after.'])known(pre+cat.k,'number','数値入力','0以上の整数',defRef(id,'edCards'));
  for(const [key,opts] of [['opponent',d.opponents],['zone',d.zones],['reward',d.zones]])choice('ev.sel.'+key,opts,origin);
  for(const b of d.rareSection?.buttons||[])for(const k of ['kind','key','label'])choice('ev.sel.'+k,[b[k]],defRef(id,'rareSection'),'E'+({kind:14,key:15,label:16}[k]));
  for(const h of d.hits||[])if(h.overPick)for(const k of ['key','label'])choice('ev.sel.'+k,h.overPick.options.map(o=>k==='key'?o.k:o.l),defRef(id,'hits'),'E'+(k==='key'?15:16));
}
choice('session.mid',ctx.MachineMaster.list.map(m=>m.mid),ref('js/machine-master.js','const LIST'),'T7');
choice('entry.mid',ctx.MachineMaster.list.map(m=>m.mid),ref('js/machine-master.js','const LIST'),'M5');

// Property targets. Aliases below are scoped to the reviewed source ranges; uncertain
// computed segments remain {*} and are never converted into an approved wildcard.
function target(t,i){let p=t[i]?.v,j=i+1;if(t[i]?.kind!=='token')return null;
  while(j<t.length){if(['.','?.'].includes(t[j].v)&&/^[\w$]+$/.test(t[j+1]?.v||'')){p+='.'+t[j+1].v;j+=2;}
    else if(t[j].v==='['&&t[j].pair){const e=t[j].pair;p+=e===j+2&&t[j+1].kind==='str'?'.'+t[j+1].v:e===j+2&&t[j+1].kind==='num'?'[]':'.{'+t.slice(j+1,e).map(x=>x.v).join('')+'}';j=e+1;}else break;}
  return {p,end:j};
}
function canonical(p,f,ln){
  p=p.replace(/^(?:a|api)\.S\.cur\b/,'session').replace(/^S\.cur\b/,'session').replace(/^S\.sessions(?:\[\]|\.\{[^}]+\})/,'session').replace(/^S\.entries(?:\[\]|\.\{[^}]+\})/,'entry').replace(/^S\.stores(?:\[\]|\.\{[^}]+\})/,'store');
  if(/^(session|ev|entry|store)(\.|\[|$)/.test(p))return p;
  if(/^S\.(ledger|settings)/.test(p))return p.slice(2);
  if(/^sess\./.test(p))return p.replace(/^sess/,'session');
  if(f.includes('/defs/')){
    if(/^(c|s)\./.test(p))return p.replace(/^[cs]/,'session');
    if(/^sel\./.test(p))return p.replace(/^sel/,'ev.sel');return null;
  }
  if(/^m\./.test(p)&&((ln>=1040&&ln<=1067)||(ln>=1980&&ln<=2000)||(ln>=3240&&ln<=3330)||(ln>=3400&&ln<=3432)||(ln>=3620&&ln<=3721)))return p.replace(/^m/,'session.money');
  if(/^c\./.test(p)&&((ln>=1322&&ln<1380)||(ln>=2000&&ln<3420)||(ln>=4440&&ln<4750)))return p.replace(/^c/,'session');
  if(/^s\./.test(p)&&ln>=1380&&ln<1400)return p.replace(/^s/,'store');
  if(/^e\./.test(p)&&ln>=1420&&ln<1565)return p.replace(/^e/,'ledger.events[]');
  if(/^e\./.test(p)&&((ln>=1398&&ln<1417)||(ln>=3998&&ln<=4020)))return p.replace(/^e/,'entry');
  if(/^e\./.test(p)&&ln>=2790&&ln<=2795)return p.replace(/^e/,'ev');
  if(/^st\./.test(p)&&ln>=3840&&ln<=3890)return p.replace(/^st/,'store');
  if(/^o\./.test(p)&&ln>=3900&&ln<=3950)return p.replace(/^o/,'store.conds[]');
  if(/^run\./.test(p)&&ln>=3170&&ln<=3240)return p.replace(/^run/,'session.edRuns[]');
  if(/^cur\./.test(p)&&ln>=3100&&ln<=3140)return p.replace(/^cur/,'ev');
  if(/^cur\./.test(p)&&ln>=2100&&ln<=2130)return p.replace(/^cur/,'session');
  if(/^a\./.test(p)&&ln>=2540&&ln<=2550)return p.replace(/^a/,'session.vAc');
  if(/^pr\./.test(p)&&ln>=3050&&ln<=3090)return p.replace(/^pr/,'session.pendingReward');
  if(/^c\./.test(p)&&ln>=3600&&ln<=3620)return p.replace(/^c/,'session');
  return null;
}
function infer(t,a,b){const x=t[a];if(!x)return [];
  if(x.kind==='str'||x.kind==='template')return ['string'];if(x.kind==='num')return ['number'];if(['true','false'].includes(x.v))return ['boolean'];
  if(x.v==='{'&&x.pair===b-1)return ['object'];if(x.v==='['&&x.pair===b-1)return ['array'];
  const v=t.slice(a,b).map(x=>x.v).join('');if(/^(int|Number|Math\.|parseInt|dec)\(/.test(v))return ['number'];if(v.startsWith('!!'))return ['boolean'];if(/\.value(?:\.trim\(\))?$/.test(v))return ['string'];return [];
}
function object(t,a,b,p,origin){
  if(t[a]?.v!=='{'||t[a].pair>=b)return;
  for(const [s,e] of parts(t,a+1,t[a].pair)){
    if(t[s]?.v==='...'){routes.add(origin+' '+p+' ← spread '+t.slice(s+1,e).map(x=>x.v).join(''));continue;}
    const key=t[s];if(!key||!['str','token','num'].includes(key.kind)||!/^\w+$/.test(key.v))continue;
    if(t[s+1]?.v!==':'&&e!==s+1)continue;
    const v=t[s+1]?.v===':'?s+2:s,q=p+'.'+key.v;
    add(q,{type:infer(t,v,e),origin,reason:'保存オブジェクトのメンバー'});
    if(v+1===e&&['str','num'].includes(t[v]?.kind))add(q,{range:'コード定数 '+JSON.stringify(t[v].kind==='num'?Number(t[v].v):t[v].v)});
    if(t[v]?.v==='{')object(t,v,e,q,origin);
    if(t[v]?.v==='['&&t[v].pair<e)for(const [x,y] of parts(t,v+1,t[v].pair))object(t,x,y,q+'[]',origin);
  }
}
const eventCalls=[];
for(const [f,{t,offset}] of tokenFiles){
  if(f==='js/machine-master.js'||f==='js/rec-store.js')continue;
  for(let i=0;i<t.length;i++){
    const ln=line(f,t[i].start+offset),origin=f+':'+ln;
    if(t[i].kind!=='token')continue;
    if(i>0&&['.','?.'].includes(t[i-1].v))continue;
    const raw=target(t,i);if(!raw)continue;const p=canonical(raw.p,f,ln),j=raw.end;
    if(p&&['=','+=','-=','++','--','||=','??='].includes(t[j]?.v)){
      let end=j+1;while(end<t.length&&![';',',','}'].includes(t[end].v)){if(t[end].pair>end)end=t[end].pair;end++;}
      add(p,{type:infer(t,j+1,end),origin,reason:'直接代入・更新'});object(t,j+1,end,p,origin);
      if(p.includes('{'))unresolved.add(origin+' '+p+'：動的キー。下記定義展開と照合、未解決部分は除外');
    }
    if(t[j]?.v==='('&&t[j].pair){const args=parts(t,j+1,t[j].pair);
      if(raw.p==='Object.assign'&&args.length>1){const first=target(t,args[0][0]),dest=first&&canonical(first.p,f,ln);if(dest){routes.add(origin+' Object.assign → '+dest);for(const [a,b] of args.slice(1))object(t,a,b,dest,origin);}}
      if(/(?:^|\.)push$/.test(raw.p)){
        if(['push','a.push','api.push','ctx.api.push'].includes(raw.p)&&args.length>=2){
          if(t[args[0][0]].kind==='str'){choice('ev.type',[t[args[0][0]].v],origin,'E6');eventCalls.push({type:t[args[0][0]].v,origin,f,line:ln,structured:args.length>2&&t[args[2][0]]?.v!=='null'});}
          if(args[2])object(t,...args[2],'ev',origin);routes.add(origin+' push → session.events[]');
        }else {const dest=canonical(raw.p.replace(/\.push$/,''),f,ln);if(dest)for(const [a,b] of args)object(t,a,b,dest+'[]',origin);}
      }
      if(f.endsWith('banchobd.js')&&raw.p==='record'){
        if(args[1]&&t[args[1][0]].kind==='str')choice('ev.extra',[t[args[1][0]].v],origin,'E13');
        if(args[2])object(t,...args[2],'ev.sel',origin);if(args[4])object(t,...args[4],'ev',origin);
        routes.add(origin+' record → a.push → session.events[]');
      }
    }
  }
}

// Runtime-only extension choices: expose closure-local values in a separate VM.
// The on-disk definitions are never edited. Evaluate group() calls in their own
// lexical scope with synthetic state, including both sides of conditional spreads.
for(const id of ['banchobd','zegapain']){
  const f=machineFile(id),s=source.get(f),local=vm.createContext({});local.window=local;
  const calls=[];const ts=tokenFiles.get(f).t;
  for(let i=0;i<ts.length;i++)if(ts[i].v==='group'&&ts[i+1]?.v==='('&&ts[i+1].pair){const a=i+1,b=ts[a].pair;calls.push({expr:s.slice(ts[i].start,ts[b].end),origin:f+':'+line(f,ts[i].start)});}
  const expressions=calls.map(c=>`(()=>{try{return (${c.expr})}catch{return null}})()`);
  const extra=id==='banchobd'?`root.__groups=[${expressions}]; root.__choices={duels,voices,reporter,pointCards,settingCards};`:`root.__choices={colorOptions,characters,frameKeys,characterKeys};`;
  const pos=s.lastIndexOf('})(');assert(pos>=0);
  const fixture="const a={S:{cur:{bUpper:true}}},it='設定示唆',gold=true,ccc=true;";
  vm.runInContext(s.slice(0,pos)+fixture+extra+s.slice(pos),local,{timeout:1000});
  if(id==='banchobd'){
    local.__groups.forEach((g,i)=>{if(g)choice('ev.sel.'+g.key,g.options,calls[i].origin+' (banchobd ext)');else unresolved.add(calls[i].origin+' ext group の実行時評価不可');});
    for(const k of ['pointCards','settingCards'])choice('ev.sel.card',local.__choices[k],ref(f,'const '+k));
    choice('ev.sel.opponent',Object.values(local.__choices.duels).flatMap(a=>a.slice(1)).concat('鏡'),ref(f,'const duels'));
    // false branches not present in the above true-branch probe.
    choice('ev.sel.trig',['CCC以外のCZ中当選','超番長ボーナス','その他'],ref(f,'function upper'));
  }else{
    const c=local.__choices;choice('ev.sel.key',[...Object.values(c.frameKeys),...Object.values(c.characterKeys)],ref(f,'const frameKeys'),'E15');
    choice('ev.sel.label',[...c.colorOptions.map(v=>'サブ液晶 枠色：'+v),...c.characters.map(v=>'サブ液晶 キャラ：'+v)],ref(f,'function choose'),'E16');
    const levels=['開始Lv 0','開始Lv 1','開始Lv 2','開始Lv 3','開始Lv 4','1段階上昇','2段階上昇','3段階上昇','4段階上昇','最終Lv 0','最終Lv 1','最終Lv 2','最終Lv 3','最終Lv 4','不明'];
    const events=['ゼーガアタック','セブンインパクト','夢限進化ゾーン','ハル決戦','上乗せ','継続','終了','その他'];
    choice('ev.sel.key',[...levels,...events],ref(f,'function level'),'E15');choice('ev.sel.label',[...levels.map(v=>'CZレベル：'+v),...events.map(v=>'AT中の契機：'+v)],ref(f,'function level'),'E16');
    choice('ev.sel.kind',['subLcdFrame','subLcdChar','zegaCzLevel','zegaAtEvent'],ref(f,'function record'),'E14');
  }
}

// Finite reviewed aliases/containers that literal-object scanning cannot resolve.
for(const k of ['revive','melonLeft','judgeWins','modeEra','vPt','vPlate','bPt'])known('session.'+k,'number','コード決定/数値入力','0以上の有限整数',fix);
for(const k of ['melonApprox','ticket','bUpper','zegapainSystemOn','zegapainMoonlightOn'])known('session.'+k,'boolean','コード決定','true / false',fix);
known('session.zenchou','number/boolean/string','コード決定','現行: false または機種 stages の添字。旧: true / pre / stage（旧形式は除外）',fix);
for(const p of ['session.mode','ev.mode'])choice(p,['normal','cz','at'],ix('c.mode=c.hit?'),'S');
choice('session.melonPhase',['normal','mission','pending'],fix);choice('session.bZen',['reached','stage'],ref('js/defs/banchobd.js','function kitei'));
for(const k of ['id','fromZen'])known('session.vAc.'+k,'string','コード決定',k==='fromZen'?'前兆中':'生成ID',ix('c.vAc={'));
for(const k of ['sets','exAt'])known('session.vAc.'+k,'number','コード決定','1以上の整数',ix('c.vAc={'));
choice('session.vAc.lamp',machines.vivy.acLamps,defRef('vivy','acLamps'));
for(const k of ['atG','pt'])known('session.bZone.'+k,'number','コード決定','0以上の整数',ref('js/defs/banchobd.js','s.bZone={'));
known('session.bZone.at','string','コード決定','ISO日時',ref('js/defs/banchobd.js','s.bZone={'));
for(const k of ['label','via','kind','keepG','phase','at','realG','lcdG','c3','trig']){
  const p='session.hit.'+k;if(!rows.has(p)||rows.get(p).decision!=='許可')known(p,['realG','lcdG','c3'].includes(k)?'number':k==='keepG'?'boolean':'string','コード決定',k==='keepG'?'true / false':['realG','lcdG','c3'].includes(k)?'0以上の整数':k==='at'?'ISO日時':'機種hitsの値・phaseはed/reboot',ix('c.hit={label:'));
}
for(const [p,ty] of [['session.follow[].at','string'],['session.follow[].amount','number'],['session.edRuns[].id','string'],['session.edRuns[].startedAt','string'],['session.edRuns[].fixes[]','string']])known(p,ty,ty==='number'?'数値入力':'コード決定',ty==='number'?'有限数（負も可）':'生成ID / ISO日時',p.includes('edRuns')?ix('const run={id:uid()'):ix('c.follow.push('));
for(const k of ['cash','deposits','spends','replays'])for(const [field,type] of [['at','string'],['amount','number'],['tk','string'],...(k==='replays'?[['migrated','boolean'],['late','boolean']]:[])])known(`session.money.${k}[].${field}`,type,field==='amount'?'数値入力':'コード決定',type==='number'?'0以上の有限整数':type==='boolean'?'true / false':'生成ID / ISO日時',ix('function fixMoney'),k==='replays'?'S':'除外','money配列。deposits/spends明細と旧cashは除外',k==='replays'?'許可':'除外');
for(const p of ['session.money.credit','session.money.creditAt','session.money.replayUnit'])known(p,p.endsWith('At')?'string':'number',p.endsWith('At')?'コード決定':'数値入力',p.endsWith('At')?'ISO日時':'0以上の有限数',ix('function fixMoney'),'除外','残高・口座条件の値（replayUnitも口座設定）','除外');
for(const k of ['realG','lcdG'])known('ev.toG.'+k,'number','数値入力','0以上の整数',ix('e.toG={'));
for(const k of ['gain','shownGain','totalG','atG','bites','add','total','startPt','endPt','startAtG','prevPt','prevPlate','sets','exAt','prevExAt','nth','melonAt'])if(rows.has('ev.'+k))known('ev.'+k,'number','数値入力/コード決定','0以上の有限整数',pushRef);
for(const k of ['edited','nocount','fromPending','on'])if(rows.has('ev.'+k))known('ev.'+k,'boolean','コード決定','true / false',pushRef);
known('ev.sel.on','boolean','コード決定','true / false',ref('js/defs/zegapain.js','function toggleMoonlight'));
for(const k of ['id','op','edId','acId','fixOf','tk'])if(rows.has('ev.'+k))known('ev.'+k,'string','コード決定','生成ID',pushRef);

// Follow return values and copies (Object.assign(ev,setCredit(...)), backup hit,
// selection snapshots, parameterised numerical fields, ledger event constructors).
choice('ev.aux.how',['real','henkan','replay'],ix('function vivyRare'));
choice('ev.aux.henkan',['none','lv1','lv2','lv3'],ix('function vivyRare'));
choice('ev.sel.level',['Lv2'],ix('sel:{level:"Lv2"'));
choice('ev.sel._key_level',['lv2'],ix('sel:{level:"Lv2"'));
choice('ev.keys.level',['lv2'],pushRef);
choice('ev.slot',['w','s'],ix('const slot=strong?'));
choice('ev.result',['end','at','成功','失敗'],ix('function vivyAcEnd'));
choice('ev.phase',['normal','mission','pending','ed','reboot'],pushRef);
choice('ev.sel.from',['reached','stage'],ref('js/defs/banchobd.js','function kitei'));
choice('ev.sel.from',machines.tokyoghoul.setup.find(f=>f.key==='seatState').options,ix('function openResetJudge'));
choice('ev.sel.kind',['resetJudge','over','move'],ix('function openResetJudge'),'E14');
choice('ev.sel.key',['resetConfirmed','keepConfirmed','resetGuess'],ix('function openResetJudge'),'E15');
choice('ev.sel.label',['リセット確認','据え置き確認','推定のまま'],ix('function openResetJudge'),'E16');
choice('entry.kind',['slot','pachinko'],entryRef,'M3');
choice('session.hit.kind',['cz','at'],ix('c.hit={label:'));
choice('ev.sel.reward',[{k:'add',l:'上乗せ'}],ix('function vivyExtra'));
for(const id of allIds){const d=machines[id];choice('ev.extra',[...(d.extras||[]).map(x=>x.label),...(d.atExtras||[]).map(x=>x.label),...(d.rareSection?[d.rareSection.extra]:[])].filter(Boolean),defRef(id,'extras'),'E13');}
choice('session.nextMark',['有馬失敗後'],ix('if(ce.failMark)'));
choice('ev.afterMark',['有馬失敗後'],ix('fields.afterMark='));
known('ev.sel._melonAt','number','コード決定','0以上の整数',ix('sel._melonAt='));
known('ev.uncertain','boolean','選択肢','true / false',ix('ev.uncertain='));
known('ev.diff','number','コード決定','有限整数（負も可）',ix('function setCredit'),'S','既存midDiffの計算値');
choice('ev.card',machines.vivy.acCards,defRef('vivy','acCards'));
// The AC lamp array is a definition property, not user text.
for(const [k,v] of Object.entries(machines.vivy))if(/lamp/i.test(k)&&Array.isArray(v)){choice('ev.lamp',v,defRef('vivy',k));choice('session.vAc.lamp',v,defRef('vivy',k));}
choice('ev.fromZen',['前兆中'],ix('c.vAc={'));
const rewardValues=[],modeValues=[],zenValues=[];
function harvest(d){if(!d||typeof d!=='object')return;for(const [k,v] of Object.entries(d)){if(k==='set'&&v){if(v.mode)modeValues.push(v.mode);if(v.reward)rewardValues.push(v.reward);}if(v&&typeof v==='object')harvest(v);}}
for(const d of Object.values(machines)){harvest(d);zenValues.push(...(d.zenchou?.stages||[]));for(const p of d.parallel||[]){rewardValues.push(...(p.pending?.upgrade?.options||[]),...Object.keys(p.pending?.rewardToHit||{}),...(p.pending?.rewardToLcdAdd||[]));}}
for(const p of ['session.rewardHint','session.pendingReward.reward','session.pendingReward.history[].from','session.pendingReward.history[].to','ev.from','ev.to','ev.reward'])choice(p,rewardValues,ix('function upgradePending'));
choice('session.modeHints[].text',modeValues,ix('c.modeHints.push('));
choice('session.modeHint',modeValues,fix);
choice('ev.zenFrom',zenValues,ix('push("hitStart"'));
for(const p of ['session.modeHints[].at','session.pendingReward.at','session.pendingReward.history[].at'])known(p,'string','コード決定','ISO日時',p.includes('modeHints')?ix('c.modeHints.push('):ix('pr.history.push('));
for(const p of ['session.modeHints[].era','session.modeHints[].span','session.pendingReward.nth','session.pendingReward.history[].melonPending'])known(p,'number','コード決定','0以上の有限整数',p.includes('modeHints')?ix('c.modeHints.push('):ix('pr.history.push('));
known('session.follow[].tk','string','コード決定','生成ID',ix('c.follow.push('));
known('entry.date','string','数値入力（日付選択）','YYYY-MM-DD。日付入力欄、固定M2で明示指定',entryRef,'M2');
for(const k of ['id','type','storeId','condId','dayKey','amount','at','createdAt','updatedAt','status','verified','edits','remain','note'])add('ledger.events[].'+k,{origin:ix('const e={id,type,storeId:'),type:k==='amount'||k==='remain'?['number']:k==='verified'?['boolean']:k==='edits'?['array']:['string'],input:k==='note'?'自由入力':'コード決定/数値入力',reason:'台帳イベント生成・訂正・取込'});
for(const k of ['at','field','from','to'])add('ledger.events[].edits[].'+k,{origin:ix('function acctEdit('),type:k==='from'||k==='to'?types:['string'],input:'コード決定/自由入力',reason:'台帳の変更前後の値'});
for(const r of [...rows.values()]){
  if(r.p.startsWith('session.hit.'))add(r.p.replace('session.hit.','session.returnHit.'),{type:[...r.type],origin:ix('c.returnHit='),input:[...r.input],range:[...r.range],dest:'S',decision:r.decision,reason:'サブCZへの退避：hitオブジェクトのコピー'});
  if(r.p.startsWith('ev.sel.'))add(r.p.replace('ev.sel.','ev.beforeSel.'),{type:[...r.type],origin:ix('beforeSel=JSON.parse('),input:[...r.input],range:[...r.range],dest:'S',decision:r.decision,reason:'extraFix：選択オブジェクトをコピー。自由文はbefore側'});
}
// Containers are visited only to reach individually listed leaves. A permitted
// container is not permission for unknown descendants or for JSON-stringifying it.
const containers={session:'object',ev:'object',entry:'object',store:'object','entry.cond':'object','session.cond':'object','session.setup':'object','session.rare':'object','session.money':'object','session.hit':'object','session.returnHit':'object','session.parallel':'object','session.parCount':'object','session.vAc':'object','session.bZone':'object','session.pendingReward':'object','session.modeHints':'array','session.pendingReward.history':'array','session.edRuns':'array','session.edRuns[].counts':'object','session.edRuns[].fixes':'array','session.events':'array','session.follow':'array','session.money.replays':'array','store.conds':'array','ev.sel':'object','ev.hitSel':'object','ev.keys':'object','ev.aux':'object','ev.toG':'object','ev.beforeSel':'object','ev.after':'object'};
for(const [p,type] of Object.entries(containers)){const r=known(p,type,'コード決定','既知の子パスだけを個別判定',p.startsWith('store')?storeRef:p.startsWith('entry')?entryRef:pushRef,p==='ev.sel'||p==='ev.hitSel'?'E21':'S','容器自身はセルに出さない。許可は子孫へ継承しない');r.type=new Set([type]);}
add('ev.fields',{type:['object'],origin:'仕様§5-3 E21。現行readNumFieldsはev直下へspreadする',input:'コード決定（旧取込は未確認）',dest:'E21 / 除外',reason:'現行の保存先はev直下。fieldsという入れ子を持つ旧データの型・値域は未確認'});
for(const p of ['ev.kiteiG','ev.hitSel.kiteiG'])known(p,'number','選択肢/数値入力','現行50〜600の定義選択肢。旧入力は0以上の整数',ix('if(KP&&!KP.box'));
for(const p of ['ev.kiteiCands[]','ev.hitSel.kiteiCands[]'])known(p,'number','選択肢',JSON.stringify(machines.tokyoghoul.kiteiChoices),ix('if(KP&&!KP.box'));
// Snapshot and undo storage are inventoried, then excluded as entire subtrees.
const snapMatch=html.match(/const SNAP_KEYS=(\[[^;]+\]);/);assert(snapMatch);
const snapKeys=unique([...JSON.parse(snapMatch[1]),...Object.values(machines).flatMap(d=>d.snapKeysExtra||[])]);
for(const r of [...rows.values()])if(r.p.startsWith('session.')&&snapKeys.includes(r.p.slice(8).split(/[.[]/)[0]))add('ev.snap.'+r.p.slice(8),{type:[...r.type],origin:ix('function snapshot('),input:[...r.input],range:[...r.range],reason:'snapshotのJSONコピー。機種snapKeysExtraも展開'});
for(const [k,type] of [['step','number'],['pt','number'],['bPt','number'],['k','string'],['prev','number'],['autoOp','string'],['multi','array'],['multi[].k','string'],['multi[].prev','number']])add('session._steps[].'+k,{type:[type],origin:ix('const st=S.cur._steps'),input:'コード決定',reason:'G加算・複合修正・自動終了・機種固有Undo'});

// Resolve the finite computed-key sites against actual definitions. Keep the
// genuinely open-ended undo/import names separate from saved concrete paths.
for(const r of [...rows.values()]){
  if(/session\.(rare|parallel|parCount)\.\{/.test(r.p)){
    const m=r.p.match(/^session\.(rare|parallel|parCount)\.\{([^}]+)\}(.*)$/),[,group,key,suffix]=m;
    const keys=group==='rare'?unique(Object.values(machines).flatMap(d=>(d.rares||[]).map(x=>x.key))):unique(Object.values(machines).flatMap(d=>(d.parallel||[]).map(x=>x.key)));
    const relevant=group==='rare'&&key==='p.resetRare'?unique(Object.values(machines).flatMap(d=>(d.parallel||[]).map(x=>x.resetRare).filter(Boolean))):keys;
    for(const k of relevant){const p=`session.${group}.${k}${suffix}`;if(rows.has(p))for(const o of r.origin)rows.get(p).origin.add(o);}
    routes.add([...r.origin].join(' / ')+' '+r.p+' → 定義キーに展開（rareのstrong形はw/s、通常形はn/hit）');rows.delete(r.p);
  }
}

// Spec exclusions are prefix rules: no descendant may regain permission.
const excluded=[
 'session.startNote','session.endNote','ev.text','ev.note','session.follow[].note','session.tags','ev.tags','ev.snap','session._steps','entry.memo','session.machineTyped','entry.machineTyped','session.money.stockStart','session.money.deposits','session.money.spends','session.money.cash','session.money.startReplay','session.money.endReplay','ledger','settings','tagList','areaOrder','storageKey','exportedAt','session.edRuns[].note','store.memo','store.note','store.area',
 'ev.before','ev.beforeTags','ev.prevCredit','ev.prevCreditAt','ev.medal','session.cycle','session.hit.type','session.sentAt',
 ...['session.cond','entry.cond','store.conds[]'].flatMap(p=>['replayUnit','replayLimit','stockView'].map(k=>p+'.'+k)),
 'store.createdAt','store.updatedAt','store.conds[].exch',
 ...[...rows.keys()].filter(p=>/(?:\._tag_|\._set_.*\.(?:tag|ifTag)$)/.test(p))
];
for(const p of excluded){const type=rows.get(p)?.type.size?[]:/tags|snap|ledger|settings|replayLimit/.test(p)?['object','array']:/_steps|deposits|spends|cash|tagList|areaOrder/.test(p)?['array']:/Replay|stockStart|prevCredit$|medal$|cycle$/.test(p)?['number']:['string'];add(p,{origin:'仕様§5-5・§5-9（store.memo/note は現行入力欄なし・取込未知フィールドとして保持可能）',type,reason:'常時除外。型によらず全子孫に適用'});}
for(const p of ['session.startNote','session.endNote','ev.text','ev.note','session.follow[].note','entry.memo','session.edRuns[].note','store.area','store.memo','store.note','ev.before']){const r=rows.get(p);r.input=new Set(['自由入力']);r.range=new Set(['任意文字列（生成文・選択内容との連結も含む）']);}
rows.get('ev.before').type=new Set(['string','object']);rows.get('ev.before').range.add('edFixではEDカウントobject。extraFixでは自由文を含む訂正前本文のため全体除外');
// Import retains arbitrary properties. These rows deliberately do not authorize
// a catch-all: no finite inventory can list names that the user may import later.
for(const p of ['session.{unknown}','ev.{unknown}','entry.{unknown}','store.{unknown}','session.cond.{unknown}','entry.cond.{unknown}','store.conds[].{unknown}'])add(p,{type:types,origin:ix('d.stores.forEach(')+'; '+ix('d.entries.forEach(')+'; '+fix,input:'自由入力',dest:'除外',reason:'JSON取込の未知プロパティは原本に保持。有限列挙不可・分析から除外'});
for(const r of rows.values()){
  if(excluded.some(p=>r.p===p||r.p.startsWith(p+'.')||r.p.startsWith(p+'['))){r.decision='除外';r.dest=new Set(['除外']);r.reason.add('§5-5/§5-9：除外優先');}
  if(!r.type.size)r.type=new Set(types);if(!r.input.size)r.input.add('コード決定（式の値域・由来は未解決）');
  if(!r.range.size)r.range.add('未確定：分析に掲載しない');if(!r.dest.size)r.dest.add(r.decision==='許可'?'S':'除外');
  if(r.p.includes('{')&&r.decision!=='除外'){r.decision='要確認';r.dest=new Set(['除外']);r.reason.add('動的キー・未知名を許可しない');}
  if(r.decision==='要確認')r.dest.add('除外（裁定まで）');
  if(r.p.startsWith('store.')&&!r.dest.has('P')){r.dest=new Set(['除外']);if(r.decision==='許可'&&!['store.conds'].includes(r.p))r.decision='除外';}
}
// Restore the unique fixed destination after unioning machine-specific evidence.
for(const [prefix,map,tab] of [['session',tcols,'T'],['ev',ecols,'E'],['entry',mcols,'M']])for(const [k,n] of Object.entries(map))if(rows.get(prefix+'.'+k)?.decision==='許可')rows.get(prefix+'.'+k).dest=new Set([tab+n]);
for(const [p,why] of conflicts){const r=rows.get(p);r.decision='要確認';r.dest.add('除外（裁定まで）');r.reason.add('固定列と規則の食い違い：'+why);}
// Exact known dynamic assignments are represented by their concrete rows; the
// broad session undo targets remain review-only because imported snapshots vary.
for(const p of ['entry.{k}','ev.{k}','session.money.{k}','session.money.{k}[].amount','session.money.{k}[].at'])if(rows.has(p)){routes.add([...rows.get(p).origin].join(' / ')+' '+p+' → fixEntries/fixSession/money配列の有限キーへ展開');rows.delete(p);}
for(const key of ['cash','deposits','spends','replays'])for(const r of rows.values())if(r.p.startsWith('session.money.'+key))r.origin.add(ix('function fixMoney'));
for(const r of rows.values())if(r.decision==='許可'&&r.type.has('string')&&[...r.input].some(s=>s.includes('自由入力')))throw Error('Free-text accidentally permitted: '+r.p);
for(const p of excluded)for(const r of rows.values())if(r.p===p||r.p.startsWith(p+'.')||r.p.startsWith(p+'['))assert.equal(r.decision,'除外',r.p);
for(const item of [...unresolved]){const p=item.match(/ (.+)：動的キー/)?.[1];if(p&&(!rows.has(p)||rows.get(p).decision==='除外')){routes.add(item.replace('：動的キー。下記定義展開と照合、未解決部分は除外',' → 定義の具体パスに展開済み、または常時除外の子孫'));unresolved.delete(item);}}

// Independently exercise actual normalisation code, including the legacy money
// and rare-counter migrations. Only synthetic objects exist in this VM.
function functionCode(name){const at=ht.findIndex((x,i)=>x.v==='function'&&ht[i+1]?.v===name);assert(at>=0,name);let body=at+2;while(ht[body].v!=='{')body++;return script.slice(ht[at].start,ht[ht[body].pair].end);}
const probe=vm.createContext({MACHINES:machines,nowISO:()=> '2000-01-01T00:00:00.000Z',uid:()=> 'inventory-fixture',zenStages:()=>['前兆','前兆ステージ']});
const sumAt=ht.findIndex((x,i)=>x.v==='sum'&&ht[i+1]?.v==='=');assert(sumAt>=0);let sumEnd=sumAt;while(ht[sumEnd].v!==';')sumEnd++;
vm.runInContext('const '+script.slice(ht[sumAt].start,ht[sumEnd].end),probe,{timeout:1000});
for(const name of ['exchOf','condOk','condExch','fixMoney','hasFailMark','fixSession'])vm.runInContext(functionCode(name),probe,{timeout:1000});
const observed=new Set();
function checkObserved(value,p){if(value==null)return;if(Array.isArray(value)){for(const v of value)checkObserved(v,p+'[]');return;}if(typeof value==='object'){for(const [k,v] of Object.entries(value))checkObserved(v,p+'.'+k);return;}p=p.replace(/^session\.events\[\]/,'ev');observed.add(p);assert(rows.has(p),'Normalisation path missing: '+p);}
for(const id of allIds){
  const d=machines[id],setup=Object.fromEntries(d.setup.map(f=>[f.key,f.type==='num'?0:(typeof f.options==='string'?d[f.options]:f.options)?.[0]]));
  for(const legacyMoney of [false,true]){
    const c={machineId:id,events:[{realG:'1',lcdG:'2',c3:'0',text:7,type:8}],follow:[{amount:'-2',note:'synthetic'}],rare:Object.fromEntries(d.rares.map(r=>[r.key,2])),hit:{type:'CZ'},money:legacyMoney?{cash:[{at:'2000-01-01T00:00:00.000Z',amount:1000}],startReplay:1,endReplay:1,endMedal:10}:{cash:[],deposits:[],spends:[],replays:[]}};
    d.ext?.onStart?.(c,setup);probe.c=c;vm.runInContext('fixSession(c)',probe,{timeout:1000});checkObserved(c,'session');
  }
}

// Old/current text-only routes are identified from calls, not by parsing ev.text.
for(const e of eventCalls.filter(e=>!e.structured))legacy.push(e);
const sorted=[...rows.values()].sort((a,b)=>a.p<b.p?-1:a.p>b.p?1:0);
const counts={total:sorted.length,allowed:sorted.filter(r=>r.decision==='許可').length,excluded:sorted.filter(r=>r.decision==='除外').length,review:sorted.filter(r=>r.decision==='要確認').length,conflicts:conflicts.size};
const blob=f=>{const b=readFileSync(path.join(root,f));return createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');};
let out='# tools/rec 同期 全項目棚卸し・許可表（工程1・照合待ち）\n\n';
out+=`基準 main：\`${base}\`\n\n再現：\`node tests/rec-sync-fields-inventory.mjs\`\n\n`;
out+=`総パス数 ${counts.total}／許可 ${counts.allowed}／除外 ${counts.excluded}／要確認 ${counts.review}／固定列との食い違い ${counts.conflicts}\n\n`;
out+='生成日時は記載しない。実データを読まず、ソースと機種定義だけを入力とする。シオンの照合前であり工程2へ進める許可表ではない。要確認は除外側。型の列に全5型が並ぶ行は型を確定できなかった候補で、全型を許可する意味ではない。null/undefinedは非掲載。\n\n';
out+='## 入力と git blob SHA-1\n\n| 入力 | blob |\n| --- | --- |\n'+files.map(f=>`| ${f} | ${blob(f)} |`).join('\n')+'\n\n';
out+='## 調査方法とパス表記\n\n';
out+='- session は終了済み sessions[] と稼働中 cur の共通形、ev は session.events[]、entry は entries[]、store は stores[]。配列要素は []。{…} は解決できないキーで、許可ワイルドカードではない。コンテナ自体の許可は子孫の許可を意味しない。\n';
out+='- VMで全MACHINES・defs・machine-masterを展開。選択肢生成関数、map、spread、optionLabelsを展開し、保存先 setup / sel / hitSel / keys / rare / 数値フィールドへ写像。banchobd・zegapain のクロージャ内定義も別VMで展開。ネットワーク・DOM・保存APIは与えない。\n';
out+='- 字句解析で文字列・コメントを除外し、括弧深度を追って直接代入、オブジェクト生成、push、Object.assign、拡張 record を抽出。基準版で確認した別名と保存経路を明示的に補完する。汎用の完全なJS解析器ではない。動的キーと未知取込は下記で明示する。\n';
out+='- 同じパスの選択肢は全機種の和集合で掲載するが、実装時には機種・type・extraごとの定義一致が必要。文字列の自由入力混入経路があれば除外を優先する。\n\n';
out+='実行時に確認した機種：'+allIds.map(id=>`${id}（${machines[id].name}）`).join('、')+`。機種マスタ ${ctx.MachineMaster.list.length}件。\n\n`;
out+=`架空データによる実関数検査：全7機種×現行/旧moneyの14ケースで fixSession/fixMoney と ext.onStart を実行し、観測した葉 ${observed.size}パスが表に存在することをassertした。全UI経路を実行した証明ではない。\n\n`;
out+='## 全パス\n\n| パス | 区分 | 出どころ | 型 | 入力の種類 | 値の範囲 | 分析表での扱い | 判定 | 理由 |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |\n';
for(const r of sorted){const cat=r.p.startsWith('session.')?'台':r.p.startsWith('ev.')?'出来事':r.p.startsWith('entry.')?'簡易収支':r.p.startsWith('store.')?'店舗':'その他';out+='| '+[r.p,cat,...['origin','type','input','range','dest'].map(k=>unique([...r[k]]).join(' / ')),r.decision,unique([...r.reason]).join('；')].map(esc).join(' | ')+' |\n';}
out+='\n## 固定列と規則の食い違い\n\n';
for(const [p,why] of conflicts)out+=`- \`${p}\`：${why}。裁定まで除外。\n`;
out+='\n## 固定列の計算・非保存値\n\n';
out+='T2 は endAt/cur から状態、T23 invested(money)、T24 replayed(money)、T25–26 profit(session)、T28 follow[].amount、T29 expectedTotal(session)、T30 entry.linkedSessionId と entry.id、T31 紐付きと profit の既存規則、T32 events.length、T33–34 掲載/除外件数。E1 親session.id、E2 配列順、E19–20 件数、E21 sel/hitSel/extra/n/fields の存在。M14–17 は entryCash/entryStock/entryStockYen/entryYen。P は store.id/name/conds[].kind と条件数、条件ID/label/lend/exchPer1000。S は許可された台/出来事の葉のみ。計算結果は保存パスではないので全パス数に含めない。\n\n';
out+='## 保存・補正・移行の追跡\n\n';
for(const needle of ['function fixMoney','function fixSession','function fixStores','function fixEntries','function save(','function load(','function flushOutbox','function snapshot','function push(type','d.stores.forEach(','d.entries.forEach(','S.cur={id:uid()'])out+='- '+ix(needle)+'：'+needle+'。\n';
out+='- js/rec-store.js：保存されたsessionをコピーして保持。未知プロパティも保持し得る。入力blobを上記に固定。レコードの実体は一切読まない。\n';
out+=[...routes].sort().map(x=>'- '+esc(x)).join('\n')+'\n\n';
out+='## 旧データで選択内容が文章（ev.text）だけに残り得る出来事\n\n';
out+='基準版でも構造化引数を渡さない下記経路がある。導入以前の版・日付は現行ソースだけでは確定できず、旧形式の時期は要確認。exportStructured 導入前の別形式 logs も本文だけになり得るが、分析対象は通常JSONのevents。文章を解析して復元する処理は作らない。\n\n| type | 機種・経路 | 形式の時期 | 本文生成箇所 |\n| --- | --- | --- | --- |\n';
for(const e of legacy)out+=`| ${esc(e.type)} | ${e.f.includes('/defs/')?e.f.split('/').at(-1).replace('.js',''):e.line>=2480&&e.line<=2555?'vivy':e.type.startsWith('zenchou')?'zenchou定義を持つ機種（generic含む）':'共通（機種のボタン・定義で適用）'} | 基準版にも存在／旧版の開始時期は未確定 | ${e.origin} |\n`;
out+='\n旧版の確認範囲：hitSel は 749890a（2026-09-10、rec49）で追加。親版にも hitStart の hit/via/trig/where/zenFrom/fromPending はあり、出来事全体が文章だけだったとは扱わない。東京喰種の menu→sel.kind/key/label は aa841f8（2026-11-26）で追加。これらはローカルgit履歴のコード差分で確認した調査注記で、スクリプトは履歴取得を実行しない。これ以前の別形式全体の導入時期・対象機種は未確定。旧 hitStart/hitEnd/atStart/stage/extra/parStart/parEnd が構造化フィールドを持つかは保存データの実在フィールドだけで判定し、存在しない値を本文から復元しない。\n\n';
out+='## 要確認・拾い切れない経路\n\n';
out+='- JSON取込は未知プロパティ・任意の入れ子を保持するため、保存可能な全名称の有限列挙は不可能。未知は全型除外。\n';
out+='- 店舗編集には専用の自由メモ欄はない（storeEditの名前・地域・条件入力を確認）。store.memo/note行は取込で保持され得る未知フィールドに対する明示的な除外予約で、現行UIの保存実績を意味しない。\n';
out+='- 動的別名、戻り値、spreadの到達先は下記経路と表で照合待ち。未確定型・値域・旧形式の導入時期を推測で許可しない。\n';
out+=[...unresolved].sort().map(x=>'- '+esc(x)).join('\n')+'\n\n';
out+='### 要確認パス一覧（食い違いを含む）\n\n'+sorted.filter(r=>r.decision==='要確認').map(r=>'- `'+r.p+'`：'+unique([...r.reason]).join('；')).join('\n')+'\n';
writeFileSync(path.join(root,'docs/specs/rec-sync-fields-v01.md'),out,'utf8');
console.log(JSON.stringify({base,machines:allIds,master:ctx.MachineMaster.list.length,...counts,unresolvedRoutes:unresolved.size}));
