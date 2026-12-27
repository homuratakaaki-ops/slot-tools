// スマスロ バジリスク～甲賀忍法帖～Ⅳ：設定判別カウンター。出典は参照タブとガイドに記載。
(function(){
  'use strict';
  if(typeof window==='undefined')return;
  window.CheckerConfigs=window.CheckerConfigs||{};
  const title="スマスロ バジリスク～甲賀忍法帖～Ⅳ";
  const source="https://chonborista.com/slot/universal-slot/269375/";
  const extraSources=[
  [
    "メーカー公式",
    "https://universal-777.com/product/slot/basilisk4/"
  ],
  [
    "CZ合算の内訳（DMMぱちタウン）",
    "https://p-town.dmm.com/machines/5100"
  ]
];
  const headers=[
  "設定",
  "CZ確率",
  "BT初当り",
  "出玉率"
];
  const reference=[
  [
    1,
    285.5,
    334.7,
    97.8
  ],
  [
    2,
    256.9,
    299.4,
    98.7
  ],
  [
    3,
    282.4,
    329.4,
    101.4
  ],
  [
    4,
    229.7,
    264.6,
    106
  ],
  [
    5,
    238.4,
    274.1,
    109.8
  ],
  [
    6,
    220.1,
    251.7,
    114.2
  ]
];
  const refNote="CZ確率は開眼チャレンジと破幻チャレンジの合算です（DMMぱちタウン）。設定2は3より、設定4は5より初当りが軽い並びです。通常プレイ数と同じ期間に記録した新規CZ・BTの実測値を参照表と見比べられます。";
  const groups={
  "cz": {
    "label": "通常時のCZ",
    "rows": [
      [
        "kaigan",
        "開眼チャレンジ",
        "",
        0
      ],
      [
        "hagen",
        "破幻チャレンジ",
        "",
        0
      ]
    ],
    "hint": "開眼の10G延長は同じCZとして数えます。新規の通常CZか復帰か不明ならBT終了後のCZ（未区分）で記録し、判明後に減算して適切な行に訂正してください。"
  },
  "bt": {
    "label": "BT初当たりの契機",
    "rows": [
      [
        "kaigan",
        "開眼チャレンジ成功",
        "",
        0
      ],
      [
        "hagen",
        "破幻チャレンジ経由",
        "",
        0
      ],
      [
        "direct",
        "直撃・天井など",
        "CZ契機以外の当選",
        0
      ],
      [
        "unknown",
        "契機不明",
        "新規BTと確認できた場合のみ",
        0
      ]
    ],
    "hint": "1回の新規BTにつき1行。真BT・BT中BC・特化ゾーンそのものは初当りに含めません。"
  },
  "other": {
    "label": "引き戻し関連",
    "rows": [
      [
        "postBtCz",
        "BT終了後のCZ（未区分）",
        "同時当選や引き戻しの可能性を区別",
        0
      ],
      [
        "return",
        "BT引き戻し・復帰",
        "前回セット継続を確認",
        0
      ],
      [
        "unclear",
        "初当たりか引き戻しか不明",
        "BT初当りには加えない",
        0
      ]
    ],
    "hint": "32G経過後の告知だけで新規と決めません。真眼の極からの復帰も新規BT・通常CZに含めません。"
  },
  "plate": {
    "label": "BT終了時｜ユニバプレート",
    "rows": [
      [
        "copper",
        "銅",
        "設定2以上濃厚",
        2
      ],
      [
        "silver",
        "銀",
        "設定3以上濃厚",
        3
      ],
      [
        "gold",
        "金",
        "設定4以上濃厚",
        4
      ],
      [
        "hanabi",
        "花火柄",
        "設定5以上濃厚",
        5
      ],
      [
        "rainbow",
        "レインボー",
        "設定6濃厚",
        6
      ]
    ],
    "hint": "BT終了時に出現したプレートを記録します。シリーズ前作の示唆は流用しません。"
  }
};
  groups.over={label:'獲得枚数表示',rows:[
    ['o456','456枚突破！','設定4以上濃厚',4],
    ['o666','666枚突破！','設定6濃厚',6]
  ],hint:'画面中央の「○○枚突破！」だけを記録します。獲得枚数や上乗せが同じ数字だっただけでは押しません。'};
  const inputKeys=[
  "cz",
  "bt",
  "other"
];
  const hintKeys=[
  "plate",
  "over"
];
  const totalDefs=[
  [
    "通常CZ",
    [
      "cz.kaigan",
      "cz.hagen"
    ]
  ],
  [
    "BT初当たり",
    [
      "bt.kaigan",
      "bt.hagen",
      "bt.direct",
      "bt.unknown"
    ]
  ],
  [
    "BT復帰",
    [
      "other.return"
    ]
  ]
];
  const chartDefs=[
  [
    "開眼CZ",
    "cz.kaigan"
  ],
  [
    "破幻CZ",
    "cz.hagen"
  ],
  [
    "BT初当たり",
    "@1"
  ]
];
  const configId="basilisk4Test";
  const storageKey="basilisk4-checker-v1";
  const tags="#バジリスク4 #設定判別";
  const creditExtra="";

  const keys=Object.keys(groups);
  const defaults={schemaVersion:2,goldResult:{noReturn:0,returned:0},gameLog:[],normalPlays:null,...Object.fromEntries(keys.map(k=>[k,Object.fromEntries(groups[k].rows.map(r=>[r[0],0]))])),img:null,iconChoice:null};
  defaults.cz.hagenSuccess=0;
  const integer=v=>Number.isSafeInteger(Number(v))&&Number(v)>=0?Number(v):0;
  const n=(S,k,id)=>integer(S[k]?.[id]);
  // v0.1 の gameLog は旧試験記録として保持し、ユニメモ累計に移し替えない。
  const normalPlays=S=>Number.isSafeInteger(S.normalPlays)&&S.normalPlays>=0?S.normalPlays:null;
  const games=S=>normalPlays(S);
  const gText=S=>games(S)===null?'未入力':games(S)+'G';
  const rate=(S,index)=>{
    const count=totals(S)[index].value,g=games(S);
    // 期間の不明な記録・新規/復帰不明・通常/BT後のCZ未区分は比較しない。
    if(g===null||g<=0||!Number.isSafeInteger(count)||count<=0||count>g||n(S,'other','unclear')>0||(index===0&&n(S,'other','postBtCz')>0))return '—';
    return '1/'+(g/count).toFixed(1);
  };
  const rateText=(S,index)=>rate(S,index);
  const readPath=(S,p)=>{const [k,id]=p.split('.');return n(S,k,id);};
  const totals=S=>totalDefs.map(([label,paths])=>({label,value:paths.reduce((sum,p)=>sum+readPath(S,p),0)}));
  const chartValue=(S,path)=>path.startsWith('@')?totals(S)[Number(path.slice(1))].value:path.split('+').reduce((sum,p)=>sum+readPath(S,p),0);
  const goldResult=S=>{
    const pair=n(S,'nanaEnd','pair'),noReturn=n(S,'goldResult','noReturn'),returned=n(S,'goldResult','returned');
    const valid=Number.isSafeInteger(noReturn+returned)&&noReturn+returned<=pair;
    return {pair,noReturn,returned,valid,unknown:valid?pair-noReturn-returned:null};
  };
  const strongRank=S=>Math.max(goldResult(S).valid&&goldResult(S).noReturn>0?4:0,...hintKeys.flatMap(k=>groups[k].rows.filter(r=>r[3]>0&&n(S,k,r[0])>0).map(r=>r[3])));
  const best=S=>{const rank=strongRank(S);return rank?'設定'+rank+(rank===6?'':'以上')+'濃厚':'まだ記録なし';};
  const normalizeState=S=>{
    S.normalPlays=normalPlays(S);
    if(!Array.isArray(S.gameLog))S.gameLog=[];
    for(const k of keys){
      const given=S[k];
      S[k]=given&&typeof given==='object'&&!Array.isArray(given)?{...given}:{};
      for(const [id] of groups[k].rows)S[k][id]=integer(S[k][id]);
    }
    S.cz.hagenSuccess=integer(S.cz.hagenSuccess);
    S.schemaVersion=Math.max(2,integer(S.schemaVersion));
    S.goldResult={...(S.goldResult&&typeof S.goldResult==='object'&&!Array.isArray(S.goldResult)?S.goldResult:{})};
    for(const k of ['noReturn','returned'])S.goldResult[k]=integer(S.goldResult[k]);
    return S;
  };
  const html=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const links=()=>[['ちょんぼりすた（12/25解析）',source],...extraSources].map(([label,url])=>'<a href="'+html(url)+'" target="_blank" rel="noopener">'+html(label)+'</a>').join('・');
  const css='<style>.dec21-actions{display:flex;gap:8px;flex-wrap:wrap;margin:7px 0}.dec21-actions button,#gameLogIn+button{min-height:44px}.dec21-table{width:100%;font-size:12px;border-collapse:collapse;table-layout:fixed}.dec21-table td,.dec21-table th{padding:8px 2px;border-bottom:1px solid var(--line);text-align:right;overflow-wrap:anywhere}.dec21-table td:first-child,.dec21-table th:first-child{text-align:left;width:40px}.dec21-links a{color:var(--cyan);text-decoration:underline}.dec21-warning:not(:empty){margin-top:6px;font-size:13px;color:#ffc94d}.dec21-summary{font-size:14px;line-height:1.8}.dec21-best{font-size:18px;color:var(--gold);font-weight:700}.dec21 .crow .nm{font-size:16px}.dec21 .crow .mn{font-size:13px}.dec21 .crow .plus{min-width:44px;min-height:44px}.dec21 .inrow{flex-wrap:wrap}.dec21 .inrow input{width:100px}.dec21 .sub{overflow-wrap:anywhere}</style>';
  const hagenResult=S=>'突入 '+n(S,'cz','hagen')+'回 ／ 成功 '+n(S,'cz','hagenSuccess')+'回';
  const hagenCss='<style>.hagen-row{display:grid;grid-template-columns:minmax(0,1fr) 64px 64px;align-items:center;gap:6px;padding:6px 8px;border:1px solid var(--line);border-radius:10px}.hagen-label{font-size:14px}.hagen-inline-counts{display:block;margin-top:3px;font-size:12px;font-variant-numeric:tabular-nums;color:var(--gold);overflow-wrap:anywhere}.hagen-row .hd-btn{min-width:0;min-height:44px;padding:3px;font-size:12px;color:var(--txt)}.hagen-row .hagen-entry{color:var(--pink);border-color:var(--pink-dim)}.hagen-readout{padding:7px 9px;border:1px solid var(--line);border-radius:10px;font-size:14px}.hagen-readout small{font-size:12px;color:var(--muted);display:block;margin-top:3px}</style>';
  const hagenControls=ctx=>{
    const button=(name,label,style='')=>'<button type="button" class="hd-btn '+style+'" data-action="'+name+'" aria-label="破幻チャレンジの'+label+'を1回'+(ctx.mode<0?'減算':'追加')+'">'+label+(ctx.mode<0?' −':' ＋')+'</button>';
    return '<div class="hagen-row"><span class="hagen-label">破幻チャレンジ<small class="hagen-inline-counts" data-hagen-inline>'+hagenResult(ctx.S)+'</small></span>'+button('hagenSuccess','成功')+button('hagenEntry','突入','hagen-entry')+'</div><div id="hagenWarning" class="dec21-warning" role="alert"></div>';
  };
  const section=(ctx,k)=>'<section class="sec dec21"><div class="sec-h">'+html(groups[k].label)+'</div><div class="cgrid">'+groups[k].rows.map(([id,name,note,rank])=>{
    if(id==='kaigan'&&k==='cz')return ctx.crow('cz.kaigan',html(name),html(note),false).replace('data-c="cz.kaigan"','data-action="baziKaigan"').replace('class="plus"','class="b4-direct-plus"');
    if(id==='hagen'&&k==='cz')return hagenControls(ctx);
    if(id==='hagen'&&k==='bt')return '<div class="hagen-readout">破幻チャレンジ<small data-hagen-result>'+hagenResult(ctx.S)+'</small></div>';
    return ctx.crow(k+'.'+id,html(name),html(note),rank>0);
  }).join('')+'</div>'+(groups[k].hint?'<div class="hint">'+html(groups[k].hint)+'</div>':'')+'</section>';
  const linked=(s,k,except)=>Array.isArray(s.baziEvents)?s.baziEvents.filter(e=>e&&e.id!==except&&e.czEntry?.type===k&&['add','link'].includes(e.czEntry.source)).length:0;
  function changeHagen(ctx,success){
    const S=ctx.S,d=ctx.mode<0?-1:1,entries=n(S,'cz','hagen'),wins=n(S,'cz','hagenSuccess'),bt=n(S,'bt','hagen');
    const warning=document.getElementById('hagenWarning');
    const reject=msg=>{if(warning)warning.textContent=msg;return false;};
    if(success){
      if(d>0&&wins>=entries)return reject('先に破幻チャレンジの突入を記録してください。');
      if(d<0&&wins===0)return reject('減らせる成功の記録がありません。');
      S.cz.hagenSuccess=wins+d;
      return '破幻チャレンジ成功 '+(d>0?'＋1':'−1');
    }
    if(d<0&&(entries<=linked(S,'hagen')||bt<=linked(S,'hagen')))return reject('直接入力分は減らせません。履歴ひも付け分は履歴から修正してください。');
    if(d<0&&entries-1<wins)return reject('突入を減らす前に、該当する成功を減らしてください。');
    if(d>0&&(entries===Number.MAX_SAFE_INTEGER||bt===Number.MAX_SAFE_INTEGER))return reject('記録できる上限に達しました。');
    S.cz.hagen=entries+d;
    S.bt.hagen=Math.max(0,bt+d);
    return '破幻チャレンジ突入 '+(d>0?'＋1':'−1');
  }
  function input(ctx){
    const S=ctx.S;
    return css+hagenCss+'<section class="sec dec21"><div class="sec-h">通常プレイ数<span class="sub" data-glog-sum>'+gText(S)+'</span></div>'+
      '<div class="inrow"><label for="gameLogIn">通常プレイ数</label><input type="number" min="0" step="1" inputmode="numeric" id="gameLogIn" aria-describedby="gameLogWarning" placeholder="未入力" value="'+(games(S)===null?'':games(S))+'" '+(ctx.mode<0?'disabled':'')+'><button type="button" class="hd-btn" data-action="setNormalPlays" '+(ctx.mode<0?'disabled':'')+'>更新</button></div><div id="gameLogWarning" class="dec21-warning" role="alert"></div>'+
      '<div class="dec21-actions"><button type="button" class="hd-btn" data-action="clearNormalPlays" '+(games(S)===null?'disabled':'')+'>未入力に戻す</button></div>'+
      '<div class="hint">ユニメモの「通常プレイ数」をそのまま入力して更新します。CZ・BTの回数も同じ集計期間で記録してください。総プレイ数ではありません。</div></section>'+
      '<section class="sec"><div class="sec-h">初当たり確率</div><div class="dec21-summary" data-observation-summary>'+totals(S).slice(0,2).map((r,i)=>html(r.label)+' '+r.value+'回 ／ '+rateText(S,i)).join('<br>')+'</div><p class="hint">通常プレイ数と同じ期間の初当たりから算出します。未入力・0回・通常プレイ数より回数が多い場合・初当たりか引き戻しか不明があるときは「—」。BT終了後のCZが未区分の場合はCZの初当たり確率も「—」。同じ期間に漏れなく数えた回数で比較してください。</p></section>'+
      inputKeys.map(k=>section(ctx,k)).join('');
  }
  function suggest(ctx){
    const S=ctx.S;
    return css+'<section class="sec"><div class="sec-h">記録した確定演出</div><div class="dec21-best" data-strongest>'+html(best(S))+'</div><p class="hint">出現した示唆のうち、最も高い設定下限（濃厚）を表示します。画面と枠色を確認して該当する行に記録してください。金枠は復帰なしまで確認できた回だけが設定4以上濃厚です。</p></section>'+
      hintKeys.map(k=>section(ctx,k)).join('')+'<p class="hint dec21-links">出典：'+links()+'</p>';
  }
  function refs(){
    const specTable='<table class="spec"><thead><tr>'+headers.map(h=>'<th scope="col">'+html(h)+'</th>').join('')+'</tr></thead><tbody>'+
      reference.map(r=>'<tr><th scope="row">'+r[0]+'</th>'+r.slice(1).map((v,i)=>'<td>'+(i===2?v.toFixed(1)+'%':'1/'+v.toFixed(1))+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
    return css+`<div class="b4-ref">

      <div class="b4-jumps"><button type="button" data-ref="A">A　基本スペック</button><button type="button" data-ref="B">B　設定差</button><button type="button" data-ref="C">C　設定示唆</button><button type="button" data-ref="D">D　実戦示唆</button></div>
      <section id="b4-ref-A">
      <h2>A　基本スペック</h2>
      <details open><summary>初当たり・出玉率</summary>${specTable}
      <p>${html(refNote)}</p></details>
      <details><summary>天井・設定変更・純増</summary>
      <table>
      <tr><th>項目</th><th>目安</th></tr>
      <tr><td>BT間天井</td><td>1,200GでBT</td></tr>
      <tr><td>設定変更後</td><td>800GでBT・高確A開始50%</td></tr>
      <tr><td>50枚あたり</td><td>約30.6G</td></tr>
      <tr><td>純増</td><td>約1.1〜5.3枚/G</td></tr></table>
      <p>破幻ラインは天井より手前。<button type="button" data-ref="D">到達後の違いを見る ↓</button></p></details></section>
      <section id="b4-ref-B">
      <h2>B　設定差</h2>
      <p><b>条件別の記録</b><br>当選率は当選÷（当選＋非当選）。状態・成立役・抽選結果が分からない回は率に混ぜません。前兆中など対象の抽選が行われない回も含めません。</p>
      <details open><summary>巻物・強ベル → CZ</summary>
      <table>
      <tr><th>状態</th><th>当選率</th></tr>
      <tr><td>通常・高確A</td><td>14.0%（設定1）</td></tr>
      <tr><td>高確B</td><td>50.0%（全設定共通）</td></tr></table>
      <p>通常・高確Aは設定差の可能性あり。設定2〜6の数値は未確認。<b>高確Bは別集計。</b> CZ前兆中とBT前兆の残り8G以下はストック抽選。</p></details>
      <details><summary>強チェリー・強ベル → BT直撃</summary>
      <table>
      <tr><th>状態</th><th>設定1の当選率</th></tr>
      <tr><td>通常</td><td>14.8%</td></tr>
      <tr><td>高確A・B</td><td>48.3%</td></tr></table>
      <p>設定2〜6の数値は未確認。開眼前兆中も直撃抽選あり。CZとBTの両方に当たる場合もある。</p></details></section>
      <section id="b4-ref-C">
      <h2>C　設定示唆</h2>
      <details open><summary>BT終了時｜ユニバプレート</summary>
      <table>
      <tr><th>種類</th><th>示唆</th></tr>
      <tr><td>銅</td><td>設定2以上濃厚</td></tr>
      <tr><td>銀</td><td>設定3以上濃厚</td></tr>
      <tr><td>金</td><td>設定4以上濃厚</td></tr>
      <tr><td>花火柄</td><td>設定5以上濃厚</td></tr>
      <tr><td>虹</td><td>設定6濃厚</td></tr></table>
      <p><b>金プレートと金枠の終了画面は別。</b> 枠色にこの表は使えません。</p></details>
      <details><summary>終了画面・CZ失敗ボイス</summary>
      <table>
      <tr><th>枠色</th><th>BT終了画面</th><th>示唆</th></tr>
      <tr><td>白</td><td>駿府城</td><td>デフォルト</td></tr>
      <tr><td>青</td><td>朧</td><td>偶数設定 期待度UP</td></tr>
      <tr><td>緑</td><td>弦之介</td><td>設定3・5・6 期待度UP</td></tr>
      <tr><td>赤</td><td>鷹</td><td>高設定 期待度UP</td></tr>
      <tr><td>金</td><td>弦之介＆朧</td><td>BT復帰なしなら設定4以上濃厚</td></tr></table>
      <p>緑は設定2・4の否定ではありません。赤は設定3でも出現例があり、下限には使いません。金枠は金プレートとは別です。復活も32G以内の当選による引き戻しもないことを確認します。前兆・CZが32Gをまたいだときは結果まで確認し、途中やめは未確認。</p>
      <p>CZ失敗の次ゲームで水晶が光ったら、タッチまたはCHANCEボタンでボイス確認。CZ失敗ボイスの設定別の意味は調査中。</p></details>
      <details><summary>獲得枚数表示</summary><table><tr><th>表示</th><th>示唆</th></tr><tr><td>456枚突破！</td><td>設定4以上濃厚</td></tr><tr><td>666枚突破！</td><td>設定6濃厚</td></tr></table><p>画面中央の「○○枚突破！」だけを記録します。獲得枚数や上乗せが同じ数字だっただけでは押しません。</p></details></section>
      <section id="b4-ref-D">
      <h2>D　実戦示唆</h2>
      <details open><summary>破幻ラインと天井の違い</summary>
      <table>
      <tr><th>条件</th><th>破幻ライン</th><th>BT間天井</th></tr>
      <tr><td>通常の初期値</td><td>1,100G</td><td>1,200G</td></tr>
      <tr><td>設定変更後</td><td>700G</td><td>800G</td></tr></table>
      <p>設定変更後の700Gは初回BTまで。<b>ライン到達だけでは当選しません。</b> 到達時に前兆中、または到達後〜天井前にCZ・BT直撃当選で破幻チャレンジへ。<br><br>天井ではBTに当選し、次の破幻ラインが300G以上短縮。短縮は破幻当選までBTをまたいで維持。開眼失敗・チャンス目でも短縮の可能性あり。</p></details>
      <details open><summary>鷹の眼・炎ベル｜残りptの見方</summary>
      <table>
      <tr><th>見たもの</th><th>意味</th></tr>
      <tr><td>共通ベル</td><td>抽選で1pt獲得。最大32pt</td></tr>
      <tr><td>鷹の眼が点滅</td><td>ポイント獲得の示唆</td></tr>
      <tr><td>BETで点灯</td><td>規定到達。次の共通ベルで変換</td></tr>
      <tr><td>炎ベルを含むハズレ目</td><td>出現頻度で残りptを示唆</td></tr></table>
      <p>変換先はチャンスベルと強ベルが各50%。<b>炎ベルの回数と残りptの対応は未判明。</b> 点滅の見逃しにも注意。<br><a target="_blank" rel="noopener" href="basilisk4-bell.html">実戦考察｜炎ベルの出現頻度 ↗</a></p></details>
      <details open><summary>BT単発後・高確の見分け方</summary>
      <table>
      <tr><th>契機・演出</th><th>示唆</th></tr>
      <tr><td>BTが1セットで終了</td><td>50%で開眼モードE</td></tr>
      <tr><td>液晶の同色リプレイ</td><td>高確B当選を示唆</td></tr>
      <tr><td>土岐峠</td><td>高確（A・B）を示唆。前兆でも移行</td></tr></table>
      <p>開眼モードは高確Bの抽選に関係。単発だけで次のCZ当選は確定しません。<br><a target="_blank" rel="noopener" href="basilisk4-kaigan-mode.html">実戦考察｜同色リプレイと開眼モードE ↗</a></p></details>
      <details><summary>BT開始画面｜ループストック率</summary>
      <table><tr><th>開始画面</th><th>示唆</th></tr>
      <tr><td>弦之介</td><td>25・50・66・80%のいずれも可能</td></tr>
      <tr><td>朧</td><td>50%以上濃厚</td></tr>
      <tr><td>天膳</td><td>80%濃厚</td></tr></table>
      <p>争忍の刻のセット開始時のBTストック抽選率で、BT全体の継続率とは別です。奇数設定ほど上位が選ばれやすい可能性があると解析媒体に記載されていますが、設定別の振り分けは未公表のため、この画面だけでは設定を絞れません（12/27 ちょんぼりすた）。</p></details>
      <details><summary>状況別ステージ</summary><table class="audit-stage"><tr><th>ステージ</th><th>通常時</th><th>BT終了時</th><th>CZ終了時</th></tr>
      <tr><td>甲賀卍谷</td><td>基本</td><td>基本</td><td>基本</td></tr>
      <tr><td>伊賀鍔隠れ</td><td>基本</td><td>破幻ライン到達濃厚</td><td>基本</td></tr>
      <tr><td>土岐峠</td><td>高確（A・B）か前兆の示唆</td><td>高確A以上濃厚</td><td>高確A以上濃厚</td></tr>
      <tr><td>弾正屋敷</td><td>前兆示唆</td><td>記載なし</td><td>BT前兆濃厚</td></tr>
      <tr><td>弾正屋敷（赤月）・駿府城</td><td>前兆示唆</td><td>記載なし</td><td>記載なし</td></tr></table>
      <p>高確A以上か前兆：木彫りのフクロウ／青文字セリフ（ともにハズレ・通常リプレイ・共通ベル時）、将監の釣りでハズレ。</p>
      <p>高確Bか前兆：予告音だけで何もなし、木彫り第3停止のカエルでハズレ、夜叉丸と蛍火の土産なしでハズレ。前兆中の場合もあるため、高確とは確定しません。詳しくは出典へ。</p></details></section>
      <footer>解析情報・出典（2026年12月25日確認、BT開始画面は12月27日追加）
        <a href="${source}" target="_blank" rel="noopener">ちょんぼりすた｜スペック・設定差・示唆</a>
        <a href="https://nana-press.com/kaiseki/machine/1267/41636/" target="_blank" rel="noopener">ななプレス｜ベルポイントと鷹の眼</a>
        <a href="${extraSources[1][1]}" target="_blank" rel="noopener">DMMぱちタウン｜CZ合算・高確A</a>
        <a href="${extraSources[0][1]}" target="_blank" rel="noopener">メーカー公式</a>
      </footer>
    </div>`;
  }
  function template(ctx){
    const S=ctx.S;
    return '設定判別メモ｜'+title+'\n通常プレイ数 '+gText(S)+'／'+totals(S).map(({label,value},i)=>label+' '+value+'回'+(i<2?'（'+rateText(S,i)+'）':'')).join('／')+'\n確定演出：'+best(S)+'\n'+
      keys.map(k=>{const records=groups[k].rows.filter(r=>n(S,k,r[0])>0);return records.length?'\n■'+groups[k].label+'\n'+records.map(r=>r[1]+' ×'+n(S,k,r[0])).join('\n')+'\n':'';}).join('')+'\nby slot-tools.jp\n解析出典:ちょんぼりすた'+creditExtra;
  }
  window.CheckerConfigs[configId]={
    uiV2:true,nanaCollab:false,storageKey:storageKey,defaults,mergeKeys:keys,sourceUrl:source,normalizeState,
    actions:{
      baziKaigan(ctx){
        const s=ctx.S,k='kaigan',v=n(s,'cz',k),d=ctx.mode<0?-1:1;
        if(d<0&&v<=linked(s,k)||!Number.isSafeInteger(v+d))return false;
        s.cz[k]=v+d;return '開眼チャレンジ '+(d>0?'＋1':'−1');
      },
      hagenEntry:ctx=>changeHagen(ctx,false),
      hagenSuccess:ctx=>changeHagen(ctx,true),
      setNormalPlays(ctx){
        if(ctx.mode<0)return false;
        const field=document.getElementById('gameLogIn'),warning=document.getElementById('gameLogWarning');
        const raw=String(field?.value??'').trim(),v=Number(raw);
        if(!/^\d+$/.test(raw)||!Number.isSafeInteger(v)||v<0){
          if(warning)warning.textContent='通常プレイ数は0以上の整数で入力してください。';
          field?.setAttribute('aria-invalid','true');
          return false;
        }
        if(v===games(ctx.S))return false;
        ctx.S.normalPlays=v;
        return '通常プレイ数 '+v+'G に更新';
      },
      clearNormalPlays(ctx){if(games(ctx.S)===null)return false;ctx.S.normalPlays=null;return '通常プレイ数を未入力に戻しました';}
    },
    pages:(ctx,card)=>[()=>input(ctx),()=>suggest(ctx),refs,card],
    template,compactTemplate:template,
    share:{title:title+' 設定判別メモ',hashtags:tags},
    card:{title,metaText:(ctx,date)=>date+'  通常プレイ数 '+gText(ctx.S),titleFitMax:650,footerTags:tags,
      downloadName:configId+'_check.png',detailDownloadName:configId+'_check_detail.png',
      blocks:({S})=>totals(S).map(({label,value})=>[label==='初当り合算（確認分）'?'合算確認分':label,value+'回']),
      chart:({S})=>({title:'初当たり回数',x:130,step:280,width:95,items:chartDefs.map(([label,p])=>({label,value:chartValue(S,p)}))}),
      bottom:({S})=>({title:'サマリー',startY:760,rowGap:44,fontSize:22,columns:[
        {x:70,items:[{text:best(S),value:strongRank(S),active:strongRank(S)>0,color:'#ffc94d'}]},
        {x:560,items:[{text:'通常プレイ数 '+gText(S),value:games(S)??0},{text:'CZ初当たり '+rate(S,0),value:rate(S,0)==='—'?0:1},{text:'BT初当たり '+rate(S,1),value:rate(S,1)==='—'?0:1}]}
      ]}),
      detail:({S})=>keys.map(k=>({title:groups[k].label,items:groups[k].rows.filter(r=>n(S,k,r[0])>0).map(r=>({label:r[1],value:n(S,k,r[0]),hot:r[3]>0}))}))
    }
  };

// ナナちゃんのテンプレ。条件別カウントは既存のCZ・BT初当りや設定推測に加えない。
(function(){
  'use strict';
  const c=window.CheckerConfigs.basilisk4Test;
  // 旧テスト版で入力済みの小役は消さず、そのまま保持する。
  const roles=[['chance','チャンスベル'],['scroll','巻物'],['weak','弱チェリー'],['strong','強チェリー'],['bell','強ベル']];
  const cz=[['normalScroll','通常・巻物'],['normalBell','通常・強ベル'],['aScroll','高確A・巻物'],['aBell','高確A・強ベル'],['bBoth','高確B・巻物／強ベル']];
  const bt=[['normalWeak','通常・弱レア'],['normalStrong','通常・強レア'],['highWeak','高確・弱レア'],['highStrong','高確・強レア']];
  const end=[['castle','駿府城','白','デフォルト','#f1f3fa'],['oboro','朧','青','偶数設定 期待度UP','#99c8ff'],['gennosuke','弦之介','緑','設定3・5・6 期待度UP','#86f7ae'],['hawk','鷹（赤枠）','赤','高設定 期待度UP','#ff929c'],['pair','弦之介・朧','金','BT復帰なしなら設定4以上濃厚','#ffdc6d']];
  const goldInstruction='復活も、32G以内の当選による引き戻しも無かったと確認できたら「復帰なし」。途中でやめたときは未確認のままにします。金プレートとは別です。';
  const goldWarning=ctx=>{const x=goldResult(ctx.S);return !x.valid?'金枠の合計より結果の回数が多くなっています。先に結果を減らしてください。':'';};
  const goldError=msg=>{if(typeof document!=='undefined'){const el=document.getElementById('auditGoldWarning');if(el)el.textContent=msg;}return false;};
  c.actions.goldPair=ctx=>{
    const x=goldResult(ctx.S),d=ctx.mode<0?-1:1,next=x.pair+d;
    if(!x.valid)return goldError(goldWarning(ctx));
    if(d<0&&x.unknown===0)return goldError('未確認が0回です。先に金枠の結果を減らしてください。');
    if(!Number.isSafeInteger(next)||next<0)return false;
    ctx.S.nanaEnd.pair=next;return '弦之介・朧 '+(d>0?'＋1':'−1');
  };
  c.actions.goldAllocate=(ctx,data)=>{
    const k=data.kind;if(!['noReturn','returned'].includes(k))return false;
    const x=goldResult(ctx.S),d=ctx.mode<0?-1:1,next=x[k]+d;
    if(d>0&&(!x.valid||x.unknown===0))return goldError(x.valid?'先に金枠の出現回数を記録してください。':goldWarning(ctx));
    if(!Number.isSafeInteger(next)||next<0)return false;
    ctx.S.goldResult[k]=next;return (k==='noReturn'?'復帰なし':'復帰した')+(d>0?' ＋1':' −1');
  };
  function goldControls(ctx){
    const x=goldResult(ctx.S),minus=ctx.mode<0;
    const button=(k,label)=>'<button type="button" class="hd-btn" data-action="goldAllocate" data-kind="'+k+'" '+((minus?x[k]===0:!x.valid||x.unknown===0)?'disabled':'')+'>'+label+' '+x[k]+'回 '+(minus?'−':'＋')+'</button>';
    return '<div class="audit-result"><div>未確認 '+(x.valid?x.unknown+'回':'—')+'</div><div class="audit-buttons">'+button('noReturn','復帰なし')+button('returned','復帰した')+'</div><p class="hint" data-fold="no">'+goldInstruction+' 前兆・CZが32Gをまたいだら結果まで確認してください。</p><div class="dec21-warning" id="auditGoldWarning" role="alert">'+goldWarning(ctx)+'</div></div>';
  }
  function endControls(ctx){
    return '<div class="cgrid">'+end.map(([id,label,color,hint,tone])=>{
      const displayLabel=id==='hawk'?'鷹':label;
      let row=ctx.crow('nanaEnd.'+id,displayLabel,hint,false).replace('class="nm">'+displayLabel+'<','class="nm"><span style="color:'+tone+'">'+displayLabel+'（'+color+'）</span><');
      if(id==='pair')row=row.replace('data-c="nanaEnd.pair"','data-action="goldPair"').replace('class="plus"','class="b4-direct-plus"')+goldControls(ctx);
      return row;
    }).join('')+'</div>';
  }
  const config={nanaRole:roles,nanaCz:cz.flatMap(([id,label])=>[[id+'Hit',label],[id+'Miss',label]]).concat([['unknown','謎当たり']]),nanaBt:bt.flatMap(([id,label])=>[[id+'Hit',label],[id+'Miss',label]]),nanaEnd:end};
  const count=(s,k,id)=>Number.isSafeInteger(s[k]?.[id])&&s[k][id]>=0?s[k][id]:0;
  const rate=(s,k,id)=>{const h=count(s,k,id+'Hit'),m=count(s,k,id+'Miss');return h+'/'+(h+m);};
  const plateLine=s=>{
    const rows=groups.plate.rows.slice().sort((a,b)=>b[3]-a[3]).filter(([id])=>n(s,'plate',id)>0);
    return rows.length?['','■ユニバプレート▶︎ '+rows.map(([id,label])=>label+'×'+n(s,'plate',id)).join('・')+'（設定'+rows[0][3]+(rows[0][3]===6?'':'以上')+'濃厚）']:[];
  };
  const additionalLines=s=>{
    const out=[],coins=groups.over.rows.filter(([id])=>n(s,'over',id)>0);
    if(coins.length)out.push('■獲得枚数表示▶︎ '+coins.map(([id,label,note])=>label.replace('！','')+'×'+n(s,'over',id)+'（'+note+'）').join('・'));
    const x=goldResult(s);
    // 未確認だけの旧記録は既存テンプレのまま。結果を振り分けたら内訳を追記。
    if(x.noReturn||x.returned)out.push('■金枠の結果▶︎ '+(x.valid?'復帰なし×'+x.noReturn+(x.noReturn?'（設定4以上濃厚）':'')+'・復帰×'+x.returned+'・未確認×'+x.unknown:'回数要確認（復帰なし×'+x.noReturn+'・復帰×'+x.returned+'）'));
    return out.length&&!plateLine(s).length?['',...out]:out;
  };
  // 役別の試験版で入力した分を、対応する合算へ一度だけ戻す。
  const restoreBtGroups=state=>{
    const prior=state.roleBreakdownArchive;
    const archive=prior&&typeof prior==='object'&&!Array.isArray(prior)?{...prior}:{};
    let changed=false;
    for(const mode of ['normal','high']){
      for(const [role,type] of [['Chance','Weak'],['Scroll','Weak'],['Weak','Weak'],['Strong','Strong'],['Bell','Strong']]){
        for(const result of ['Hit','Miss']){
          const key=mode+'Role'+role+result;
          if(!Object.hasOwn(state,key))continue;
          const totalKey=mode+type+result;
          const added=count({bt:state},'bt',key);
          if(added){
            const total=state[totalKey]+added;
            if(!Number.isSafeInteger(total))continue;
            state[totalKey]=total;
            archive[key]=(archive[key]??0)+added;
            changed=true;
          }
          delete state[key];
        }
      }
    }
    if(changed)state.roleBreakdownArchive=archive;
  };
  const normal=c.normalizeState;
  c.mergeKeys=c.mergeKeys.concat(Object.keys(config),["goldResult"]);
  const baseDetail=c.card.detail;
  c.card.detail=ctx=>baseDetail(ctx).concat(Object.entries(config).filter(([k])=>k!=='nanaRole').map(([k,rows],i)=>({title:['CZ抽選の記録','BT抽選の記録','BT終了画面'][i],items:rows.filter(([id])=>count(ctx.S,k,id)>0).map(([id,label])=>({label:label+(id.endsWith('Hit')?' 当選':id.endsWith('Miss')?' 非当選':''),value:count(ctx.S,k,id)}))})));
  const oldDetail=c.card.detail;
  c.card.detail=ctx=>{
    const x=goldResult(ctx.S),items=x.pair||x.noReturn||x.returned?[
      {label:x.valid?'復帰なし':'復帰なし（要確認）',value:x.noReturn,hot:x.valid&&x.noReturn>0},
      {label:'復帰した',value:x.returned,hot:false},
      {label:x.valid?'未確認':'内訳要確認',value:x.valid?x.unknown:0,hot:false,show:x.valid?x.unknown>0:true,text:x.valid?'未確認 ×'+x.unknown:'金枠内訳 要確認'}
    ]:[];
    return oldDetail(ctx).concat([{title:'金枠の結果',items}]);
  };
  for(const [k,rows] of Object.entries(config)){
    c.defaults[k]=Object.fromEntries(rows.map(([id])=>[id,0]));
  }
  c.normalizeState=s=>{
    s=normal(s);
    for(const [k,rows] of Object.entries(config)){
      s[k]=s[k]&&typeof s[k]==='object'&&!Array.isArray(s[k])?{...s[k]}:{};
      for(const [id] of rows)s[k][id]=count(s,k,id);
    }
    restoreBtGroups(s.nanaBt);
    return s;
  };
  const header=(label,body,note='')=>'<section class="sec dec21"><div class="sec-h">'+label+'</div>'+body+(note?'<p class="hint">'+note+'</p>':'')+'</section>';
  const plain=(ctx,k,rows)=>'<div class="cgrid">'+rows.map(([id,label])=>ctx.crow(k+'.'+id,label,'',false)).join('')+'</div>';
  const rateCss='<style>.bazi-rate-group{margin:9px 0 12px}.bazi-rate-state{font-size:13px;font-weight:700;color:var(--gold);margin:0 0 4px}.bazi-rate-row{display:grid;grid-template-columns:minmax(0,1fr) 100px;align-items:center;gap:4px;border-bottom:1px solid var(--line);padding:3px 0}.bazi-rate-role{font-size:13px;overflow-wrap:anywhere}.bazi-rate-count{font-size:14px;font-variant-numeric:tabular-nums;text-align:center;overflow-wrap:anywhere}.bazi-rate-row button{min-width:0;min-height:44px;padding:3px 1px;font-size:11px;white-space:nowrap}.bazi-rate-row button:first-of-type{color:var(--pink);border-color:var(--pink-dim)}</style>';
  const bucket=(ctx,k,state,rows)=>'<div class="bazi-rate-group"><h3 class="bazi-rate-state">'+state+'</h3>'+rows.map(([id,role])=>{
    const label=state+'・'+role;
    return '<div class="bazi-rate-row"><span class="bazi-rate-role">'+role+'</span><span class="bazi-rate-count" aria-label="'+label+'の当選／抽選回数">'+rate(ctx.S,k,id)+'</span>'+'</div>';
  }).join('')+'</div>';
  const pages=c.pages;
  c.pages=(ctx,card)=>{
    const [input,hints,reference,cardPage]=pages(ctx,card);
    return [
      ()=>input()+rateCss+
        header('CZ当選率','<p class="hint">表示は当選／抽選回数。下部で役を記録し、前兆終了後に結果を登録します。</p>'+
          bucket(ctx,'nanaCz','通常',[['normalScroll','巻物'],['normalBell','強ベル']])+
          bucket(ctx,'nanaCz','高確A',[['aScroll','巻物'],['aBell','強ベル']])+
          bucket(ctx,'nanaCz','高確B',[['bBoth','巻物／強ベル']])+plain(ctx,'nanaCz',[['unknown','謎当たり']]),
          '契機が不明な当選は抽選回数に入れません。高確Bは全設定共通50％。')+
        header('BT当選率','<p class="hint">表示は当選／抽選回数。</p>'+
          bucket(ctx,'nanaBt','通常',[['normalWeak','弱レア'],['normalStrong','強レア']])+
          bucket(ctx,'nanaBt','高確',[['highWeak','弱レア'],['highStrong','強レア']]),
          '弱レア：チャンスベル・巻物・弱チェリー。強レア：強チェリー・強ベル。高確はA・Bをまとめます。CZ経由のBT成功とは別集計です。レア役でCZ・BTの同時当選が確認できたら、それぞれに1回記録します。'),
      ()=>hints()+header('BT終了画面',endControls(ctx),'ユニバプレートは別欄です。'),
      reference,
      cardPage
    ];
  };
  c.nanaCollab=true;
  c.template=({S:s,nanaCreditText})=>[
    'バジリスク4 設定判別テンプレート','',
    '設定判別の時に','メモしやすいテンプレです📝','',
    '今回は"小役に設定差なし"','',
    'カウンター・ユニメモ推奨❗️','BC赤頭.青頭 振り分け/BT継続率など','細かな判別要素あり','','-','',
    '■小役カウンター',
    '通常 巻物/強ﾍﾞﾙ→CZ',
    '通常 ﾁｬﾝｽﾍﾞﾙ/巻物/弱ﾁｪ/強ﾁｪ/強ﾍﾞﾙ→AT',
    '','-','','■CZ当選率',
    '通常巻物　▶︎ '+rate(s,'nanaCz','normalScroll')+' ・通常強ﾍﾞﾙ   ▶︎ '+rate(s,'nanaCz','normalBell'),
    '高確A巻物▶︎ '+rate(s,'nanaCz','aScroll')+' ・高確A強ﾍﾞﾙ▶︎ '+rate(s,'nanaCz','aBell'),'',
    '高確Ｂ巻物.強ﾍﾞﾙ▶︎ '+rate(s,'nanaCz','bBoth'),
    '謎当たり▶︎ '+count(s,'nanaCz','unknown')+'回',
    '↪︎Bは全設定共通50％','',
    '■開眼ﾁｬﾚﾝｼﾞ▶︎ '+count(s,'cz','kaigan')+'回',
    '■破幻ﾁｬﾚﾝｼﾞ▶︎ '+count(s,'cz','hagen')+'回','','■BT当選率',
    '通常 弱ﾚｱ▶︎ '+rate(s,'nanaBt','normalWeak'),
    '通常 強ﾚｱ▶︎ '+rate(s,'nanaBt','normalStrong'),
    '-','高確 弱ﾚｱ▶︎ '+rate(s,'nanaBt','highWeak'),
    '高確 強ﾚｱ▶︎ '+rate(s,'nanaBt','highStrong'),
    '↪︎CZ.AT同時当選あり(CZが先)','','■AT終了画面',
    ...['駿府城　','朧　　　','弦之介　','鷹(赤枠) ','弦之介.朧'].map((label,i)=>label+'▶︎ '+count(s,'nanaEnd',end[i][0])+'回'),
    ...plateLine(s),
    ...additionalLines(s),
    '', 'by slot-tools.jp',nanaCreditText?.('text')||'ﾃﾝﾌﾟﾚ:鈴白なな様 @nana_szsr','解析出典:ちょんぼりすた様'
  ].join('\n');
})();
})();

// レア役は成立時の状態を1件に固定し、CZ・BTの結果を独立して後から確定。
// 既存の集計値は旧記録として保持し、イベント分を表示時だけ加える。
(function(){
  'use strict';
  if(typeof window==='undefined')return;
  const c=window.CheckerConfigs.basilisk4Test;
  const names=['巻物','強ベル','弱チェリー','強チェリー','チャンスベル'];
  const states=['通常','高確A','高確B','不明'];
  const words={'?':'未確認',H:'当選',M:'非当選',x:'対象外',U:'契機不明'};
  const validG=v=>Number.isSafeInteger(v)&&v>=0&&v<=999999;
  const readG=v=>{const s=String(v??'').normalize('NFKC').trim();return /^\d{1,6}$/.test(s)?Number(s):null;};
  const validEvent=e=>e&&Number.isSafeInteger(e.id)&&e.id>0&&Number.isInteger(e.p)&&e.p>=0&&e.p<4&&Number.isInteger(e.r)&&e.r>=0&&e.r<5&&Object.hasOwn(words,e.c)&&Object.hasOwn(words,e.b)&&(e.g===null||validG(e.g));
  const events=s=>Array.isArray(s.baziEvents)?s.baziEvents.filter(validEvent):[];
  const pending=e=>e.b==='?'||(e.r<2&&e.c==='?');
  function project(s){
    const out={...s,nanaCz:{...s.nanaCz},nanaBt:{...s.nanaBt}};
    const add=(k,id,v)=>{if(v==='H'||v==='M'){const key=id+(v==='H'?'Hit':'Miss');out[k][key]=(out[k][key]||0)+1;}};
    for(const e of events(s)){
      if(e.p===3)continue;
      if(e.r<2)add('nanaCz',e.p===2?'bBoth':(e.p?'a':'normal')+(e.r?'Bell':'Scroll'),e.c);
      add('nanaBt',(e.p?'high':'normal')+([1,3].includes(e.r)?'Strong':'Weak'),e.b);
    }
    return out;
  }
  c.defaults.baziEvents=[];c.defaults.baziNowG=null;c.defaults.baziPhase=0;
  const normalize=c.normalizeState;
  c.normalizeState=s=>{s=normalize(s);s.baziNowG=validG(s.baziNowG)?s.baziNowG:null;if(!Array.isArray(s.baziEvents))s.baziEvents=[];if(!Number.isInteger(s.baziPhase)||s.baziPhase<0||s.baziPhase>3)s.baziPhase=0;return s;};
  const template=c.template,detail=c.card.detail;
  c.template=ctx=>template({...ctx,S:project(ctx.S)});
  c.card.detail=ctx=>detail({...ctx,S:project(ctx.S)});
  const title=e=>'#'+e.id+' '+(e.g==null?'':e.g+'G ')+states[e.p]+'・'+names[e.r];
  const elapsed=(e,g)=>e.g!=null&&g!=null&&g>=e.g?' ＋'+(g-e.g)+'G':'';
  const status=e=>(e.r<2?'CZ '+words[e.c]+'　':'')+'BT '+words[e.b];
  const czNames={kaigan:'開眼チャレンジ',hagen:'破幻チャレンジ'};
  const entry=e=>e?.czEntry&&Object.hasOwn(czNames,e.czEntry.type)&&['add','link'].includes(e.czEntry.source)?e.czEntry:null;
  const clearCzOnMiss=(old,next)=>old.c==='H'&&next.c==='M'&&!!entry(old);
  const countLabel=s=>'開眼 '+s.cz.kaigan+'回 ／ 破幻 '+s.cz.hagen+'回';
  const needsEntry=e=>e.r<2&&e.c==='H'&&!entry(e);
  c.baziTrialModelNeedsEntry=needsEntry;
  const entryLabel=e=>needsEntry(e)?'<br>開眼・破幻 未入力':entry(e)?'<br>'+czNames[entry(e).type]+'（'+(entry(e).source==='add'?'履歴から追加':'記録済みをひも付け')+'）':'';
  const linked=(s,k,id)=>events(s).filter(e=>e.id!==id&&entry(e)?.type===k).length;
  function updateEntry(s,old,next,id){
    if(next!==null&&(!next||!Object.hasOwn(czNames,next.type)||!['add','link'].includes(next.source)))return 'CZの登録方法を選んでください。';
    if((old?.type??null)===(next?.type??null)&&(old?.source??null)===(next?.source??null))return null;
    const cz={...s.cz},bt={...s.bt};
    if(old?.source==='add'){cz[old.type]--;if(old.type==='hagen')bt.hagen--;}
    if(next?.source==='add'){cz[next.type]++;if(next.type==='hagen')bt.hagen++;}
    if(next?.source==='link'&&(cz[next.type]<=linked(s,next.type,id)||(next.type==='hagen'&&bt.hagen<=linked(s,'hagen',id))))return 'ひも付けられる直接入力の記録がありません。';
    if(![cz.kaigan,cz.hagen,bt.hagen].every(v=>Number.isSafeInteger(v)&&v>=0)||cz.hagen<cz.hagenSuccess)return '破幻を取り消す前に、対応する成功回数を減らしてください。';
    s.cz=cz;s.bt=bt;return null;
  }
  function change(s,payload){
    const a=events(s); if(Array.isArray(s.baziEvents)&&a.length!==s.baziEvents.length)return false; const i=a.findIndex(e=>e.id===payload.id);
    if(payload.kind==='g'){
      if(payload.g!==null&&!validG(payload.g))return false;
      if(s.baziNowG===payload.g)return false;
      s.baziNowG=payload.g;return '現在ゲーム数を更新';
    }
    if(payload.kind==='phase'){
      if(!Number.isInteger(payload.p)||payload.p<0||payload.p>3)return false;
      if(s.baziPhase===payload.p&&s.baziNowG===payload.g)return false;
      s.baziPhase=payload.p;if(payload.g===null||validG(payload.g))s.baziNowG=payload.g;return '状態 '+states[payload.p];
    }
    if(payload.kind==='add'){
      const e={id:Math.max(0,...a.map(e=>e.id))+1,p:payload.p,r:payload.r,g:payload.g,c:payload.r<2?'?':'x',b:'?'};
      if(!validEvent(e))return false;
      s.baziNowG=e.g;s.baziEvents=[...a,e];return title(e)+' を記録';
    }
    if(payload.kind==='edit'){
      if(i<0||!validEvent(payload.event)||payload.event.id!==payload.id)return false;
      const e={...payload.event,c:payload.event.r<2?payload.event.c:'x'};
      const old=entry(a[i]), clear=clearCzOnMiss(a[i],e);
      if(clear)delete e.czEntry;
      const next=entry(e);
      if(e.czEntry!=null&&!next)return false;
      if(updateEntry(s,old,next,e.id))return false;
      s.baziEvents=a.map(x=>x.id===e.id?e:x);
      return title(e)+(clear?(old.source==='add'?'：非当選に変更し、履歴から追加した回数も修正しました':'：非当選に変更し、ひも付けを解除しました。直接入力の回数は変更していません'):' を更新')+(old||next?'（'+countLabel(s)+'）':'');
    }
    if(payload.kind==='delete'){
      if(i<0||updateEntry(s,entry(a[i]),null,payload.id))return false;
      s.baziEvents=a.filter(e=>e.id!==payload.id);return title(a[i])+' を取消'+(entry(a[i])?'（'+countLabel(s)+'）':'');
    }
    if(payload.kind==='unknown'){
      if(!['c','b','both'].includes(payload.key)||!Array.isArray(payload.ids))return false;
      let n=0;
      s.baziEvents=a.map(e=>{
        if(!payload.ids.includes(e.id))return e;
        const x={...e};
        if(payload.key!=='b'&&e.r<2&&e.c==='?')x.c='U';
        if(payload.key!=='c'&&e.b==='?')x.b='U';
        if(x.c!==e.c||x.b!==e.b)n++;
        return x;
      });
      return n?'契機不明 '+n+'件':false;
    }
    return false;
  }
  c.actions.baziTrial=(ctx,d)=>{
    let p;try{p=JSON.parse(d.payload);}catch{return false;}
    if(ctx.mode<0&&p.kind==='add')return false;
    const result=change(ctx.S,p);if(result&&p.kind!=='g'&&p.kind!=='phase'&&Object.hasOwn(p,'nowG')&&(p.nowG===null||validG(p.nowG)))ctx.S.baziNowG=p.nowG;return result;
  };
  // Nodeでも同じ計算を検証できる。
  c.baziTrialModel={events,project,change,pending,readG};
  let selected=null,collapsed=false,serial=0;
  const opens=new Set(),btn=(t,f,cls='')=>'<button type="button" class="'+cls+'" data-b4="'+f+'">'+t+'</button>';
  const row=a=>'<div class="b4-grid">'+a.join('')+'</div>';
  const pages=c.pages;
  c.pages=(ctx,card)=>{
    const p=pages({...ctx,S:project(ctx.S)},card);
    return p.map((fn,i)=>()=>{const stamp=++serial;if(typeof queueMicrotask==='function')queueMicrotask(()=>{if(stamp===serial&&typeof document!=='undefined')render(ctx,i);});
      return fn()+(i===0?'<button type="button" hidden id="b4Action" data-action="baziTrial"></button>':'');
    });
  };
  // The engine replaces the tab DOM on every render. Bind only to the active view.
  let refEvents;
  function bindReferences(main){
    const root=main.querySelector('.b4-ref');
    if(!root)return;
    refEvents=new AbortController();
    const options={signal:refEvents.signal};
    const bar=root.querySelector('.b4-jumps');
    const buttons=[...bar.querySelectorAll('button')];
    const sections=[...root.querySelectorAll('section')];
    const offset=el=>el.getBoundingClientRect().top-main.getBoundingClientRect().top-bar.offsetHeight-8;
    let requested=null;
    function mark(){
      const last=main.scrollTop+main.clientHeight>=main.scrollHeight-1;
      const current=requested || (last?'D':buttons[sections.reduce((n,el,i)=>offset(el)<=2?i:n,0)].dataset.ref);
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ref===current)));
    }
    root.addEventListener('click',e=>{
      const button=e.target.closest('button[data-ref]');
      if(!button)return;
      requested=button.dataset.ref;
      main.scrollTop+=offset(root.querySelector('#b4-ref-'+requested));
      mark();
    },options);
    ['wheel','touchstart','keydown','pointerdown'].forEach(type=>main.addEventListener(type,()=>{requested=null;},options));
    main.addEventListener('scroll',mark,options);
    root.addEventListener('toggle',mark,{...options,capture:true});
    mark();
  }
  function render(ctx,tab){
    refEvents?.abort();
    const doc=document,main=doc.getElementById('main'),pad=doc.getElementById('b4pad'),dlg=doc.getElementById('b4sheet');
    if(!main||!pad||!dlg)return;
    doc.body.classList.toggle('b4-quick',tab===0);pad.innerHTML='';
    if(tab===2)bindReferences(main);
    if(tab!==0){if(dlg.open)dlg.close();return;}
    const S=ctx.S,phase=S.baziPhase??0,a=events(S),wait=a.filter(pending),e=wait.find(x=>x.id===selected)||wait[0], due=a.filter(needsEntry), nextDue=due.at(-1);
    const feed=doc.getElementById('feed');
    if(feed?.textContent.startsWith('取消 ')&&/（開眼 \d+回 ／ 破幻 \d+回）$/.test(feed.textContent)){
      feed.textContent=feed.textContent.replace(/（開眼 \d+回 ／ 破幻 \d+回）$/,'（'+countLabel(S)+'）');
    }
    function run(p){const proxy=doc.getElementById('b4Action');if(!proxy)return;proxy.dataset.payload=JSON.stringify({...p,nowG:current()});proxy.click();}
    function rerender(){window.__checkerApp.renderAll();}
    main.querySelectorAll(':scope > section.sec').forEach((s,j)=>{
      const h=s.querySelector('.sec-h');if(!h)return;
      const d=doc.createElement('details');d.className=s.className;
      const summary=doc.createElement('summary');summary.innerHTML=h.innerHTML;h.remove();
      d.append(summary,...s.childNodes);d.open=opens.has(j);d.addEventListener('toggle',()=>{if(d.isConnected)d.open?opens.add(j):opens.delete(j);});
      s.replaceWith(d);
    });
    const sum=k=>Object.entries(project(S)[k]).reduce(([h,n],[key,v])=>[h+(key.endsWith('Hit')?v:0),n+(/Hit$|Miss$/.test(key)?v:0)],[0,0]).join('/');
    main.insertAdjacentHTML('afterbegin','<div class="b4-stats">'+['CZ 当選／抽選','BT 当選／抽選','未確認'].map((t,j)=>'<div>'+t+'<strong>'+[sum('nanaCz'),sum('nanaBt'),wait.length+'件'][j]+'</strong></div>').join('')+'</div>');
    const roles=names.map((n,r)=>btn(n+'<b>'+a.filter(x=>x.r===r&&x.p===phase).length+'</b>','r'+r,'role'));
    pad.innerHTML='<div class="b4-tile">'+(e?btn(title(e)+'<span id="b4delta">'+elapsed(e,S.baziNowG)+'</span> ▾','edit'+e.id,'pick'):'<b>レア役を記録</b>')+btn('履歴 '+a.length+(nextDue?' ・ 未入力 '+due.length+'件':''),'list',nextDue?'small b4-cz-prompt':'small')+btn(collapsed?'開く':'閉じる','fold','small')+'</div>';
    if(nextDue)pad.innerHTML+=row([btn('CZ当選：開眼・破幻を入力する','prompt'+nextDue.id,'b4-cz-prompt')]);
    if(!collapsed){
      pad.innerHTML+='<div class="b4-meter"><label>現在<input aria-label="現在ゲーム数" id="b4nowG" inputmode="numeric" maxlength="6" placeholder="–" value="'+(S.baziNowG??'')+'">G</label>'+[1,3,5,10].map(d=>btn('＋'+d,'g'+d)).join('')+'</div>';
      if(e)pad.innerHTML+=row([btn('契機不明 ・ 候補を選ぶ','unknown','unclear')])+
        (e.c!=='?'&&e.r<2||e.b!=='?'?row([btn(status(e)+' ›','edit'+e.id)]):row(e.r<2?[btn('非当選','MM'),btn('CZのみ','HM','hit'),btn('BTのみ','MH','hit'),btn('同時','HH','both')]:[btn('非当選','MM'),btn('BT直撃','MH','hit')]));
      else pad.innerHTML+='<p>引いた役をタップ → 前兆後に結果を選択</p>';
      pad.innerHTML+=row(states.map((t,j)=>btn(t,'p'+j,j===phase?'on':'')))+row(roles.slice(0,2))+row(roles.slice(2));
    }
    const meter=pad.querySelector('#b4nowG');
    const current=()=>meter?(meter.value.trim()===''?null:(readG(meter.value)??S.baziNowG)):S.baziNowG;
    if(meter){
      meter.onclick=()=>meter.select();
      meter.oninput=()=>{meter.value=meter.value.normalize('NFKC');if(meter.value!==''&&readG(meter.value)===null){meter.setAttribute('aria-invalid','true');return;}meter.removeAttribute('aria-invalid');const d=pad.querySelector('#b4delta');if(d&&e)d.textContent=elapsed(e,current());};
      // 明示的なG更新も取消できる。ボタンへ移るときはそのボタンが最新入力値を取り込む。
      meter.onchange=()=>{const g=current();if(g!==S.baziNowG){setTimeout(()=>{if(meter.isConnected&&current()===g)run({kind:'g',g});},180);}};
      meter.onkeydown=v=>{if(v.key==='Enter'){v.preventDefault();meter.blur();}};
    }
    const show=()=>{if(!dlg.open)dlg.showModal();dlg.scrollTop=0;};
    function group(){
      const ids=new Set();let key='c';
      const eligible=x=>(key!=='b'&&x.r<2&&x.c==='?')||(key!=='c'&&x.b==='?');
      function draw(){
        const items=wait.filter(eligible);
        dlg.innerHTML='<div class="b4-tile"><b>契機不明</b>'+btn('閉じる','close')+'</div>'+row(['CZ','BT直撃','両方'].map((t,j)=>btn(t,['c','b','both'][j],key===['c','b','both'][j]?'on':'')))+
          '<p>候補を選択。未確認分だけを集計から外します。確定済みは変更しません。実際にCZへ当選したものの契機が不明な場合は、「CZ当選率」の謎当たりを別に1回記録します。</p><p>現在 '+(current()??'—')+'G ｜ ＋は成立からの経過G数。32Gは目安です。</p>'+
          (items.length?items.map(x=>btn((ids.has(x.id)?'✓ ':'○ ')+title(x)+elapsed(x,current())+'<br>'+status(x),'id'+x.id,'log '+(ids.has(x.id)?'on':''))).reverse().join(''):'<p>対象の未確認記録はありません。</p>')+
          '<div class="b4-batch">'+btn('全選択','all')+btn(ids.size+'件を契機不明にする','done','on')+'</div>';
        dlg.querySelector('[data-b4=done]').disabled=!ids.size;
      }
      draw();show();
      dlg.onclick=v=>{const f=v.target.closest('button')?.dataset.b4;if(!f)return;if(f==='close')return dlg.close();if(f==='done'){dlg.close();return run({kind:'unknown',ids:[...ids],key});}
        if(f==='all')wait.filter(eligible).forEach(x=>ids.add(x.id));
        else if(f.startsWith('id')){const id=+f.slice(2);if(ids.has(id))ids.delete(id);else ids.add(id);}
        else{key=f;ids.clear();}draw();};
    }
    function edit(id,jumpToCz=false){
      const original=a.find(x=>x.id===id);if(!original)return;const x={...original};let arm=false;let error='';
      function draw(){
        const autoClear=clearCzOnMiss(original,x);
        const notice=autoClear?'<p role="status">'+(entry(original).source==='add'?'保存すると、履歴から追加した開眼・破幻の回数も修正します。':'保存するとひも付けだけを外します。直接入力の回数は変わりません。')+'</p>':'';
        const choices=(k,t)=>'<p>'+t+'</p>'+row(Object.keys(words).map(v=>btn(words[v],k+v,x[k]===v?'on':'')));
        dlg.innerHTML='<div class="b4-tile"><b>'+title(x)+'</b>'+btn('閉じる','close')+'</div><label class="b4-at">成立ゲーム数 <input id="b4atG" inputmode="numeric" maxlength="6" placeholder="未入力" value="'+(x.g??'')+'"> G</label><p>引いたときの状態</p>'+row(states.map((t,j)=>btn(t,'p'+j,x.p===j?'on':'')))+'<p>成立役</p>'+row(names.map((t,j)=>btn(t,'r'+j,x.r===j?'on':'')))+(x.r<2?choices('c','CZ'):'')+choices('b','BT直撃')+'<fieldset class="b4-cz-entry"><legend>開眼・破幻の記録</legend><p>'+countLabel(S)+'</p>'+row([
          btn('なし','czClear',!entry(x)?'on':''),
          ...Object.entries(czNames).map(([k,t])=>btn(t,'czType'+k,entry(x)?.type===k?'on':''))])+
          (entry(x)?row([btn('新しく1回追加','czSourceadd',entry(x).source==='add'?'on':''),btn('記録済みをひも付け','czSourcelink',entry(x).source==='link'?'on':'')]):'')+
          '<small>記録済みのCZをひも付けても回数は増えません。CZ当選率の結果は上で別に指定します。</small><p role="alert" class="b4-cz-error">'+error+'</p>'+notice+'</fieldset><p>未確認・対象外・契機不明・状態不明は該当の分母から除外。CZ経由のBTは直撃に含めません。</p>'+row([btn('この役を選択','select'),btn('変更を保存','save','on')])+row([btn(arm?'本当にこの記録を取り消す？':'この記録を取消','delete','unclear')]);
      }
      draw();show();
      if(jumpToCz)dlg.querySelector('.b4-cz-entry')?.scrollIntoView({block:'center'});
      dlg.onclick=ev=>{const f=ev.target.closest('button')?.dataset.b4;if(!f)return;const field=dlg.querySelector('#b4atG'),raw=field.value.trim();if(raw&&readG(raw)===null){field.setAttribute('aria-invalid','true');return;}x.g=readG(raw);
        if(f==='close')dlg.close();
        else if(f==='save'){
          error=updateEntry({...S},entry(original),clearCzOnMiss(original,x)?null:entry(x),id)||'';
          if(error){draw();return;}
          dlg.close();run({kind:'edit',id,event:x});
        }
        else if(f==='delete'){if(!arm){arm=true;draw();return;}error=updateEntry({...S},entry(original),null,id)||'';if(error){draw();return;}dlg.close();run({kind:'delete',id});}
        else if(f==='select'){selected=id;collapsed=false;dlg.close();rerender();}
        else if(f==='czClear'){delete x.czEntry;arm=false;error='';draw();}
        else if(f.startsWith('czType')){const type=f.slice(6);x.czEntry={type,source:entry(x)?.source??'add'};arm=false;error='';draw();}
        else if(f.startsWith('czSource')){if(entry(x))x.czEntry={...x.czEntry,source:f.slice(8)};arm=false;error='';draw();}
        else if(f[0]==='p') {x.p=+f[1];arm=false;draw();}
        else if(f[0]==='r'){x.r=+f[1];x.c=x.r<2?(x.c==='x'?'?':x.c):'x';arm=false;draw();}
        else{x[f[0]]=f[1];arm=false;draw();}
      };
    }
    pad.onclick=ev=>{
      const f=ev.target.closest('button')?.dataset.b4;if(!f)return;
      if(f==='unknown')return group();
      if(f[0]==='g')return run({kind:'g',g:Math.min(999999,(current()??0)+Number(f.slice(1)))});
      if(f==='list'){dlg.innerHTML='<div class="b4-tile"><b>記録履歴 ・ 新しい順</b>'+btn('閉じる','close')+'</div><p>現在 '+(current()??'—')+'G ｜ ＋は経過G数。成立G・状態・結果を修正できます。</p>'+a.map(x=>btn(title(x)+elapsed(x,current())+'<br>'+status(x)+entryLabel(x),'edit'+x.id,needsEntry(x)?'log b4-cz-prompt':'log')).reverse().join('');show();dlg.onclick=v=>{const g=v.target.closest('button')?.dataset.b4;if(g==='close')dlg.close();else if(g?.startsWith('edit'))edit(+g.slice(4));};return;}
      if(f.startsWith('prompt'))return edit(+f.slice(6),true);
      if(f.startsWith('edit'))return edit(+f.slice(4));
      if(f==='fold')collapsed=!collapsed;
      else if(f[0]==='p')return run({kind:'phase',p:+f[1],g:current()});
      else if(f[0]==='r'){if(ctx.mode<0){doc.getElementById('feed').textContent='減算中です。履歴から取り消すか加算へ戻してください。';return;}return run({kind:'add',p:phase,r:+f[1],g:current()});}
      else if(e&&/^[HM]{2}$/.test(f))return run({kind:'edit',id:e.id,event:{...e,c:e.r<2?f[0]:'x',b:f[1]}});
      if(current()!==S.baziNowG)return run({kind:"g",g:current()});
      rerender();
    };
  }
})();
