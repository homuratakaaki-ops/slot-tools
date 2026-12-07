'use strict';
(function(root){
  const opts=(pairs)=>pairs.map(([k,l,h])=>({k,l,...(h?{h}:{})}));
  const stages=opts([['park','公園'],['dagashi','駄菓子屋'],['other','その他']]);
  const voices=opts([
    ['todorokiDefault','鍛錬あるのみ！（轟）','デフォルト'],['todorokiNear','よっしゃあ！（轟）','200pt以内に期待（弱）'],
    ['botan','そろそろ始まるかなぁ？（牡丹）','200pt以内に期待（強）'],['soujiro','チャンスよろしく！（宗次郎）','200pt以内濃厚'],
    ['shatei','鍛えるっす〜（舎弟）','次回ATの青V揃いに期待'],['kaoru','仕上がってきたな！（薫）','前兆濃厚（ガセ含む）'],
    ['machiko','轟く〜ん！（マチ子）','CZ本前兆濃厚'],['panda','ぐお〜！（パンダ）','漢磨きバトル本前兆濃厚'],
    ['copanda','キュー！（コパンダ）','バトル本前兆＋設定2以上濃厚'],['mai','ゴーゴー！その調子だよ！（舞衣）','設定5に期待'],
    ['misao','応援するね！（操）','CZ本前兆＋設定4以上濃厚'],['kongou','ぐわ〜っはっはっは！（鋼鉄）','CZ本前兆＋設定6濃厚'],['unknown','不明・その他']]);
  const screens=opts([['day','昼','基本の画面'],['evening','夕方','偶数設定に期待'],['cheer','応援団','高設定に期待'],['botan','牡丹とサキの舎弟','設定4以上濃厚'],['maiBotan','舞衣と牡丹','設定5に期待'],['misaoShizuku','操と雫','設定6濃厚'],['lightning','稲妻','残り250pt以内・引き戻しの示唆'],['stars','星空','復活に期待できる画面'],['fireworks','花火','エンディング時の画面'],['unknown','未確認','終了後に同じ記録へ追記できます']]);
  const reporter=opts([['rocky','ろっきー'],['nio','仁王'],['soujiro','宗次郎'],['panda','パンダ'],['kagami','鏡'],['silhouette','シルエット'],['unknown','不明']]);
  const pointCards=opts([['rock100','岩運び（100pt以内）'],['rabbit200','兎跳び（200pt以内）'],['cliff300','崖腹筋（300pt以内）'],['togoA','轟子園（100・200・400）'],['togoB','轟子園（200・400・600）'],['no900','天井否定（900pt否定）'],['unknown','不明']]);
  const settingCards=opts([['shatei','舎弟'],['botan','牡丹'],['mai','舞衣'],['rival','轟＆ライバル'],['todoroking','トドロキング'],['cheer','チアリーダー'],['kongou','鋼鉄'],['unknown','不明']]);
  const duels={soccer:['サッカー','ノリオ','マダラ'],curling:['カーリング','サキ','チャッピー'],shodo:['書道','チャッピー','ノリオ'],robocon:['ロボコン','マダラ','巌'],basket:['バスケ','巌','サキ']};
  const group=(key,label,options,required=false)=>({key,label,options,required});
  const keys=(sel,groups)=>Object.fromEntries(groups.map(g=>[g.key,sel['_key_'+g.key]??sel[g.key]??null]));
  const numOK=v=>Number.isSafeInteger(v)&&v>=0;
  const pads=new WeakMap();
  function pad(a,i,label){if(pads.has(i))return i;const before=i.readOnly,fn=()=>a.askNum(label,a.int(i.value),v=>{i.value=v??'';i.dispatchEvent(new Event('input',{bubbles:true}))});i.readOnly=true;i.addEventListener('click',fn);pads.set(i,()=>{i.readOnly=before;i.removeEventListener('click',fn);pads.delete(i)});return i}
  function number(a,b,key,label,value=null){b.append(a.mk('div','lbl',label));const i=pad(a,a.numInput(value),label);i.dataset.field=key;b.append(i);return i}
  function record(a,extra,sel,change,fields={},text){a.mark();if(change)change(a.S.cur);a.push('extra',text||extra+'　'+Object.values(sel).filter(v=>v!=null).join('／'),{extra,sel,...fields});a.closeSheet()}
  function choices(a,title,groups,done,initial){a.groupSheet(title,groups,sel=>done(keys(sel,groups),sel),{initial,instant:false})}
  function zone(a){const c=a.S.cur;if(!c.bZone){record(a,'番番ゾーン開始',{},s=>s.bZone={atG:s.lcdG,pt:s.bPt,at:new Date().toISOString()}, {},'番番ゾーン 開始');return}
    let pt,memo;const start={...c.bZone},gs=[group('voice','終了ボイス',voices)];
    a.groupSheet('番番ゾーン 終了',gs,sel=>{const end=a.int(pt.value);if(!numOK(end)){a.toast('終了時のポイントを入れてください');return}const voice=keys(sel,gs).voice;
      record(a,'番番ゾーン終了',{voice},s=>{s.bPt=end;s.bZone=null},{startPt:start.pt,startAtG:start.atG,endPt:end,note:memo.value.trim()||null},'番番ゾーン 終了　'+(start.pt??'—')+'→'+end+'（'+(start.pt==null?'—':(end-start.pt>=0?'+':'')+(end-start.pt))+'）'+(sel.voice||''));
    },{before:b=>pt=number(a,b,'endPt','終了時のポイント（液晶の表示）'),after:b=>memo=a.memoInput(b)});
  }
  function kitei(a){const c=a.S.cur,fail=()=>record(a,'前兆失敗',{from:c.bZen},s=>s.bZen=null);
    if(c.bZen==='stage'){fail();return}
    if(c.bZen==='reached'){a.sheet('前兆ステージ',b=>b.append(a.optRow(['前兆ステージへ','発展せず'],it=>it==='発展せず'?fail():record(a,'前兆ステージ',{},s=>s.bZen='stage'))));return}
    const gs=[group('kitei','規定ポイント',opts([...['50','100','200','300','400','500','600','700','800','900'].map(v=>[v,v]),['unknown','未確認']]),true)];
    a.groupSheet('規定到達',gs,sel=>record(a,'規定到達',keys(sel,gs),s=>s.bZen='reached',{},'規定到達　'+sel.kitei),{initial:{kitei:'未確認'},instant:false,after:b=>{const go=a.mk('button','sub','前兆ステージから記録');go.onclick=()=>record(a,'前兆ステージ',{kitei:'unknown'},s=>s.bZen='stage',{},'前兆ステージ（規定ポイント 未確認）');b.append(go)}});
  }
  function hint(a){a.sheet('示唆',b=>b.append(a.optRow(['番記者モード','設定示唆','規定ポイント','ステージ'],it=>{
    if(it==='番記者モード'){const gs=[group('mode','種類',reporter,true),group('color','枠の色',['青','緑','赤']),group('machiko','マチ子',['あり','なし'])];choices(a,it,gs,(sel,display)=>record(a,'番記者',sel,null,{},'番記者　'+[display.mode,display.color,display.machiko].filter(Boolean).join('／')))}
    else if(it==='ステージ')choices(a,it,[group('stage','ステージ',stages,true)],(sel,display)=>record(a,'ステージ',{...sel,kind:'move'},c=>c.stage=display.stage,{},'ステージ　'+display.stage));
    else {const gs=[group('card','番長カード',it==='設定示唆'?settingCards:pointCards,true)];a.groupSheet(it,gs,sel=>record(a,'番長カード',keys(sel,gs),null,{},'番長カード　'+sel.card),{before:it==='設定示唆'?b=>b.append(a.mk('div','hint','示唆内容は調査中')):undefined})}
  })))}
  function duel(a){const gs=[group('event','種目',opts(Object.entries(duels).map(([k,v])=>[k,v[0]])),true),group('grade','相手の区分',opts([['normal','通常'],['strong','強'],...(a.S.cur.bUpper?[['kagami','鏡']]:[])]),true),group('result','勝敗',['勝利','敗北'],true)];choices(a,'対決',gs,(sel,display)=>{sel.opponent=sel.grade==='kagami'?'鏡':duels[sel.event][sel.grade==='strong'?2:1];record(a,'対決',sel,null,{},'対決　'+display.event+'／'+display.grade+'／'+sel.opponent+'／'+sel.result)})}
  function charge(a){const events=a.S.cur.events,start=events.findLastIndex(e=>e.type==='hitStart'),last=events.slice(start+1).findLast(e=>e.extra==='対決'),gold=last?.sel.result==='勝利'&&['shodo','robocon'].includes(last.sel.event);let add,total;
    const gs=[group('kind','種類',['ビクトリーチャージ','ライバルボーナス','その他'],true),...(gold?[group('gold','初期金パネル',['あり','なし','未確認'])]:[])];
    a.groupSheet('チャージ結果',gs,sel=>{const n=a.int(add.value),t=a.int(total.value);if([n,t].some(v=>v!==null&&!numOK(v))){a.toast('枚数は0以上の整数で入れてください');return}record(a,'チャージ結果',{kind:sel.kind,gold:sel.gold??null},null,{add:n,total:t},'チャージ結果　'+sel.kind+(n==null?'':'／上乗せ '+n+'枚')+(t==null?'':'／合計 '+t+'枚'))},{initial:{kind:last?.sel.result==='勝利'?'ビクトリーチャージ':last?.sel.result==='敗北'?'ライバルボーナス':null},after:b=>{add=number(a,b,'add','上乗せ枚数（任意）');total=number(a,b,'total','合計獲得枚数（任意）')}});
  }
  // A failed continuation is committed with the end form, so cancelling the form has no side effects.
  let continuation=null;
  function continueAt(a){choices(a,'継続',[group('level','伍王像レベル',['1','2','3','4','5','未確認']),group('result','結果',['成功','失敗'],true)],sel=>{if(sel.result==='成功')record(a,'継続',sel);else{continuation=sel;a.atEndSheet();continuation=null}})}
  function upper(a){a.sheet('CCC・上位',b=>b.append(a.optRow(['CCCジャッジメント','上位AT移行'],it=>{
    const ccc=it==='CCCジャッジメント',gs=ccc?[group('trig','契機',['初当り','500枚','1000枚','2000枚','8連','不明'],true),group('result','結果',['突入せず','成功','失敗','未確認'],true)]:[group('trig','契機',['CCC以外のCZ中当選','超番長ボーナス','その他'],true)];
    choices(a,it,gs,sel=>record(a,ccc?'CCC':'上位AT',sel,c=>{if(!ccc||sel.result==='成功')c.bUpper=true}));
  })))}
  const ext={
    fix(c){for(const k of ['bPt','bZone','bZen'])if(c[k]===undefined)c[k]=null;if(c.bUpper===undefined)c.bUpper=false},
    onStart(c,s){Object.assign(c,{bPt:s.pt??null,bZone:null,bZen:null,bUpper:false,stage:stages.find(o=>o.k===s.stage)?.l??null})},
    setupUI(a){const labels=['stRealG','stLcdG'].map(id=>a.el(id).previousElementSibling),before=labels.map(l=>l.textContent),container=a.el('stFields');let active=true;const inputs=[];container._extCleanup=()=>{active=false;labels.forEach((l,i)=>l.textContent=before[i]);inputs.forEach(i=>pads.get(i)?.());delete container._extCleanup};labels[0].textContent='開始 データカウンタG';labels[1].textContent='開始 AT間G';a.el('stTotalHint').classList.add('hide');
      for(const id of ['stRealG','stLcdG'])pad(a,a.el(id),id==='stRealG'?'データカウンタG':'AT間G');
      // Editable setup fields are created by the host immediately after this hook.
      queueMicrotask(()=>{if(!active)return;document.querySelectorAll('#scSetup input.num').forEach(i=>{inputs.push(i);pad(a,i,i.parentElement.querySelector('.lbl')?.textContent||'数値')})});
    },
    counters(a){const c=a.S.cur,real=a.el('cRealG').parentElement,lcd=a.el('cLcdWrap'),row=real.closest('.cnts');real.classList.add('hide');row.style.display='grid';row.style.gridTemplateColumns='repeat(3,minmax(0,1fr))';lcd.querySelector('span').textContent='AT間G';
      let pt=a.el('bPtButton');if(!pt){pt=a.mk('button','cnt');pt.id='bPtButton';pt.dataset.ext='banchobd';const editG=e=>{e.stopImmediatePropagation();a.askNum('AT間G',a.S.cur.lcdG,v=>{if(!numOK(v)){a.toast('AT間Gは0以上の整数で入れてください');return}ext.onCounterEdit('lcdG',v,a)})};lcd.addEventListener('click',editG,true);pt._restore=()=>{lcd.removeEventListener('click',editG,true);real.classList.remove('hide');lcd.querySelector('span').textContent='液晶G'};pt.append(a.mk('span','','ポイント'),a.mk('b'));pt.onclick=()=>a.askNum('ポイント',a.S.cur.bPt,v=>{if(!numOK(v)){a.toast('ポイントは0以上の整数で入れてください');return}const prevPt=a.S.cur.bPt;record(a,'pt修正',{},s=>s.bPt=v,{prevPt},'pt修正　'+(prevPt??'—')+'→'+v)});lcd.after(pt)}pt.querySelector('b').textContent=c.bPt??'—';
      const step=a.el('bStepUndo').parentElement;step.classList.toggle('hide',c.mode!=='normal');let plus=a.el('bPtSteps');if(!plus){plus=a.mk('div','opts');plus.id='bPtSteps';plus.dataset.ext='banchobd';for(const n of [2,9]){const b=a.mk('button','q2','ポイント +'+n);b.onclick=()=>{const c=a.S.cur;if(c.bPt==null)return;c.bPt+=n;c._steps.push({bPt:n});a.save();a.render()};plus.append(b)}step.after(plus)}plus.classList.toggle('hide',c.mode!=='normal');
      document.querySelectorAll('#badges [data-ext]').forEach(e=>e.remove());for(const [on,label,fn] of [[c.bZone,'番番ゾーン中',zone],[c.bZen,c.bZen==='stage'?'前兆ステージ':'規定到達',kitei]])if(on){const b=a.mk('div','badge',label);b.dataset.ext='banchobd';b.onclick=()=>fn(a);a.el('badges').append(b)}if(c.mode==='at'&&c.bUpper)a.el('badges').firstElementChild.textContent='上位AT中';
    },
    onStep(n,a){const c=a.S.cur,delta=c.bPt==null?0:n;c.realG+=n;c.lcdG+=n;if(c.bPt!=null)c.bPt+=delta;return {step:n,bPt:delta}},
    undoStep(item,a){if(!item||!Object.hasOwn(item,'bPt'))return false;const c=a.S.cur;if(c.bPt!=null)c.bPt-=item.bPt;if(item.step){c.realG-=item.step;c.lcdG-=item.step}a.save();a.render();return true},
    decorate(ev,c){ev.pt=c.bPt},
    onCounterEdit(k,v,a){if(k!=='lcdG')return false;const c=a.S.cur;c._steps.push({multi:[{k:'realG',prev:c.realG},{k:'lcdG',prev:c.lcdG}]});c.realG=Math.max(0,c.realG+v-c.lcdG);c.lcdG=v;a.save();a.render();return true},
    onRare(r,c){if(c.mode==='normal'&&c.bPt!=null)c.bPt+=9},
    onHitStart(h,c){c.bZone=null;c.bZen=null;if(h.kind==='at')c.bUpper=h.label==='上位AT'},
    hitInitial(a){const c=a.S.cur;if(c.bZen)return {trig:'規定pt'};const i=c.events.findLastIndex(e=>e.type==='hitEnd');if(i>=0&&['AT','上位AT'].includes(c.events[i].hit)&&c.lcdG<=70&&!c.events.slice(i+1).some(e=>e.type==='hitStart'&&a.hitDef(e.hit)?.kind==='cz'))return {trig:'引き戻し'};return {}},
    endInputs(b,F,ctx){const a=ctx.api,cz=ctx.kind==='cz';F.bKind=ctx.kind;F.bContinuation=continuation;F.realG.previousElementSibling.textContent='データカウンタG（必須）';F.lcdG.previousElementSibling.textContent=cz?'AT間G（必須）':'AT間G';F.lcdG.value=cz?'':'0';pad(a,F.realG,'データカウンタG');pad(a,F.lcdG,'AT間G');F.realG.dataset.field='realG';F.lcdG.dataset.field='lcdG';
      if(cz){const real=F.realG.parentElement,lcd=F.lcdG.parentElement,row=real.parentElement,point=a.mk('div');F.bPt=number(a,point,'bPt','ポイント（必須）');row.replaceChildren(lcd,point);const hit=a.S.cur.events.findLast(e=>e.type==='hitStart');row.after(a.mk('div','hint','当選時 '+(hit?.lcdG??'—')+'G／'+(hit?.pt??'—')+'pt'),real);const memo=b.querySelector('textarea');if(memo){const label=memo.previousElementSibling;queueMicrotask(()=>b.append(label,memo))}}
      queueMicrotask(()=>b.querySelectorAll('input.num').forEach(i=>pad(a,i,i.previousElementSibling?.textContent||'数値')));
      // Replace the generic reset hint: CZ values are observations, never assumed zero.
      const hint=F.realG.closest('.setup')?.nextElementSibling;if(hint?.classList.contains('hint'))hint.textContent=cz?'終了時の実機表示を入力してください':'AT間G・ポイントは0から再開します';
    },
    validateEnd(F){if(!F)return null;if(F.bKind==='cz'&&(!numOK(Number(F.lcdG.value))||F.lcdG.value===''||!numOK(Number(F.bPt.value))||F.bPt.value===''))return 'AT間Gとポイントを入れてください';return null},
    applyEnd(F,c,ctx){if(!F)return;if(ctx.kind==='at'){if(F.bContinuation)ctx.api.push('extra','継続　'+(F.bContinuation.level??'—')+'／失敗',{extra:'継続',sel:F.bContinuation});c.bPt=0;c.bUpper=false}else c.bPt=ctx.api.int(F.bPt.value);if(ctx.sel?.stage)c.stage=ctx.sel.stage},
    button(name,mkb,a){const c=a.S.cur,map={zone:[c.bZone?'番番ゾーン 終了':'番番ゾーン',zone],kitei:[c.bZen==='stage'?'前兆 失敗':c.bZen==='reached'?'前兆ステージ':'規定到達',kitei],hint:['示唆',hint],duel:['対決',duel],charge:['チャージ結果',charge],continue:['継続',continueAt],upper:['CCC・上位',upper]};const entry=map[name];return entry?mkb(entry[0],'',()=>entry[1](a)):null}
  };
  const czEnd={groups:[group('lamp','聖火ランプ',['青','黄','緑','赤','未確認']),group('stage','開始ステージ',stages)],successToAt:'AT',successOneOp:true};
  const atEnd={numsBefore:[{key:'shownGain',label:'最終獲得枚数'}],groups:[group('screen','AT終了画面',screens),group('stage','AT終了後の開始ステージ',stages)]};
  root.SlotToolsDefs=root.SlotToolsDefs||{};
  root.SlotToolsDefs.banchobd={name:'押忍！番長番付',lcdG:true,setupEditable:true,recordToG:true,exportStructured:true,noteSeparate:true,hitCredit:false,
    counter3:{label:'CZスルー',reset:'at',incOnCzFail:['漢磨きチャレンジ','漢磨きバトル']},rareCounts:'never',endGRequired:true,snapKeysExtra:['bPt','bZone','bZen','bUpper'],checker:{name:'番長番付 設定判別',url:'https://slot-tools.jp/banchobd-checker.html',noSend:true},
    setup:[{key:'c3',label:'CZスルー回数',type:'num',optional:true},{key:'pt',label:'現在ポイント',type:'num',optional:true},{key:'seatState',label:'着席時の状況',type:'select',optional:true,options:['reset','afterAt','other'],optionLabels:{reset:'リセット',afterAt:'AT終了後',other:'その他'}},{key:'stage',label:'ステージ',type:'select',optional:true,options:stages.map(o=>o.k),optionLabels:Object.fromEntries(stages.map(o=>[o.k,o.l]))}],
    rares:[{key:'cherryW',label:'弱🍒',tone:'red'},{key:'bento',label:'弁当',tone:'yellow'},{key:'cherryS',label:'強🍒',tone:'red'},{key:'chance',label:'チャンス目',tone:'purple'},{key:'kakutei',label:'確定役'}],
    hitTriggers:['規定pt','レア役','番番ゾーン','引き戻し','不明'],hits:[{label:'漢磨きチャレンジ',kind:'cz',grid:[['atx:0','rare','hitEnd'],['memo']],czEnd},{label:'漢磨きバトル',kind:'cz',czEnd},{label:'AT',kind:'at',atEnd},{label:'上位AT',kind:'at',atEnd}],
    atExtras:[{label:'後半の色',once:true,groups:[group('color','後半の色',['白','青','黄','緑','赤','虹','未確認'],true)]}],parallel:[],extras:[],
    grids:{normal:[['x:zone','rare','hit'],['x:kitei','x:hint','memo']],cz:[['rare','hitEnd'],['memo']],at:[['x:duel','rare','x:charge'],['x:continue','x:upper','memo']]},ext
  };
})(typeof window==='undefined'?globalThis:window);
