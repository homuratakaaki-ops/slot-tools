// Lアサルトリリィ。出典・採否の根拠：docs/specs/assaultlily-checker-v01.md
(function(){
  'use strict';
  if(typeof window==='undefined')return;
  window.CheckerConfigs=window.CheckerConfigs||{};
  const title='Lアサルトリリィ';
  const source='https://1geki.jp/slot/l_assaultlily/0/';
  const media='https://www.redesign777.tokyo/Spec/SlotView?flag=True&amp;id=S2026091020353401';
  // 設定、ボーナス＋RUSH初当り分母、RUSH分母、出玉率。参照専用。
  const reference=[
    [1,273.4,417.7,97.5],[2,266.6,401.0,98.8],[3,257.0,377.4,100.5],
    [4,243.5,345.9,104.3],[5,232.3,320.4,107.8],[6,220.6,296.8,112.5]
  ];
  const groups={
    cz:{label:'通常時｜リリィチャレンジ',rows:[
      ['riri','梨璃CZ','突入ごとに1回'],
      ['yuyu','夢結CZ','突入ごとに1回'],
      ['schutz','シュッツエンゲルCZ','最初から突入したときに1回']
    ]},
    bonus:{label:'通常時のボーナス',rows:[
      ['bouquet','ボーナス','通常時の開始を1回']
    ]},
    rush:{label:'アサルトリリィRUSHの突入経路',rows:[
      ['direct','直行','通常時からの直行と確認できたとき'],
      ['cz','CZ経由','リリィチャレンジから直接RUSHへ'],
      ['garden','天上ノ庭経由','天上ノ庭チャレンジからRUSHへ'],
      ['bonus','ボーナス経由','ボーナス消化中のRUSH当選'],
      ['return','引き戻し','ボーナス・AT終了後にソメイヨシノステージを経てRUSH当選'],
      ['unknown','経路不明','RUSH突入は確認したが、経路は不明']
    ]},
    superRush:{label:'上位AT終了後',rows:[
      ['return','RUSH SUPER復帰','終了後に復帰したことを確認できたとき']
    ]}
  };
  const hints={
    cz:'RUSH中のボスヒュージ襲来（報酬CZ）とラストバレットジャッジメントは、通常時のCZに含めません。梨璃・夢結CZからシュッツエンゲルに昇格したときは、最初に入ったCZだけ数えます。天上ノ庭チャレンジは通常CZに足しません。',
    bonus:'RUSH中のエピソードボーナスなどは含めません。',
    rush:'1回のRUSH突入につき経路は1つ。ボーナス中にRUSHへ入っても、ボーナスとRUSHは別々に記録します。RUSH中の継続やSUPERへの昇格は、ここに足しません。',
    superRush:'ゲーム数や白7だけでは判定せず、SUPERへの復帰を見たときに記録します。'
  };
  // 示唆は開発元の開発トリビア 039〜043（2026/12/10）の表記のまま。
  // 行：[キー, 表示名, 示唆, 確定演出か]。確定演出に数える行は夢爽 12/11 裁定（246枚・黒チケットも含める）。
  const trivia='https://spiky-crossalpha-trivia.jp/l-assaultlily/';
  const hintGroups={
    atEnd:{label:'AT終了時｜AT終了画面',no:'042',url:trivia+'10991/',rows:[
      ['p1','パターン1','デフォルト',false],['p2','パターン2','奇数示唆',false],['p3','パターン3','偶数示唆',false],
      ['p4','パターン4','高設定示唆（弱）',false],['p5','パターン5','高設定示唆（中）',false],['p6','パターン6','高設定示唆（強）',false],
      ['p7','パターン7','設定2以上!?',true],['p8','パターン8','設定4以上!?',true],['p9','パターン9','設定5以上!?',true],['p10','パターン10','設定6!?',true]],
      note:'色は写真の外側の背景です。髪や服の色は向かって左の人物を見てください。'},
    over:{label:'AT中｜獲得枚数のover表示',no:'043',url:trivia+'11006/',rows:[
      ['o246','246枚','設定2,4,6濃厚!?',true],['o456','456枚','設定4,5,6濃厚!?',true],['o555','555枚','設定5,6濃厚!?',true],['o666','666枚','設定6濃厚!?',true]]},
    bonusEnd:{label:'ボーナス終了時｜ボーナス終了画面',no:'041',url:trivia+'10983/',rows:[
      ['a','パターンA','デフォルト',false],['b','パターンB','高設定示唆（弱）',false],['c','パターンC','高設定示唆（強）',false]],
      note:'AT終了画面（パターン1〜10）とは別に数えます。'},
    ticket:{label:'通常時｜チケット（50Gごと）',no:'039',url:trivia+'10953/',rows:[
      ['other','白〜紫','白＝デフォルト、青・黄＝規定ゲーム数最大を否定、緑・赤・紫＝残り300・200・100G以内！？',false],
      ['black','黒','設定1否定！？',true],['rainbow','虹','最高設定！？',true]],
      note:'規定ゲーム数最大は800G＋α。白〜紫はまとめて1行で数えます。'},
    eyecatch:{label:'通常時｜アイキャッチ',no:'040',url:trivia+'10965/',rows:[
      ['riri','梨璃','デフォルト',false],['kaede','楓','偶数設定示唆(弱)',false],['fumi','二水（ふみ）','奇数設定示唆(弱)',false],
      ['shenlin','神琳（しぇんりん）','偶数且つ高設定示唆(弱)',false],['yujia','雨嘉（ゆーじあ）','奇数且つ高設定示唆(弱)',false],
      ['mai','梅（まい）','本前兆期待度UP 中',false],['yuyu','夢結','本前兆期待度UP 大',false],
      ['tazusa','鶴紗（たづさ）','リフレインモード示唆or高設定示唆(中)',false],['miriam','ミリアム','リフレインモード示唆or高設定示唆(強)',false],
      ['misuzu','美鈴','次回確定ボーナス示唆',false]],
      note:'通常時のアイキャッチです。エンディング中にレア役を引いたあとのPUSHとは別の演出です。'}
  };
  const analysis='https://chonborista.com/slot/spiky/270416/';
  hintGroups.trophy={label:'AT終了時｜ナミちゃんトロフィー',url:analysis,rows:[
    ['black','黒','次回のAT終了時にトロフィー出現濃厚',false],
    ['bronze','銅','設定2以上濃厚',true],['silver','銀','設定3以上濃厚',true],
    ['gold','金','設定4以上濃厚',true],['pink','HAPPY柄（ピンク）','設定5以上濃厚',true],['rainbow','虹','設定6濃厚',true]
  ],note:'黒トロフィーは次回の予告です。黒チケットの設定1否定とは別です。'};
  hintGroups.voice={label:'エンディング｜レア役後のPUSH',url:analysis,rows:[
    ['riri','青・梨璃','基本',false],['yuyu','青・夢結','基本',false],
    ['kaede','黄・楓','奇数示唆（弱）',false],['fumi','黄・二水','偶数示唆（弱）',false],
    ['shenlin','緑・神琳','奇数示唆（中）',false],['yujia','緑・雨嘉','偶数示唆（中）',false],
    ['tazusa','赤・鶴紗','奇数示唆（強）',false],['mai','赤・梅','偶数示唆（強）',false],
    ['moyu','紫・百由','偶数設定濃厚',true],['miriam','紫・ミリアム','設定2以上濃厚',true],
    ['misuzu','紫・美鈴','設定5以上濃厚',true],['yuri','紫・結梨','設定6濃厚',true]
  ],note:'エンディング中だけ記録。レア役後にPUSHを押し、ボタンの色とキャラを確認します。'};
  hintGroups.notice={label:'通常時のボーナス中｜告知別の示唆',url:analysis,rows:[
    ['chanceA','チャンス告知・通過A','ヒュージ／奇数設定 期待度UP',false],
    ['chanceB','チャンス告知・通過B','梨璃ヒュージ／偶数設定 期待度UP',false],
    ['ramune','完全告知・虹のラムネ','AT告知時に虹色／最高設定が濃厚!?',true],
    ['rune4','最終告知・★4つ','「V」の右下に星4つ／設定4以上濃厚',true],
    ['rune5','最終告知・★5つ','「V」の右下に星5つ／設定5以上濃厚',true]
  ],note:'開発元の表記は「ハッピー!?」「超ハッピー!?」。★4・★5の設定下限はちょんぼりすたの掲載内容です。青のラムネ・★なしはデフォルト。'};
  const hintKeys=Object.keys(hintGroups);
  const hintRows=(S,k)=>hintGroups[k].rows.map(([id,label,mean,hot])=>({label,mean,hot,value:n(S,k,id)}));
  const certainty=S=>hintKeys.reduce((sum,k)=>sum+hintRows(S,k).filter(r=>r.hot).reduce((a,r)=>a+r.value,0),0);
  // 目印は入力画面だけに表示。保存・出力には既存の番号を使う。
  const atLooks={
    p1:['白','青空で背中合わせ','#f1f3fa'],
    p2:['青','2人で寝転ぶ','#99c8ff'],
    p3:['青','顔のアップ・左がピンク髪','#99c8ff'],
    p4:['赤','左がオレンジ髪・傘','#ff929c'],
    p5:['赤','左が緑髪','#ff929c'],
    p6:['赤','左が赤い服','#ff929c'],
    p7:['紫','武器を持つ2人','#dbabff'],
    p8:['金','ひまわり・麦わら帽子','#ffdc6d'],
    p9:['ピンク','水着・浮き輪','#ffa7da'],
    p10:['虹','ミニキャラ集合','#9fefdf']
  };
  const bonusLooks={
    a:'背景に緑・ピンクの三角模様',
    b:'水色のソファに座る',
    c:'左に大きな金色の武器・右に手を伸ばす'
  };
  const eyeLooks={
    riri:['ピンク','ピンク髪・腕に顔を伏せる','#ffa6d9'],
    kaede:['白・灰','赤茶の長髪・肩に手','#e2e6ef'],
    fumi:['水色','オレンジの短髪・白いノート','#82f0ff'],
    shenlin:['橙','茶髪・両手で頬づえ','#ffb55b'],
    yujia:['緑','黒髪・白い服で口元に手','#86f7ae'],
    mai:['黄','緑髪・猫と一緒','#ffee70'],
    yuyu:['青','紺の長髪・水色のボトル','#88bcff'],
    tazusa:['赤','金髪・髪を結ぶポーズ','#ff928a'],
    miriam:['紫','銀髪のツインテール・両手を上げる','#e4a5ff'],
    misuzu:['黒','銀色の短髪・背中を向ける','#e6e6f3']
  };
  function hintRow(ctx,k,id,label,mean,hot){
    if(k==='notice'){
      const row=ctx.crow(k+'.'+id,label,mean,hot);
      return id==='ramune'?row.replace('class="nm">'+label+'<','class="nm"><span style="color:#9fefdf">'+label+'</span><'):row;
    }
    if(k==='bonusEnd')return ctx.crow(k+'.'+id,label,'<span class="at-clue">'+bonusLooks[id]+'</span>'+mean,hot);
    if(k!=='atEnd'&&k!=='eyecatch')return ctx.crow(k+'.'+id,label,mean,hot);
    const [color,clue,tone]=(k==='eyecatch'?eyeLooks:atLooks)[id];
    const marker='<span class="at-bg" style="--tone:'+tone+'">'+color+'</span>';
    return ctx.crow(k+'.'+id,label,'<span class="at-clue">'+clue+'</span>'+mean,hot)
      .replace('class="nm">'+label+'<','class="nm">'+marker+label+'<');
  }
  const hintWarning=k=>(k==='bonusEnd'?'<p class="hint warn">窓辺で2人が向かい合う画面は「赤ずきんエピソード」専用（AT確定）。A〜Cには数えません。</p>':'')+
    (k==='voice'||k==='eyecatch'?'<p class="hint warn">楓・二水・神琳・雨嘉は通常時とエンディングで奇偶の示唆が逆と掲載されています。正誤は未確認です。</p>':'');
  const hintSection=(ctx,k)=>{const g=hintGroups[k];return '<section class="sec"><div class="sec-h">'+g.label+'<span class="sub">計'+hintRows(ctx.S,k).reduce((sum,r)=>sum+r.value,0)+'回</span></div>'+
    hintWarning(k)+'<div class="cgrid">'+
    g.rows.map(([id,label,mean,hot])=>hintRow(ctx,k,id,label,mean,hot)).join('')+'</div>'+
    (g.note?'<div class="hint">'+g.note+'</div>':'')+'<p class="hint ban-links">出典：<a href="'+g.url+'" target="_blank" rel="noopener">'+(g.no?'開発元 開発トリビア '+g.no:'ちょんぼりすた')+'</a></p></section>';};
  const keys=Object.keys(groups);
  // 示唆の記録（12/11 追加）。行IDは hintGroups から取る。
  const hintIds=Object.fromEntries(hintKeys.map(k=>[k,hintGroups[k].rows.map(r=>r[0])]));
  const allKeys=keys.concat(Object.keys(hintIds));
  const defaults={schemaVersion:3,gameLog:[],...Object.fromEntries(keys.map(k=>[k,Object.fromEntries(groups[k].rows.map(r=>[r[0],0]))])),...Object.fromEntries(Object.entries(hintIds).map(([k,ids])=>[k,Object.fromEntries(ids.map(id=>[id,0]))])),img:null,iconChoice:null};
  const integer=v=>Number.isSafeInteger(Number(v))&&Number(v)>=0?Number(v):0;
  const n=(S,k,id)=>integer(S[k]?.[id]);
  const log=S=>Array.isArray(S.gameLog)?S.gameLog:[];
  const games=S=>log(S).reduce((a,b)=>a+b,0);
  const rows=(S,k)=>groups[k].rows.map(([id,label])=>({label,value:n(S,k,id)}));
  const total=(S,k)=>rows(S,k).reduce((sum,r)=>sum+r.value,0);
  const totals=S=>[
    {label:'通常CZ',value:total(S,'cz')},
    {label:'ボーナス',value:total(S,'bonus')},
    {label:'RUSH突入',value:total(S,'rush')}
  ];
  const normalizeState=S=>{
    S.gameLog=log(S).map(integer).filter(v=>v>0);
    for(const k of allKeys){
      const given=S[k];
      S[k]=given&&typeof given==='object'&&!Array.isArray(given)?{...given}:{};
      for(const id of hintIds[k]||groups[k].rows.map(r=>r[0]))S[k][id]=integer(S[k][id]);
    }
    S.schemaVersion=Math.max(3,integer(S.schemaVersion));
    return S;
  };
  const css='<style>checker-reference details>a{margin-inline:12px}.ban-actions{display:flex;gap:8px;flex-wrap:wrap;margin:7px 0}.ban-actions button,#gameLogIn+button{min-height:44px}.ban-card{width:100%;font-size:12px;border-collapse:collapse}.ban-card td,.ban-card th{padding:8px 3px;border-bottom:1px solid var(--line);text-align:right}.ban-card td:first-child,.ban-card th:first-child{text-align:left}.ban-links a{color:var(--cyan);text-decoration:underline}.ban-g-warning:not(:empty){margin-top:6px;font-size:13px;color:#ffc94d}</style>';
  const section=(ctx,k)=>'<section class="sec"><div class="sec-h">'+groups[k].label+'</div><div class="cgrid">'+groups[k].rows.map(([id,name,note])=>ctx.crow(k+'.'+id,name,note,false)).join('')+'</div>'+(hints[k]?'<div class="hint">'+hints[k]+'</div>':'')+'</section>';
  function input(ctx){
    const S=ctx.S;
    return css+'<section class="sec"><div class="sec-h">当選ごとのG<span class="sub" data-glog-sum>'+games(S)+'G ／ '+log(S).length+'件</span></div>'+
      '<div class="inrow"><label for="gameLogIn">通常時のG数</label><input type="number" min="1" step="1" inputmode="numeric" id="gameLogIn" aria-describedby="gameLogWarning" placeholder="0"><button type="button" class="hd-btn" data-action="addGameLog">追加</button></div><div id="gameLogWarning" class="ban-g-warning" role="alert"></div>'+
      '<div class="ban-actions"><button type="button" class="hd-btn" data-action="popGameLog" '+(log(S).length?'':'disabled')+'>最後の1件を取り消す</button></div>'+
      '<div class="hint">確認できた通常時のG数だけを、区間が重ならないように記録します。RUSH中のG数や一日の総ゲーム数は足しません。</div></section>'+
      keys.map(k=>section(ctx,k)).join('');
  }
  function suggest(ctx){
    return css+'<section class="sec"><div class="sec-h">確定演出<span class="sub" data-al-certain>計 '+certainty(ctx.S)+'回</span></div>'+
      '<div class="hint">示唆が出たら該当する行を1回押します。AT終了画面パターン7〜10、獲得枚数のover表示、黒・虹のチケット、銅以上のトロフィー、紫のEDボイス、完全告知の虹ラムネ、最終告知の★4・★5を確定演出の回数に入れます。「!?」「！？」の付いた示唆は開発元の表記のままです。</div></section>'+
      hintKeys.map(k=>hintSection(ctx,k)).join('');
  }
  function refs(){
    const {render,table,panel}=window.CheckerReference;
    const link=(url,label)=>'<a target="_blank" rel="noopener" href="'+url+'">'+label+'</a>';
    const spec=panel('初当たり・出玉率',table(['設定','初当たり合算','RUSH','出玉率'],
      reference.map(([s,c,a,p])=>[s,'1/'+c.toFixed(1),'1/'+a.toFixed(1),p.toFixed(1)+'%']))+
      '<p>合算はボーナス＋RUSHの初当たり。RUSH列は単独の掲載値です。記録したボーナスとRUSHの回数を足すと重複することがあります。</p><p>50枚で約31G、AT純増は約3.5枚/G。</p>',true);
    const ceiling=panel('天井・設定変更',table(['契機','通常','設定変更後'],[
      ['ボーナス間','800G＋α','300G＋α'],['AT間','1,400G＋α','1,400G＋α'],
      ['スルー上限','4回','3回']
    ])+'<p>ボーナス間天井はボーナス、AT間天井はRUSHに当選。スルー上限後は次のボーナスでRUSH濃厚。ポイント表示が「???」でも電源の入れ直しだけの場合があります。</p>');
    const rates=panel('CZ・ボーナス・天上ノ庭',table(['項目','設定1'],[
      ['CZ合算','1/249'],['ボーナス','1/564'],['天上ノ庭','1/222.1']
    ],true)+'<p>設定2〜6は調査中。天上ノ庭と、両方のポイントがMAXになった後の天上ノ庭チャレンジは別です。</p>',true);
    const trends=panel('高設定ほど優遇されるとされる抽選',table(['場面','注目する結果'],[
      ['規定G数に到達','ATが選ばれる割合'],['ボーナスをスルー','救済への到達'],
      ['レア役成立','天上ノ庭への移行・AT直撃'],['白7揃い時','リフレインモードへの移行'],
      ['ボーナス・AT終了後','ソメイヨシノステージへの移行（高設定ほど優遇・設定別移行率は未公表）'],
      ['ソメイヨシノ滞在中','引き戻し']
    ])+'<p>リフレインの非滞在が確定するのは通常時の初当りがボーナス（赤7）だったときだけで、滞在中はボーナス当選まで約50%でループします。</p>');
    const refrain=panel('白7揃い時｜リフレインモード当選率',
      table(['設定','当選率'],[[1,'1.6%'],[2,'2.0%'],[3,'2.7%'],[4,'3.9%'],[5,'5.1%'],[6,'6.3%']],true)+
      '<p>上位AT中のエピソードボーナス当選時37.5%は全設定共通。上位AT終了時は、非滞在なら50%で当選、滞在中かつ有利区間リセットなしなら維持、滞在中かつリセットありなら50%で当選（全設定共通）。白7揃い時の抽選とは別です。裏ボタンの美鈴ボイスが出なくても非滞在とは限りません。参照のみ（12/25・12/27 ちょんぼりすた）。</p>');
    function signs(k,open=false){
      const g=hintGroups[k];
      return panel(g.label,hintWarning(k)+table(['表示・目印','示唆'],g.rows.map(([id,label,meaning])=>{
        const look=k==='atEnd'?atLooks[id]:k==='eyecatch'?eyeLooks[id]:null;
        const clue=look?look[0]+'｜'+look[1]:k==='bonusEnd'?bonusLooks[id]:'';
        return [label+(clue?'<br>'+clue:''),meaning];
      }),true)+(g.note?'<p>'+g.note+'</p>':'')+(g.no?link(g.url,'開発記事 #'+g.no+' ↗'):''),open);
    }
    const ticket=panel('チケットの色と残りG数',table(['色','規定G数・設定の示唆'],[
      ['白','基本'],['青','最大800G＋αを否定（弱）'],['黄','最大800G＋αを否定（強）'],
      ['緑','残り300G以内!?'],['赤','残り200G以内!?'],['紫','残り100G以内!?'],
      ['黒','設定1否定!?'],['虹','最高設定!?']
    ],true)+'<p>通常時の50Gごとに表示。黒・虹は、ちょんぼりすたでは残り50G以内も示唆。開発記事では設定の示唆のみ掲載されています。</p>'+
      link(hintGroups.ticket.url,'開発記事 #039 ↗'),true);
    const points=panel('通常時の500pt｜ランプ・ミニキャラ',
      table(['ランプ','CZ期待度'],[['青','29%以下'],['黄','30〜45%'],['緑','50%超!?'],['赤','80%超!?']],true)+
      '<p>筐体右のクライマックスボタン上を確認。梨璃MAXで夢結、夢結MAXで梨璃が出現すればCZ本前兆濃厚。</p>'+
      table(['設定','梨璃500pt','夢結500pt','両方500pt'],[
        [1,'32.6%','42.7%','65.7%'],[2,'33.5%','43.5%','66.5%'],[3,'35.0%','45.1%','68.1%'],
        [4,'36.6%','46.6%','69.8%'],[5,'38.2%','49.0%','71.8%'],[6,'40.5%','50.7%','73.7%']
      ],true)+
      '<p>通常時の500pt到達時のCZ当選率（12/25 ちょんぼりすた）。梨璃・夢結・両方は別条件の数値です。天上ノ庭チャレンジ中の追加到達とは別で、参照のみ。通常時の夕方はポイント高確のチャンス。「PT高確率」の帯にも注目。</p>');
    const garden=panel('天上ノ庭チャレンジ｜追加の500pt',
      '<p>天上ノ庭で梨璃・夢結が両方MAXになった時点が追加0回。以降はどちらかが500ptに届くたびに昇格します。</p>'+
      table(['追加回数','報酬の目安'],[['1回','青エフェクトの白7・RUSH'],['2回','赤エフェクトの白7・RUSH初回200枚以上!?'],['3回','金7・RUSH初回300枚以上!?']],true)+
      link(trivia+'10807/','開発記事 #030 ↗')+link(trivia+'10815/','開発記事 #031 ↗'));
    const post=panel('終了後｜スルー救済・引き戻し',table(['場面','確認ポイント'],[
      ['通常ボーナス終了画面','十字キーの上下いずれかで結梨の「できた」ボイスならスルー上限濃厚。到達時の約半数で発生'],
      ['上位AT終了後','50Gまで続行。50G以内の当選で上位ATに復帰'],
      ['ボーナス・AT終了後（上位ATも含む）','30G間はソメイヨシノへの移行を抽選'],
      ['ソメイヨシノ移行後','20G継続。移行した場合の引き戻し期待度は約70%']
    ],true)+'<p>ソメイヨシノステージへの移行率は高設定ほど優遇（12/26 ちょんぼりすた）。上の約70%は移行した後の期待度で、移行率とは別です。設定別の移行率は未公表のため参照のみ。</p>'+link(trivia+'11287/','開発記事 #062 ↗'));
    const huge=panel('ヒュージバトルの見方（設定示唆ではありません）',
      table(['報酬マス','勝利回数'],[['青','1回以上濃厚'],['緑','2回以上濃厚'],['赤','3回以上濃厚']])+
      table(['1G目のキャラ','示唆'],[
        ['楓・神琳・雨嘉','勝率50%以上（雨嘉は勝てば100枚以上濃厚）'],
        ['鶴紗','勝率80%以上'],['梅','勝率90%以上'],
        ['二水','勝利濃厚（報酬100枚未満なら、あと5回以上勝利濃厚）'],
        ['ミリアム','あと2回以上'],['結梨','あと3回以上（1セット目なら9回勝利濃厚）'],
        ['前回と同じキャラ','継続濃厚']
      ],true)+table(['勝利時｜戦目','ラストバレットジャッジメント獲得率'],[['3・6戦目','50.0%'],['9戦目','100%'],['ほか','6.3%']]));
    const rushClues=panel('RUSH中の演出（設定示唆ではありません）',
      table(['演出の目印','示唆'],[
        ['ステージセレクトの3枠すべてがヒュージ探索モード','勝利が確定した報酬CZ（ボスヒュージ襲来）に入ることが濃厚!?'],
        ['ラプラスの虹色フラッシュが長い','300枚以上の上乗せ濃厚!?']
      ],true)+'<p>AT中の報酬・上乗せの目印です。通常時のCZや設定示唆とは別で、回数は加えません。</p>'+
      link(trivia+'11307/','開発記事 #064（12/28） ↗')+link(trivia+'11313/','開発記事 #065（12/29） ↗'));
    const sources=link(analysis,'ちょんぼりすた｜解析・示唆')+link(source,'一撃｜初当たり・RUSH')+
      link(media,'Re.design｜スペック')+link('https://spiky-crossalpha-trivia.jp/category/l-assaultlily/','開発記事一覧｜#027・#028・#045〜047・#057〜059ほか');
    return css+render([spec+ceiling,rates+trends+refrain,signs('atEnd',true)+signs('trophy')+signs('over')+signs('bonusEnd')+signs('voice')+signs('notice'),
      ticket+signs('eyecatch')+points+garden+post+huge+rushClues],sources);
  }
  function template(ctx){
    const S=ctx.S;
    return '設定判別メモ｜'+title+'\n記録した通常G '+games(S)+'G／'+totals(S).map(({label,value})=>label+' '+value+'回').join('／')+'／確定演出 '+certainty(S)+'回\n'+
      keys.map(k=>{const records=rows(S,k).filter(r=>r.value>0);return records.length?'\n■'+groups[k].label+'\n'+records.map(r=>r.label+' ×'+r.value).join('\n')+'\n':'';}).join('')+
      hintKeys.map(k=>{const records=hintRows(S,k).filter(r=>r.value>0);return records.length?'\n■'+hintGroups[k].label+'\n'+records.map(r=>r.label+'（'+r.mean+'） ×'+r.value).join('\n')+'\n':'';}).join('')+
      '\nby slot-tools.jp\n解析出典:一撃・Re.design・開発元・ちょんぼりすた';
  }
  window.CheckerConfigs.assaultlily={
    uiV2:true,nanaCollab:false,storageKey:'assaultlily-checker-v1',defaults,mergeKeys:allKeys,sourceUrl:analysis,normalizeState,
    actions:{
      addGameLog(ctx){
        const field=document.getElementById('gameLogIn'), warning=document.getElementById('gameLogWarning');
        const v=integer(field?.value);
        if(!v||!Number.isSafeInteger(games(ctx.S)+v)){
          if(warning)warning.textContent=v?'通常Gの合計が上限を超えます。':'通常Gは1以上の整数を入力してください。';
          field?.setAttribute('aria-invalid','true');
          return false;
        }
        ctx.S.gameLog=log(ctx.S).concat(v);
        return '通常G '+v+'G を追加';
      },
      popGameLog(ctx){const entries=log(ctx.S);if(!entries.length)return false;ctx.S.gameLog=entries.slice(0,-1);return '最後の通常Gを取り消し';}
    },
    pages:(ctx,card)=>[()=>input(ctx),()=>suggest(ctx),refs,card],
    template,compactTemplate:template,
    share:{title:title+' 設定判別メモ',hashtags:'#アサルトリリィ #設定判別'},
    card:{title,metaText:(ctx,date)=>date+'  記録した通常G '+games(ctx.S)+'G',titleFitMax:650,
      footerTags:'#アサルトリリィ #設定判別',downloadName:'assaultlily_check.png',detailDownloadName:'assaultlily_check_detail.png',
      blocks:({S})=>totals(S).map(({label,value})=>[label,value+'回']).concat([['確定演出',certainty(S)+'回']]),
      chart:({S})=>({title:'通常時のCZ',x:130,step:240,width:80,items:rows(S,'cz').map(r=>({...r,label:r.label.replace('シュッツエンゲルCZ','シュッツエンゲル')}))}),
      bottom:({S})=>{
        const [cz,bonus,rush]=totals(S).map(({label,value})=>({text:label+' '+value+'回',value}));
        const value=total(S,'superRush');
        return {title:'サマリー',startY:760,rowGap:44,fontSize:22,columns:[
          {x:70,items:[cz,bonus]},
          {x:560,items:[rush,{text:'SUPER復帰 '+value+'回',value}]}
        ]};
      },
      detail:({S})=>keys.map(k=>({title:groups[k].label,items:rows(S,k).filter(r=>r.value>0).map(r=>({label:r.label,value:r.value,hot:false}))})).concat(hintKeys.map(k=>({title:hintGroups[k].label,items:hintRows(S,k).filter(r=>r.value>0).map(r=>({label:r.label,value:r.value,hot:r.hot}))})))
    }
  };
})();

