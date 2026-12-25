import CounterData from '../checker-data/banchobd-v05.mjs?v=20261222-card';
import CounterModel from './banchobd-v05-model.mjs?v=20261222-card';
(function(){
'use strict';

function renderReference(){
  // This checker scrolls the document, unlike the engine's scrollable main.
  const root=$('referenceContent');
  const labels=['A　基本スペック','B　設定差','C　設定示唆','D　実戦示唆'];
  const table=(heads,rows)=>'<table'+(heads.length===2?' class="ref-short-labels"':'')+'><thead><tr>'+heads.map(h=>'<th scope="col">'+h+'</th>').join('')+
    '</tr></thead><tbody>'+rows.map(([name,...cells])=>'<tr><th scope="row">'+name+'</th>'+cells.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  const block=(title,html,open=false)=>'<details class="ref-block"'+(open?' open':'')+'><summary>'+title+'</summary>'+html+'</details>';
  const rows=(group,keys)=>keys.map(k=>[group[k].name,group[k].hint]);
  const cards=keys=>rows(D.cards,keys);
  const spec=block('設定別の初当り・出玉率',table(['設定','CZ','AT初当り','出玉率'],
    D.settings.map(([s,cz,at,rate])=>[s,'1/'+cz,'1/'+at,rate.toFixed(1)+'%']))+
    '<p>50枚で約32G。AT純増は約7.0枚/G。通常CZの集計は漢磨きチャレンジと漢磨きバトルの合算です。</p>',true)+
    block('天井・設定変更',table(['区間','上限・条件'],[
      ['CZ間','最大900ptでCZ。モード別の上限はDを参照'],
      ['AT間','999G＋αでAT'],
      ['短縮時','599G＋α。設定変更後、対決で一度も勝てずにATが終了した後、上位AT後'],
      ['設定変更後','50%でモードC。初当りの約半数が青V揃い']
    ])+'<p>押忍ポイントとAT間G数は別管理です。電源の入れ直しでも表示は0に戻りますが、内部の進行状況は引き継ぎます。</p>')+
    block('通常時の小役確率',table(['小役','出現率'],[['弱チェリー','1/65.5'],['弁当','1/80.0'],['強チェリー','1/744.7'],['チャンス目','1/819.2']]));
  const differences=block('偶数・奇数と設定5の特徴',table(['設定','優遇される抽選'],[
    ['偶数','モードB以上、強レア役からのCZ、漢磨きチャレンジの成功'],
    ['奇数','初期の金パネル、上位ATの鏡対決、絶拳インパクト'],
    ['設定5','奇数の特徴が最も強い。出玉率113.0%でもAT初当りは1/344.1']
  ])+'<p>CZとATの初当りはどちらも偶数設定が軽く、最も軽いのは設定6です。設定別の確率はAで確認できます。</p>',true)+
    block('謎番番ゾーン｜リプレイ契機','<p>リプレイ成立時の番番ゾーン当選は高設定ほど優遇。設定別の具体的な当選率は未公表です（12/25 ちょんぼりすた）。レア役や契機不明の突入と区別し、判別計算には使いません。</p>')+
    block('AT中の設定差｜数える条件',table(['項目','確認する場面'],[
      ['金パネル','書道・ロボコンの初期パネルのみ。レア役で昇格した分は除く'],
      ['鏡対決','上位ATの2戦目以降。初戦は必ず鏡。設定1の選択率は約40%'],
      ['絶拳インパクト','鏡対決の開始時・対決中。連続発生は1回の当選を分けた告知の場合あり']
    ])+'<p>青V揃いや漢技ジャッジ成功後は、金パネルがすでに昇格している場合があります。</p>')+
    block('CZ成功率・500枚到達時の目安',table(['項目','目安と記録方法'],[
      ['漢磨きチャレンジ','設定1で約50%。後半開始時の色ごとに成否を記録'],
      ['漢磨きバトル','全設定共通で約72%'],
      ['CCCジャッジメント','500枚契機の突入期待度は設定1で約33%。伍王像を突破した機会ごとに記録']
    ])+'<p>500枚契機の他設定の数値は未公表です。初当りのCCCとは分けて記録します。</p>');
  const push='<p>番番ゾーン終了時、獲得ポイントの表示中にPUSH。';
  const settings=block('AT終了時｜コパンダトロフィー',table(['左下の表示','設定示唆'],[
    ['銅','設定2以上濃厚'],['銀','設定3以上濃厚'],['金','設定4以上濃厚'],['稲妻柄','設定5以上濃厚'],['虹','設定6濃厚']
  ])+'<p>トロフィーの稲妻柄と、終了画面全体の稲妻は別です。終了画面の稲妻はDで確認できます。</p>',true)+
    block('AT終了画面の示唆',table(['画面・入力候補','設定示唆'],[
      ['昼','基本'],['夕方','偶数設定に期待'],['宗次郎／応援団／宗次郎＆舎弟＆牡丹','高設定に期待'],
      ['牡丹とサキの舎弟／牡丹＆操＆ライバル','設定4以上濃厚'],['舞衣（舞衣と牡丹）','設定5に期待'],['操と雫','設定6濃厚']
    ])+'<p>資料によって登場人物の表記が異なるため、入力候補を併記しています。実際の絵柄は出典の画像で確認できます。</p>')+
    block('舞衣のAT終了画面｜設定別出現率',table(['設定','出現率'],[[1,'1%'],[2,'1%'],[3,'1%'],[4,'1%'],[5,'10%'],[6,'1%']])+
      '<p>設定5はほかの設定の10倍ですが、設定5確定ではありません。AT終了画面の舞衣と牡丹のみが対象で、番長カード・番番ゾーンのボイスとは別です（12/25 ちょんぼりすた掲載値）。</p>')+
    block('番長カード｜キャラ7種',table(['キャラ','設定示唆'],cards(['shatei','botan','mai','rival','todoroking','cheer','kongou']))+
      '<p>50G・150G・250G…で液晶右側を確認。舞衣のカードは設定5への期待、舞衣が撮った写真は番記者モードの示唆です。</p>')+
    block('番番ゾーン終了ボイス｜設定',push+'残りptや前兆だけを示すボイスはDへ。</p>'+
      table(['キャラ','設定・前兆'],rows(D.voices,['copanda','mai','misao','kongou'])));
  const play=block('AT終了後｜70Gと250pt',table(['状況','確認すること'],[
    ['通常AT・上位AT後','引き戻し当選時は70G以内にV揃い。上位AT後の引き戻しは上位へ復帰'],
    ['AT後の規定pt','約60%で250pt以内'],
    ['稲妻の終了画面','250pt以内または引き戻しを示唆'],
    ['星空','復活濃厚'],['花火','エンディング専用']
  ])+'<p>引き戻し中は下パネルがゆっくり点滅。疑似遊技のV揃いは中段チェリーの確定役とは別です。</p>',true)+
    block('規定ポイント・モード',table(['pt','A','B','C','D'],D.modes)+
      '<p>期待度は△より○が高く、「天井」は各モードの上限です。下2桁が50pt台で始まる前兆は本前兆のチャンス。告知時のptだけで当選帯を決めず、見ていない帯は「不明」にします。</p>')+
    block('番長カード｜残りpt・ゾーン',table(['カード','次の規定ポイント'],cards(['rock100','rabbit200','cliff300','togo1','togo2','togo3']))+
      '<p>岩運び・兎跳び・崖腹筋は現在地からの残りです。轟子園①②は狙いの帯を示し、その帯での当選が決まるわけではありません。</p>')+
    block('番番ゾーン終了ボイス｜残りpt・前兆',push+'200ptは今からの残りです。</p>'+
      table(['キャラ・目印','示唆'],[['轟「鍛錬あるのみ！」','基本'],['轟「よっしゃあ！」','残り200pt以内に期待（弱）'],
      ['牡丹','残り200pt以内に期待（強）'],['宗次郎','残り200pt以内濃厚'],['舎弟','次回ATの青Vに期待'],
      ['薫','前兆濃厚。本前兆に期待（ガセあり）'],['マチ子','CZ本前兆濃厚'],['パンダ','漢磨きバトル本前兆濃厚']])+
      '<p>コパンダ・舞衣・操・鋼鉄は設定示唆もあるためCに掲載しています。</p>')+
    block('番記者モード｜舞衣の写真','<p>50G・150G・250G…で写真を確認。枠色は青＜緑＜赤の順に期待度が上がり、左側に写真が張り付くと対応モード濃厚です。</p>'+
      table(['写真','通常の恩恵','マチ子で強化'],[['ろっきー','番番ゾーンに入りやすい','さらに優遇'],['仁王像','初当りは青V濃厚','青Vループ優遇'],['宗次郎','最大450pt','最大250pt'],['パンダ','CZの半数がバトル','バトル濃厚'],['鏡','初当りはCCC濃厚','CCC成功濃厚']])+
      '<p>設定変更・AT終了時に抽選し、複数のモードが重なる場合があります。シルエットはいずれかに滞在濃厚、マチ子は滞在モードの強化を示します。</p>')+
    block('CZ失敗後｜聖火ランプ','<p>チャレンジ・バトル失敗の次のゲームにリール右側を確認。青＜黄＜緑＜赤の順に次の規定ポイントが近いことを示します。</p>')+
    block('当選ルートとCZの確認',table(['場面','記録の区分'],[
      ['CZ','規定pt・強レア役・不明を選択。上位AT直行でもCZ経由ならCZで記録'],
      ['番番ゾーン','強レア役でのAT直撃と、AT天井・特殊契機は分ける'],
      ['初当りCCC','通常CZ合算やAT中の500枚契機には含めない'],
      ['特殊契機','確定役・フリーズと超番長の有無を確認'],
      ['当選せず終了','見た帯だけ結果を残し、未確認は不明にする']
    ]));
  const links=[['https://chonborista.com/slot/daito-slot/268978/','ちょんぼりすた｜解析・演出画像'],
    ['https://nana-press.com/kaiseki/machine/1270/41291/','なな徹｜番長カードと写真'],
    ['https://nana-press.com/kaiseki/machine/1270/40402/','なな徹｜設定判別'],
    ['https://p-town.dmm.com/machines/5127','DMMぱちタウン｜機種情報']];
  root.innerHTML='<checker-reference><div class="ref-buttons">'+labels.map((label,i)=>'<button type="button" data-ref="'+i+'" aria-controls="ban-ref-'+i+'">'+label+'</button>').join('')+'</div>'+
    [spec,differences,settings,play].map((body,i)=>'<section id="ban-ref-'+i+'"><h2>'+labels[i]+'</h2>'+body+'</section>').join('')+
    '<footer>解析情報・出典（12/22確認・12/25追加）'+links.map(([url,title])=>'<a target="_blank" rel="noopener" href="'+url+'">'+title+' ↗</a>').join('')+'</footer></checker-reference>';
  const bar=root.querySelector('.ref-buttons'), sections=[...root.querySelectorAll('section')];
  const offset=s=>s.getBoundingClientRect().top-bar.offsetHeight-8;
  let selected=null;
  function mark(){
    if($('referencePane').hidden)return;
    const end=window.scrollY+innerHeight>=document.documentElement.scrollHeight-1;
    const index=selected??(end?3:sections.reduce((a,s,i)=>offset(s)<=2?i:a,0));
    [...bar.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  }
  bar.onclick=e=>{
    const b=e.target.closest('[data-ref]');
    if(!b)return;
    selected=Number(b.dataset.ref);
    window.scrollBy(0,offset(sections[selected]));
    mark();
  };
  for(const event of ['wheel','touchstart','pointerdown','keydown'])document.addEventListener(event,()=>{selected=null},{passive:true});
  window.addEventListener('scroll',mark,{passive:true});
  window.addEventListener('resize',mark);
  root.addEventListener('toggle',mark,true);
  $('tab-reference').addEventListener('click',()=>{selected=null;requestAnimationFrame(mark)});
}
const M=CounterModel,$=id=>document.getElementById(id),L=M.labels;
let form=M.fresh(),records=[],editing=null,undoStack=[],sequence=0,activeTab='input',historyFilter='all',voiceEditing=null,cardEditing=null,cardGame='',cardPoints='',reporterEditing=null,reporterMode='',completed=false,completedLabel='登録しました';
const D=CounterData;
const r1=window.CheckerConfigs.banchobd;
// A cached review page without a mode flag must never write the production key.
const reviewMode=document.documentElement.dataset.banchobdMode!=='production';
const storageKey=reviewMode?M.KEY:'banchobd-checker';
const importR1=reviewMode?$('importR1'):null;
let savedRaw=null, state;
try{savedRaw=localStorage.getItem(storageKey);state=M.load(savedRaw);}
catch{state={records:[],legacy:null,error:true};}
records=state.records;
let legacy=reviewMode?state.legacy:null;
sequence=records.reduce((max,r)=>Math.max(max,r.id),0);
const summary=()=>M.combined(records,legacy);
function storageError(message){
  $('storageNotice').hidden=false;
  $('storageNotice').textContent=message;
  return false;
}
if(state.error)storageError('保存済みの記録を読み込めません。既存データを保護するため、この画面からは上書きしません。');
function persist(next,imported){
  if(state.error)return false;
  try{
    if(localStorage.getItem(storageKey)!==savedRaw)return storageError('別のタブで記録が更新されました。上書きせずに止めました。再読み込みしてください。');
    const raw=M.encode(next,imported);
    localStorage.setItem(storageKey,raw);
    savedRaw=raw;
    return true;
  }catch{return storageError('端末に保存できませんでした。空き容量やブラウザの設定を確認してください。');}
}
function commitRecords(next,snapshot){
  if(!persist(next,legacy))return false;
  undoStack.push({...snapshot,records,legacy});
  if(undoStack.length>30)undoStack.shift();
  records=next;
  return true;
}
function importStatus(message){
  if(!importR1)return;
  importR1.disabled=!!legacy||state.error;
  $('importNotice').textContent=message??(legacy
    ?'r1を集計に追加済みです。時系列には混ぜていません。'+(legacy.warning?' 読み取れない項目があったため、読める項目だけ取り込みました。':'')
    :'以前の記録は履歴ではなく集計にだけ足します。');
}
if(importR1)importR1.onclick=()=>{
  if(legacy)return;
  let raw;
  try{raw=localStorage.getItem(M.OLD_KEY);}
  catch{return importStatus('r1の保存先を開けません。元の記録は変更していません。');}
  if(raw===null)return importStatus('この端末・ブラウザにr1の記録はありません。');
  const old=M.decodeLegacy(raw);
  if(!old)return importStatus('r1の記録形式を読み取れません。元の記録は変更していません。');
  if(!persist(records,old))return;
  undoStack.push({records,legacy,action:'import'});
  legacy=old;
  drawTotals();
};
const conflictText='前のATに「70Gまで見届けて引き戻しなし」があるため、次のATを引き戻しにはできません。引き戻し確認を見直してください。';
function removeRecord(id){
  const next=M.candidateRecords(records,id,null);
  if(!next){$('recordNotice').textContent=conflictText;return;}
  if(!window.confirm('この記録を削除しますか？ 「直前を取消」で戻せます。'))return;
  if(!commitRecords(next,{action:'delete',deletedId:id}))return;
  if(editing===id)resetForm();
  if(cardEditing===id)$('cancelCard').click();
  if(voiceEditing===id)$('cancelVoice').click();
  if(reporterEditing===id)$('cancelReporter').click();
  $('recordNotice').textContent='1件削除しました。';
  drawTotals();
}
const cardFns=Object.fromEntries(Object.entries(r1.card).map(([k,fn])=>[k,typeof fn!=='function'?fn:(ctx,...args)=>fn({...ctx,S:M.projection(ctx.S,records,legacy)},...args)]));
// The shared card renderer owns only card options in this page session. No projected totals reach storage.
const cardApp=CheckerEngine.createApp({...r1,uiV2:false,nanaCollab:true,pages:(_,card)=>[card],cardPageIndex:0,actions:{},
  template:()=>M.nanaTemplate(records,legacy),card:cardFns,sourceCreditHtml:'<p class="credit">テンプレ：鈴白なな様（@nana_szsr）</p>'},
  {localStorage:{getItem:()=>null,setItem:()=>{}}});
let cardMounted=false;
function renderCard(){
  if(!cardMounted){cardMounted=true;cardApp.mount();}
  else cardApp.renderAll();
}

const PHOTO_COLORS={blue:'青',green:'緑',red:'赤'};
$('endScreen').innerHTML=Object.entries(D.screens).map(([key,v])=>'<button data-value="'+key+'" aria-pressed="false">'+v.name+'<span>'+v.hint+'</span></button>').join('');
$('voiceChoice').innerHTML+=Object.entries(D.voices).map(([key,v])=>'<option value="'+key+'">'+v.name+'</option>').join('');
$('cardGames').innerHTML=Array.from({length:10},(_,i)=>50+100*i).map(g=>'<button type="button" data-game="'+g+'" aria-pressed="false">'+g+'G</button>').join('');
function saveCardSelection(key){if(!cardGame||!D.cards[key]||(cardPoints!==''&&!M.numeric(cardPoints)))return;const snapshot={editing,action:'card',draft:structuredClone(form),completed,completedLabel,cardEditing,cardGame,cardPoints};const updated=cardEditing!==null,original=updated?records.find(r=>r.id===cardEditing):null;const f={...M.fresh(),event:'card',card:key,normalGame:cardGame,points:cardPoints,endScreen:'unknown',context:form.context};const r={id:cardEditing??++sequence,form:f,zones:{},createdAt:original?.createdAt??new Date().toISOString()};if(!commitRecords(updated?records.map(old=>old.id===r.id?r:old):[...records,r],snapshot))return;drawTotals();cardEditing=null;cardGame='';cardPoints='';$('cardPoints').value='';drawCardGames();drawCardChoices();$('cardNotice').textContent=updated?'カードを訂正しました。':'カードを記録しました。'}
function drawCardChoices(){const groups=[...new Set(Object.values(D.cards).map(v=>v.group))];$('cardChoices').innerHTML=groups.map(group=>'<div class="card-choice-group"><strong>'+group+'</strong><div>'+Object.entries(D.cards).filter(([,v])=>v.group===group).map(([key,v])=>'<button type="button" data-card="'+key+'">'+v.name+'</button>').join('')+'</div></div>').join('');$('cardChoices').hidden=!cardGame;$('cardChoices').querySelectorAll('[data-card]').forEach(b=>b.onclick=()=>saveCardSelection(b.dataset.card));$('cardHint').textContent=cardGame?cardGame+'Gを選択中。カードをタップすると登録完了。':'ゲーム数を選ぶとカード候補が開きます。カードをタップすると登録完了。';$('cancelCard').hidden=cardEditing===null}
function drawCardGames(){$('cardGames').querySelectorAll('[data-game]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.game===cardGame));b.onclick=()=>{cardGame=b.dataset.game;$('cardNotice').textContent='';drawCardGames();drawCardChoices()}})}
function saveReporterSelection(color){if(!reporterMode||!PHOTO_COLORS[color])return;const snapshot={editing,action:'reporter',draft:structuredClone(form),completed,completedLabel,reporterEditing,reporterMode};const updated=reporterEditing!==null,original=updated?records.find(r=>r.id===reporterEditing):null;const f={...M.fresh(),event:'reporter',mode:reporterMode,photoColor:color,endScreen:'unknown',context:form.context};const r={id:reporterEditing??++sequence,form:f,zones:{},createdAt:original?.createdAt??new Date().toISOString()};if(!commitRecords(updated?records.map(old=>old.id===r.id?r:old):[...records,r],snapshot))return;drawTotals();reporterEditing=null;drawReporterInputs();$('reporterNotice').textContent=updated?'番記者写真を訂正しました。':'番記者写真を記録しました。色を選んだので登録完了です。'}
function drawReporterInputs(){
  $('reporterModes').innerHTML=Object.entries(D.reporterModes).map(([key,v])=>'<button type="button" data-reporter-mode="'+key+'" aria-pressed="'+(reporterMode===key)+'">'+v.name+'</button>').join('');
  $('reporterModes').querySelectorAll('[data-reporter-mode]').forEach(b=>b.onclick=()=>{reporterMode=b.dataset.reporterMode;$('reporterNotice').textContent='';drawReporterInputs()});
  $('reporterColors').innerHTML=Object.entries(PHOTO_COLORS).map(([key,label])=>'<button type="button" data-photo-color="'+key+'">'+label+'</button>').join('');
  $('reporterColors').hidden=!reporterMode;
  $('reporterColors').querySelectorAll('[data-photo-color]').forEach(b=>b.onclick=()=>saveReporterSelection(b.dataset.photoColor));
  $('reporterHint').textContent=reporterMode?D.reporterModes[reporterMode].hint+'。写真の色を選ぶと登録完了。':'写真の種類を選ぶと、色の選択肢が開きます。';
  $('cancelReporter').hidden=reporterEditing===null;
}
drawCardGames();drawCardChoices();drawReporterInputs();
const answer={yes:'あり',no:'なし',unknown:'不明'};
const detailOptions={
  returnCheck:{unknown:'未確認',no:'70Gまで見届けて引き戻しなし'},
  ccc:{unknown:'不明',yes:'突入した',no:'突入しなかった'},
  level:{1:'①',2:'②',3:'③',4:'④',5:'⑤'},
  result:{pending:'不明',success:'継続',failure:'終了'},
  charge:{shodo:'書道',robo:'ロボコン'},
  match:{unknown:'不明',kagami:'鏡',strong:'強対決'}
};
const choose=(id,label,table,current)=>'<label>'+label+'<select data-field="'+id+'">'+Object.entries(table)
  .map(([k,v])=>'<option value="'+k+'"'+(String(current)===k?' selected':'')+'>'+v+'</option>').join('')+'</select></label>';
const detailSpecs={
  levels:{title:'伍王像',blank:()=>({level:1,result:'pending'}),fields:r=>
    choose('level','後半開始時のレベル',detailOptions.level,r.level)+choose('result','結果',detailOptions.result,r.result)},
  gold:{title:'金パネル（ビクトリーチャージ）',blank:()=>({charge:'shodo',initial:'unknown'}),fields:r=>
    choose('charge','種類',detailOptions.charge,r.charge)+choose('initial','開始時の金パネル（昇格後ではなく初期）',answer,r.initial)},
  matches:{title:'上位ATの対決',blank:()=>({round:null,value:'unknown'}),fields:r=>
    '<label>何戦目（不明なら空欄）<input type="number" min="1" step="1" inputmode="numeric" data-field="round" value="'+
    (Number.isSafeInteger(r.round)?r.round:'')+'"></label>'+choose('value','相手',detailOptions.match,r.value)}
};
function drawATDetails(){
  const d=form.atDetails??M.emptyDetails(), box=$('atDetailFields');
  box.innerHTML=choose('returnCheck','引き戻し確認',detailOptions.returnCheck,d.returnCheck)+
    choose('ccc','500枚契機のCCC（伍王像を突破したとき）',detailOptions.ccc,d.ccc)+
    Object.entries(detailSpecs).map(([k,spec])=>'<fieldset><legend>'+spec.title+'</legend>'+d[k].map((row,i)=>
      '<div data-detail-row="'+k+'" data-i="'+i+'" class="v5-detail-row">'+spec.fields(row)+'<button type="button" class="subbutton" data-detail-remove="'+k+'" data-i="'+i+'">この行を削除</button></div>').join('')+
      '<button type="button" class="subbutton" data-detail-add="'+k+'">'+spec.title+'を追加</button></fieldset>').join('')+
    '<fieldset><legend>絶拳インパクト</legend><div class="v5-impact"><button type="button" class="subbutton" data-impact-delta="-1" aria-label="絶拳インパクトを1回減らす"'+(d.impacts===0?' disabled':'')+'>−</button><span aria-live="polite">'+d.impacts+'回</span><button type="button" class="subbutton" data-impact-delta="1" aria-label="絶拳インパクトを1回記録">＋</button></div></fieldset>';
}
function detailDraft(){return form.atDetails??=M.emptyDetails();}
$('atDetailFields').oninput=e=>{
  const key=e.target.dataset.field;
  if(!key)return;
  const row=e.target.closest('[data-detail-row]');
  const d=detailDraft();
  if(row){
    const value=e.target.value;
    d[row.dataset.detailRow][Number(row.dataset.i)][key]=key==='round'
      ?e.target.validity.badInput?'invalid':value===''?null:Number(value)
      :key==='level'?Number(value):value;
  }else d[key]=e.target.value;
};
$('atDetailFields').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=detailDraft();
  if(b.dataset.detailAdd)d[b.dataset.detailAdd].push(detailSpecs[b.dataset.detailAdd].blank());
  if(b.dataset.detailRemove)d[b.dataset.detailRemove].splice(Number(b.dataset.i),1);
  if(b.dataset.impactDelta)d.impacts=Math.max(0,Math.min(9999,d.impacts+Number(b.dataset.impactDelta)));
  // Number fields with invalid live input must remain invalid until explicitly corrected.
  drawATDetails();
};

const groupKeys=['event','context','cause','kind','color','result','destination','atRoute','specialCause','bonus','ceiling','shortReason','endScreen'];
function shown(id,yes){$(id).hidden=!yes}
function segments(key){document.querySelectorAll('#'+key+' button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.value===form[key])))}
function routeText(f){if(f.event==='cz')return L.kind[f.kind]+' ／ '+L.cause[f.cause]+' ／ '+L.result[f.result]+(f.kind==='challenge'?' ／ '+L.color[f.color]:'')+(f.result==='success'||(f.kind==='ccc'&&f.result==='failure')?' ／ '+L.destination[f.destination]:'');if(f.event==='at')return L.atRoute[f.atRoute]+(f.atRoute==='ceiling'?' ／ '+L.ceiling[f.ceiling]+(f.ceiling==='short'?' ／ '+L.shortReason[f.shortReason]:''):f.atRoute==='special'?' ／ '+L.specialCause[f.specialCause]+' ／ '+L.bonus[f.bonus]:'')+' ／ '+L.destination[f.destination];if(f.event==='return')return L.destination[f.destination];return '通過した帯だけを記録'}
function syncInputs(){for(const key of ['points','normalG','atG','customBand'])$(key).value=form[key];drawATDetails()}
function drawForm(){groupKeys.forEach(segments);const cz=form.event==='cz',at=form.event==='at',ccc=cz&&form.kind==='ccc';shown('atEndWrap',M.hasAT(form));$('endStatus').textContent=form.endScreen==='unknown'?'終了画面は後から追記OK':'選択中：'+D.screens[form.endScreen].name;document.querySelectorAll('#destination button').forEach(b=>b.disabled=ccc);shown('czFields',cz);shown('atFields',at);shown('colorWrap',cz&&form.kind==='challenge');shown('specialWrap',at&&form.atRoute==='special');shown('ceilingWrap',at&&form.atRoute==='ceiling');shown('shortWrap',at&&form.atRoute==='ceiling'&&form.ceiling==='short');shown('destinationWrap',at||form.event==='return'||(cz&&(form.result==='success'||(ccc&&form.result==='failure'))));shown('targetWrap',cz&&form.cause==='zone'&&!ccc);shown('customWrap',cz&&form.cause==='zone'&&form.target==='custom'&&!ccc);$('resultLegend').textContent=ccc?'初当りCCCの結果':'CZの結果';$('pointsLabel').textContent=form.event==='end'?'終了時の押忍ポイント':'当選時の押忍ポイント';const candidate=M.target(form);$('target').innerHTML=(candidate===null&&form.target!=='custom'?'<option value="auto" selected>不明・候補なし</option>':'')+M.bands.filter(b=>form.points===''||b<=Number(form.points)).map(b=>'<option value="'+b+'"'+(b===candidate&&form.target!=='custom'?' selected':'')+'>'+b+'pt</option>').join('')+'<option value="custom"'+(form.target==='custom'?' selected':'')+'>その他（手入力）</option>';
if(ccc)$('atHint').textContent='初当りのCCC専用。通常のCZ合算には含めず別記します。AT突入を確認できた結果を登録すると、AT初当りを1回加算します。AT中のCCCはここでは数えません。';else $('atHint').textContent=form.result==='success'?'CZ成功ならAT初当りも同時に1回追加。上位ATに直行してもCZ経由として記録します。':form.result==='pending'?'色・結果は未確認でも登録できます。後から履歴を訂正して追記できます。':'CZ失敗として記録し、AT初当りは増やしません。';
$('entryFields').disabled=completed;shown('save',!completed);shown('savedActions',completed);shown('newEntry',!completed);$('entryTitle').textContent=completed?'登録した内容':editing===null?'実戦を入力':'記録の訂正・追記';$('save').textContent=editing===null?'まとめて登録':'訂正して更新';$('save').disabled=!M.valid(form)||['points','normalG','atG','customBand'].some(k=>!$(k).closest('[hidden]')&&$(k).validity.badInput);drawZones();drawConfirmation();if(M.valid(form))addEndConfirmation();if(completed)$('confirmation').innerHTML='<strong>'+completedLabel+'</strong><p>'+(form.points===''?'ポイント不明':Number(form.points)+'pt')+' ／ '+routeText(form)+'</p><p>次の入力は下のボタンから進めます。</p>'}
function drawZones(){if(!M.valid(form)){$('zoneList').innerHTML='<p class="hint">数値は0〜9999の整数。手入力した規定pt帯は、当選pt以下で入力してください。</p>';shown('futureWrap',false);return}const values=M.zoneValues(form);$('zoneList').innerHTML=Object.entries(values).map(([b,value])=>'<div class="zone-row"><div class="zone-caption">'+b+'pt帯<span class="'+(form.overrides[b]?'manual':'')+'">'+(form.overrides[b]?'手動で変更':value==='hit'?'当選候補':'自動入力')+'</span></div><div class="zone-buttons" role="group" aria-label="'+b+'pt帯の結果">'+['miss','hit','pending','skip'].map(v=>'<button class="'+v+'" data-band="'+b+'" data-status="'+v+'" aria-label="'+b+'pt帯を'+L.zone[v]+'にする" aria-pressed="'+(value===v)+'"'+(v==='hit'&&(form.event!=='cz'||form.kind==='ccc')?' disabled':'')+'>'+L.zone[v]+'</button>').join('')+'</div></div>').join('')||'<p class="hint">'+(form.points===''?'ポイント不明のため、自動のゾーン集計は行いません。ほかの入力だけでも登録できます。':'50pt未満のため、ゾーン集計はありません。')+'</p>';$('futureList').innerHTML=M.bands.filter(b=>b>Number(form.points)).map(b=>'<div class="future-row"><span>'+b+'pt帯</span><span>未到達・集計対象外</span></div>').join('');shown('futureWrap',form.points!==''&&Number(form.points)<900);document.querySelectorAll('[data-status]').forEach(b=>b.onclick=()=>{const n=Number(b.dataset.band),status=b.dataset.status;if(status==='hit'){form.cause='zone';form.target=n;for(const [k,v] of Object.entries(form.overrides)){if(v==='hit')delete form.overrides[k];if(Number(k)>n)form.overrides[k]='skip'}}form.overrides[n]=status;$('notice').textContent='';drawForm()})}
function drawConfirmation(){if(!M.valid(form)){$('confirmation').innerHTML='<strong>入力値を確認してください</strong>';return}const add=M.counts(form),z=M.zoneValues(form),pending=Object.entries(z).filter(([,v])=>v==='pending').map(([b])=>b),skip=Object.entries(z).filter(([,v])=>v==='skip').map(([b])=>b);const additions=[['challenge','チャレンジ'],['battle','バトル'],['ccc','初当りCCC'],['at','AT初当り'],['banzone','番番強レア直撃'],['ceiling','AT天井'],['special','特殊契機'],['unknownAt','AT契機不明'],['returns','引き戻し'],['end','当選せず終了']].filter(([k])=>add[k]).map(([,name])=>name+' ＋1');$('confirmation').innerHTML='<strong>'+(form.points===''?'ポイント不明':Number(form.points)+'pt')+' ／ '+L.event[form.event]+'</strong><p>'+routeText(form)+'</p><p>'+additions.join('・')+'</p><ul><li>確認済みのゾーン '+Object.values(z).filter(v=>v==='hit'||v==='miss').length+'帯を当選率に反映</li>'+(pending.length?'<li>'+pending.join('・')+'pt帯は不明として別記</li>':'')+(skip.length?'<li>'+skip.join('・')+'pt帯は対象外</li>':'')+(form.event==='at'&&form.atRoute==='ceiling'?'<li>天井当選は、番番ゾーン中の直撃件数に加えません</li>':'')+(form.atG!==''&&form.event==='at'?'<li>AT間 '+Number(form.atG)+'G（通常Gの分母には足しません）</li>':'')+'</ul>'}
function addEndConfirmation(){if(M.hasAT(form))$('confirmation').innerHTML+='<p>AT終了画面：'+(form.endScreen==='unknown'?'未確認（終了後に追記できます）':D.screens[form.endScreen].name)+'</p>'}
function drawTotals(){const {a}=summary(),t=a.total;$('counters').innerHTML=[['チャレンジ',t.challenge],['バトル',t.battle],['AT初当り',t.at],['引き戻し',t.returns]].map(([name,n])=>'<div class="counter"><span>'+name+'</span><b>'+n+'<small> 回</small></b>'+(name==='AT初当り'?'<small>天井 '+t.ceiling+' ／ 番番直撃 '+t.banzone+'</small>':name==='引き戻し'?'<small>うち上位 '+t.upperReturn+'</small>':'')+'</div>').join('');$('breakdown').innerHTML='<span>初当りCCC <b>'+t.ccc+'</b></span><span>特殊契機 <b>'+t.special+'</b></span><span>AT契機不明 <b>'+t.unknownAt+'</b></span><span>当選せず終了 <b>'+t.end+'</b></span>';const ratio=n=>n&&a.g?'1/'+(a.g/n).toFixed(1):'—';$('ratios').textContent=records.filter(r=>!['voice','card','reporter'].includes(r.form.event)).length===0&&!legacy?'通常Gの記録はまだありません。':a.missingG?'通常G '+a.g+'G ／ '+a.missingG+'件未入力のため確率は未表示':'通常G '+a.g+'G ／ 通常CZ '+ratio(t.challenge+t.battle)+' ／ AT '+ratio(t.at);const allBands=[...new Set([...M.bands,...Object.keys(a.zones).map(Number)])].sort((x,y)=>x-y);$('totals').innerHTML=allBands.map(b=>{const z=a.zones[b]??{usual:[0,0],opening:[0,0],pending:0};return '<tr><td>'+b+'</td><td>'+z.usual.join('/')+'</td><td>'+z.opening.join('/')+'</td><td class="unknown">'+z.pending+'</td></tr>'}).join('');$('colorTotals').innerHTML='<h3>チャレンジの色別成績</h3><p class="hint">'+['white','blue','yellow','green','red','rainbow'].map(c=>L.color[c]+' '+(a.colors[c]??[0,0]).join('/')).join(' ／ ')+'</p>';$('undo').disabled=!undoStack.length;drawHistory();drawHintTotals();importStatus()}
function switchTab(name){if(name!=='input')disarmDataReset();activeTab=name;for(const tabName of ['input','records','reference','card']){$(tabName+'Pane').hidden=tabName!==name;$('tab-'+tabName).setAttribute('aria-selected',String(tabName===name))}if(name==='card')renderCard();document.querySelector('.notes').hidden=name!=='input';window.scrollTo({top:0,behavior:'auto'})}
function timeText(r){return r.createdAt?new Date(r.createdAt).toLocaleTimeString('ja-JP',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Tokyo'}):'記録 '+r.id}
function editPlay(id,endOnly=false){completed=false;const r=records.find(r=>r.id===id);form=structuredClone(r.form);editing=id;syncInputs();drawForm();switchTab('input');if(endOnly||form.endScreen!=='unknown')$('atEndWrap').open=true;$('notice').textContent=endOnly?'AT終了画面やAT中の記録を追記して「訂正して更新」を押してください。回数は重複しません。':'訂正中です。元の1件と関連集計を更新します。';if(endOnly)$('atEndWrap').scrollIntoView({behavior:'auto',block:'center'})}
function recordMatchesFilter(r){return historyFilter==='all'||historyFilter==='voice'&&r.form.event==='voice'||historyFilter==='card'&&(r.form.event==='card'||r.form.event==='reporter')||historyFilter==='play'&&r.form.event!=='voice'&&r.form.event!=='card'&&r.form.event!=='reporter'||historyFilter==='atEnd'&&r.form.event!=='voice'&&r.form.event!=='card'&&r.form.event!=='reporter'&&M.hasAT(r.form)&&(r.form.endScreen!=='unknown'||r.form.atDetails)}
function renderHistoryRecord(r,endingId){const f=r.form,classes='record'+(r.id===endingId?' boundary-record':'');if(f.event==='card'){const c=D.cards[f.card];return '<div class="'+classes+'" data-record-id="'+r.id+'"><div class="history-head"><span class="type-tag">番長カード</span><time>'+timeText(r)+'</time></div><strong>'+c.name+'</strong><p>'+c.group+' ／ '+c.hint+'</p><p>'+f.normalGame+'Gで確認'+(f.points===''?'':' ／ '+Number(f.points)+'pt')+'</p><button class="textbutton" data-card-edit="'+r.id+'">このカードを訂正</button></div>'}if(f.event==='reporter'){const m=D.reporterModes[f.mode],color=PHOTO_COLORS[f.photoColor];return '<div class="'+classes+'" data-record-id="'+r.id+'"><div class="history-head"><span class="type-tag">番記者モードの写真</span><time>'+timeText(r)+'</time></div><strong>'+m.name+' ／ '+color+'</strong><p>'+m.hint+'（写真色：青＜緑＜赤の順で滞在期待度アップ）</p><button class="textbutton" data-reporter-edit="'+r.id+'">この写真を訂正</button></div>'}if(f.event==='voice'){const v=D.voices[f.voice];return '<div class="'+classes+'" data-record-id="'+r.id+'"><div class="history-head"><span class="type-tag">途中のボイス</span><time>'+timeText(r)+'</time></div><strong>'+v.name+'</strong><p>'+v.hint+'</p><p>'+(f.points===''?'ポイント未記録':Number(f.points)+'ptで確認')+'</p><button class="textbutton" data-voice-edit="'+r.id+'">このボイスを訂正</button></div>'}const screen=f.endScreen&&f.endScreen!=='unknown'?D.screens[f.endScreen]:null;return '<div class="'+classes+'" data-record-id="'+r.id+'"><div class="history-head"><span class="type-tag">'+(r.id===endingId?'この区間のAT当選':L.event[f.event])+'</span><time>'+timeText(r)+'</time></div><strong>'+(f.points===''?'ポイント不明':Number(f.points)+'pt')+' ／ '+L.context[f.context]+'</strong><p>'+routeText(f)+'</p>'+(f.atG!==''&&f.event==='at'?'<p>AT間 '+Number(f.atG)+'G</p>':'')+(screen?'<div class="hint-label">AT終了画面：'+screen.name+'<br><span>'+screen.hint+'</span></div>':M.hasAT(f)?'<p>AT終了画面：未確認</p>':'')+'<div class="record-zones">'+Object.entries(r.zones).map(([b,v])=>'<span class="'+v+'">'+b+' '+L.zone[v]+'</span>').join('')+'</div><div class="voice-actions"><button class="textbutton" data-edit="'+r.id+'">この記録を訂正</button>'+(M.hasAT(f)?'<button class="textbutton" data-end-edit="'+r.id+'">'+(screen||f.atDetails?'AT終了時の入力を訂正':'AT終了時の入力を追記')+'</button>':'')+'</div></div>'}
function groupEndingText(r){const f=r.form;if(f.event==='return')return '引き戻し ／ '+L.destination[f.destination];if(f.event==='at')return L.atRoute[f.atRoute];return f.kind==='ccc'?'初当りCCC ／ '+L.destination[f.destination]:'CZ成功 ／ '+L.kind[f.kind]}
function drawHistory(){
  const openStates=new Map(Array.from(document.querySelectorAll('.at-group'),el=>[el.dataset.groupKey,el.open]));
  const groups=M.groupByAT(records).map(group=>({...group,visible:group.records.filter(recordMatchesFilter)})).filter(group=>group.visible.length).reverse();
  $('history').innerHTML=groups.length?groups.map(group=>{
    const terminal=group.ending,voiceN=group.records.filter(r=>r.form.event==='voice').length,cardN=group.records.filter(r=>r.form.event==='card'||r.form.event==='reporter').length,czN=group.records.filter(r=>r.form.event==='cz'&&r.form.kind!=='ccc').length;
    const stopped=!terminal&&group.records.at(-1).form.event==='end';
    const title=terminal?'AT '+group.index+'回目まで':'次のATまで（未当選）';
    const start=group.previousAT?'AT '+(group.index-1)+'回目のあと':'記録開始';
    const range=start+(terminal?' 〜 AT '+group.index+'回目の当選':stopped?' 〜 当選せず終了':' 〜 現在');
    const finish=terminal?(terminal.form.points===''?'ポイント不明':Number(terminal.form.points)+'pt')+' ／ '+groupEndingText(terminal):stopped?'当選せず終了した区間':'AT当選待ちの区間';
    const open=openStates.has(group.key)?openStates.get(group.key):true;
    return '<details class="at-group '+(terminal?'closed-interval':'pending-interval')+'" data-group-key="'+group.key+'" data-group-index="'+group.index+'"'+(open?' open':'')+'><summary><span class="at-group-title">'+title+'</span><span class="at-group-range">'+range+'</span><span class="at-group-outcome">'+finish+'</span><span class="at-group-counts">カード・写真 '+cardN+'件 · ボイス '+voiceN+'件 · CZ '+czN+'回</span></summary><div class="at-group-records">'+group.visible.map(r=>renderHistoryRecord(r,terminal?.id)).join('')+'</div></details>';
  }).join(''):'<div class="empty">'+(records.length?'この種類の記録はまだありません。':'まだ記録はありません。入力タブで記録すると、AT当選ごとにまとまります。')+'</div>';
  $('history').querySelectorAll('[data-record-id]').forEach(el=>{
    const button=document.createElement('button');
    button.className='textbutton';button.type='button';button.textContent='この記録を削除';
    button.onclick=()=>removeRecord(Number(el.dataset.recordId));el.append(button);
  });
  document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>editPlay(Number(b.dataset.edit)));
  document.querySelectorAll('[data-end-edit]').forEach(b=>b.onclick=()=>editPlay(Number(b.dataset.endEdit),true));
  document.querySelectorAll('[data-voice-edit]').forEach(b=>b.onclick=()=>{const r=records.find(r=>r.id===Number(b.dataset.voiceEdit));voiceEditing=r.id;$('voiceChoice').value=r.form.voice;$('voicePoints').value=r.form.points;updateVoiceForm();switchTab('input');$('voicePanel').open=true;$('voiceNotice').textContent='このボイスを訂正中です。';$('voicePanel').scrollIntoView({behavior:'auto',block:'center'})});
  document.querySelectorAll('[data-card-edit]').forEach(b=>b.onclick=()=>{const r=records.find(r=>r.id===Number(b.dataset.cardEdit));cardEditing=r.id;cardGame=r.form.normalGame;cardPoints=r.form.points;$('cardPoints').value=cardPoints;drawCardGames();drawCardChoices();switchTab('input');$('cardPanel').open=true;$('cardNotice').textContent='修正したいゲーム数とカードを選ぶと更新完了です。';$('cardPanel').scrollIntoView({behavior:'auto',block:'center'})});
  document.querySelectorAll('[data-reporter-edit]').forEach(b=>b.onclick=()=>{const r=records.find(r=>r.id===Number(b.dataset.reporterEdit));reporterEditing=r.id;reporterMode=r.form.mode;drawReporterInputs();switchTab('input');$('reporterPanel').open=true;$('reporterNotice').textContent='写真の色を選び直すと訂正完了です。';$('reporterPanel').scrollIntoView({behavior:'auto',block:'center'})});
}
function drawHintTotals(){const {h}=summary(),screenN=Object.values(h.screens).reduce((a,b)=>a+b,0),voiceN=Object.values(h.voices).reduce((a,b)=>a+b,0),cardN=Object.values(h.cards).reduce((a,b)=>a+b,0),reporterN=Object.values(h.reporters).reduce((a,b)=>a+b,0),reporterNames=Object.fromEntries(Object.entries(D.reporterModes).flatMap(([key,v])=>Object.entries(PHOTO_COLORS).map(([color,label])=>[key+'_'+color,v.name+'（'+label+'）'])));$('hintSummary').innerHTML='<div class="hint-pills"><span>AT終了画面 <b>'+screenN+'</b>件</span><span>終了ボイス <b>'+voiceN+'</b>件</span><span>番長カード <b>'+cardN+'</b>件</span><span>番記者写真 <b>'+reporterN+'</b>件</span></div>'+(h.rank?'<p class="rank-note">終了画面・ボイス・番長カードの濃厚示唆：設定'+h.rank+(h.rank===6?'':'以上')+'</p>':'<p class="hint">番長カードは「参照」のCで設定、Dで残りptとゾーンを確認できます。</p>');$('hintCounts').innerHTML=[['AT終了画面',h.screens,D.screens],['番番ゾーン終了ボイス',h.voices,D.voices],['番長カード',h.cards,D.cards],['番記者モードの写真',h.reporters,reporterNames]].map(([title,values,data])=>'<h3>'+title+'</h3>'+Object.entries(values).map(([key,n])=>'<div class="future-row"><span>'+((data[key]?.name??data[key])||key)+(data[key]?.group?' <small>('+data[key].group+')</small>':'')+'</span><b>'+n+'回</b></div>').join('')).join('');$('recordUndo').disabled=!undoStack.length}
function updateVoiceForm(){const value=$('voiceChoice').value,pt=$('voicePoints').value;$('voiceHint').textContent=D.voices[value]?.hint??'';$('saveVoice').disabled=!D.voices[value]||(pt!==''&&!M.numeric(pt));$('saveVoice').textContent=voiceEditing===null?'このボイスを記録':'ボイスを訂正して更新';$('cancelVoice').hidden=voiceEditing===null}
function clearHitOverrides(){for(const [b,v] of Object.entries(form.overrides))if(v==='hit')delete form.overrides[b]}
function syncDestination(){if(form.event==='cz'&&form.kind==='ccc'){form.destination=form.result==='success'?'upper':form.result==='failure'?'normal':'unknown'}}
for(const key of groupKeys)document.querySelectorAll('#'+key+' button').forEach(b=>b.onclick=()=>{form[key]=b.dataset.value;if(key!=='endScreen'&&!M.hasAT(form)){form.endScreen='unknown';delete form.atDetails;drawATDetails();}if(['cause','event','kind'].includes(key)){form.target=null;clearHitOverrides()}if(key==='event'&&form.event==='return')form.context='after';if(key==='event'||key==='kind'){form.destination='unknown'}if(key==='result'||key==='kind'||key==='event')syncDestination();$('notice').textContent='';drawForm()});
for(const key of ['points','normalG','atG','customBand'])$(key).oninput=()=>{form[key]=$(key).value;if(key==='points'){if(form.target!=='custom')form.target=null;clearHitOverrides();for(const b in form.overrides)if(Number(b)>Number(form.points))delete form.overrides[b]}drawForm()};
$('target').onchange=()=>{form.target=$('target').value==='custom'?'custom':$('target').value==='auto'?null:Number($('target').value);clearHitOverrides();drawForm()};$('resetZones').onclick=()=>{form.overrides={};drawForm();$('notice').textContent='ゾーンを自動入力に戻しました。'};
function resetForm(){completed=false;const context=form.context;form=M.fresh();form.context=context;form.points='';editing=null;$('atEndWrap').open=false;syncInputs();drawForm()}
function beginEntry(){resetForm();$('notice').textContent='新しい入力です。';document.querySelector('.entry').scrollIntoView({behavior:'auto',block:'start'});$('points').focus({preventScroll:true})}
$('newEntry').onclick=beginEntry;$('nextEntry').onclick=beginEntry;$('viewSaved').onclick=()=>{historyFilter='all';document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter==='all')));drawHistory();switchTab('records')};
$('save').onclick=()=>{
  if(completed||!M.valid(form)||$('save').disabled)return;
  if(M.hasAT(form)&&form.atDetails&&!M.validDetails(form.atDetails)){
    $('notice').textContent='上位ATの戦目は1以上の整数か空欄にしてください。同じ戦目は1回だけ記録できます。';return;
  }
  const updated=editing!==null, old=records.find(r=>r.id===editing);
  if(updated&&!old)return;
  const r={id:editing??sequence+1,form:structuredClone(form),zones:M.zoneValues(form),createdAt:old?.createdAt??new Date().toISOString()};
  const next=M.candidateRecords(records,r.id,r);
  if(!next){$('notice').textContent=conflictText;return;}
  if(!commitRecords(next,{editing}))return;
  sequence=Math.max(sequence,r.id);
  editing=null;completed=true;completedLabel=updated?'記録を更新しました':'登録しました';drawForm();drawTotals();
  $('notice').textContent=updated?'1件を訂正しました。関連する集計も更新しました。':'まとめて登録しました。「記録」タブから確認・AT終了時の追記ができます。';
};
$('undo').onclick=()=>{
  const previous=undoStack.pop();
  const restored=records.find(r=>r.id===previous.editing);
  if(restored){form=structuredClone(restored.form);syncInputs();completed=true;completedLabel='訂正を取り消しました'}
  else if(previous.action!=='delete')completed=false;
  editing=null;drawForm();drawTotals();
  $('notice').textContent='直前の操作と関連集計を取り消しました。';
};
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));
document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{historyFilter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.filter===historyFilter)));drawHistory()});
$('voiceChoice').onchange=()=>{$('voiceNotice').textContent='';updateVoiceForm()};$('voicePoints').oninput=updateVoiceForm;
$('cardPoints').oninput=()=>{cardPoints=$('cardPoints').value;drawCardChoices()};
$('cancelCard').onclick=()=>{cardEditing=null;cardGame='';cardPoints='';$('cardPoints').value='';drawCardGames();drawCardChoices();$('cardNotice').textContent='カードの訂正をやめました。'};
$('cancelReporter').onclick=()=>{reporterEditing=null;reporterMode='';drawReporterInputs();$('reporterNotice').textContent='番記者写真の訂正をやめました。'};
$('cancelVoice').onclick=()=>{voiceEditing=null;$('voiceChoice').value='';$('voicePoints').value='';updateVoiceForm();$('voiceNotice').textContent='ボイスの訂正をやめました。'};
$('saveVoice').onclick=()=>{const key=$('voiceChoice').value,points=$('voicePoints').value;if(!D.voices[key]||(points!==''&&!M.numeric(points)))return;const snapshot={editing,action:'voice',draft:structuredClone(form),completed,completedLabel,voiceEditing,voiceChoice:key,voicePoints:points};const updated=voiceEditing!==null,original=updated?records.find(r=>r.id===voiceEditing):null;const f={...M.fresh(),event:'voice',voice:key,points,endScreen:'unknown',context:form.context};const r={id:voiceEditing??++sequence,form:f,zones:{},createdAt:original?.createdAt??new Date().toISOString()};if(!commitRecords(updated?records.map(old=>old.id===r.id?r:old):[...records,r],snapshot))return;drawTotals();voiceEditing=null;$('voiceChoice').value='';$('voicePoints').value='';updateVoiceForm();$('voiceNotice').textContent=updated?'ボイスを訂正しました。':'ボイスを記録しました。';};
const resetButton=$('banchobdResetBtn');
const resetPanel=$('banchobdDataOps');
const resetNotice=$('banchobdResetNotice');
let resetTimer,resetUntil=0;
function disarmDataReset(){
  if(!resetButton||!resetUntil)return;
  clearTimeout(resetTimer);
  resetUntil=0;
  resetButton.textContent='全データをリセット';
  resetButton.removeAttribute('data-armed');
}
function resetDrafts(){
  form=M.fresh();
  editing=null;completed=false;completedLabel='登録しました';
  voiceEditing=null;cardEditing=null;reporterEditing=null;
  cardGame='';cardPoints='';reporterMode='';
  for(const id of ['voiceChoice','voicePoints','cardPoints'])$(id).value='';
  for(const id of ['notice','recordNotice','voiceNotice','cardNotice','reporterNotice'])$(id).textContent='';
  $('atEndWrap').open=false;
  historyFilter='all';
  document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter==='all')));
  syncInputs();drawForm();updateVoiceForm();drawCardGames();drawCardChoices();drawReporterInputs();
}
if(resetButton){
  resetPanel.addEventListener('toggle',()=>{if(!resetPanel.open)disarmDataReset()});
  resetButton.onclick=()=>{
    const confirmed=resetUntil>performance.now();
    disarmDataReset();
    if(!confirmed){
      resetButton.textContent='実行する？';
      resetButton.setAttribute('data-armed','');
      resetUntil=performance.now()+3000;
      resetNotice.textContent='もう一度「実行する？」を押すとリセットします（3秒で解除）。';
      resetTimer=setTimeout(()=>{
        disarmDataReset();
        resetNotice.textContent='リセットを解除しました。';
      },3000);
      return;
    }
    if(!commitRecords([],{action:'reset'})){
      resetNotice.textContent='リセットできませんでした。画面上部の案内を確認してください。';
      return;
    }
    resetDrafts();drawTotals();
    resetNotice.textContent='リセットしました。「直前を取消」で戻せます。';
  };
}
$('recordUndo').onclick=()=>$('undo').click();
const previousUndo=$('undo').onclick;$('undo').onclick=()=>{const next=undoStack.at(-1);if(!next||!persist(next.records,next.legacy))return;
records=next.records;legacy=next.legacy;
if(next.action==='reset'){
  undoStack.pop();drawTotals();
  const restored='リセット前の記録に戻しました。';
  if(resetNotice)resetNotice.textContent=restored;
  $('recordNotice').textContent=restored;
  return;
}
if(next.action==='import'||next.action==='delete'){
  undoStack.pop();drawTotals();$('recordNotice').textContent=next.action==='import'?'r1の読み込みを取り消しました。':'削除を取り消しました。';return;
}
if(next?.action==='voice'){undoStack.pop();records=next.records;editing=next.editing;form=next.draft;completed=next.completed;completedLabel=next.completedLabel;syncInputs();voiceEditing=next.voiceEditing;$('voiceChoice').value=next.voiceChoice;$('voicePoints').value=next.voicePoints;drawForm();drawTotals();updateVoiceForm()}else if(next?.action==='card'||next?.action==='reporter'){undoStack.pop();records=next.records;editing=next.editing;form=next.draft;completed=next.completed;completedLabel=next.completedLabel;syncInputs();if(next.action==='card'){cardEditing=next.cardEditing;cardGame=next.cardGame;cardPoints=next.cardPoints;$('cardPoints').value=cardPoints;drawCardGames();drawCardChoices()}else{reporterEditing=next.reporterEditing;reporterMode=next.reporterMode;drawReporterInputs()}drawForm();drawTotals()}else{previousUndo();if(voiceEditing!==null){const r=records.find(r=>r.id===voiceEditing);if(r&&r.form.event==='voice'){$('voiceChoice').value=r.form.voice;$('voicePoints').value=r.form.points}else{voiceEditing=null;$('voiceChoice').value='';$('voicePoints').value=''}updateVoiceForm()}drawHintTotals()}$(next?.action==='card'?'cardNotice':next?.action==='reporter'?'reporterNotice':'voiceNotice').textContent='直前の操作を取り消しました。';};
renderReference();syncInputs();drawForm();drawTotals();

})();
