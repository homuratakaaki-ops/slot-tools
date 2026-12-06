// 番長番付 v0.4 テスト版。共通エンジンと r1 の保存先は変更しない。
(function(){
  'use strict';
  const r1=window.CheckerConfigs?.banchobd;
  if(!r1)return;
  const oldKey=r1.storageKey;
  const bands=[50,100,200,300,400,500,600,700,800,900];
  const scopes={usual:'通常時',opening:'設定変更・AT後'};
  const outcomes={pending:'不明・未確定',hit:'この帯でCZ当選',miss:'CZなし'};
  const czs={none:'なし',challenge:'漢磨きチャレンジ',battle:'漢磨きバトル'};
  const results={pending:'不明・未確定',success:'成功',failure:'失敗'};
  const colors={white:'白',blue:'青',yellow:'黄',green:'緑',red:'赤',rainbow:'虹'};
  const finishes={stop:'やめ時',cz:'CZ当選（ATなし・未確定）',at:'AT初当たり',return:'AT引き戻し'};
  const routes={unknown:'不明',cz:'CZ経由',direct:'直撃',ceiling:'AT間天井',other:'その他'};
  const voices={copanda:'コパンダ「キュー！」',mai:'舞衣「ゴーゴー！その調子だよ！」',misao:'操「応援するね！」',kongou:'鋼鉄「ぐわ〜っはっはっは！」'};
  const cards={shatei:'舎弟',botan:'牡丹',mai:'舞衣',rivals:'轟＆ライバル',king:'トドロキング',cheer:'チアリーダー',kongou:'鋼鉄'};
  const photos={rocky:'ろっきー',panda:'パンダ',sojiro:'宗次郎',kagami:'鏡',nio:'仁王像',machiko:'マチ子',silhouette:'シルエット'};
  const frames={blue:'青',green:'緑',red:'赤'};
  const ends={day:'昼（デフォルト）',evening:'夕方',cheer:'応援団',botan:'牡丹とサキの舎弟',maiBotan:'舞衣と牡丹',misaoShizuku:'操と雫',lightning:'稲妻'};
  const levels={1:'①',2:'②',3:'③',4:'④',5:'⑤'};
  const yesNo={yes:'あり',no:'なし',unknown:'不明'};
  const charge={shodo:'書道',robo:'ロボコン'};
  const vs={kagami:'鏡',strong:'強対決',unknown:'不明'};
  const details={end:'AT終了画面',returnCheck:'引き戻し確認',level:'伍王像',ccc:'500枚契機のCCC',gold:'初期金パネル',match:'上位ATの対決',impact:'絶拳インパクト'};
  const has=(obj,key)=>typeof key==='string'&&Object.hasOwn(obj,key);
  const validInt=n=>Number.isSafeInteger(n)&&n>=0;
  const safe=n=>validInt(n)?n:0;
  const sum=a=>a.reduce((x,y)=>x+y,0);
  const events=s=>Array.isArray(s.banEvents)?s.banEvents:[];
  const isAT=e=>e?.kind==='play'&&['at','return'].includes(e.finish);
  const pick=(tab,k,def='')=>has(tab,k)?k:def;
  const rid=()=>window.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  function validate(e){
    if(!e||typeof e.id!=='string'||!/^[a-z0-9-]{1,64}$/.test(e.id))return false;
    if(e.kind==='play')return has(finishes,e.finish)&&has(scopes,e.scope)&&
      [e.g,e.from,e.to].every(n=>n===null||validInt(n))&&
      (e.g===null||e.g>0)&&(e.from===null||e.to===null||e.to>=e.from)&&has(routes,e.route)&&has(czs,e.cz)&&
      has(results,e.czResult)&&(!e.color||has(colors,e.color))&&Array.isArray(e.points)&&
      e.points.every(p=>p&&bands.includes(p.pt)&&has(outcomes,p.result))&&
      new Set(e.points.map(p=>p.pt)).size===e.points.length&&e.points.filter(p=>p.result==='hit').length<=1&&
      (e.finish!=='cz'||e.cz!=='none')&&(!e.points.some(p=>p.result==='hit')||e.cz!=='none')&&
      (e.route!=='cz'||e.cz!=='none')&&(!['direct','ceiling'].includes(e.route)||e.cz==='none')&&(e.cz==='challenge'||!e.color)&&
      (e.finish!=='at'||e.cz==='none'||e.czResult==='success');
    if(e.kind==='card')return has(cards,e.value)&&[e.g,e.pt].every(n=>n===null||validInt(n));
    if(e.kind==='photo')return has(photos,e.value)&&(!e.frame||has(frames,e.frame));
    if(e.kind==='voice')return has(voices,e.value);
    if(!has(details,e.kind)||typeof e.atId!=='string')return false;
    if(e.kind==='end')return has(ends,e.value);
    if(e.kind==='level')return has(levels,e.level)&&has(results,e.result);
    if(e.kind==='match')return (e.round===null||(validInt(e.round)&&e.round>=1))&&has(vs,e.value);
    if(e.kind==='gold')return has(charge,e.charge)&&has(yesNo,e.initial);
    if(e.kind==='ccc')return has(yesNo,e.value);
    if(e.kind==='returnCheck')return ['no','unknown'].includes(e.value);
    return e.kind==='impact';
  }
  const inc=(obj,key)=>obj[key]=(obj[key]||0)+1;
  const pair=(a,b)=>a+'/'+b;
  const ratio=(rows,success)=>pair(rows.filter(success).length,rows.length);
  // 旧版の合計と新規履歴は別々に保管し、表示時にだけ合算。
  function projection(S){
    const V={...S,gameLog:[...(S.gameLog||[])],pointObservations:[...(S.pointObservations||[])],
      counts:{...S.counts},atEnd:{...S.atEnd},zoneVoice:{...S.zoneVoice},atRoutes:{...S.atRoutes},challengeNotes:{...S.challengeNotes}};
    for(const e of events(S)){
      if(e.kind==='play'){
        if(e.g!==null&&e.g>0)V.gameLog.push(e.g);
        if(e.cz==='challenge'){
          inc(V.counts,'czChallenge');
          V.challengeNotes[V.counts.czChallenge]={color:e.color,result:e.czResult};
        }
        if(e.cz==='battle')inc(V.counts,'czBattle');
        if(e.finish==='at'){
          inc(V.counts,'at');
          if(['cz','direct'].includes(e.route))V.atRoutes[V.counts.at]=e.route;
        }
        if(e.finish==='return')inc(V.counts,'returnAt');
        V.pointObservations.push(...e.points.map(p=>({...p,scope:e.scope})));
      }
      if(e.kind==='end'&&e.value!=='lightning')inc(V.atEnd,e.value);
      if(e.kind==='voice')inc(V.zoneVoice,e.value);
    }
    return V;
  }
  const ORIGINAL="番長番付\n\n■AT初当たり▶︎ 0/0\n■AT直撃🌈  ▶︎ 0回\n■AT引き戻し▶︎ 0/0\n\n■通常時のモード(変更/AT後以外)\n50pt▶︎   0/0 ・100pt▶︎ 0/0\n200pt▶︎ 0/0 ・300pt▶︎ 0/0\n400pt▶︎ 0/0 ・500pt▶︎ 0/0\n600pt▶︎ 0/0 ・700pt▶︎ 0/0\n800pt▶︎ 0/0 ・900pt▶︎ 0/0\n\n■設定変更/AT後\n50pt▶︎   0/0 ・100pt▶︎ 0/0\n200pt▶︎ 0/0 ・300pt▶︎ 0/0\n400pt▶︎ 0/0 ・500pt▶︎ 0/0\n600pt▶︎ 0/0 ・700pt▶︎ 0/0\n800pt▶︎ 0/0 ・900pt▶︎ 0/0\n\n■番番ゾーン終了セリフ(設定示唆のみ)\n\n🐼キュー！             ▶ 0回\n↪︎2以上\nゴーゴー！その調子▶︎ 0回\n↪︎設定5期待度up\n応援するね！            ▶︎ 0回\n↪︎4以上\nぐわ〜はっは            ▶︎ 0回\n↪︎設定6\n\n■CZ漢磨きﾁｬﾚﾝｼﾞ▶︎ 0回\n⚪️▶︎ 0/0・🔵▶︎ 0/0・🟡▶︎ 0/0\n🟢▶︎ 0/0・🔴▶︎ 0/0・🌈▶︎ 0/0\n↪︎後半3gﾚｱ役成立は成功濃厚\n\n■上位CZ漢磨きﾊﾞﾄﾙ▶︎ 0回\n\n■番長カード\n舎弟       ▶︎ 0回・牡丹  ▶︎ 0回\n舞依       ▶︎ 0回・ﾗｲﾊﾞﾙ▶︎ 0回\nﾄﾄﾞﾛｷﾝｸﾞ▶︎ 0回・ﾁｱ     ▶︎ 0回\n🌈剛鉄  ▶︎ 0回\n\n■番記者モード\nろっきー\n↪︎番番ｿﾞｰﾝ当選率up\nパンダ\n↪︎CZ当選時1/2 漢磨きﾊﾞﾄﾙ\n宗次郎\n↪︎規定ﾎﾟｲﾝﾄ450以内短縮\n鏡\n↪︎初当たりCCCｼﾞｬｯｼﾞﾒﾝﾄ\n仁王\n↪︎初当たり青V揃い\n\n■CCCｼﾞｬｯｼﾞﾒﾝﾄ突入抽選\n500枚▶︎ 0/0\n↪︎設定1約33%\n\n■伍王像 継続期待度\nﾚﾍﾞﾙ①▶︎ 0/0回・ﾚﾍﾞﾙ②▶︎ 0/0回\nﾚﾍﾞﾙ③▶︎ 0/0回・ﾚﾍﾞﾙ④▶︎ 0/0回\nﾚﾍﾞﾙ⑤▶︎ 0回\n\n■ﾋﾞｸﾄﾘｰﾁｬｰｼﾞ金ﾊﾟﾈﾙ\n書道▶︎ 0/0・ﾛﾎﾞｺﾝ▶︎ 0/0\n↪︎昇格ではなく初期ﾊﾟﾈﾙ\n\n■鏡対決選択率▶︎ 0/0\n↪︎上位AT初戦は鏡確定/設定1約40%\n■絶拳ｲﾝﾊﾟｸﾄ▶︎ 0回\n\n■AT終了画面\nデフォルト　　　　　▶︎ 0回\n夕方(偶数)                   ▶︎ 0回\n応援団(高設定)            ▶︎ 0回\n牡丹サキ舎弟(456)     ▶︎ 0回\n舞依 牡丹(設定5期待)▶︎ 0回\n操と雫(6確)                ▶︎ 0回\n\n⚡️稲妻(256pt or戻し)▶︎ 0回\n他、星空/花火(復活/ED専用)\n";
  function nanaTemplate(S){
    const V=projection(S), E=events(S);
    const of=k=>E.filter(e=>e.kind===k);
    const p=(scope,pt)=>ratio(V.pointObservations.filter(e=>e.scope===scope&&e.pt===pt),e=>e.result==='hit');
    const note=Object.values(V.challengeNotes);
    const newReturns=of('play').filter(e=>e.finish==='return').length;
    const oldReturns=S.counts?.returnAt||0;
    const stat=[
      pair(V.counts.at||0,sum(V.gameLog)),Object.values(V.atRoutes).filter(v=>v==='direct').length+'回',
      pair(newReturns+oldReturns,newReturns+oldReturns+of('returnCheck').filter(e=>e.value==='no').length),
      ...Object.keys(scopes).flatMap(k=>bands.map(pt=>p(k,pt))),
      ...Object.keys(voices).map(k=>(V.zoneVoice[k]||0)+'回'),
      (V.counts.czChallenge||0)+'回',
      ...Object.keys(colors).map(k=>ratio(note.filter(e=>e.color===k&&e.result!=='pending'),e=>e.result==='success')),
      (V.counts.czBattle||0)+'回',
      ...Object.keys(cards).map(k=>of('card').filter(e=>e.value===k).length+'回'),
      ratio(of('ccc').filter(e=>e.value!=='unknown'),e=>e.value==='yes'),
      ...['1','2','3','4'].map(k=>ratio(of('level').filter(e=>e.level===k&&e.result!=='pending'),e=>e.result==='success')+'回'),
      of('level').filter(e=>e.level==='5').length+'回',
      ...Object.keys(charge).map(k=>ratio(of('gold').filter(e=>e.charge===k&&e.initial!=='unknown'),e=>e.initial==='yes')),
      ratio(of('match').filter(e=>e.round>=2&&e.value!=='unknown'),e=>e.value==='kagami'),
      of('impact').length+'回',
      ...Object.keys(ends).filter(k=>k!=='lightning').map(k=>(V.atEnd[k]||0)+'回'),
      of('end').filter(e=>e.value==='lightning').length+'回'
    ];
    let i=0;
    return ORIGINAL.replace(/0\/0回|0\/0|0回/g,()=>stat[i++]);
  }
  const el=id=>document.getElementById(id);
  const value=id=>el(id)?.value||'';
  const opts=(map,val)=>Object.entries(map).map(([k,v])=>'<option value="'+k+'"'+(k===String(val)?' selected':'')+'>'+v+'</option>').join('');
  const sel=(id,label,map,val)=>'<label for="'+id+'">'+label+'<select id="'+id+'">'+opts(map,val)+'</select></label>';
  const num=(id,label,val)=>'<label for="'+id+'">'+label+'<input id="'+id+'" type="number" inputmode="numeric" min="0" step="1" value="'+(validInt(val)?val:'')+'" placeholder="不明"></label>';
  const button=(label,action,data='')=>'<button type="button" class="hd-btn" data-action="'+action+'" '+data+'>'+label+'</button>';
  const uiButton=(label,cmd,data='')=>'<button type="button" class="hd-btn" data-b4="'+cmd+'" '+data+'>'+label+'</button>';
  const err=text=>{if(el('b4-error'))el('b4-error').textContent=text;return false;};
  const msg='<p id="b4-error" class="hint hot" role="alert" data-fold="no"></p>';
  function numeric(id){
    const input=el(id);
    if(!input||input.validity?.badInput)return undefined;
    if(input.value==='')return null;
    const n=Number(input.value);
    return validInt(n)?n:undefined;
  }
  const css=`<style>
  .b4 .hd-btn,.b4 select,.b4 input{min-height:44px;max-width:100%;font:inherit}
  .b4{font-size:14px}.b4 .hd-btn{white-space:normal}.b4 .hd-btn[aria-pressed=true]{border-color:var(--pink);color:var(--pink)}
  .b4-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.b4-grid label{min-width:0;display:grid;gap:4px;font-size:12px}
  .b4 select,.b4 input{width:100%;min-width:0;background:var(--panel2);color:var(--txt);border:1px solid var(--line);border-radius:8px;padding:5px}
  .b4-row{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}.b4-box{border:1px solid var(--line);padding:10px;border-radius:10px;margin:8px 0}
  .b4 summary{min-height:44px;padding:11px 0;font-weight:700;color:var(--cyan)}.b4 .hint{font-size:12px}.b4 [hidden]{display:none!important}
  .b4-copy{width:100%;min-height:72px;background:var(--panel2);color:var(--txt);padding:8px}
  </style>`;
  let pane='record', editing=null, detailFor=null, detailKind='end';
  const playDefaults={finish:'',g:null,from:null,to:null,scope:'usual',route:'unknown',cz:'none',czResult:'pending',color:'',points:[]};
  function pointRow(pt,result=''){
    return sel('b4-pt-'+pt,pt+'pt',{'':'記録しない',...outcomes},result);
  }
  function playForm(old,scope='usual'){
    const e=old||{...playDefaults,scope};
    return '<div class="b4-box"><div class="sec-h">'+(old?'通常時の記録を訂正':'当選・やめ時をまとめて記録')+'</div>'+
      '<div class="b4-row">'+uiButton('当選したとき','entry','data-finish="cz"')+uiButton('やめるとき','entry','data-finish="stop"')+'</div>'+
      '<div class="b4-grid">'+sel('b4-finish','結果',{'':'選択してください',...finishes},e.finish)+num('b4-g','この区間の通常G',e.g)+
      '<div data-b4-at>'+sel('b4-route','ATの契機',routes,e.route)+'</div>'+
      '<div data-b4-cz>'+sel('b4-cz','CZの種類',czs,e.cz)+'</div>'+
      '<div data-b4-color>'+sel('b4-czcolor','漢磨きチャレンジの後半開始色',{'':'不明',...colors},e.color)+'</div>'+
      '<div data-b4-czresult>'+sel('b4-czresult','CZの結果',results,e.czResult)+'</div></div>'+
      '<details'+(e.points.length?' open':'')+'><summary>押忍ptの通過・当選</summary>'+
      '<p class="hint" data-fold="no">300ptなど実際に通過を確認した帯は、前兆がなくても分母に1回。見ていない帯は「記録しない」、通過したが結果不明なら「不明・未確定」。当選帯は自分で確認して選びます。</p>'+
      '<div class="b4-grid">'+sel('b4-scope','区分',scopes,e.scope)+num('b4-from','観測開始pt',e.from)+num('b4-to','観測終了／当選時pt',e.to)+'</div>'+
      uiButton('通過候補を表示','points')+'<div id="b4-points" class="b4-grid">'+bands.map(pt=>pointRow(pt,e.points.find(p=>p.pt===pt)?.result)).join('')+'</div></details>'+
      '<div class="b4-row">'+button(old?'訂正を保存':'まとめて登録','b4Play')+(old?uiButton('戻る','b4Cancel'):'')+'</div></div>';
  }
  function syncPlay(){
    if(!el('b4-finish'))return;
    const f=value('b4-finish'), c=value('b4-cz');
    document.querySelectorAll('[data-b4-at]').forEach(x=>{x.hidden=f!=='at';});
    document.querySelectorAll('[data-b4-czresult]').forEach(x=>{x.hidden=c==='none'||f==='at';});
    document.querySelectorAll('[data-b4-color]').forEach(x=>{x.hidden=c!=='challenge';});
  }
  function gatherPlay(id){
    const g=numeric('b4-g'),from=numeric('b4-from'),to=numeric('b4-to');
    if(g===0||g===undefined)return err('通常Gは1以上の整数、分からない場合は空欄にしてください。');
    if([from,to].includes(undefined))return err('ptは空欄または0以上の整数で入力してください。');
    if(from!==null&&to!==null&&to<from)return err('終了ptは開始pt以上にしてください。リセットをまたぐ場合は別々に記録してください。');
    const finish=value('b4-finish'),cz=value('b4-cz'),route=finish==='at'?value('b4-route'):'unknown';
    const points=bands.flatMap(pt=>{const result=value('b4-pt-'+pt);return has(outcomes,result)?[{pt,result}]:[];});
    if(!has(finishes,finish))return err('結果を選んでください。');
    if(['direct','ceiling'].includes(route)&&cz!=='none')return err('直撃・天井と別に確認したCZは、別の記録として登録してください。');
    if(points.filter(x=>x.result==='hit').length>1)return err('1回のCZで当たりにできるpt帯は1つです。');
    if((points.some(x=>x.result==='hit')||route==='cz'||finish==='cz')&&cz==='none')return err('当選したCZの種類を選んでください。');
    if(finish==='cz'&&value('b4-czresult')==='success')return err('ATまで確認できた場合は、結果を「AT初当たり」に変えてください。');
    if(finish==='stop'&&g===null&&!points.length&&cz==='none')return err('通常Gまたは確認した内容を入力してください。');
    const e={id,kind:'play',finish,g,from,to,scope:value('b4-scope'),route,cz,color:cz==='challenge'?value('b4-czcolor'):'',
      czResult:cz==='none'?'pending':finish==='at'?'success':value('b4-czresult'),points};
    if(!validate(e))return err('記録内容を見直してください。');
    return e;
  }
  function recentAT(S){return events(S).filter(isAT).at(-1);}
  function describe(e){
    if(e.kind==='play')return finishes[e.finish]+(e.g===null?'':' ／ '+e.g+'G')+(e.finish==='at'?' ／ '+routes[e.route]:'')+
      (e.cz==='none'?'':' ／ '+czs[e.cz]+' '+(colors[e.color]||'')+' '+results[e.czResult])+
      (e.points.length?' ／ '+scopes[e.scope]+'：'+e.points.map(p=>p.pt+'pt '+outcomes[p.result]).join('、'):'');
    if(e.kind==='card')return '番長カード：'+cards[e.value]+(e.g===null?'':' ／ '+e.g+'G')+(e.pt===null?'':' ／ '+e.pt+'pt');
    if(e.kind==='photo')return '番記者写真：'+photos[e.value]+' ／ '+(frames[e.frame]||'色不明');
    if(e.kind==='voice')return voices[e.value];
    if(e.kind==='end')return details.end+'：'+ends[e.value];
    if(e.kind==='returnCheck')return details.returnCheck+'：'+(e.value==='no'?'70Gまで見届けてなし':'未確認');
    if(e.kind==='level')return details.level+'：'+levels[e.level]+' ／ '+results[e.result];
    if(e.kind==='ccc')return details.ccc+'：'+yesNo[e.value];
    if(e.kind==='gold')return details.gold+'：'+charge[e.charge]+' ／ '+yesNo[e.initial];
    if(e.kind==='match')return details.match+'：'+(e.round===null?'何戦目か不明':e.round+'戦目')+' ／ '+vs[e.value];
    return details.impact;
  }
  function detailForm(parent,e,k){
    const kind=e?.kind||k;
    let body='';
    if(kind==='end')body=sel('b4-end','終了画面',ends,e?.value)+
      '<p class="hint" data-fold="no">稲妻：250pt以内または引き戻し。星空・花火はこの欄では記録しません。</p>';
    if(kind==='returnCheck')body=sel('b4-check','結果',{unknown:'未確認・途中やめ',no:'70Gまで見届けて引き戻しなし'},e?.value);
    if(kind==='level')body=sel('b4-level','後半開始時レベル',levels,e?.level)+sel('b4-levelres','結果',results,e?.result);
    if(kind==='ccc')body='<p class="hint" data-fold="no">500枚の契機で伍王像を突破した回だけ。別契機か分からない場合は集計しません。</p>'+
      sel('b4-ccc','その後のCCC突入',yesNo,e?.value||'unknown');
    if(kind==='gold')body=sel('b4-charge','競技',charge,e?.charge)+sel('b4-gold','開始時に金パネル',yesNo,e?.initial||'unknown')+
      '<p class="hint" data-fold="no">昇格後ではなく初期パネル。見逃した場合は「不明」。</p>';
    if(kind==='match')body=num('b4-round','上位ATの何戦目',e?.round)+sel('b4-vs','相手',vs,e?.value||'unknown');
    if(kind==='impact')body='<p class="hint" data-fold="no">絶拳インパクトの発生を1回記録します。</p>';
    return '<div class="b4-box"><div class="sec-h">AT詳細'+(e?'の訂正':'')+'</div>'+
      (e?'<p>'+details[kind]+'</p>':sel('b4-kind','記録する項目',details,kind))+
      '<div class="b4-grid" id="b4-detailfields">'+body+'</div><div class="b4-row">'+
      button(e?'訂正を保存':'詳細を記録','b4Detail','data-id="'+parent+'" data-kind="'+kind+'"')+uiButton('戻る','b4Cancel')+'</div></div>';
  }
  const eventCandidate=(list,e)=>list.some(x=>x.id===e.id)?
    list.map(x=>x.id===e.id?e:x):list.concat(e);
  function saveEvent(S,e){
    if(!validate(e))return err('記録内容を見直してください。');
    S.banEvents=eventCandidate(events(S),e);
  }
  function returnConflict(list){
    const no=new Set(list.filter(e=>e.kind==='returnCheck'&&e.value==='no').map(e=>e.atId));
    let previous=null;
    for(const e of list){
      if(!isAT(e))continue;
      if(e.finish==='return'&&previous&&no.has(previous.id))return true;
      previous=e;
    }
    return false;
  }
  function saveATCandidate(S,list){
    if(returnConflict(list))return err('「引き戻しなし」のATの次に引き戻しがあるため保存できません。記録・訂正から確認してください。');
    S.banEvents=list;
    return true;
  }
  function history(S){
    const main=events(S).filter(e=>!e.atId);
    const sections=[{at:null,list:[]}];
    for(const e of main){
      if(isAT(e))sections.push({at:e,list:[]});
      sections.at(-1).list.push(e);
    }
    const item=e=>'<div class="b4-box"><p>'+describe(e)+'</p>'+
      '<div class="b4-row">'+uiButton('訂正','b4Edit','data-id="'+e.id+'"')+button('削除','b4Delete','data-id="'+e.id+'"')+'</div></div>';
    return '<div class="sec-h">ATごとの記録</div>'+sections.map(({at,list},i)=>{
      if(!list.length)return '';
      const extras=at?events(S).filter(e=>e.atId===at.id):[];
      return '<details class="b4-box"'+(i===sections.length-1?' open':'')+'><summary>'+(at?'AT '+i+'回目'+(at.finish==='return'?'（引き戻し）':''):'AT当選前')+'</summary>'+
        list.map(item).join('')+(at?extras.map(item).join('')+uiButton('このATに詳細を追加','b4OpenDetail','data-id="'+at.id+'"'):'')+'</details>';
    }).reverse().join('')+(!main.length?'<p class="hint">まだ新規の記録はありません。</p>':'');
  }
  function legacyUI(S){
    const groups=[['counts','初当たり等'],['atEnd','AT終了画面'],['zoneVoice','ボイス']];
    const counts=groups.map(([k,label])=>label+' '+sum(Object.keys(r1.defaults[k]).map(id=>safe(S[k]?.[id])))+'件');
    const legacy=S.banImported;
    if(legacy){
      return '<details class="b4-box"><summary>旧版の記録（r1）</summary><p class="hint" data-fold="no">通常G '+sum(S.gameLog||[])+'G ／ '+counts.join(' ／ ')+' ／ pt帯 '+(S.pointObservations||[]).length+
        '件。時系列不明のため、新しいAT別履歴には混ぜません。既存の集計には反映しています。旧版に未記録の引き戻し失敗・詳細は補いません。</p>'+
        (legacy.warning?'<p class="hint hot" data-fold="no">旧版の一部は読み取れず集計していません。r1の原本は変更していません。</p>':'')+'</details>';
    }
    return '<div class="b4-box"><p class="hint" data-fold="no">以前のテスト版r1の記録を、この端末・ブラウザからコピーできます。元の記録は変更しません。</p>'+button('r1の記録を読み込む','b4Import')+'</div>';
  }
  function input({S}){
    const e=events(S).find(x=>x.id===editing), at=recentAT(S), V=projection(S);
    const detail=events(S).find(x=>x.id===detailFor&&isAT(x));
    const stats='<details class="b4-box"><summary>押忍ptの集計を確認</summary>'+
      '<p class="hint" data-fold="no">CZ当選／通過。前兆がなくても、見届けた通過は分母に入ります。</p>'+Object.entries(scopes).map(([key,label])=>
      '<p class="hint" data-fold="no">'+label+'：'+bands.map(pt=>pt+'pt '+ratio(V.pointObservations.filter(x=>x.scope===key&&x.pt===pt),x=>x.result==='hit')).join(' ／ ')+'</p>').join('')+'</details>';
    const latestPlay=events(S).filter(e=>e.kind==='play').at(-1);
    const currentLink=at?uiButton('AT終了画面を記録','b4OpenDetail','data-id="'+at.id+'" data-kind="end"')+
      uiButton('AT中・引き戻しの詳細','b4OpenDetail','data-id="'+at.id+'"'):'';
    return css+'<div class="b4"><section class="sec"><div class="sec-h">実戦記録 <span class="sub">v0.4 検収用</span></div>'+
      '<p class="hint" data-fold="no">通常G '+sum(V.gameLog)+'G ／ AT初当たり '+(V.counts.at||0)+'回 ／ 引き戻し '+(V.counts.returnAt||0)+'回 ／ チャレンジ '+(V.counts.czChallenge||0)+'回 ／ バトル '+(V.counts.czBattle||0)+'回</p>'+
      '<div class="b4-row">'+uiButton('入力','b4Pane','data-pane="record" aria-pressed="'+(pane==='record')+'"')+
      uiButton('記録・訂正','b4Pane','data-pane="history" aria-pressed="'+(pane==='history')+'"')+'</div>'+msg+
      (detail?detailForm(detail.id,e?.atId===detail.id?e:null,detailKind):e?.kind==='play'?playForm(e):
        pane==='history'?history(S):playForm(null,isAT(latestPlay)?'opening':'usual')+'<div class="b4-row">'+currentLink+'</div>'+stats)+
      legacyUI(S)+'</section></div>';
  }
  function suggest({S}){
    const E=events(S);
    return css+'<div class="b4">'+msg+
      '<section class="sec"><div class="sec-h">番長カード（末尾50G）</div><p class="hint" data-fold="no">絵柄を1回タップで記録します。G数・ptは任意。</p>'+
      '<div class="b4-grid">'+num('b4-cardg','出現G',null)+num('b4-cardpt','押忍pt',null)+'</div><div class="b4-grid">'+
      Object.entries(cards).map(([k,label])=>button(label+' '+E.filter(r=>r.kind==='card'&&r.value===k).length+'回','b4Quick','data-kind="card" data-value="'+k+'"')).join('')+'</div></section>'+
      '<section class="sec"><div class="sec-h">番記者写真（末尾50G）</div><div class="b4-grid">'+
      sel('b4-photo','絵柄',{'':'選択してください',...photos},'')+
      sel('b4-frame','枠色',{'':'色不明',...frames},'')+'</div>'+
      button('番記者写真を記録','b4Quick','data-kind="photo"')+'</section>'+
      '<section class="sec"><div class="sec-h">番番ゾーン終了ボイス</div><div class="b4-grid">'+
      Object.entries(voices).map(([k,label])=>button(label+' '+(projection(S).zoneVoice[k]||0)+'回','b4Quick','data-kind="voice" data-value="'+k+'"')).join('')+
      '</div><p class="hint" data-fold="no">終了画面は入力の「AT終了画面を記録」から。</p></section></div>';
  }
  function legacySource(){
    try{
      const raw=window.localStorage.getItem(oldKey);
      if(!raw)return null;
      const data=JSON.parse(raw);
      if(!data||typeof data!=='object'||Array.isArray(data))return false;
      return data;
    }catch{return false;}
  }
  function copyLegacy(S,old){
    const source={};
    for(const k of Object.keys(r1.defaults))if(Object.hasOwn(old,k))source[k]=old[k];
    const normalized=r1.normalizeState({...structuredClone(r1.defaults),...structuredClone(source)});
    let warning=Object.keys(old).some(k=>!Object.hasOwn(r1.defaults,k));
    const own=Object.hasOwn;
    for(const k of Object.keys(r1.defaults)){
      if(!own(source,k))continue;
      const known=r1.defaults[k];
      if(known&&!Array.isArray(known)&&typeof known==='object'&&source[k]&&typeof source[k]==='object'&&
         ['counts','atEnd','zoneVoice'].includes(k)){
        if(Object.keys(source[k]).some(sub=>!own(known,sub)||normalized[k][sub]!==source[k][sub]))warning=true;
      }else if(JSON.stringify(source[k])!==JSON.stringify(normalized[k]))warning=true;
      S[k]=normalized[k];
    }
    S.banImported={warning};
  }
  const actions={
    b4Pane(_,{pane:p}){pane=p==='history'?'history':'record';editing=null;detailFor=null;return '表示を切替';},
    b4Cancel(){editing=null;detailFor=null;return '訂正を中止';},
    b4Play({S}){
      const id=editing||rid(), list=events(S), old=list.find(e=>e.id===id), e=gatherPlay(id);
      if(!e)return false;
      if(old&&isAT(old)&&!isAT(e)&&list.some(x=>x.atId===id))return err('先にこのATの詳細を削除してください。');
      if(sum(projection(S).gameLog)-(old?.g||0)+(e.g||0)>Number.MAX_SAFE_INTEGER)return err('通常Gの合計が上限を超えます。');
      if(!saveATCandidate(S,eventCandidate(list,e)))return false;
      editing=null; detailFor=null; pane=old?'history':'record';
      return old?'記録を訂正しました':'まとめて記録しました';
    },
    b4OpenDetail({S},{id,kind}){
      if(!events(S).some(e=>e.id===id&&isAT(e)))return false;
      const existing=has(details,kind)&&events(S).find(e=>e.atId===id&&e.kind===kind&&['end','returnCheck','ccc'].includes(kind));
      editing=existing?.id||null;detailFor=id; detailKind=pick(details,kind,'end');return 'AT詳細を表示';
    },
    b4Edit({S},{id}){
      const e=events(S).find(x=>x.id===id);
      if(!e)return false;
      editing=id;
      if(e.kind==='play'){detailFor=null;return '当選・やめ時の記録を訂正';}
      if(e.atId){detailFor=e.atId;detailKind=e.kind;return 'AT詳細を訂正';}
      if(e.kind==='card'||e.kind==='photo'||e.kind==='voice')return '示唆の訂正を表示';
      return false;
    },
    b4Delete({S},{id}){
      const e=events(S).find(x=>x.id===id);
      if(!e)return false;
      if(events(S).some(x=>x.atId===id))return err('先にこのATの詳細を削除してください。');
      if(!saveATCandidate(S,events(S).filter(x=>x.id!==id)))return false;
      editing=null;detailFor=null;return '記録を削除しました';
    },
    b4Detail({S},{id:atId,kind}){
      if(!events(S).some(e=>e.id===atId&&isAT(e))||!has(details,kind))return false;
      const e={id:editing||rid(),kind,atId};
      if(kind==='end')e.value=value('b4-end');
      if(kind==='returnCheck')e.value=value('b4-check');
      if(kind==='level'){e.level=value('b4-level');e.result=value('b4-levelres');}
      if(kind==='ccc')e.value=value('b4-ccc');
      if(kind==='gold'){e.charge=value('b4-charge');e.initial=value('b4-gold');}
      if(kind==='match')e.round=numeric('b4-round'),e.value=value('b4-vs');
      if(['end','returnCheck','ccc'].includes(kind)&&events(S).some(x=>x.kind===kind&&x.atId===atId&&x.id!==e.id))return err('このATには登録済みです。記録から訂正してください。');
      if(kind==='match'&&e.round!==null&&events(S).some(x=>x.kind===kind&&x.atId===atId&&x.round===e.round&&x.id!==e.id))return err('この対決は登録済みです。記録から訂正してください。');
      if(!validate(e))return err('入力を見直してください。上位ATの戦数は1以上または空欄です。');
      if(kind==='returnCheck'){
        if(!saveATCandidate(S,eventCandidate(events(S),e)))return false;
      }else saveEvent(S,e);
      editing=null; detailFor=null; pane='history';return 'AT詳細を記録しました';
    },
    b4Quick({S},{kind,value:v}){
      const e={id:rid(),kind,value:v};
      if(kind==='card'){e.g=numeric('b4-cardg');e.pt=numeric('b4-cardpt');}
      if(kind==='photo'){e.value=value('b4-photo');e.frame=value('b4-frame');}
      if(!validate(e))return err('絵柄またはG数・ptの入力を見直してください。');
      saveEvent(S,e);
      return ({photo:'番記者写真',card:'カード',voice:'ボイス'})[kind]+'を記録しました';
    },
    b4EditHint({S},{id,kind,value:v}){
      const old=events(S).find(x=>x.id===id&&x.kind===kind);
      if(!old)return false;
      const e={...old,value:v||value('b4-hint-value')};
      if(kind==='card'){e.g=numeric('b4-hint-g');e.pt=numeric('b4-hint-pt');}
      if(kind==='photo')e.frame=value('b4-hint-frame');
      if(!validate(e))return err('入力を見直してください。');
      saveEvent(S,e);editing=null;return '示唆を訂正しました';
    },
    b4Import({S}){
      if(S.banImported)return false;
      const old=legacySource();
      if(old===null)return err('この端末・ブラウザにはr1の記録がありません。');
      if(old===false)return err('r1の記録を読み取れません。元の記録は変更していません。');
      copyLegacy(S,old);return 'r1の記録を読み込みました';
    }
  };
  function hintForm(e){
    const variants={card:cards,photo:photos,voice:voices};
    return '<div class="b4-box"><div class="sec-h">示唆の記録を訂正</div><div class="b4-grid">'+
      sel('b4-hint-value','絵柄／ボイス',variants[e.kind],e.value)+
      (e.kind==='card'?num('b4-hint-g','出現G',e.g)+num('b4-hint-pt','押忍pt',e.pt):'')+
      (e.kind==='photo'?sel('b4-hint-frame','枠色',{'':'不明',...frames},e.frame):'')+'</div><div class="b4-row">'+
      button('訂正を保存','b4EditHint','data-id="'+e.id+'" data-kind="'+e.kind+'"')+uiButton('戻る','b4Cancel')+'</div></div>';
  }
  document.addEventListener('click',ev=>{
    const b=ev.target.closest?.('[data-b4]');
    if(!b)return;
    if(b.dataset.b4==='entry'){
      el('b4-finish').value=b.dataset.finish;
      el('b4-cz').value='none';
      syncPlay();
    }
    if(b.dataset.b4==='points'){
      const from=numeric('b4-from'), to=numeric('b4-to');
      if(from===null||to===null||from===undefined||to===undefined||to<from)return err('候補を出すには観測開始ptと観測終了ptを入力してください。');
      for(const pt of bands){
        const f=el('b4-pt-'+pt);
        if(from<pt&&pt<=to&&f&&f.value==='')f.value='pending';
      }
      err('');
    }
    if(['b4Pane','b4Cancel','b4OpenDetail','b4Edit'].includes(b.dataset.b4)){
      const app=window.__checkerApp;
      if(app&&actions[b.dataset.b4]({S:app.getState()},b.dataset)!==false)app.renderAll();
    }
    if(b.dataset.b4==='compact'){
      const t=el('b4-compact-output'); t.select();
      if(navigator.clipboard?.writeText)navigator.clipboard.writeText(t.value).catch(()=>document.execCommand('copy'));
      else document.execCommand('copy');
    }
  });
  document.addEventListener('change',ev=>{
    if(['b4-finish','b4-cz'].includes(ev.target.id))syncPlay();
    if(ev.target.id==='b4-kind'&&has(details,ev.target.value)){
      actions.b4OpenDetail({S:window.__checkerApp.getState()},{id:detailFor,kind:ev.target.value});
      window.__checkerApp.renderAll();
    }
  });
  const wrapCard=Object.fromEntries(Object.entries(r1.card).map(([k,v])=>[k,typeof v!=='function'?v:
      (ctx,...args)=>v({...ctx,S:projection(ctx.S)},...args)]));
  function newInput(ctx){
    const target=events(ctx.S).find(x=>x.id===editing);
    let page=input(ctx);
    if(target&&['card','photo','voice'].includes(target.kind)){
      const a=page.indexOf(msg)+msg.length;
      page=page.slice(0,a)+hintForm(target)+page.slice(a);
    }
    return page.replace('<div data-b4-at>','<div data-b4-at hidden>').replace('<div data-b4-czresult>','<div data-b4-czresult hidden>').replace('<div data-b4-color>','<div data-b4-color hidden>');
  }
  let lastFinish;
  new MutationObserver(()=>{
    const now=el('b4-finish');
    if(now!==lastFinish){lastFinish=now;syncPlay();}
  }).observe(el('main'),{childList:true,subtree:true});
  function refPage(){
    return r1.pages({},null)[2]()+`<section class="sec b4"><div class="sec-h">実戦記録の分母</div>
    <p class="hint" data-fold="no">AT初当たりの分母は記録した通常G。引き戻しは成功確認か70G完走でなしを確認した回のみ。稲妻の終了画面は250pt以内または引き戻し。</p>
    <p class="hint" data-fold="no">伍王像は後半開始時のレベルで、①〜④は成否確認分のみ、⑤は回数。500枚CCCはその契機で伍王像を突破し突入の有無を確認した回。金パネルは書道・ロボコン別の初期パネル。鏡は上位AT2戦目以降で対戦相手確認分のみ。絶拳は発生回数。</p>
    <p class="hint ban-links"><a href="https://1geki.jp/slot/l_banchobd/91/" target="_blank" rel="noopener">一撃：上位AT</a></p></section>`;
  }
  window.CheckerConfigs.banchobd={
    ...r1,nanaCollab:true,storageKey:'banchobd-checker-v4-review',
    defaults:{...r1.defaults,banEvents:[],banImported:null},
    normalizeState(S){
      r1.normalizeState(S);
      const seen=new Set();
      const clean=events(S).filter(e=>{if(!validate(e)||seen.has(e.id))return false;seen.add(e.id);return true;});
      const ats=new Set(clean.filter(isAT).map(e=>e.id));
      S.banEvents=clean.filter(e=>!e.atId||ats.has(e.atId));
      return S;
    },
    actions,pages:(ctx,card)=>[()=>newInput(ctx),()=>suggest(ctx),refPage,()=>css+card()+
      '<section class="sec b4"><details><summary>コンパクト出力（従来形式）</summary><textarea class="b4-copy" id="b4-compact-output" readonly>'+
      r1.template({...ctx,S:projection(ctx.S)})+'</textarea>'+uiButton('コンパクト出力をコピー','compact')+'</details></section>'],
    template:({S})=>nanaTemplate(S),compactTemplate:ctx=>r1.template({...ctx,S:projection(ctx.S)}),card:wrapCard
  };
})();