(function(config){
  if(!config)return;
  const pages=config.pages, opened=new Set();
  config.pages=(ctx,card)=>pages(ctx,card).map((render,tab)=>()=>{
    const html=render();
    if(typeof document==='undefined'||render===card)return html;
    const template=document.createElement('template');
    template.innerHTML=html;
    template.content.querySelectorAll('section.sec').forEach((section,index)=>{
      const header=section.querySelector(':scope > .sec-h');
      if(!header)return;
      const key=tab+'-'+index;
      const box=document.createElement('details'),title=document.createElement('summary');
      box.className='sec trio-fold';
      if(section.id)box.id=section.id;
      box.dataset.trio=key;
      box.open=opened.has(key);
      title.append(...header.childNodes);
      header.remove();
      box.append(title,...section.childNodes);
      section.replaceWith(box);
    });
    return template.innerHTML;
  });
  if(typeof document!=='undefined'){
    document.addEventListener('toggle',event=>{
      const box=event.target,key=box.dataset?.trio;
      if(key&&box.isConnected)box.open?opened.add(key):opened.delete(key);
    },true);
    // ＋直後の再描画でも最新状態を復元
    document.addEventListener('click',()=>{
      document.querySelectorAll('#main [data-trio]').forEach(box=>{
        if(box.open)opened.add(box.dataset.trio);else opened.delete(box.dataset.trio);
      });
    },true);
  }
})(typeof window==='undefined'?null:window.CheckerConfigs.assaultlily);
