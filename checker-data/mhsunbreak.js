(function(){
  'use strict';
  window.CheckerConfigs=window.CheckerConfigs||{};
  const ID="mhsunbreak";
  const TITLE="スマスロ モンスターハンターライズ：サンブレイク";
  const SOURCE="https://chonborista.com/slot/enta-slot/264514/";
  const TAGS="#モンハンサンブレイク #設定判別";
  const COUNTS=[["at","AT初当り","設1:1/349.9⇔設6:1/242.3"]];

  function n(obj,key){return Number((obj||{})[key])||0;}
  function rate(g,c){return (g>0&&c>0)?'1/'+(g/c).toFixed(1):'';}
  function rateSuffix(g,c){const r=rate(g,c);return r?` / 現在 ${r}`:'';}
  function countRate(g,c){const r=rate(g,c);return r?`${c}回 ${r}`:`${c}回`;}
  function row(text,value,active,color){return {text,value:Number(value)||0,active:active!==undefined?active:(Number(value)||0)>0,color};}
  // エンタライズ機種は連動アプリがなく、メニューは総ゲーム数のみ。
  // 通常時のゲーム数を取れないため、AT当選ごとのハマりゲーム数を合計する（§9-70）。
  function hitList(S){return Array.isArray(S.hits)?S.hits:[];}
  function hitCount(S){return hitList(S).length;}
  function hitSum(S){return hitList(S).reduce((a,b)=>a+(Number(b)||0),0);}
  function syncGames(S){if(S)S.games=hitSum(S);return S?S.games:0;}
  function initialBlock(S,c){const v=hitCount(S),r=rate(hitSum(S),v);return r?[c[1]+' '+v+'回',r]:[c[1],v+'回'];}
  function initialDetail(S){return {title:'初当り',items:[{label:'AT初当り',value:hitCount(S),text:'AT初当り '+countRate(hitSum(S),hitCount(S)),show:hitCount(S)>0,hot:false}]};}
  function hitSection(S){
    const rows=hitList(S).map((v,i)=>`<div class="crow hit-row"><div class="lbl"><div class="nm">${v}G</div></div><button type="button" class="cycle-btn" data-action="delHit" data-i="${i}">削除</button></div>`).reverse();
    return `<section class="sec">
    <div class="sec-h">AT当選ゲーム数<span class="sub">合計 ${hitSum(S)}G</span></div>
    <div class="inrow"><input type="number" inputmode="numeric" id="hitIn" placeholder="0" aria-label="AT当選ゲーム数"><button type="button" class="cycle-btn" data-action="addHit" data-label="AT当選ゲーム数を追加">追加</button></div>
    <div class="cgrid">${rows.slice(0,3).join('')}</div>
    ${rows.length>3?`<details class="hit-more"><summary>すべて表示（残り${rows.length-3}件）</summary><div class="cgrid">${rows.slice(3).join('')}</div></details>`:''}
    <div class="crow sumrow">
      <div class="lbl"><div class="nm">AT初当り</div><div class="mn">設1:1/349.9⇔設6:1/242.3${rateSuffix(hitSum(S),hitCount(S))}</div></div>
      <div class="num">${hitCount(S)}</div><div class="autotag" aria-hidden="true">自動</div>
    </div>
    <div class="hint">AT当選時に、データカウンターの当選ゲーム数（通常時のハマりゲーム数）を入力します。途中から打ち始めた場合も、表示どおりの数値を入れてください。訂正は一覧の「削除」で行います。</div>
  </section>`;
  }

  const AT_END=[
    ["jay","ジェイ","奇数設定期待度UP",0,"ジ",0],
    ["arlo","アルロー","奇数設定期待度UP",0,"ア",0],
    ["galeas","ガレアス","奇数設定期待度UP",0,"ガ",0],
    ["rondine","ロンディーネ","偶数設定期待度UP",0,"ロ",0],
    ["luchika","ルーチカ","偶数設定期待度UP",0,"ル",0],
    ["fioreneAirou","フィオレーネ＆アイルー","高設定期待度UP(弱)",0,"フ弱",0],
    ["chicheAirouGaruku","チッチェ＆アイルー＆ガルク","高設定期待度UP(強)",0,"チ強",0],
    ["fioreneRondine","フィオレーネ＆ロンディーネ","設定2否定",0,"2否",0],
    ["jayArloGaleas","ジェイ＆アルロー＆ガレアス","設定3否定",0,"3否",0],
    ["hinoeMinoto","ヒノエ＆ミノト","設定2以上濃厚",2,"ヒ2",1],
    ["zenin","全員集合","設定5以上濃厚",5,"全5",1],
    ["entalion","エンタライオン","設定6濃厚",6,"獅6",1]
  ];

  const TROPHY=[
    ["bronze","銅","設定2以上濃厚",2,"銅",1],
    ["silver","銀","設定3以上濃厚",3,"銀",1],
    ["gold","金","設定4以上濃厚",4,"金",1],
    ["momiji","紅葉柄","設定5以上濃厚",5,"紅",1],
    ["rainbow","虹","設定6濃厚",6,"虹",1]
  ];

  const OVER=[
    ["o222","222枚 OVER","設定2以上濃厚",2,"222",1],
    ["o246","246枚 OVER","設定2・4・6濃厚",2,"246",0],
    ["o456","456枚 OVER","設定4以上濃厚",4,"456",1],
    ["o555","555枚 OVER","設定5以上濃厚",5,"555",1],
    ["o666","666枚 OVER","設定6濃厚",6,"666",1]
  ];

  const STAMP=[
    ["blue","青","奇数設定期待度UP",0,"青",0],
    ["yellow","黄","偶数設定期待度UP",0,"黄",0],
    ["green","緑","高設定期待度UP(弱)",0,"緑",0],
    ["red","赤","高設定期待度UP(強)",0,"赤",0],
    ["bronze","銅","設定2以上濃厚",2,"銅",1],
    ["silver","銀","設定3以上濃厚",3,"銀",1],
    ["gold","金","設定4以上濃厚",4,"金",1],
    ["momiji","紅葉柄","設定5以上濃厚",5,"紅",1],
    ["rainbow","虹","設定6濃厚",6,"虹",1]
  ];
  const TEMPLATE="モンハンライズサンブレイク\n\n■BZテーブル1回目\n青ｽﾀｰﾄ        ▶︎ \n黄ｽﾀｰﾄ        ▶︎ \nﾗｲｾﾞｸｽ        ▶︎ \nｾﾙﾚｷﾞｵｽ      ▶︎ \nｵﾛﾐﾄﾞﾛ亜種▶︎ \nﾃｵﾃｽｶﾄﾙ      ▶︎ \nAT               ▶︎ \n\n■BZテーブル2回目以降\n青ｽﾀｰﾄ        ▶︎ \n黄ｽﾀｰﾄ        ▶︎ \nﾗｲｾﾞｸｽ        ▶︎ \nｾﾙﾚｷﾞｵｽ      ▶︎ \nｵﾛﾐﾄﾞﾛ亜種▶︎ \nﾃｵﾃｽｶﾄﾙ      ▶︎ \nAT               ▶︎ \n\n■クエスト成功率\n青ｽﾀｰﾄ        ▶︎ 0/0\n黄ｽﾀｰﾄ        ▶︎ \nﾗｲｾﾞｸｽ        ▶︎ \nｾﾙﾚｷﾞｵｽ      ▶︎ \nｵﾛﾐﾄﾞﾛ亜種▶︎ \nﾃｵﾃｽｶﾄﾙ      ▶︎ \nAT               ▶︎ \n\n■レア役からのBZ当選率\n弱レア\n通常▶︎ 0/0 ・高確▶︎ 0/0 ・超高▶︎ 0/0\n強レア\n通常▶︎ 0/0 ・高確▶︎ 0/0 ・超高▶︎CZ濃厚\n\n■規定リプレイ周期\n①周期▶︎ 0回　②周期▶︎ 0回\n③周期▶︎ 0回　④周期▶︎ 0回\n⑤周期▶︎ 0回\n\nブレイクゾーン▶︎ 0回\nアイルー福引　▶︎ 0回\n\n■ 猛焔一閃直撃\n↪︎BZ突入時に告知される\n\n■AT終了画面\n女(偶数)▶︎ \nﾛﾝﾃﾞｨｰﾈ ▶︎ \nﾙｰﾁｶ       ▶︎ \n\n男(奇数)▶︎ \nｼﾞｪｲ       ▶︎ \nｱﾙﾛｰ       ▶︎ \nｶﾞﾚｱｽ     ▶︎ \n\n高設定弱▶︎ \n↪︎ﾌｨｵﾚｰﾈ&ｱｲﾙｰ\n高設定強▶︎ \n↪︎ﾁｯﾁｪ&ｱｲﾙｰ&ｶﾞﾙｸ\n2否定　▶︎ \n↪︎ﾌｨｵﾚｰﾈ&ﾛﾝﾃﾞｨｰﾈ\n3否定　▶︎ \n↪︎男3人\n2以上　▶︎ \n↪︎ﾋﾉｴ&ﾐﾉﾄ\n5以上　▶︎ \n6確　　▶︎ \n\n■狩れカットイン\nｴﾝﾀﾗｲｵﾝ▶︎ \n\n■エンディング中スタンプ\n🔵奇  0回・🟡 偶 0回\n🟢弱  0回・🔴 強 0回\n銅 0回・銀 0回・金 0回\n🍁 0回・🌈 0回";
  function ndRow(ctx,opt){
    const canMinus=opt.d>opt.n;
    const missAttrs=ctx.mode<0&&!canMinus?'disabled aria-disabled="true"':`data-bump="${opt.dPath}"`;
    return `<div class="crow cycle-row ${opt.cls||''}">
      <div class="ct"><b>${opt.displayName||opt.name}</b>${opt.sub?`<small class="mn">${opt.sub}</small>`:''}</div>
      <div class="num">${opt.n}</div>
      <div class="pct">${opt.n}/${opt.d}</div>
      <div class="cycle-actions">
        <button type="button" class="cycle-btn win" data-bump-many="${opt.dPath},${opt.nPath}" data-label="${opt.name} ${opt.winLabel}" aria-label="${opt.name} ${opt.winLabel}">${opt.winLabel}</button>
        <button type="button" class="cycle-btn" ${missAttrs} data-label="${opt.name} ${opt.missLabel}" aria-label="${opt.name} ${opt.missLabel}">${opt.missLabel}</button>
      </div>
    </div>`;
  }
  const ND_STYLE="      .cycle-row .num{min-width:38px}\n      .cycle-row .ct{flex:1;min-width:0}\n      .cycle-row .ct b,.cycle-row .ct small{display:block}\n      .cycle-row .ct b{font-size:16px}\n      .cycle-row .ct small{font-size:13px;color:var(--muted)}\n      .cycle-row .pct{min-width:92px;text-align:right}\n      .cycle-actions{display:flex;gap:6px;margin-left:6px;flex:none}\n      .cycle-btn{height:44px;min-width:54px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.08);color:#fff;font-weight:900;font-size:12px;padding:0 8px;white-space:nowrap;writing-mode:horizontal-tb;line-height:1;display:flex;align-items:center;justify-content:center}\n      .cycle-btn.win{color:#ffc94d}\n      .minus .cycle-btn{border-color:rgba(255,91,91,.55);color:#ff9b9b}\n      .cycle-btn[disabled]{opacity:.4}\n      details.hit-more>summary{display:flex;align-items:center;min-height:44px;cursor:pointer;list-style:none}\n      details.hit-more>summary::-webkit-details-marker{display:none}\n      details.hit-more>summary::before{content:'▾ ';margin-right:4px}\n      details.hit-more[open]>summary::before{content:'▴ '}\n      .jump-nav button{padding:6px 10px}\n";

  const BZ=[['weakNormal','弱レア 通常'],['weakHigh','弱レア 高確'],['weakSuper','弱レア 超高確'],['strongNormal','強レア 通常'],['strongHigh','強レア 高確']];
  // 解析表は既存の説明内だけに表示する。記録・推測には干渉しない。
  function guideSpan(text){return text.split("⇔").map((part,i)=>`<span style="white-space:nowrap">${part}${i===0?"⇔":""}</span>`).join("<wbr>");}
  const ANALYSIS_STYLE="    .analysis-table{width:100%;table-layout:fixed;border-collapse:collapse;font-size:11px;background:var(--panel);border:1px solid var(--line);margin:8px 0}\n    .analysis-table caption{text-align:left;font-size:12px;font-weight:700;color:var(--txt);padding:6px 0}\n    .analysis-table th,.analysis-table td{border-bottom:1px solid var(--line);padding:6px 1px;text-align:center;overflow-wrap:normal;word-break:normal}\n    .analysis-table th{color:var(--txt)}.analysis-table td{color:var(--muted)}\n";
  function analysisTable(title,headers,rows){return `<table class="ref-table analysis-table"><caption>${title}</caption><thead><tr>${headers.map(v=>`<th scope="col">${v}</th>`).join("")}</tr></thead><tbody>${rows.map((row,i)=>`<tr><th scope="row">設定${i+1}</th>${row.map(v=>`<td>${v}</td>`).join("")}</tr>`).join("")}</tbody></table>`;}
  const RARE_TABLE=analysisTable("レア役のBZ当選率（弱レア）",["設定","通常","高確","超高確"],[["9.8%","33.2%","66.8%"],["10.5%","34.4%","67.6%"],["11.7%","35.9%","69.5%"],["14.1%","38.3%","76.6%"],["14.8%","40.2%","77.3%"],["16.4%","42.2%","78.9%"]]);
  const STRONG_TABLE=analysisTable("レア役のBZ当選率（強レア）",["設定","通常","高確","超高確"],[["33.2%","66.8%","BZ濃厚"],["34.4%","68.0%","BZ濃厚"],["35.9%","69.5%","BZ濃厚"],["38.3%","71.9%","BZ濃厚"],["40.2%","74.2%","BZ濃厚"],["42.2%","76.6%","BZ濃厚"]]);
  const CYCLE_TABLE=analysisTable("規定周期の振り分け（オトモ潜水艇の規定周期）",["設定","1周期","2周期","3周期","4周期","5周期"],[["20.0%","20.0%","20.0%","20.0%","20.0%"],["20.3%","21.1%","20.7%","18.4%","19.5%"],["20.7%","22.7%","21.5%","16.4%","18.8%"],["22.3%","26.6%","23.0%","13.7%","14.5%"],["23.4%","28.5%","23.8%","11.7%","12.5%"],["25.0%","30.5%","25.0%","9.8%","9.8%"]]);
  const CZ_TABLE=analysisTable("規定周期到達時のCZ種別",["設定","BZ","福引"],[["80.0%","20.0%"],["78.5%","21.5%"],["75.8%","24.2%"],["71.9%","28.1%"],["67.2%","32.8%"],["60.5%","39.5%"]]);
  const MOU_TABLE=analysisTable("猛焔一閃 段階1（レア役でのBZ当選時）",["設定","弱レア","強レア"],[["0.4%","1.6%"],["0.4%","2.0%"],["0.4%","2.7%"],["0.8%","3.9%"],["1.2%","5.5%"],["2.0%","7.8%"]]);
  const MOU_SECOND=analysisTable("猛焔一閃 段階2（レア役・規定リプレイでのBZ当選時）",["設定","当選率"],[["0.4%"],["0.4%"],["0.4%"],["0.4%"],["0.4%"],["0.4%"]]);
  const MOU_RATE=analysisTable("猛焔一閃 実質の直撃確率",["設定","確率"],[["1/16281.7"],["1/14875.5"],["1/12788.0"],["1/8702.1"],["1/6351.2"],["1/4263.1"]]);
  const BZ_GUIDE={weakNormal:'設1:9.8%⇔設6:16.4%',weakHigh:'設1:33.2%⇔設6:42.2%',weakSuper:'設1:66.8%⇔設6:78.9%',strongNormal:'設1:33.2%⇔設6:42.2%',strongHigh:'設1:66.8%⇔設6:76.6%'};
  const CYCLE=[['c1','①周期'],['c2','②周期'],['c3','③周期'],['c4','④周期'],['c5','⑤周期']];
  const CZ_TYPE=[['breakzone','ブレイクゾーン'],['airou','アイルー福引']];
  // 設定差（出典：一撃 https://1geki.jp/slot/l_mh_sun/0/ 数値等自社調査。CZ出現率・猛焔一閃直撃はななプレスでも同値）
  // 表示の参考だけに使い、1/x の算出には使わない（分母の区間設計が未了）。
  const CZ_SETTING_DIFF={breakzone:'設1:1/111.4⇔設6:1/95.8',airou:'設1:1/2290.1⇔設6:1/976.4'};
  const GROUPS=[
    ['atEnd','AT終了画面',AT_END,'AT終了画面が出たら該当の行を記録します。デフォルト画面は解析に示唆の記載がないため項目を置いていません。出るたびに必ずどれかが選ばれる振り分けではないため、割合は表示しません。'],
    ['trophy','エンタトロフィー',TROPHY,'AT終了画面で出現します。出た色の行を記録します。出るたびに必ずどれかが選ばれる振り分けではないため、割合は表示しません。'],
    ['over','獲得枚数表示',OVER,'246枚 OVERは設定1・3・5を否定する飛び値の示唆なので、カードの確定演出の欄には出しません。'],
    ['stamp','エンディング中スタンプ',STAMP,'エンディング中のレア役成立時に出たスタンプの色を記録します。'],
    ['kareCut','盟勇クエスト討伐3G目の狩れカットイン',[["entalion","エンタライオン","討伐成功＋設定6濃厚",6,"狩6",1]],'盟勇クエストの討伐パート3G目の狩れカットインで出たら記録します。<details class="hint-fold"><summary>説明を見る</summary><div class="hint-body">AT終了画面のエンタライオンとは別の項目です。</div></details>']
  ];
  // BZのアイコンテーブル。1個目のアイコンでテーブルが決まる（原本 2026/10/9 更新で確認）。
  // [キー, 丸数字, 短い表示名, 1個目のアイコン, 帯と文字の色]
  const TABLES=[
    ['t1','①','青スタート','QUEST青','#83caff'],
    ['t2','②','黄スタート','QUEST黄','#ffe881'],
    ['t3','③','ライゼクス','ライゼクス','#a9e6ad'],
    ['t4','④','セルレギオス','セルレギオス','#ffb77f'],
    ['t5','⑤','オロミドロ亜種','オロミドロ亜種','#ff9b9b'],
    ['t6','⑥','テオ・テスカトル','テオ・テスカトル','#cbb4ff'],
    ['t7','⑦','AT','AT','#ffc94d']
  ];
  // 画面は「③ ライゼクス」で1行に収める。読み上げ名には番号を残し、色だけに頼らない。
  const TABLE_NAMES=Object.fromEntries(TABLES.map(c=>[c[0],c[1]+' '+c[2]]));
  const TABLE_READS=Object.fromEntries(TABLES.map((c,i)=>[c[0],'テーブル'+(i+1)+' '+c[2]]));
  const TABLE_COLORS=Object.fromEntries(TABLES.map(c=>[c[0],c[4]]));
  const TABLE_MARKS=Object.fromEntries(TABLES.map(c=>[c[0],c[1]]));   // t1→①。テーブル番号だけを並べるとき用
  // ステージチェンジ時のアイキャッチ。滞在しているBZシナリオを示唆する
  // （出典: https://1geki.jp/slot/l_mh_sun/57/）。[キー,名前,色,示唆,帯と文字の色] は強さ順。
  const EYE=[
    ['jay','ジェイ','白','シナリオB以上濃厚','#f2eef5'],
    ['luchika','ルーチカ','青','シナリオC以上濃厚','#83caff'],
    ['fiorene','フィオレーネ','黄','シナリオD以上濃厚','#ffe881'],
    ['bahari','バハリ','緑','シナリオE以上濃厚','#a9e6ad'],
    ['galeas','ガレアス','赤','シナリオF以上濃厚','#ff9b9b'],
    ['chiche','チッチェ','紫','シナリオG以上濃厚','#cbb4ff']
  ];
  // チッチェのセリフ。次回BZレベルの示唆（出典: 同上）。
  // [キー, 示唆, セリフの見分けどころ]
  const SERIF=[
    ['s1','次回BZレベルHI以上期待度UP(弱)','どちらのクエスト'],
    ['s2','次回BZレベルHI以上期待度UP(強)','おすすめしたいクエスト'],
    ['s3','次回BZレベルHI以上濃厚','重要なクエスト'],
    ['s4','次回BZレベルSP濃厚','珍しい依頼']
  ];
  // BZのアイコン標準配列（位置1〜10）。11個目は配列外で全テーブル共通の「猛焔一閃」として扱う。
  // 出典: https://1geki.jp/slot/l_mh_sun/48/ ・ https://chonborista.com/slot/enta-slot/264514/
  // （2026/10/10 に両者を再照合し、7テーブルとも一致を確認した）
  const IC_QB='QUEST青',IC_QY='QUEST黄',IC_RA='ライゼクス',IC_SE='セルレギオス',
        IC_OR='オロミドロ亜種',IC_TE='テオ・テスカトル',IC_AT='AT',IC_G='＋G';
  const TABLE_ICONS={
    t1:[IC_QB,IC_QB,IC_QY,IC_QY,IC_RA,IC_SE,IC_OR,IC_OR,IC_TE,IC_TE],
    t2:[IC_QY,IC_QY,IC_RA,IC_RA,IC_SE,IC_SE,IC_OR,IC_OR,IC_TE,IC_TE],
    t3:[IC_RA,IC_RA,IC_SE,IC_SE,IC_OR,IC_OR,IC_TE,IC_TE,IC_AT,IC_G],
    t4:[IC_SE,IC_SE,IC_OR,IC_OR,IC_TE,IC_TE,IC_AT,IC_G,IC_G,IC_G],
    t5:[IC_OR,IC_OR,IC_TE,IC_TE,IC_AT,IC_G,IC_G,IC_G,IC_G,IC_G],
    t6:[IC_TE,IC_TE,IC_AT,IC_G,IC_G,IC_G,IC_G,IC_G,IC_G,IC_G],
    t7:[IC_AT,IC_G,IC_G,IC_G,IC_G,IC_G,IC_G,IC_G,IC_G,IC_G]
  };
  // 経過カード・シナリオカードの狭い場所で使う短い名前
  const IC_MOU='猛焔一閃';
  const ICON_SHORT={[IC_MOU]:'猛焔一閃',[IC_QB]:'青',[IC_QY]:'黄',[IC_RA]:'ライ',[IC_SE]:'セル',
                    [IC_OR]:'オロ',[IC_TE]:'テオ',[IC_AT]:'AT',[IC_G]:'＋G'};
  // 結果アイコンの色。テーブル①〜⑦の帯色をそのまま使い、色の表は二重に持たない。
  // ＋G だけはどのテーブルでも共通の出目なので中立色（--muted と同じ灰）にする。
  // 色は見分けの補助で、番号と名前の文字は必ず残す（§9-85）。
  const ICON_NEUTRAL='#9a90a8';
  const ICON_COLORS={[IC_MOU]:TABLE_COLORS.t7,[IC_QB]:TABLE_COLORS.t1,[IC_QY]:TABLE_COLORS.t2,[IC_RA]:TABLE_COLORS.t3,[IC_SE]:TABLE_COLORS.t4,
                     [IC_OR]:TABLE_COLORS.t5,[IC_TE]:TABLE_COLORS.t6,[IC_AT]:TABLE_COLORS.t7,[IC_G]:ICON_NEUTRAL};
  const iconColor=name=>ICON_COLORS[name]||ICON_NEUTRAL;
  // 獲得アイコン別のクエスト成功期待度 [アイコン, 設定1, 設定6]（出典：一撃 数値等自社調査）
  const QUEST_ICON_DIFF=[[IC_QB,'0.4%','3.1%'],[IC_QY,'1.6%','7.8%'],[IC_RA,'30.1%','39.8%'],[IC_SE,'44.9%','54.7%'],[IC_OR,'59.8%','69.5%'],[IC_TE,'75.0%','79.7%']];
  // 通常時のクエスト・福引失敗後PUSH。エンターライズ公式（voice 2026/10/21）。
  // 旧記録は押した契機が不明なので、timing付きの新規入力だけ推測に使う。
  const LAMPS=[
    ['white','白','#f2eef5'],['blue','青','#83caff'],['yellow','黄','#ffe881'],
    ['green','緑','#a9e6ad'],['red','赤','#ff9b9b'],['purple','紫','#cbb4ff'],
    ['rainbow','虹','#ffc94d'],['other','その他','#9a90a8'],['unknown','不明','#9a90a8']
  ];
  const LAMP_NAMES=Object.fromEntries(LAMPS.map(c=>[c[0],c[1]]));
  const LAMP_COLORS=Object.fromEntries(LAMPS.map(c=>[c[0],c[2]]));
  const FAILURE_TIMING='quest-fuku-failure';
  const FAILURE_LAMPS={blue:'デフォルト',yellow:'次回HI以上の期待度UP',green:'次回HI以上濃厚',red:'次回SP濃厚',unknown:'未確認・見忘れ'};
  const LAMP_LEVELS={green:['HI','SP'],red:['SP']};
  const failureLamp=e=>e&&e.timing===FAILURE_TIMING&&Object.prototype.hasOwnProperty.call(FAILURE_LAMPS,e.c);
  const SUBMARINE_NAMES={cross:'同乗未確認（旧記録）',with_garuku:'ガルク同乗あり',without_garuku:'ガルク同乗なし'};
  const replayCycleText=e=>Number.isInteger(e.replayCycle)&&e.replayCycle>=1&&e.replayCycle<=5?'規定リプレイ '+e.replayCycle+'周期目':e.replayCycle==='unknown'?'規定リプレイ 周期不明':'規定リプレイ 周期未記録';
  // BZ実回数は福引を含めない。シナリオの進行回数だけ利用者が仮説を切り替える。
  // 初期値は従来どおり除外。設定は記録と別の prefs に保存する。
  let fukuMode=null;
  const fukuIncluded=()=>fukuMode===null?prefs().includeFuku===true:fukuMode;
  const fukuModeText=()=> '予測の前提：福引を'+(fukuIncluded()?'含む（仮説）':'含まない');
  const scenarioKnown=s=>s.start.known===true&&(!fukuIncluded()||s.start.prior===0);
  const scenarioCounts=e=>e.t==='bz'||(fukuIncluded()&&e.t==='fuku');
  const scenarioNextNo=s=>scenarioKnown(s)?s.start.prior+s.events.filter(scenarioCounts).length+1:null;
  const PARTIAL_FUKU_TEXT='途中開始前の福引回数が不明のため、福引を含む予測はできません';
  const SP_FUKU_TEXT='福引でSPの回数を通過した場合の挙動は未確認です。次回予測は表示しません';
  function setFukuIncluded(on){
    fukuMode=!!on;
    const s=store();
    try{if(s)s.setItem(PREFS_KEY,JSON.stringify(Object.assign(prefs(),{includeFuku:fukuMode})));}catch(e){}
  }
  // シナリオ参考％の表示モード（夢爽決定 2026/10/20）。記録とは別の prefs に保存し、既定は 'auto'。
  //   auto：設定1否定の記録があれば％を出さない（従来どおり）
  //   p1：設定1否定があっても％を出す（警告付き）
  //   candidates：常に％を出さない
  // 候補の絞り込みはどのモードでも変えない。不正値・未設定は 'auto'。
  const PCT_MODES=['auto','p1','candidates'];
  let pctMode=null;
  const scenarioPctMode=()=>{const m=pctMode===null?prefs().scenarioPctMode:pctMode;return PCT_MODES.indexOf(m)>=0?m:'auto';};
  function setScenarioPctMode(mode){
    pctMode=PCT_MODES.indexOf(mode)>=0?mode:'auto';
    const s=store();
    try{if(s)s.setItem(PREFS_KEY,JSON.stringify(Object.assign(prefs(),{scenarioPctMode:pctMode})));}catch(e){}
  }
  const PCT_DENIED_WARNING='⚠ 設定1否定の記録があります。表示中の％は設定1の場合の参考値で、実際の設定の確率ではありません。';
  const PCT_MODE_NOTES={
    auto:'％は設定1の選択率に基づく参考値。設定1否定が出ると表示しません',
    p1:'％は設定1の場合の参考値。設定1否定時も実際の設定の確率ではありません',
    candidates:'候補のみ：参考％は非表示。候補の絞り込み条件は同じです'
  };
  const AT_SESSION_MAX=50;   // AT間の保存上限。超えたら古い順に捨てる
  const AT_EVENT_MAX=200;    // 1つのAT間に入るイベントの上限（防御。超えたら追加しない）
  const AT_PRIOR_MAX=6;      // ［途中から：既にBZ n回］の n の上限
  const newAtSession=()=>({start:{known:true,prior:0},events:[],closed:false});
  // 画面に出せる出来事の種類。ここに無い種類は捨てずに持つだけにする（表示も集計もしない）。
  const EVENT_TYPES=['bz','fuku','eye','serif','otherAt','lamp','submarine'];
  const ICON_POS_MAX=11;
  const AT_SCHEMA=2;   // atLog の版数。無ければ 1 とみなす（表示には使わない）
  // 読み込みは前方互換にする。知らない種類の出来事も、知らない項目（キー）も捨てない。
  // 将来の版・テスト版で足した記録を、この版が開いただけで消してしまわないため。
  function normalizeAtEvent(e){
    if(!e||typeof e!=='object'||Array.isArray(e)||typeof e.t!=='string'||!e.t)return null;
    if(EVENT_TYPES.indexOf(e.t)<0)return Object.assign({},e);
    const out=Object.assign({},e);
    if(e.t==='bz'){
      // BZ番号と集計の整合を壊すので、table・r が壊れている件だけは現行どおり捨てる
      if(!TABLES.some(c=>c[0]===e.table)||['win','miss'].indexOf(e.r)<0)return null;
      const pos=Math.trunc(Number(e.pos));
      if(Number.isInteger(pos)&&pos>=1&&pos<=ICON_POS_MAX&&(pos!==11||e.r==='win'))out.pos=pos;
      else delete out.pos;   // 不正な位置は項目ごと落とす（出来事そのものは残す）
      if(e.g!=='bzT1'&&e.g!=='bzT2')delete out.g;
      return out;
    }
    if(e.t==='fuku')return ['win','miss'].indexOf(e.r)>=0?out:null;
    if(e.t==='eye')return EYE.some(c=>c[0]===e.c)?out:null;
    if(e.t==='serif')return SERIF.some(c=>c[0]===e.c)?out:null;
    if(e.t==='submarine')return out; // 未対応の同乗区分も旧版と同じく保持し、表示だけを制限する
    // lamp は集計にもBZ番号にも使わないので、知らない色でも捨てずに残す（表示だけしない）
    return out;   // otherAt / lamp
  }
  function normalizeAtLog(log,dropped=[]){
    const src=log&&typeof log==='object'&&!Array.isArray(log)?log:{};
    // Object.assign はもとのキー順を保つので、2回目以降の正規化でJSONのバイト列が動かない。
    // キーの順が変わる書き方にしないこと（保存の冪等が崩れる）。
    const sessions=(Array.isArray(src.sessions)?src.sessions:[]).filter(s=>s&&typeof s==='object'&&!Array.isArray(s)).map(s=>Object.assign({},s,{
      start:s.start&&s.start.known===true?{known:true,prior:Math.max(0,Math.min(AT_PRIOR_MAX,Math.trunc(Number(s.start.prior)||0)))}:{known:false},
      events:(Array.isArray(s.events)?s.events:[]).map(normalizeAtEvent).filter(Boolean).slice(0,AT_EVENT_MAX),
      closed:s.closed===true
    }));
    if(!sessions.length||sessions[sessions.length-1].closed)sessions.push(newAtSession());
    const out=Object.assign({},src);
    dropped.push(...sessions.slice(0,Math.max(0,sessions.length-AT_SESSION_MAX)));
    out.sessions=sessions.slice(-AT_SESSION_MAX);
    out.schemaVersion=AT_SCHEMA;
    return out;
  }
  const currentAt=S=>S.atLog.sessions[S.atLog.sessions.length-1];
  // 「経過」に出すAT間。このAT間がまだ空で、直前のAT間が閉じていて記録があるときはそちらを出す
  // （AT当選の直後に、当選したBZの結果アイコンを押せるようにするため。夢爽裁定 2026/10/10）。
  function historyView(S){
    const list=S.atLog.sessions,last=list.length-1;
    if(list[last].events.length)return {index:last,session:list[last],closed:false};
    const prev=list[last-1];
    if(prev&&prev.closed&&prev.events.length)return {index:last-1,session:prev,closed:true};
    return {index:last,session:list[last],closed:false};
  }
  const countsForNo=e=>e.t==='bz';
  function bzNoAt(session,index){return session.start.known?session.start.prior+session.events.slice(0,index+1).filter(countsForNo).length:null;}
  function nextBzNo(session){return session.start.known?session.start.prior+session.events.filter(countsForNo).length+1:null;}
  // 次に記録するBZの番号と計上先。差し込み待ちのあいだは差し込み位置で計算する。
  function nextBzTarget(S){
    const session=currentAt(S),at=insertTarget(S);
    const upto=at===null?session.events.length:at;
    const no=session.start.known?session.start.prior+session.events.slice(0,upto).filter(countsForNo).length+1:null;
    return {no,group:no===null?pickGroup:(no===1?'bzT1':'bzT2'),at};
  }
  function atGroupAllowed(S,dKey){const no=nextBzTarget(S).no;return no===null||(no===1?dKey==='bzT1':dKey==='bzT2');}
  // AT間を閉じる出来事（BZ成功・⑦の［＋］・福引成功・BZ以外でAT）
  const closesAt=e=>e.t==='otherAt'||(['bz','fuku'].indexOf(e.t)>=0&&e.r==='win');
  // at を渡すとそのAT間の at 番目の前に差し込む。渡さなければ末尾に積む（従来どおり）。
  function addAtEvent(S,event,at){
    const session=currentAt(S);
    if(session.events.length>=AT_EVENT_MAX)return false;
    if(!(Number.isInteger(at)&&at>=0&&at<session.events.length)){
      session.events.push(event);
      if(closesAt(event)){
        session.closed=true;
        S.atLog.sessions.push(newAtSession());
        if(S.atLog.sessions.length>AT_SESSION_MAX){
          addBase(S.bzBase,derived({atLog:{sessions:[S.atLog.sessions[0]]}}));
          S.atLog.sessions.shift();
        }
      }
      return true;
    }
    // 差し込みではAT間を閉じない（AT間が終わるのは最後の出来事で決まるため）
    session.events.splice(at,0,event);
    return true;
  }
  const appendAtEvent=(S,event)=>addAtEvent(S,event,null);
  function canAtStart(S){return S.atLog.sessions.length===1&&!currentAt(S).events.some(e=>e.t==='bz');}
  function atStartAction(ctx,ds){
    savedNote=null;
    if(!canAtStart(ctx.S))return false;
    const prior=Number(ds.prior);
    if(ds.known!=='false'&&(ds.known!=='true'||!Number.isInteger(prior)||prior<0||prior>AT_PRIOR_MAX))return false;
    const start=ds.known==='false'?{known:false}:{known:true,prior};
    if(JSON.stringify(currentAt(ctx.S).start)===JSON.stringify(start))return false;
    currentAt(ctx.S).start=start;
    return '開始：'+(!start.known?'不明':start.prior?'既にBZ'+start.prior+'回':'リセット後・AT後から');
  }
  // この版で画面に出せる出来事か（知らない種類・知らない色のランプは出さない）
  function shownEvent(e){
    if(!e||typeof e.t!=='string')return false;
    if(e.t==='lamp')return Object.prototype.hasOwnProperty.call(LAMP_NAMES,e.c);
    if(e.t==='submarine')return Object.prototype.hasOwnProperty.call(SUBMARINE_NAMES,e.c);
    return EVENT_TYPES.indexOf(e.t)>=0;
  }
  const shownCount=session=>session.events.filter(shownEvent).length;
  function atEventText(session,index){
    const e=session.events[index];
    if(e.t==='bz'){
      const no=bzNoAt(session,index);
      return `BZ${no===null?'':no+'回目'} ${TABLE_NAMES[e.table]} ${e.r==='win'?'成功':'失敗'}`;
    }
    if(e.t==='fuku')return '福引 '+(e.r==='win'?'成功':'失敗');
    if(e.t==='eye'){const c=EYE.find(c=>c[0]===e.c);return `アイキャッチ ${c[1]}（${c[2]}）${c[3]}`;}
    if(e.t==='serif')return 'セリフ '+SERIF.find(c=>c[0]===e.c)[1];
    if(e.t==='lamp')return failureLamp(e)?'失敗後PUSH '+LAMP_NAMES[e.c]+'（'+FAILURE_LAMPS[e.c]+'）':'ランプ '+LAMP_NAMES[e.c];
    if(e.t==='submarine')return '潜水艇 '+SUBMARINE_NAMES[e.c]+'・'+replayCycleText(e);
    if(e.t==='otherAt')return 'BZ以外でAT当選';
    return '記録（この版では表示できません）';   // 防御。shownEvent を通らないので通常は呼ばれない
  }
  // 結果アイコン（位置1〜11）。pos を持つ bz のときだけ文字列を返す。
  function posIcon(e){return e&&e.t==='bz'&&e.pos?(e.pos===11?IC_MOU:(TABLE_ICONS[e.table]||[])[e.pos-1]||''):'';}
  function atEventAction(ctx,ds){
    savedNote=null;
    if(ctx.mode<0||ds.t==='bz'||pendingReplayCycle(ctx.S)||pendingLamp(ctx.S))return false;
    // dataset をそのまま渡さない。normalizeAtEvent は知らない項目を残すので、
    // action・index などの画面都合の属性が保存データに混ざってしまう。
    const src={t:ds.t};
    if(ds.c!==undefined)src.c=ds.c;
    if(ds.r!==undefined)src.r=ds.r;
    if(ds.t==='lamp'&&ds.timing===FAILURE_TIMING)src.timing=FAILURE_TIMING;
    if(ds.t==='submarine'){src.replayCycle='unknown';src.pendingReplayCycle=true;}
    const event=normalizeAtEvent(src);
    if(!event||!shownEvent(event))return false;
    const session=currentAt(ctx.S),at=insertTarget(ctx.S);
    const index=at===null?session.events.length:at;
    // 差し込み中はAT間を閉じる出来事を受け付けない（台帳 S02）。記録せず断りだけ出す
    if(at!==null&&closesAt(event))return rejectInsert();
    if(!addAtEvent(ctx.S,event,at))return false;
    afterRecord(ctx.S,event,at,index);
    return atEventText(session,index);
  }
  function atDelAction(ctx,ds){
    savedNote=null;
    const view=historyView(ctx.S);
    if(view.closed)return false;   // 閉じたAT間は読むだけ（訂正は「↩ 取消」）
    const index=Number(ds.index),session=view.session;
    if(ds.index===undefined||ds.index===''||!Number.isInteger(index)||index<0||index>=session.events.length)return false;
    const label=atEventText(session,index);
    const removed=session.events[index];
    // 新しい失敗入力で自動作成したランプは、元の失敗とひと組で訂正・削除する。
    // 旧記録や、後から単独入力されたランプは巻き込まない。
    if(removed.t==='lamp'&&removed.autoFailureId)return false;
    session.events.splice(index,1);
    if(removed.failureInputId)session.events=session.events.filter(e=>!(e.t==='lamp'&&e.autoFailureId===removed.failureInputId));
    openEvent=null;insertBefore=null;insertShifted=false;insertRejected=false;
    return label+' を削除';
  }
  // テンプレ（なな様テンプレ・収支帳用）の表記。画面の表記とは別に持つ。
  const TPL_TABLES={t1:'①青ｽﾀｰﾄ',t2:'②黄ｽﾀｰﾄ',t3:'③ﾗｲｾﾞｸｽ',t4:'④ｾﾙﾚｷﾞｵｽ',t5:'⑤ｵﾛﾐﾄﾞﾛ亜種',t6:'⑥ﾃｵﾃｽｶﾄﾙ',t7:'⑦AT'};
  const TPL_EYES={jay:'ｼﾞｪｲ(B以上)',luchika:'ﾙｰﾁｶ(C以上)',fiorene:'ﾌｨｵﾚｰﾈ(D以上)',bahari:'ﾊﾞﾊﾘ(E以上)',galeas:'ｶﾞﾚｱｽ(F以上)',chiche:'ﾁｯﾁｪ(G以上)'};
  // s1・s2（期待度UP）はテンプレには載せない。
  const TPL_SERIFS={s3:'ﾁｯﾁｪHI以上濃厚',s4:'ﾁｯﾁｪSP濃厚'};
  // 記録の保存キー。テスト版はこの1行だけを変える（-prefs・-pre-ext も自動でついてくる）。
  const STORAGE_KEY='mhsunbreak-checker-v1';
  // テンプレに入れるかの設定。記録のキー（storageKey）には書かない。
  const PREFS_KEY=STORAGE_KEY+'-prefs';
  const PRE_EXT_KEY=STORAGE_KEY+'-pre-ext';
  function store(){
    try{return (typeof window!=='undefined'&&window.localStorage)||(typeof localStorage!=='undefined'?localStorage:null);}
    catch(e){return null;}
  }
  // 拡張前（atLog.schemaVersion の無い形）の保存を、読んだ生の文字列のまま1回だけ控える。
  // 通常動作では読まない。リセットでも消さない。失敗しても動作は止めない。
  // 旧版に戻して保存し直すと pos・lamp が読み捨てられるため、その前の姿を残しておく。
  function backupPreExt(){
    const s=store();
    if(!s)return;
    try{
      if(s.getItem(PRE_EXT_KEY)!==null)return;        // 既にあれば上書きしない
      const raw=s.getItem(STORAGE_KEY);
      if(raw===null)return;                            // 保存が無ければ何もしない
      let parsed=null;
      try{parsed=JSON.parse(raw);}catch(e){return;}    // 壊れていれば何もしない
      if(!parsed||typeof parsed!=='object')return;
      const log=parsed.atLog;
      const v=log&&typeof log==='object'?log.schemaVersion:undefined;
      if(v!==undefined)return;                         // もう新しい形
      s.setItem(PRE_EXT_KEY,raw);
    }catch(e){}
  }
  function prefs(){
    const s=store();
    if(!s)return {};
    try{const o=JSON.parse(s.getItem(PREFS_KEY));return o&&typeof o==='object'?o:{};}
    catch(e){return {};}
  }
  function tplAtLogOn(){return prefs().tplAtLog!==false;}
  function setTplAtLog(on){
    const s=store();
    if(!s)return;
    try{s.setItem(PREFS_KEY,JSON.stringify(Object.assign(prefs(),{tplAtLog:!!on})));}catch(e){}
  }
  function strongestEye(session){return EYE.filter(c=>session.events.some(e=>e.t==='eye'&&e.c===c[0])).pop();}
  // シナリオH濃厚の表示は、候補の絞り込み結果が**ちょうど {H} のときだけ**出す（台帳 S01）。
  // 以前は「開始が分かっていて1回目のBZがテーブル1」という独自判定を別に持っていたが、
  // 候補計算とずれる組合せがあった（例：①失敗→⑤失敗 は候補が空なのに H濃厚 と出ていた）。
  // 判定を候補計算1か所に寄せ、画面・カード・テンプレのすべてが同じ結果を見るようにする。
  // 候補が1つも残らないときは H を出さず、該当なしの案内だけを出す。
  const NO_CANDIDATE_TEXT='該当なし：開始の選び方・記録を確認してください';
  function scenarioOnlyH(session){if(!scenarioKnown(session))return false;const c=scenarioCandidates(session);return c.length===1&&c[0]==='H';}
  // 画面に出す1行（現在の状況・過去のAT間の要約で共通）。開始不明／0件／1つ／複数の4通り。
  // 開始が不明のあいだはBZで絞っていないので、候補の数に関わらずその1行だけを出す。
  function scenarioLine(session,S){
    if(!scenarioKnown(session))return '<div class="at-sc unknown">'+(session.start.known?PARTIAL_FUKU_TEXT:'BZ番号が不明のため絞り込めません')+'</div>';
    const candidates=scenarioCandidates(session);
    if(!candidates.length)return '<div class="at-sc none">'+NO_CANDIDATE_TEXT+'</div>';
    if(scenarioOnlyH(session))return '<div class="at-sc">'+(fukuIncluded()?'シナリオH濃厚（福引を含む仮説）':'シナリオH濃厚：3回目のBZでAT濃厚')+'</div>';
    if(candidates.length===1)return '<div class="at-sc">シナリオ'+candidates[0]+'濃厚</div>';
    const pct=scenarioPct(S,session);
    const line=pct?pctLine(pct):'';
    return '<div class="at-sc cand">'+candHead(line)+candBody(candidates,line)+'</div>';
  }
  function tplAtFlow(session){
    return session.events.map((e,i)=>{
      if(e.t==='bz'){const no=bzNoAt(session,i);return 'BZ'+(no===null?'?':no)+' '+TPL_TABLES[e.table]+(e.r==='win'?'○':'×');}
      if(e.t==='fuku')return '福引'+(e.r==='win'?'○':'×');
      if(e.t==='otherAt')return 'BZ以外AT';
      if(e.t==='serif')return TPL_SERIFS[e.c]||'';
      // ランプと、この版が知らない種類はテンプレに出さない（v05 の出力を変えないため）
      return '';
    }).filter(Boolean).join(' → ');
  }
  // ===== BZシナリオの候補絞り =====
  // 出典: 一撃様 https://1geki.jp/slot/l_mh_sun/48/ ・ /57/ と
  // ちょんぼりすた様 https://chonborista.com/slot/enta-slot/264514/ の表。
  // 2026/10/10 に両者を再照合して一致を確認した（シナリオ×回数のレベル／レベル別のテーブル振り分け）。
  // 2026/10/11 にシナリオ選択率【設定1】も両者を照合し、一致を確認した
  // （転記した表の正本は docs/specs/mhsunbreak-scenario-pct-v01.md）。
  // 選択率は設定1の数値しか公表されていないので、候補の絞り込みは「表から確実に言えること」だけで行い、
  // 選択率は参考％（設定1基準）にしか使わない。
  // [シナリオ, ブレイクゾーン当選回数ごとのBZレベル, 選択率【設定1】%]。配列に無い回数＝その回数のBZが起きない。
  // 選択率を同じ行に置くのは、シナリオ名の取りこぼし・余りが構造上起きないようにするため。
  const SCENARIOS=[
    ['A',['MID','LOW','LOW','HI','LOW','LOW','SP'],32.0],
    ['B',['MID','LOW','HI','LOW','LOW','HI','SP'],27.3],
    ['C',['MID','HI','LOW','HI','LOW','HI','SP'],14.1],
    ['D',['MID','LOW','LOW','HI','HI','HI','SP'],12.5],
    ['E',['MID','LOW','HI','HI','HI','HI','SP'],6.3],
    ['F',['MID','HI','HI','HI','HI','HI','SP'],3.1],
    ['G',['HI','HI','HI','HI','HI','HI','SP'],3.1],
    ['H',['LOW','LOW','SP'],0.8],
    ['I',['MID','MID','SP'],0.8]
  ];
  const SCENARIO_NAMES=SCENARIOS.map(c=>c[0]);
  // Object.fromEntries は各行の [0] と [1] だけを見るので、3列目を足しても名前→レベル配列のまま
  const SCENARIO_LEVELS=Object.fromEntries(SCENARIOS);
  const SCENARIO_P1=Object.fromEntries(SCENARIOS.map(c=>[c[0],c[2]]));
  const SCENARIO_MAX=7;   // 解析の表は7回目まで。これより後の回数は絞り込みにも参考％にも使わない
  // レベルの並び（弱い方から）。画面に出す順もこれに合わせる
  const LEVEL_ORDER=['LOW','MID','HI','SP'];
  // BZレベル別のテーブル振り分け（％）。出典の表と同じ向き（行＝テーブル／列＝レベル）で持つ。
  // 表の「−」はキーを置かないことで表す。LOW の合計は出典のまま 100.1%（丸めの誤差）。
  const TABLE_SHARE={
    t1:{LOW:84.0},
    t2:{LOW:9.8,MID:50.0},
    t3:{LOW:6.3,MID:48.4,HI:88.7},
    t4:{MID:1.6,HI:7.8},
    t5:{HI:2.7},
    t6:{HI:0.4},
    t7:{HI:0.4,SP:100}
  };
  // テーブル→そのテーブルが出るBZレベル。振り分け表に数値がある列だけを拾う（表は二重に持たない）
  const TABLE_LEVELS=Object.fromEntries(TABLES.map(c=>[c[0],LEVEL_ORDER.filter(lv=>(TABLE_SHARE[c[0]]||{})[lv]!==undefined)]));
  // シナリオ×回数のBZレベル。表に無い回数（表の「−」）は null
  const levelAt=(name,no)=>{const a=SCENARIO_LEVELS[name];return a&&no>=1&&no<=a.length?a[no-1]:null;};
  // レベル→そのレベルで選ばれうるテーブル。TABLE_LEVELS を裏返すだけで、表は二重に持たない
  const LEVEL_TABLES=Object.fromEntries(LEVEL_ORDER.map(lv=>[lv,TABLES.map(c=>c[0]).filter(t=>(TABLE_LEVELS[t]||[]).indexOf(lv)>=0)]));
  // アイキャッチ＝「このシナリオ以上濃厚」。H・I はアルファベット順の外なので消さない
  const EYE_MIN={jay:'B',luchika:'C',fiorene:'D',bahari:'E',galeas:'F',chiche:'G'};
  // チッチェのセリフ＝次のBZのレベル。s1・s2（期待度UP）は絞り込みに使わない
  const SERIF_LEVELS={s3:['HI','SP'],s4:['SP']};
  function scenarioCandidates(session){
    let keep=SCENARIO_NAMES.slice();
    const known=scenarioKnown(session);
    const narrow=(no,allowed)=>{
      if(no>SCENARIO_MAX)return;   // 表の範囲外は何も言えないので絞らない
      keep=keep.filter(name=>{const lv=levelAt(name,no);return lv!==null&&allowed.indexOf(lv)>=0;});
    };
    let count=0;   // 予測の進行回数（実BZ集計とは別）
    for(const [index,e] of session.events.entries()){
      const no=session.start.prior+count+1;
      if(e.t==='eye'&&EYE_MIN[e.c]){
        const min=EYE_MIN[e.c];
        keep=keep.filter(name=>name>=min||name==='H'||name==='I');
      }
      // 次回BZの示唆。計上対象の福引を挟む場合の持ち越しは未確認なので絞らない。
      const allowed=e.t==='serif'?SERIF_LEVELS[e.c]:e.t==='lamp'&&failureLamp(e)?LAMP_LEVELS[e.c]:null;
      const nextBz=allowed?session.events.findIndex((ev,i)=>i>index&&ev.t==='bz'):-1;
      const crossesFuku=allowed&&fukuIncluded()&&session.events.slice(index+1,nextBz<0?undefined:nextBz).some(ev=>ev.t==='fuku');
      if(known&&allowed&&!crossesFuku)narrow(no,allowed);
      if(known&&e.t==='bz')narrow(no,TABLE_LEVELS[e.table]||[]);
      if(scenarioCounts(e))count++;
    }
    return keep;
  }
  // ===== 候補ごとの参考％（設定1基準）=====
  // 重み = 選択率【設定1】 × Π（k回目のBZレベルで、k回目に記録したテーブルが選ばれる率）
  // ・BZ以外の出来事（福引・アイキャッチ・セリフ・ランプ）は重みに使わない（従来どおり絞り込みにだけ使う）
  // ・8回目以降のBZは解析表の範囲外なので重みに使わない（SCENARIO_MAX と同じ扱い）
  // 候補として残っているシナリオでは、どの因子も必ず正（0になる組合せは絞り込みで消えている）。
  function scenarioWeight(name,session){
    let w=SCENARIO_P1[name]||0,count=0;
    for(const e of session.events){
      const no=session.start.prior+count+1;
      if(e.t==='bz'&&no<=SCENARIO_MAX){
        const lv=levelAt(name,no);
        w*=lv===null?0:(TABLE_SHARE[e.table]||{})[lv]||0;
      }
      if(scenarioCounts(e))count++;
    }
    return w;
  }
  // 設定1を否定する記録があるか。確定演出・示唆のうち「濃厚の下限設定（rank）」が2以上の項目
  // （銅・銀・金・紅葉柄・虹／ヒノエ&ミノト・全員集合・エンタライオン／222・456・555・666枚 OVER）と、
  // 設定2・4・6濃厚の 246枚 OVER（rank 2）が対象。新しい入力項目は作らず、既存の記録から導く。
  function setting1Denied(S){return allCert(S).some(c=>c.rank>=2&&c.value>0);}
  // 候補ごとの参考％。出さないときは null（開始不明／候補0件／候補1件／福引SP／表示モードによる非表示）。
  // 表示モード：auto は設定1否定ありで非表示、p1 は否定があっても出す、candidates は常に非表示。
  // pct は四捨五入した整数。四捨五入で0になる候補も候補から消さず、text を「1%未満」にする。
  function fukuPastSp(session){
    if(!fukuIncluded()||!scenarioKnown(session)||!session.events.some(e=>e.t==='fuku'))return false;
    const no=scenarioNextNo(session);
    return scenarioCandidates(session).some(name=>no<=SCENARIO_MAX&&levelAt(name,no)===null);
  }
  function scenarioPct(S,session){
    if(!session||!scenarioKnown(session)||fukuPastSp(session))return null;
    const mode=scenarioPctMode();
    if(mode==='candidates'||(mode==='auto'&&setting1Denied(S)))return null;
    const candidates=scenarioCandidates(session);
    if(candidates.length<2)return null;
    const weights=candidates.map(name=>scenarioWeight(name,session));
    const sum=weights.reduce((a,b)=>a+b,0);
    if(!(sum>0))return null;   // 0割りの防御。候補が残っていればここには来ない
    return candidates.map((name,i)=>{
      const share=weights[i]/sum*100;
      return {name,pct:Math.round(share),text:pctText(share)};
    });
  }
  // ％の書き方。四捨五入した整数。0.5未満は「1%未満」（候補の％と次のBZのレベル別％で同じ規則を使う）
  const pctText=share=>share<0.5?'1%未満':Math.round(share)+'%';
  const pctLine=list=>list.map(c=>c.name+' '+c.text).join(' ／ ');
  // 候補行の見出し。％を出しているときだけ「設定1の場合」の断りを入れる（夢爽決定 2026/10/11）。
  // 画面（現在の状況・過去のAT間）とBZシナリオカードで同じ文言を使う（文言を二重に持たない）。
  const PCT_NOTE='（％は設定1の場合）';
  const CAND_HEAD='候補：',CAND_HEAD_PCT='候補'+PCT_NOTE+'：';
  const candHead=pct=>pct?CAND_HEAD_PCT:CAND_HEAD;
  // 本文。％があればその行、無ければ候補名を・でつないだもの
  const candBody=(candidates,pct)=>pct||candidates.join('・');
  // ===== 次のBZで選ばれうるレベル／テーブル =====
  // 候補集合 candidates と次のBZ番号 no だけから作る（表からの導出のみ）。
  // 確率・順位・「確定」は出さない。「濃厚」は SP＝⑦ のときだけ使う（§9-103）。
  // null を返す＝1行も出さない：候補が0件のとき／候補の全シナリオで no 回目が表の「−」のとき。
  function nextBzOf(candidates,no){
    if(!Array.isArray(candidates)||!candidates.length)return null;
    if(!Number.isInteger(no)||no<1)return null;
    if(no>SCENARIO_MAX)return {no,over:true};
    const levels=LEVEL_ORDER.filter(lv=>candidates.some(name=>levelAt(name,no)===lv));
    if(!levels.length)return null;
    const tables=TABLES.map(c=>c[0]).filter(t=>levels.some(lv=>LEVEL_TABLES[lv].indexOf(t)>=0));
    return {no,levels,tables,spOnly:levels.length===1&&levels[0]==='SP'};
  }
  // ===== 次のBZのレベル別の参考％（設定1基準）=====
  // 候補ごとの参考％（scenarioPct と同じ重み）を、次のBZ番号 no のレベルごとに足すだけ。
  // 絞り込み（scenarioCandidates）・レベルとテーブルの並べ方（nextBzOf）・重み（scenarioWeight）は変えない。
  // 出す条件は scenarioPct とまったく同じ（開始不明／候補0件／候補1件／表示モードによる非表示では null）。
  // no が解析表の範囲外（8回目以降）のときは、重みに使える表が無いので null。
  // no 回目が表の「−」になるシナリオ（H・I）の％は、どのレベルにも足さない。
  // そのため候補にそれが残っているあいだは、レベルの合計が100%に届かない（丸めと同じ扱い）。
  function nextBzLevelPct(S,session,no){
    const list=scenarioPct(S,session);
    if(!list||!Number.isInteger(no)||no<1||no>SCENARIO_MAX)return null;
    const weights=list.map(c=>scenarioWeight(c.name,session));
    const sum=weights.reduce((a,b)=>a+b,0);
    if(!(sum>0))return null;   // 0割りの防御。候補が残っていればここには来ない
    const levels=LEVEL_ORDER.map(level=>({level,
      share:list.reduce((a,c,i)=>a+(levelAt(c.name,no)===level?weights[i]/sum*100:0),0)}))
      .filter(c=>c.share>0);
    return levels.length?levels:null;
  }
  const levelPctLine=list=>list.map(c=>c.level+' '+pctText(c.share)).join(' ／ ');
  // 画面・カードに出す1行。開始が不明のあいだは番号が決まらないので出さない。
  // levelPct を渡した行だけ、レベルの並びの代わりにレベル別の参考％を出す（画面のみ。カードには渡さない）。
  function nextBzText(session,levelPct){
    if(!scenarioKnown(session))return '';
    if(fukuPastSp(session))return SP_FUKU_TEXT;
    const m=nextBzOf(scenarioCandidates(session),scenarioNextNo(session));
    if(!m)return '';
    const head=fukuIncluded()?'次のBZ（福引込み'+m.no+'回目）：':'次のBZ（'+m.no+'回目）：';
    if(m.over)return head+(SCENARIO_MAX+1)+'回目以降は解析表の範囲外です';
    if(m.spOnly)return head+'SP ＝ '+TABLE_MARKS.t7+'でAT濃厚';
    const tables=' ・ テーブル '+m.tables.map(t=>TABLE_MARKS[t]).join('');
    if(levelPct)return head+levelPctLine(levelPct)+PCT_NOTE+tables;
    return head+'レベル '+m.levels.join('／')+tables;
  }
  function nextBzLine(session,S){
    const text=nextBzText(session,nextBzLevelPct(S,session,scenarioNextNo(session)));
    return text?'<div class="at-next">'+text+'</div>':'';
  }
  // カードに描く内容。描画と分けておき、テストはこの形で固定する。
  function scenarioCardModel(S){
    const all=S.atLog&&Array.isArray(S.atLog.sessions)?S.atLog.sessions:[];
    const now=all.length?all[all.length-1]:null;   // 今のAT間（閉じたAT間には次のBZを出さない）
    const sessions=all.filter(s=>s.events.length);
    const rows=sessions.map((s,i)=>{
    const candidates=scenarioCandidates(s);
    const pct=scenarioPct(S,s);
    const nextBz=s===now&&!s.closed?nextBzText(s):'';
    return {
      label:'AT間'+(i+1),
      eye:(()=>{const e=strongestEye(s);return e?{text:TPL_EYES[e[0]],color:e[4]}:null;})(),
      // H濃厚は候補がちょうど {H} のときだけ（台帳 S01）。独自判定は持たない
      scenarioH:scenarioKnown(s)&&candidates.length===1&&candidates[0]==='H',
      ...(!scenarioKnown(s)&&fukuIncluded()?{unknown:PARTIAL_FUKU_TEXT}:{}),
      // BZとランプだけを流れに出す。pos・lamp が1件も無いデータでは、
      // 改修前とまったく同じ形になるよう、あるときだけキーを足す。
      flow:s.events.map((e,index)=>{
        if(e.t==='lamp')return LAMP_NAMES[e.c]?{lamp:LAMP_NAMES[e.c],color:LAMP_COLORS[e.c]}:null;
        if(e.t!=='bz')return null;
        const no=bzNoAt(s,index),icon=posIcon(e);
        const step={no:no===null?'?':String(no),mark:TABLES.find(c=>c[0]===e.table)[1],color:TABLE_COLORS[e.table],result:e.r==='win'?'○':'×'};
        if(icon){step.pos=e.pos;step.icon=ICON_SHORT[icon];}
        return step;
      }).filter(Boolean),
      candidates,
      // 参考％（設定1基準）。出さない条件のAT間ではキーを足さない（足さないデータは改修前と同じ形）
      ...(pct?{pct:pctLine(pct)}:{}),
      // 次のBZは今のAT間にだけ。出すものが無いAT間では、改修前とまったく同じ形になるようキーを足さない
      ...(nextBz?{nextBz}:{})
    };});
    const T=totals(S),tables=TABLES.map(c=>({mark:c[1],color:c[4],hit:questHit(S,c[0],T),count:questD(S,c[0],T)}));
    return {rows,tables,note:['シナリオ選択率には設定差があるとされています（数値は設定1のみ公表）。',fukuIncluded()?'候補は福引を含む仮説と解析表に基づいて絞っています。':'候補は解析の表から確実に言えるものだけで絞っています。',PCT_MODE_NOTES[scenarioPctMode()]]};
  }
  // 幅1080の2枚目のカード。engine の描画には触らず、自分のキャンバスにだけ描く。
  // 高さは「固定部（見出し・テーブル別の成績）＋AT間の行×行数＋注記＋クレジット」で決まる。
  // AT間は省略しないので、行が増えるとキャンバスが縦に伸びる（下限は従来と同じ1080px）。
  const SC_BG='#140f1c',SC_TXT='#f2eef5',SC_MUTED='#9a90a8',SC_GOLD='#ffc94d',SC_CYAN='#6fd8ff',SC_NG='#ff9b9b',SC_LINE='#2c2340';
  const SC_MIN_H=1080;      // 高さの下限。行が少ないときは従来とまったく同じ座標になる
  const SC_TABLES_TOP=822;  // 下部ブロック（テーブル別の成績）の最短位置
  // 画像カードと同じ「鈴白なな様」のアイコンを、BZシナリオカードにも入れる（夢爽承認 2026/10/10）。
  // 画像カードのアイコン選択（slot-tools／鈴白なな様／自分の画像）に連動し、なな様を選んでいるときだけ出す。
  // ★本人からNGが出たらこの1行を false にするだけで、絵もクレジットも出なくなる。
  const NANA_ON_SCENARIO_CARD=true;
  const NANA_ICON='assets/nana-icon.jpg';   // engine の画像カードと同じファイル
  let nanaImg=null,nanaLoading=false;
  // 画像カードで「鈴白なな様」が選ばれているか。engine の判定をそのまま使う（表を二重に持たない）。
  function nanaPicked(){
    if(!NANA_ON_SCENARIO_CARD)return false;
    const app=typeof window!=='undefined'&&window.__checkerApp;
    try{return !!app&&typeof app.effectiveIconChoice==='function'&&app.effectiveIconChoice()==='nana';}
    catch(e){return false;}
  }
  // 読めたら1回だけ描き直す。読めない端末では絵なしのまま出す（カードは必ず出る）。
  function loadNanaIcon(S){
    if(nanaImg||nanaLoading||typeof Image!=='function')return;
    nanaLoading=true;
    const im=new Image();
    im.onload=()=>{nanaImg=im;try{drawScenarioCard(S);}catch(e){}};
    im.onerror=()=>{nanaLoading=false;};
    im.src=NANA_ICON;
  }
  // 画像カードと同じ位置関係（右上の丸・桃色の輪・円で切り抜き）。見出しの帯に収まる大きさにする。
  function drawNanaIcon(x){
    const cx=952,cy=106,r=54;
    x.save();
    x.strokeStyle='#ff3d8f';x.lineWidth=5;x.beginPath();x.arc(cx,cy,r,0,7);x.stroke();
    x.beginPath();x.arc(cx,cy,r-5,0,7);x.clip();
    const s=Math.max((r*2-10)/nanaImg.width,(r*2-10)/nanaImg.height);
    x.drawImage(nanaImg,cx-nanaImg.width*s/2,cy-nanaImg.height*s/2,nanaImg.width*s,nanaImg.height*s);
    x.restore();
  }
  // クレジットの文は engine（画像カード）と同じものを使う。読めないときは出さない。
  function nanaCredit(){
    const app=typeof window!=='undefined'&&window.__checkerApp;
    try{return app&&typeof app.nanaCreditText==='function'?app.nanaCreditText('card')||'':'';}
    catch(e){return '';}
  }
  const ROWS_TOP=212;   // 1行目の基準線
  const SC_EMPTY_TEXT='AT間メモの記録がありません（BZタブで記録してください）';
  // AT間1行ぶん。draw=false のときは描かずに高さだけ数える（キャンバスの高さを先に決めるため）。
  // 戻り値は次の行の基準線。測るときと描くときで座標の進み方が変わらないよう、
  // 文字を置く以外の処理（font・measureText・折り返し）は同じ流れを通す。
  function scenarioRowBlock(x,font,row,y,draw){
    const put=(text,px,py)=>{if(draw)x.fillText(text,px,py);};
    x.fillStyle=SC_TXT;x.font=font(30);
    let cx=70;
    put(row.label,cx,y);cx+=x.measureText(row.label).width+18;
    if(row.eye){x.fillStyle=row.eye.color;x.font=font(26);put(row.eye.text,cx,y);cx+=x.measureText(row.eye.text).width+16;}
    if(row.scenarioH){x.fillStyle=SC_GOLD;x.font=font(26);put('ｼﾅﾘｵH濃厚',cx,y);}
    // 候補は右寄せ。「候補（％は設定1の場合）：」の見出しと本文（％の並び）を分けて置く。
    // 該当なしの文は長いので、左の見出し・アイキャッチに掛からないよう1段小さくする。
    // 1行に収まるときは従来どおり横に並べ、入らないときは見出しだけ1段小さくして本文の
    // 大きさを保つ。それでも収まらないときは**見出しを候補行に残して本文を次の行へ分ける**
    // （夢爽決定 2026/10/11）。％の本文は 19px より小さくしない。
    const candRoom=1010-cx-10;
    const head=!row.unknown&&row.candidates.length?candHead(row.pct):'';
    const body=row.unknown||(row.candidates.length?candBody(row.candidates,row.pct):NO_CANDIDATE_TEXT);
    const sizes=row.candidates.length?[26,22,19]:[22];
    const headStep={26:22,22:19,19:19};
    const widthAt=(size,text)=>{x.font=font(size,700);return text?x.measureText(text).width:0;};
    let bodySize=0,headSize=0,wHead=0,wBody=0,split=false;
    for(const size of sizes){
      for(const hs of [size,headStep[size]]){
        const hw=widthAt(hs,head),bw=widthAt(size,body);
        if(hw+bw<=candRoom){bodySize=size;headSize=hs;wHead=hw;wBody=bw;break;}
      }
      if(bodySize)break;
    }
    if(!bodySize&&!head){
      // 該当なしの文（見出しが無い）は行を分けず、最小の大きさで置く（従来どおり）
      bodySize=sizes[sizes.length-1];wBody=widthAt(bodySize,body);
    }
    if(!bodySize){
      // 見出しは候補行に置いたまま、本文だけ次の行に右寄せで下ろす（行の左端 94 まで使える）
      split=true;
      headSize=sizes[sizes.length-1];
      for(const size of sizes){if(widthAt(size,head)<=candRoom){headSize=size;break;}}
      wHead=widthAt(headSize,head);
      bodySize=sizes[sizes.length-1];
      for(const size of sizes){if(widthAt(size,body)<=1010-94){bodySize=size;break;}}
      wBody=widthAt(bodySize,body);
    }
    x.fillStyle=row.candidates.length?SC_CYAN:SC_NG;
    if(split){
      x.font=font(headSize,700);put(head,1010-wHead,y);
      y+=34;
      x.font=font(bodySize,700);put(body,1010-wBody,y);
    }else{
      const candLeft=1010-wHead-wBody;
      if(head){x.font=font(headSize,700);put(head,candLeft,y);}
      x.font=font(bodySize,700);put(body,candLeft+wHead,y);
    }
    y+=38;cx=94;
    x.font=font(26,700);
    if(!row.flow.length){x.fillStyle=SC_MUTED;put('BZの記録なし',cx,y);}
    for(const step of row.flow){
      if(Object.prototype.hasOwnProperty.call(step,'lamp')){
        const text='ﾗﾝﾌﾟ '+step.lamp;
        x.fillStyle=step.color;put(text,cx,y);cx+=x.measureText(text).width+20;
        if(cx>920){y+=34;cx=94;}
        continue;
      }
      const head='BZ'+step.no+' ';
      x.fillStyle=SC_MUTED;put(head,cx,y);cx+=x.measureText(head).width;
      x.fillStyle=step.color;put(step.mark,cx,y);cx+=x.measureText(step.mark).width;
      x.fillStyle=SC_TXT;put(step.result,cx,y);cx+=x.measureText(step.result).width;
      if(step.icon){const tail=' '+step.pos+step.icon;x.fillStyle=SC_MUTED;put(tail,cx,y);cx+=x.measureText(tail).width;}
      cx+=20;
      if(cx>920){y+=34;cx=94;}
    }
    if(row.nextBz){
      y+=34;
      x.fillStyle=SC_GOLD;x.font=font(24,700);put(row.nextBz,94,y);
    }
    return y+46;
  }
  // 下部ブロックの座標。行の下端から相対に積むので、注記3行とクレジット2行が必ず入る。
  // 行が少ないときは tables が最短位置 822 になり、822→866→注記922/952/982→1014/1044→高さ1080
  // ＝従来とまったく同じ座標になる（1件のカードの見た目を変えない）。
  function scenarioBox(rowsEnd,noteLines){
    const tables=Math.max(rowsEnd,SC_TABLES_TOP);
    const note=tables+100;                       // 見出し +44 → テーブルの行 +56
    const nana=note+30*(noteLines-1)+32;
    const credit=nana+30;
    return {tables,note,nana,credit,height:Math.max(SC_MIN_H,credit+36)};
  }
  function drawScenarioCard(S){
    const cv=typeof document!=='undefined'&&document.getElementById('scenarioCanvas');
    if(!cv||!cv.getContext)return false;
    const x=cv.getContext('2d');
    const model=scenarioCardModel(S);
    const notes=[fukuModeText()+'。福引の扱いは未確認です。',...model.note];
    const font=(size,weight)=>(weight||800)+' '+size+"px 'M PLUS 1p',sans-serif";
    // 1) 行の高さを先に測る（描かずに基準線だけ進める）。AT間は省略せず全部載せる
    const empty=!model.rows.length;
    let rowsEnd=ROWS_TOP+(empty?48:0);
    for(const row of model.rows)rowsEnd=scenarioRowBlock(x,font,row,rowsEnd,false);
    const box=scenarioBox(rowsEnd,notes.length);
    // 2) 高さを決めて描く。width・height の代入でキャンバスの状態が消えるので、必ず描く前に行う
    cv.width=1080;cv.height=box.height;
    x.fillStyle=SC_BG;x.fillRect(0,0,1080,box.height);
    x.textBaseline='alphabetic';
    x.fillStyle=SC_GOLD;x.font=font(46);x.fillText('BZシナリオカード',70,96);
    x.fillStyle=SC_MUTED;x.font=font(22,500);x.fillText(TITLE,70,138);
    const nana=nanaPicked();
    if(nana)loadNanaIcon(S);
    const showNana=nana&&!!nanaImg;
    x.strokeStyle=SC_LINE;x.lineWidth=2;
    // 絵を出すときは、横線を絵の手前で止める（重ねない）
    x.beginPath();x.moveTo(70,164);x.lineTo(showNana?880:1010,164);x.stroke();
    if(showNana)drawNanaIcon(x);
    let y=ROWS_TOP;
    if(empty){
      x.fillStyle=SC_MUTED;x.font=font(26,700);
      x.fillText(SC_EMPTY_TEXT,70,y);
      y+=48;
    }
    for(const row of model.rows)y=scenarioRowBlock(x,font,row,y,true);
    x.strokeStyle=SC_LINE;x.beginPath();x.moveTo(70,box.tables-36);x.lineTo(1010,box.tables-36);x.stroke();
    x.fillStyle=SC_MUTED;x.font=font(24,700);x.fillText('テーブル別の成功／回数（1回目＋2回目以降）',70,box.tables);
    model.tables.forEach((t,i)=>{
      const cx=70+i*134;
      x.fillStyle=t.color;x.font=font(30);x.fillText(t.mark,cx,box.tables+44);
      x.fillStyle=SC_TXT;x.font=font(26,700);x.fillText(t.hit+'/'+t.count,cx+36,box.tables+44);
    });
    x.fillStyle=SC_MUTED;x.font=font(21,500);
    notes.forEach((line,i)=>x.fillText(line,70,box.note+30*i));
    x.fillStyle=SC_MUTED;x.font=font(20,500);
    // 絵を出しているあいだは、画像カードと同じ形のクレジットを1行足す
    const credit=nana?nanaCredit():'';
    if(showNana&&credit)x.fillText(credit,70,box.nana);
    x.fillText('by slot-tools.jp / 解析出典:一撃様・ちょんぼりすた様',70,box.credit);
    return true;
  }
  let scenarioReady=false;
  function scenarioSection(ctx){
    // HTMLが入ったあとに描く。engine は機種側に描画後のフックを持たないので、
    // 次のタスクに回して描画する（共通ファイルは変更しない）。
    if(scenarioReady&&typeof setTimeout==='function')setTimeout(()=>drawScenarioCard(ctx.S),0);
    return `<style>
    /* 2枚目のキャンバスも画面幅に収める（共通CSSの #cardCanvas と同じ扱い） */
    #scenarioCanvas{width:100%;max-width:100%;min-width:0;height:auto;border-radius:10px;display:block;background:#000}
    .sc-wrap[hidden]{display:none}
  </style><section class="sec" style="margin-top:14px">
    <div class="sec-h">BZシナリオカード</div>
    <div class="btnrow one"><button type="button" class="act plain" data-action="scenarioCard">${scenarioReady?'BZシナリオカードを作り直す':'BZシナリオカードを作る'}</button></div>
    <div class="cardwrap sc-wrap"${scenarioReady?'':' hidden'} style="margin-top:10px">
      <canvas id="scenarioCanvas" width="1080" height="1080"></canvas>
      <div class="btnrow one"><button type="button" class="act gold" data-action="scenarioSave">BZシナリオカードを保存</button></div>
    </div>
    <div class="hint">AT間メモから、そのAT間のBZの流れとシナリオの候補を1枚にします。シナリオ選択率には設定差があるとされています（数値は設定1のみ公表）。候補は選択した福引の前提と解析表に基づいて絞っています。記録と集計は変わりません。</div>
  </section>`;
  }
  // ■AT間メモ。イベントのあるAT間だけを古い順に。流れがあれば2行、無ければ見出しの1行。
  // AT間メモが空（またはチェックOFF）のときは1バイトも足さない（v04 と一致）。
  // ランプと、この版が知らない種類はテンプレに出さないので、それだけのAT間は見出しも作らない
  // （bz・fuku・eye・serif・otherAt だけのときは従来どおり。v05 の出力は変わらない）。
  const tplCountable=e=>e.t!=='lamp'&&EVENT_TYPES.indexOf(e.t)>=0;
  function tplAtLogBlock(S){
    if(!tplAtLogOn())return '';
    const list=(S.atLog&&Array.isArray(S.atLog.sessions)?S.atLog.sessions:[]).filter(s=>s.events.some(tplCountable));
    if(!list.length)return '';
    return '\n\n■AT間メモ\n'+(fukuIncluded()?fukuModeText()+'\n':'')+list.map((s,i)=>{
      const eye=strongestEye(s);
      // テンプレ見出しも候補がちょうど {H} のときだけ（台帳 S01）
      const head='AT間'+(i+1)+(eye?' '+TPL_EYES[eye[0]]:'')+(scenarioOnlyH(s)?' ｼﾅﾘｵH濃厚':'');
      // 流れに出すものが無いAT間（アイキャッチだけ・s1/s2だけ）は空行を作らず見出しの1行だけにする
      const flow=tplAtFlow(s);
      return flow?head+'\n'+flow:head;
    }).join('\n');
  }
  function atStartLine(session){return !session.start.known?'開始：不明':session.start.prior?'開始：既にBZ'+session.start.prior+'回':'';}
  function atSummary(session,S){
    const strongest=strongestEye(session);
    return (strongest?`<div class="at-top" style="--c:${strongest[4]}">${strongest[1]}（${strongest[2]}）：${strongest[3]}</div>`:'<div class="at-top none">アイキャッチ なし</div>')+scenarioLine(session,S);
  }
  function atRows(session,editable){return session.events.length?session.events.map((e,i)=>`<div class="crow at-row"><div class="lbl"><div class="nm">${atEventText(session,i)}</div></div>${editable?`<button type="button" class="cycle-btn" data-action="atDel" data-index="${i}">削除</button>`:''}</div>`).join(''):'<div class="hint">まだありません</div>';}
  // ===== BZタブの画面（見せ方と入力の導線だけ。保存形式・集計・AT間ログ・テンプレ・カードは変えない）=====
  // 画面だけの一時状態。保存しない（再読み込みで消える）。
  let pickPos=null;
  let pickPosOpen=true;
  let posEditOpen=false;
  let savedNote=null;
  let pickTable=null;      // 「BZ（ブレイクゾーン）」の 1 で選んでいるテーブル
  let pickGroup='bzT1';    // 開始が不明のときに選ぶ計上先
  let openEvent=null;      // 「経過」で開いている小カード
  let insertBefore=null;   // 差し込み先。次に記録した1件だけをここに入れて解除する
  let insertShifted=false; // 差し込みで既存BZの番号が変わったときだけ true（説明を1行出す）
  let insertRejected=false;// 差し込み中にAT当選系を押したとき true（断りを1行出す。記録はしない）
  // 差し込み中はAT間を閉じる出来事を受け付けない（台帳 S02）。
  // 途中で閉じるとそのAT間を2つに割ることになり、分割は実装しないため。
  const INSERT_REJECT_TEXT='AT当選はこのカードの前に差し込めません（通常の記録で入れてください）';
  const bzFold={totals:false,past:false,prefs:false};   // 折りたたみの開閉（保存しない）
  // 差し込み待ちの位置（使えない状態なら null）。閉じたAT間を見ているときは差し込まない。
  function insertTarget(S){
    if(!Number.isInteger(insertBefore)||historyView(S).closed)return null;
    const session=currentAt(S);
    return insertBefore>=0&&insertBefore<session.events.length?insertBefore:null;
  }
  // 記録したあとの画面だけの後始末。記録した出来事の詳細をそのまま開く。
  function afterRecord(S,event,at,index){
    posEditOpen=false;
    insertShifted=at!==null&&event.t==='bz'&&currentAt(S).events.slice(index+1).some(countsForNo);
    insertBefore=null;
    insertRejected=false;
    openEvent=index;
  }
  // 差し込み中にAT当選系を押したときは、記録せず断りを1行出すだけにする（台帳 S02）。
  // customAction が false を返すと履歴にも保存にも触れないので、描き直しだけを行う。
  function rejectInsert(){
    insertRejected=true;
    return rerender();
  }
  // 画面だけの操作（選択・開閉）は取消の履歴に積まない。engine の customAction は false を返すと
  // 履歴にも保存にも触れないので、描画だけを mount の戻り値（window.__checkerApp）から呼び直す。
  function rerender(){
    const app=typeof window!=='undefined'&&window.__checkerApp;
    if(!app||typeof app.renderAll!=='function')return false;
    // その場で描き直す（押した結果がすぐ画面に出るように）
    try{app.renderAll();}catch(e){}
    return false;
  }
  function startPicker(ctx){
    const session=currentAt(ctx.S);
    const startButton=(known,prior,label)=>{
      const selected=session.start.known===known&&(!known||session.start.prior===prior);
      return `<button type="button" class="at-btn${selected?' on':''}" data-action="atStart" data-known="${known}"${known?` data-prior="${prior}"`:''} aria-pressed="${selected}">${label}</button>`;
    };
    return `<div class="entry-h">このAT間の開始</div><div class="at-pick">${startButton(true,0,'リセット後・AT後から')}${Array.from({length:AT_PRIOR_MAX},(_,i)=>startButton(true,i+1,'既にBZ'+(i+1)+'回')).join('')}${startButton(false,0,'途中から：不明')}</div>
      <div class="hint">据え置きの朝一は前日のAT間の続きなので、［途中から］を選んでください。シナリオは設定変更時とAT終了時に選ばれます。</div>`;
  }
  // シナリオ参考％の表示モード。押しても記録・取消の履歴には触れない（福引の切替と同じ扱い）。
  function pctModePicker(S){
    const mode=scenarioPctMode();
    const btn=(value,label)=>`<button type="button" class="pct-mode-btn${mode===value?' on':''}" data-action="scenarioPctMode" data-value="${value}" aria-pressed="${mode===value}">${label}</button>`;
    return `<div class="pct-mode-title">シナリオ参考％の表示</div>
      <div class="pct-mode-row" role="group" aria-label="シナリオ参考％の表示">${btn('auto','自動')}${btn('p1','設定1基準％')}${btn('candidates','候補のみ')}</div>
      <div class="hint">自動は、設定1否定の記録が出ると％を隠します。設定1基準％は否定があっても％を出します（警告付き）。候補のみは％を出しません。どれを選んでも候補の絞り込みは同じです。</div>
      ${mode==='p1'&&setting1Denied(S)?'<div class="hint pct-mode-warning">'+PCT_DENIED_WARNING+'</div>':''}`;
  }
  // 1. このAT間（常時表示・短く）
  function nowSection(ctx){
    const S=ctx.S,session=currentAt(S),no=nextBzNo(session),eye=strongestEye(session);
    const view=historyView(S),history=view.session,minus=ctx.mode<0;
    // 開いたときは最新（右端）が見えるようにする。HTMLが入ったあとに動かす。
    if(typeof setTimeout==='function')setTimeout(()=>{
      const el=typeof document!=='undefined'&&document.getElementById('evScroll');
      if(el)el.scrollLeft=el.scrollWidth;
    },0);
    // 取消などで開いていた出来事が無くなっていたら閉じる
    if(openEvent!==null&&!shownEvent(history.events[openEvent]))openEvent=null;
    if(insertBefore!==null&&(view.closed||!history.events[insertBefore])){insertBefore=null;insertRejected=false;}
    const e=openEvent===null?null:history.events[openEvent];
    const shown=shownCount(history);
    const detail=e?`<div class="cgrid"><div class="crow at-row"><div class="lbl"><div class="nm">${atEventText(history,openEvent)}</div></div>${view.closed||e.t==='lamp'&&e.autoFailureId?'':`<button type="button" class="cycle-btn" data-action="atDel" data-index="${openEvent}">${e.failureInputId?'失敗とランプを削除':'削除'}</button>`}</div></div>
      ${e.t==='bz'?posPicker(e,openEvent,minus):''}
      ${e.t==='lamp'?`<button type="button" class="act plain" data-action="lampEdit" data-session="${view.index}" data-index="${openEvent}"${minus?' disabled':''}>ランプの色を訂正</button>`:''}
      ${e.t==='submarine'?`<button type="button" class="act plain" data-action="replayCycleEdit" data-session="${view.index}" data-index="${openEvent}"${minus?' disabled':''}>規定リプレイの周期を訂正</button>`:''}
      ${insertShifted?'<div class="hint">後ろのBZの番号が変わり、集計の計上先も自動で移ります。</div>':''}
      ${view.closed?'':`<div class="at-pick one"><button type="button" class="at-btn" data-action="atInsert" data-index="${openEvent}"${insertBefore===openEvent?' disabled aria-disabled="true"':''}>この記録の前に追加</button></div>`}`:'';
    const start=!session.start.known?'不明':session.start.prior?'途中から '+session.start.prior+'回':'リセット後・AT後から';
    return `<section class="sec"><div class="now-box"><div class="now-h">現在の状況</div>
      <div class="now-grid">
        <div class="now-cell"><small>開始</small><b>${start}</b></div>
        <div class="now-cell"><small>次のBZ</small><b>${no===null?'番号なし':'BZ'+no+'回目'}</b></div>
        <div class="now-cell"><small>アイキャッチ</small><b${eye?` style="color:${eye[4]}"`:' class="none"'}>${eye?eye[1]+'（'+eye[2]+'）':'なし'}</b></div>
      </div>
      ${eye?`<div class="now-note" style="color:${eye[4]}">${eye[3]}</div>`:''}
      <button type="button" class="act plain fuku-toggle" data-action="fukuMode" role="checkbox" aria-checked="${fukuIncluded()}" aria-label="福引をシナリオの回数に含める">${fukuIncluded()?'☑':'☐'} 福引をシナリオの回数に含める</button>
      <div class="hint">${fukuModeText()}。扱いは未確認です。チェックで候補・参考％・次回予測を切り替えます。</div>
      ${(()=>{try{return store()?.getItem(STORAGE_KEY+'-bztransfer-backup')?'<div class="hint"><a href="mhsunbreak-bz-import.html" style="color:#9ce2ff">直前の引き継ぎを確認・取り消す ↗</a></div>':''}catch(e){return ''}})()}
            ${pctModePicker(S)}
      ${scenarioLine(session,S)}
      ${nextBzLine(session,S)}
      <div class="now-sub">${view.closed?'BZごとの経過（直前のAT間・AT当選で終了）':'BZごとの経過（右が次回）'}</div>
      ${roundHistory(history,view.closed)}
      <div class="now-last${shown?'':' none'}">最新：${shown?atEventText(history,history.events.map((e,i)=>shownEvent(e)?i:-1).filter(i=>i>=0).pop()):'まだありません'}</div>
      ${detail}
      ${shown?`<div class="hint">カードを押すと内容${view.closed?'と結果アイコン':'・結果アイコン・［削除］'}が出ます。${view.closed?'このAT間はAT当選で終わっています。次の記録をするまで結果アイコンを押せます（訂正は「↩ 取消」で行います）。':'［削除］でこの行が消え、テーブル別の回数も一緒に減ります。'}</div>`:''}

    </div></section>`;
  }
  // 表示専用の索引。保存eventsは並べ替えず、各ボタンは元の添字を保持する。
  function bzRoundModel(session,closed=session.closed){
    const rounds=[],other=[];
    session.events.forEach((e,index)=>{
      if(e.t==='bz')rounds.push({index,no:bzNoAt(session,index),ordinal:rounds.length+1,lamps:[],serifs:[]});
    });
    if(!closed)rounds.push({index:null,no:nextBzNo(session),ordinal:rounds.length+1,lamps:[],serifs:[]});
    session.events.forEach((e,index)=>{
      if(e.t==='bz'||!shownEvent(e))return;
      const isCue=e.t==='serif'||e.t==='lamp'&&failureLamp(e);
      const target=isCue?rounds.find(r=>r.index===null||r.index>index):null;
      const end=target&&target.index!==null?target.index:session.events.length;
      const crosses=isCue&&fukuIncluded()&&session.events.slice(index+1,end).some(ev=>ev.t==='fuku');
      if(target&&!crosses){target[e.t==='lamp'?'lamps':'serifs'].push(index);return;}
      other.push({index,reason:e.t==='lamp'&&!failureLamp(e)?'旧記録・対象未確認':crosses?'福引を挟んだため対象未確認':isCue?'対象BZ未到来':'その他の記録'});
    });
    return {rounds,other};
  }
  function roundHistory(session,closed){
    const model=bzRoundModel(session,closed);
    const cue=(index)=>{
      const e=session.events[index],lamp=e.t==='lamp';
      const content=lamp?`<b>ランプ ${LAMP_NAMES[e.c]}</b><small>${FAILURE_LAMPS[e.c]}</small>`:`<small>「${SERIF.find(c=>c[0]===e.c)[2]}」</small><small>${SERIF.find(c=>c[0]===e.c)[1]}</small>`;
      return `<button type="button" class="round-cue${openEvent===index?' on':''}${insertBefore===index?' target':''}" data-action="atOpen" data-index="${index}" style="--c:${lamp?LAMP_COLORS[e.c]:'var(--muted)'}" aria-label="${atEventText(session,index)}">${content}</button>`;
    };
    const cards=model.rounds.map(r=>{
      const pending=r.index===null;
      const title=r.no===null?'記録したBZ '+r.ordinal+'件目':'BZ'+r.no+'回目';
      const color=pending?'var(--cyan)':TABLE_COLORS[session.events[r.index].table];
      return `<div class="bz-round${pending?' waiting':''}" data-round="${r.ordinal}"${pending?' aria-current="step"':''} style="--round-color:${color}">
        ${pending?`<div class="round-empty"><span class="round-current">▶ 今ここ・待機中</span><b>${title}</b><span>テーブル：—</span><span>結果：—</span></div>`:eventCard(session,r.index)}
        <div class="round-lamps">${r.lamps.length?r.lamps.map(cue).join(''):'<div class="round-none">ランプ：記録なし</div>'}</div>
        <div class="round-serifs">${r.serifs.map(cue).join('')}</div>
      </div>`;
    }).join('');
    const others=model.other.length?`<details class="round-other"><summary>対象未確認・その他の記録（${model.other.length}件）</summary><div class="round-other-items">${model.other.map(({index,reason})=>`<button type="button" class="round-cue${openEvent===index?' on':''}${insertBefore===index?' target':''}" data-action="atOpen" data-index="${index}" aria-label="${atEventText(session,index)}"><b>${atEventText(session,index)}</b><small>${reason}</small></button>`).join('')}</div></details>`:'';
    return (cards?`<div class="ev-scroll" id="evScroll"><div class="ev-track">${cards}</div></div>`:'')+others;
  }

  let editingLamp=null;
  const failureInputId=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  function pendingLamp(S){
    for(let s=0;s<S.atLog.sessions.length;s++){
      const index=S.atLog.sessions[s].events.findIndex(e=>e.t==='lamp'&&failureLamp(e)&&e.pendingChoice===true);
      if(index>=0)return {session:s,index};
    }
    return null;
  }
  function failureWithLamp(ctx,ds,fuku=false){
    if(ctx.mode<0||pendingLamp(ctx.S)||pendingReplayCycle(ctx.S))return false;
    const session=currentAt(ctx.S),at=insertTarget(ctx.S),index=at===null?session.events.length:at;
    if(session.events.length>AT_EVENT_MAX-2)return false;
    const msg=fuku?atEventAction(ctx,{t:'fuku',r:'miss'}):bzQuestAction(ctx,Object.assign({},ds,{r:'miss'}));
    if(msg===false)return false;
    const id=failureInputId();
    session.events[index].failureInputId=id;
    session.events.splice(index+1,0,{t:'lamp',c:'unknown',timing:FAILURE_TIMING,autoFailureId:id,pendingChoice:true});
    openEvent=index+1;editingLamp=null;
    return msg+'・ランプを選択';
  }
  function lampDialog(ctx){
    const pending=pendingLamp(ctx.S),target=pending||editingLamp;
    if(!target)return '';
    const session=ctx.S.atLog.sessions[target.session],e=session&&session.events[target.index];
    if(!e||e.t!=='lamp'||!shownEvent(e)){editingLamp=null;return '';}
    if(typeof setTimeout==='function')setTimeout(()=>{
      const box=typeof document!=='undefined'&&document.getElementById('lampDialog');
      if(!box)return;
      const buttons=Array.from(box.querySelectorAll('button'));
      if(buttons[0])buttons[0].focus({preventScroll:true});
      box.onkeydown=ev=>{
        if(ev.key==='Escape')ev.preventDefault();
        if(ev.key!=='Tab'||!buttons.length)return;
        if(ev.shiftKey&&document.activeElement===buttons[0]){ev.preventDefault();buttons[buttons.length-1].focus();}
        else if(!ev.shiftKey&&document.activeElement===buttons[buttons.length-1]){ev.preventDefault();buttons[0].focus();}
      };
    },0);
    return `<style>
      .lamp-overlay{position:fixed;inset:0;z-index:300;background:rgba(0,0,0,.78);display:flex;align-items:center;justify-content:center;padding:12px;overscroll-behavior:contain}
      .lamp-dialog{width:min(440px,100%);max-height:90dvh;overflow:auto;background:var(--panel,#171220);color:var(--txt,#f2eef5);border:2px solid var(--cyan,#6fd8ff);border-radius:14px;padding:16px;font-family:var(--body,sans-serif)}
      .lamp-dialog h2{font-size:19px;margin:0 0 10px}.lamp-dialog p{font-size:13px;line-height:1.6;margin:8px 0 12px}
      .lamp-options{display:grid;grid-template-columns:1fr 1fr;gap:8px}.lamp-options button{min-height:56px;padding:10px 8px;border:1px solid var(--line,#53465f);border-left:4px solid var(--c);border-radius:9px;background:var(--panel2,#261e33);color:var(--txt,#f2eef5);font:inherit;text-align:left}
      .lamp-options button b{display:block;color:var(--c);font-size:16px}.lamp-options button small{display:block;font-size:12px;line-height:1.4}.lamp-options button:last-child{grid-column:1/-1}
      .lamp-cancel{width:100%;min-height:44px;margin-top:12px;border:1px solid var(--line,#53465f);border-radius:9px;background:none;color:var(--txt,#f2eef5);font:inherit;font-size:13px}
    </style><div class="lamp-overlay"><section class="lamp-dialog" id="lampDialog" role="dialog" aria-modal="true" aria-labelledby="lampDialogTitle">
      <h2 id="lampDialogTitle">${pending?'失敗後のランプを選択':'ランプの色を訂正'}</h2>
      <p>${failureLamp(e)?'通常時のクエスト・福引失敗後にPUSH。見忘れた場合は「不明」を選んでください。':'旧記録の色を訂正します。押した契機は未確認のまま保持し、推測には使いません。'}</p>
      <div class="lamp-options">${Object.keys(FAILURE_LAMPS).map(c=>`<button type="button" data-action="lampChoose" data-session="${target.session}" data-index="${target.index}" data-c="${c}" style="--c:${LAMP_COLORS[c]}" aria-label="ランプ ${LAMP_NAMES[c]} ${FAILURE_LAMPS[c]}"><b>${LAMP_NAMES[c]}</b><small>${FAILURE_LAMPS[c]}</small></button>`).join('')}</div>
      ${pending?'<button type="button" class="lamp-cancel" data-action="cancelFailure">この失敗の記録を取り消す</button>':'<button type="button" class="lamp-cancel" data-action="lampEditClose">変更せず戻る</button>'}
    </section></div>`;
  }
  // 2. BZ上段（古い順に左→右）。下段の示唆はroundHistoryが対象回へ置く。
  let editingReplayCycle=null;
  function pendingReplayCycle(S){
    for(let session=0;session<S.atLog.sessions.length;session++){
      const index=S.atLog.sessions[session].events.findIndex(e=>e.t==='submarine'&&shownEvent(e)&&e.pendingReplayCycle===true);
      if(index>=0)return {session,index};
    }
    return null;
  }
  function replayCycleDialog(ctx){
    if(pendingLamp(ctx.S)||editingLamp)return '';
    const pending=pendingReplayCycle(ctx.S),target=pending||editingReplayCycle;
    if(!target)return '';
    const e=ctx.S.atLog.sessions[target.session]?.events[target.index];
    if(!e||e.t!=='submarine'||!shownEvent(e)){editingReplayCycle=null;return '';}
    if(typeof setTimeout==='function')setTimeout(()=>{
      const box=typeof document!=='undefined'&&document.getElementById('replayCycleDialog');
      if(!box)return;
      const buttons=Array.from(box.querySelectorAll('button'));
      buttons[0]?.focus({preventScroll:true});
      box.onkeydown=ev=>{
        if(ev.key==='Escape')ev.preventDefault();
        if(ev.key!=='Tab')return;
        if(ev.shiftKey&&document.activeElement===buttons[0]){ev.preventDefault();buttons.at(-1).focus();}
        else if(!ev.shiftKey&&document.activeElement===buttons.at(-1)){ev.preventDefault();buttons[0].focus();}
      };
    },0);
    return `<style>
      .replay-cycle-overlay{position:fixed;inset:0;z-index:300;background:rgba(0,0,0,.78);display:flex;align-items:center;justify-content:center;padding:12px;overscroll-behavior:contain}
      .replay-cycle-dialog{width:min(440px,100%);max-height:90dvh;overflow:auto;background:var(--panel,#171220);color:var(--txt,#f2eef5);border:2px solid var(--cyan,#6fd8ff);border-radius:14px;padding:16px;font-family:var(--body,sans-serif)}
      .replay-cycle-dialog h2{font-size:19px;margin:0 0 10px}.replay-cycle-dialog p{font-size:13px;line-height:1.6;margin:8px 0 12px}
      .replay-cycle-options{display:grid;grid-template-columns:1fr 1fr;gap:8px}.replay-cycle-options button{min-height:56px;padding:10px 8px;border:1px solid var(--line,#53465f);border-radius:9px;background:var(--panel2,#261e33);color:var(--txt,#f2eef5);font:inherit;font-size:16px;font-weight:700}
      .replay-cycle-options button[aria-pressed="true"]{border-color:var(--cyan,#6fd8ff);color:var(--cyan,#6fd8ff)}
      #main .replay-cycle-options button{min-height:56px}
      .replay-cycle-close{width:100%;min-height:48px;margin-top:12px;border:1px solid var(--line,#53465f);border-radius:9px;background:none;color:inherit;font:inherit;font-size:13px}
    </style><div class="replay-cycle-overlay"><section class="replay-cycle-dialog" id="replayCycleDialog" role="dialog" aria-modal="true" aria-labelledby="replayCycleTitle">
      <h2 id="replayCycleTitle">潜水艇は何周期目に出た？</h2>
      <p>${SUBMARINE_NAMES[e.c]}<br>規定リプレイの周期を選んでください。分からない場合は「不明」で記録できます。</p>
      <div class="replay-cycle-options">${[1,2,3,4,5,'unknown'].map(value=>`<button type="button" data-action="replayCycleChoose" data-session="${target.session}" data-index="${target.index}" data-cycle="${value}" aria-pressed="${!pending&&e.replayCycle===value}">${value==='unknown'?'不明':value+'周期目'}</button>`).join('')}</div>
      <button type="button" class="replay-cycle-close" data-action="${pending?'replayCycleCancel':'replayCycleClose'}">${pending?'この潜水艇の記録を取り消す':'変更せず戻る'}</button>
    </section></div>`;
  }
  function eventCard(session,index){
    const e=session.events[index];
    // 知らない種類・知らない色は描かない。添字（data-index）は実際の位置のままにする
    // （詰めると削除・差し込みが別の行に効いてしまう）。
    if(!shownEvent(e))return '';
    const on=openEvent===index?' on':'',target=insertBefore===index?' target':'';
    const label=atEventText(session,index);
    const open=`<button type="button" class="ev-card${on}${target}" data-action="atOpen" data-index="${index}"`;
    if(e.t==='bz'){
      const no=bzNoAt(session,index),table=TABLES.find(c=>c[0]===e.table),icon=posIcon(e);
      return `${open} style="--c:${TABLE_COLORS[e.table]}" aria-label="${label}">
        <b>${no===null?'BZ番号なし':'BZ'+no+'回目'}</b><i>T${table[1]}</i><small>${table[2]}</small><em>${e.r==='win'?'○成功':'×失敗'}</em>${icon?`<u class="ev-pos">結果：${e.pos} ${ICON_SHORT[icon]}</u>`:''}</button>`;
    }
    if(e.t==='fuku')return `${open} aria-label="${label}"><b>福引</b><i>アイルー</i><em>${e.r==='win'?'○成功':'×失敗'}</em></button>`;
    if(e.t==='eye'){const c=EYE.find(c=>c[0]===e.c);return `${open} style="--c:${c[4]}" aria-label="${label}"><b>アイキャッチ</b><i>${c[1]}（${c[2]}）</i><small>${c[3]}</small></button>`;}
    if(e.t==='serif'){const c=SERIF.find(c=>c[0]===e.c);return `${open} aria-label="${label}"><b>セリフ</b><i>「${c[2]}」</i><small>${c[1]}</small></button>`;}
    if(e.t==='lamp')return `${open} style="--c:${LAMP_COLORS[e.c]}" aria-label="${label}"><b>${failureLamp(e)?'失敗後PUSH':'ﾗﾝﾌﾟ'}</b><i>${LAMP_NAMES[e.c]}</i>${failureLamp(e)?'<small>'+FAILURE_LAMPS[e.c]+'</small>':''}</button>`;
    if(e.t==='submarine')return `${open} style="--c:${e.c==='with_garuku'?'#83caff':'#9a90a8'}" aria-label="${label}"><b>潜水艇</b><i>${SUBMARINE_NAMES[e.c]}</i><small>${replayCycleText(e)}</small></button>`;
    return `${open} aria-label="${label}"><b>BZ以外</b><i>でAT当選</i></button>`;
  }
  // 結果アイコンの位置（1〜11）。11個目は成功時のみ選べる。
  function posPicker(e,index,minus){
    const icons=TABLE_ICONS[e.table]||[];
    const dis=minus?' disabled aria-disabled="true"':'';
    if(e.pos&&!posEditOpen)return `<div class="bz-sub">結果アイコン</div><div class="pos-done"><div class="nm" style="color:${iconColor(posIcon(e))}">選択済み：${e.pos}個目・${ICON_SHORT[posIcon(e)]}</div><button type="button" class="cycle-btn" data-action="bzPosOpen"${dis}>変更</button></div>`;
    const btn=(pos,text,label,on,color,blocked=false)=>`<button type="button" class="pos-btn${on?' on':''}" data-action="bzPos" data-index="${index}" data-pos="${pos}" aria-pressed="${!!on}" aria-label="${label}"${color?` style="--c:${color}"`:''}${dis||(blocked?' disabled aria-disabled="true"':'')}>${text}</button>`;
    return `<div class="bz-sub">結果アイコン</div><div class="pos-pick">${
      icons.map((name,i)=>btn(i+1,`${i+1}：${name}`,`位置${i+1} ${name}`,e.pos===i+1,iconColor(name))).join('')
    }${btn(11,'11：猛焔一閃（AT）','位置11 猛焔一閃',e.pos===11,iconColor(IC_MOU),e.r!=='win')}${btn('','未記録','結果アイコン 未記録',!e.pos)}</div>
      <div class="hint">ブレイクゾーンの結果が、並んだアイコンの何個目で出たかを記録します。押さなくてもかまいません。11個目は猛焔一閃（AT）です。成功の記録にだけ付けられます。テーブル別の成功／回数・テンプレ・シナリオの候補には使いません。</div>`;
  }
  function inputPosPicker(table){
    if(table==='t7')return '<div class="pos-fixed">位置1 AT を自動で記録します</div>';
    if(!pickPosOpen){
      const name=pickPos===null?'':posIcon({t:'bz',table,pos:pickPos});
      const done=pickPos===null?'未記録':pickPos+'個目・'+ICON_SHORT[name];
      const tint=pickPos===null?'':' style="color:'+iconColor(name)+'"';
      return '<div class="pos-done"><div class="nm"'+tint+'>選択済み：'+done+'</div><button type="button" class="cycle-btn" data-action="bzPickPosOpen">変更</button></div>';
    }
    const btn=(pos,name)=>'<button type="button" class="pos-btn'+(pickPos===pos?' on':'')+'" data-action="bzPickPos" data-pos="'+pos+'" aria-pressed="'+(pickPos===pos)+'" aria-label="'+(pos===''?'結果アイコン 未記録で進む':'位置'+pos+' '+name+(pos===11?' 成功として記録':''))+'"'+(name?' style="--c:'+iconColor(name)+'"':'')+'>'+(pos===''?'未記録で進む':pos+'：'+name+(pos===11?'（AT）':''))+'</button>';
    return '<div class="pos-pick">'+TABLE_ICONS[table].map((name,i)=>btn(i+1,name)).join('')+btn(11,IC_MOU)+btn('','')+'</div>';
  }
  // BZ入口（1 テーブル → 2 結果アイコン → 3 成功/失敗）
  function inputSection(ctx){
    const S=ctx.S,session=currentAt(S),known=!!session.start.known;
    // 差し込み待ちのあいだは、入る位置のBZ番号と計上先を出す
    const target=nextBzTarget(S),no=target.no,group=target.group;
    const nKey=group==='bzT1'?'questN1':'questN2';
    const minus=ctx.mode<0;
    const insertBar=target.at===null?'':`<div class="crow insert-bar"><div class="lbl"><div class="nm">差し込み待ち</div><div class="mn">このカードの前に1件だけ入ります</div></div><button type="button" class="cycle-btn" data-action="atInsertCancel">やめる</button></div>${insertRejected?`<div class="hint insert-warn">${INSERT_REJECT_TEXT}</div>`:''}`;
    const picked=pickTable&&TABLES.some(c=>c[0]===pickTable)?pickTable:null;
    const pickBtn=([id,mark,short])=>`<button type="button" class="t-btn${picked===id?' on':''}" data-action="bzPick" data-q="${id}" style="--c:${TABLE_COLORS[id]}" aria-pressed="${picked===id}" aria-label="テーブル${id.slice(1)} ${short}"${minus?' disabled aria-disabled="true"':''}><b>${mark}</b><small>${short}</small></button>`;
    const resultBtns=picked?`<button type="button" class="cycle-btn win" data-action="bzQuest" data-d="${group}" data-n="${nKey}" data-q="${picked}" data-r="win" aria-label="${TABLE_READS[picked]} 成功">${picked==='t7'?'＋':'成功'}</button>${picked==='t7'?'':`<button type="button" class="cycle-btn" data-action="bzFailure" data-d="${group}" data-q="${picked}" data-r="miss" aria-label="${TABLE_READS[picked]} 失敗">失敗</button>`}`:'';
    return `<div class="entry" id="ent-bz"><div class="entry-h">BZ（ブレイクゾーン）</div>
      ${insertBar}
      ${savedNote?`<div class="saved-note">${savedNote}</div>`:''}
      <div class="step-h">1. スタートのテーブル</div>
      <div class="t-pick">${TABLES.map(pickBtn).join('')}</div>
      ${minus?'<div class="hint">減算モードでは記録できません。履歴の訂正は経過の［削除］、履歴のない累計分の訂正は下の「集計」の中のボタンで行います。</div>':`
      ${known?`<div class="mn calc">→ ${group==='bzT1'?'1回目':'2回目以降'}に計上（BZ${no}回目）</div>`:`<div class="bz-sub">どちらに計上するか</div><div class="at-pick">${BZ_GROUPS.map(([dKey,,title])=>`<button type="button" class="at-btn${pickGroup===dKey?' on':''}" data-action="bzGroup" data-d="${dKey}" aria-pressed="${pickGroup===dKey}">${title}</button>`).join('')}</div>`}
      ${picked?`<div class="pick-sum">選んだテーブル：${TABLE_NAMES[picked]}（${no===null?'BZ番号なし':'BZ'+no+'回目'}）</div><div class="step-h">2. 結果アイコン（任意）</div>${inputPosPicker(picked)}<div class="step-h">3. 成功／失敗</div>`:''}
      <div class="crow pick-row"><div class="lbl"><div class="nm">${picked?`<span class="pick-table-label">${TABLE_NAMES[picked]}</span>${pickPos!==null?` <span class="pick-result-label" style="color:${iconColor(posIcon({t:'bz',table:picked,pos:pickPos}))}">・ 結果 ${pickPos}個目 ${ICON_SHORT[posIcon({t:'bz',table:picked,pos:pickPos})]}</span>`:''}`:'テーブルを選んでください'}</div></div><div class="cycle-actions">${resultBtns}</div></div>`}
      <div class="hint">BZ開始時のアイコン1個目でテーブルが決まります。①〜⑦はテーブル1〜7（BZ開始時の1個目のアイコン）です。1でテーブル、2で結果アイコン（押さなくてもかまいません）、3で［成功］［失敗］の順に押します。BZとその後のクエストが終わってから、ATに当選したかで押してください。テーブル⑦はAT濃厚のため［＋］だけを置き、成功として数えます。1回目はAT終了後（リセット後を含む）最初のブレイクゾーン、2回目以降はそれ以外で、開始が分かっているときは次のBZ番号から自動で決まります。据え置きの朝一は前日のAT間の続きなので、開始では［途中から］を選んでください。設定差は公表されていません。記録してサンプルを集める項目です。結果アイコンは、ブレイクゾーンの結果が並んだアイコンの何個目で出たかの記録です。11個目は猛焔一閃（AT）です。押すと成功として記録されます。テーブル別の成功／回数・テンプレ・シナリオの候補には使いません。</div>
      <div class="hint">猛焔一閃直撃は、BZ完走の11個目とは別の現象です。<details class="hint-fold"><summary>説明を見る</summary><div class="hint-body">CZ突入時にいきなり猛焔一閃が発生します。レア役でBZに当選したときに抽選され、設定差あり（下の表）。CZ当選時にも0.4%で抽選されます（全設定共通）。専用の記録ボタンはありません。出現率は設1:1/16281.7⇔設6:1/4263.1（一撃）。${MOU_TABLE}${MOU_SECOND}${MOU_RATE}どちらの抽選で当たったかは見た目で分からないため、段階1の値がそのまま当選率になるわけではありません。</div></details></div>
    </div>`;
  }
  // 4. 補助（必要なときだけ開く）
  function foldSection(key,title,sub,body,forceOpen){
    const open=forceOpen||bzFold[key];
    return `<details class="bz-fold"${open?' open':''}><summary data-action="bzFold" data-k="${key}">${title}${sub?`<span class="sub">${sub}</span>`:''}</summary>${body}</details>`;
  }
  // 入口の並びは実戦の流れに合わせる（§9-69）。BZ → 終了時PUSHのランプ → 示唆 → 福引 → そのほか。
  // 見出し直下のジャンプ列から各入口へ飛べる（画面だけの操作。保存にも取消にも触れない）。
  const JUMP=[['bz','BZ'],['eye','アイキャッチ'],['serif','セリフ'],['fuku','福引'],['submarine','潜水艇']];
  const ENTRY_IDS=Object.fromEntries(JUMP.map(c=>[c[0],'ent-'+c[0]]));
  function jumpRow(){
    return `<div class="jump-row">${JUMP.map(([k,label])=>
      `<button type="button" class="jump-btn" data-action="bzJump" data-k="${k}" aria-label="${label}の入口へ移動">${label}</button>`).join('')}</div>`;
  }
  function entry(key,title,body,hint){
    return `<div class="entry"${key?` id="${ENTRY_IDS[key]}"`:''}><div class="entry-h">${title}</div>${body}${hint?`<div class="hint">${hint}</div>`:''}</div>`;
  }
  function recordSection(ctx){
    const disabled=ctx.mode<0?' disabled aria-disabled="true"':'';
    const eyeBody=`<div class="at-pick">${EYE.map(c=>`<button type="button" class="at-btn eye" data-action="atEvent" data-t="eye" data-c="${c[0]}" style="--c:${c[4]}"${disabled}><b>${c[1]}（${c[2]}）</b><small>${c[3]}</small></button>`).join('')}</div>`;
    const serifBody=`<div class="at-pick">${SERIF.map(c=>`<button type="button" class="at-btn" data-action="atEvent" data-t="serif" data-c="${c[0]}" aria-label="セリフ 「${c[2]}」 ${c[1]}"${disabled}><b>「${c[2]}」</b><small>${c[1]}</small></button>`).join('')}</div>`;
    const fukuBody=`<div class="at-pick">${['win','miss'].map(r=>`<button type="button" class="at-btn" data-action="${r==='miss'?'fukuFailure':'atEvent'}" data-t="fuku" data-r="${r}" aria-label="アイルー福引 ${r==='win'?'成功':'失敗'}"${disabled}>${r==='win'?'成功':'失敗'}</button>`).join('')}</div>`;
    const submarineBody=`<div class="at-pick"><button type="button" class="at-btn" data-action="atEvent" data-t="submarine" data-c="with_garuku"${disabled}>ガルク同乗あり</button><button type="button" class="at-btn" data-action="atEvent" data-t="submarine" data-c="without_garuku"${disabled}>ガルク同乗なし</button></div>`;
    const otherBody=`<div class="at-pick one"><button type="button" class="at-btn" data-action="atEvent" data-t="otherAt"${disabled}>BZ以外でAT</button></div>`;
    return `<section class="sec"><div class="rec-h">ここから記録</div>
      ${jumpRow()}
      ${canAtStart(ctx.S)?`<div class="entry">${startPicker(ctx)}</div>`:''}
      ${inputSection(ctx)}
      ${entry('eye','アイキャッチ（ステージチェンジ）',eyeBody,'アイキャッチはステージチェンジで出ます。滞在しているBZシナリオを示唆します（AT終了画面の設定示唆とは別の記録です）。')}
      ${entry('serif','チッチェのセリフ',serifBody,'ボタンにセリフの見分けどころを併記しています。示唆は次回のBZレベルについてのものです。')}
      ${entry('fuku','アイルー福引',fukuBody,'福引の成功はこのAT間を閉じます。BZ番号はブレイクゾーンの当選回数で数え、アイルー福引は数えません。')}
      ${entry('submarine','オトモ潜水艇の横切り',submarineBody,'同乗の有無を選ぶと、規定リプレイの1〜5周期目／不明を記録できます。BZ番号・シナリオ参考％への影響なし。')}
      ${entry('','そのほか',otherBody,'押すとそのAT間を閉じて次のAT間を始めます。BZの成功・福引の成功も同じようにAT間を閉じます。')}
      <div class="hint">失敗を押すとランプ5択が開きます。訂正は履歴のランプを押してください。減算モードでは示唆・福引は記録できません。ランプの色は次回BZレベルの示唆で、設定の示唆ではありません。出典：一撃様・ちょんぼりすた様。失敗後PUSHはエンターライズ公式（voice 2026/10/21）。</div>
    </section>`;
  }
  function totalsSection(ctx){
    const S=ctx.S,T=totals(S),minus=ctx.mode<0;
    const rows=TABLES.map(([id,mark,short])=>`<div class="sum-row" style="--c:${TABLE_COLORS[id]}" aria-label="${TABLE_READS[id]}">
      <b>${mark}</b><span class="sum-name">${short}</span><span>${n(T.questN1,id)}/${n(T.bzT1,id)}</span><span>${n(T.questN2,id)}/${n(T.bzT2,id)}</span><span class="sum-total">${ctx.pct(questHit(S,id,T),questD(S,id,T))}</span>
    </div>`).join('');
    const fix=minus?BZ_GROUPS.map(([dKey,nKey,title])=>`
      <div class="bz-sub">${title}</div>
      <div class="cgrid">${TABLES.map(([id])=>{
        const hit=n(S.bzBase[nKey],id),d=n(S.bzBase[dKey],id);
        const label=title+' '+TABLE_READS[id];
        const disabled=d<=hit?' disabled aria-disabled="true"':'';
        return `<div class="crow quest-row" style="--c:${TABLE_COLORS[id]}">
          <div class="lbl"><div class="nm">${TABLE_NAMES[id]}</div><div class="pct">${ctx.pct(hit,d)}</div></div>
          <div class="cycle-actions">
            <button type="button" class="cycle-btn win" data-action="bzQuest" data-d="${dKey}" data-n="${nKey}" data-q="${id}" data-r="win" data-label="${label} 成功" aria-label="${label} 成功"${hit<=0?' disabled aria-disabled="true"':''}>${id==='t7'?'＋':'成功'}</button>
            ${id==='t7'?'':`<button type="button" class="cycle-btn" data-action="bzQuest" data-d="${dKey}" data-q="${id}" data-r="miss" data-label="${label} 失敗" aria-label="${label} 失敗"${disabled}>失敗</button>`}
          </div>
        </div>`;
      }).join('')}</div>`).join(''):'';
    const body=`<div class="sum-head"><b>T</b><span class="sum-name">テーブル</span><span>1回目</span><span>2回目以降</span><span class="sum-total">合算</span></div>
      ${rows}
      ${BZ_GROUPS.some(([d])=>total(TABLES,S.bzBase[d])>0)?`<div class="hint">うち履歴なし：${BZ_GROUPS.map(([d,n,title])=>title+' '+total(TABLES,S.bzBase[d])+'回（成功'+total(TABLES,S.bzBase[n])+'）').join('／')}</div>`:''}
      ${minus?`<div class="hint">減算モードは履歴のない累計分だけを減らします。AT間メモにある記録は、経過の［削除］で直してください。</div>${fix}`:'<div class="hint">テンプレに出る成功率は合算（1回目＋2回目以降）です。履歴の訂正は経過の［削除］で行います。履歴のない累計分は減算モードに切り替えると、この中に訂正ボタンが出ます。</div>'}
      <div class="hint" data-fold="no">参考：アイコンテーブル別のBZ成功期待度（設定1）は ①19.4% ②28.7% ③49.5% ④63.6% ⑤78.2% ⑥90.2% ⑦成功濃厚。他の設定の数値は未公表です。</div>
      ${questIconBlock(S)}`;
    return foldSection('totals','集計','テーブル別の成功／回数',body,minus);
  }
  // 獲得アイコン別のクエスト成功率。AT間メモのBZ記録のうち、結果アイコンが QUEST・モンスターのものだけを数える。
  function questIconStats(S){
    const out=Object.fromEntries(QUEST_ICON_DIFF.map(c=>[c[0],{win:0,count:0}]));
    let unrecorded=0;
    for(const session of S.atLog.sessions)for(const e of session.events){
      if(e.t!=='bz')continue;
      if(!e.pos){unrecorded++;continue;}
      const row=out[posIcon(e)];
      if(!row)continue;
      row.count++;
      if(e.r==='win')row.win++;
    }
    return {rows:out,unrecorded};
  }
  function questIconBlock(S){
    const st=questIconStats(S);
    const rows=QUEST_ICON_DIFF.map(([name,p1,p6])=>{
      const r=st.rows[name];
      return `<div class="qi-row" style="--c:${iconColor(name)}"><span class="qi-name">${name}</span><span>${r.win}/${r.count}</span><span class="qi-pct">${r.count>0?Math.round(100*r.win/r.count)+'%':'—'}</span><span class="qi-diff">${p1}⇔${p6}</span></div>`;
    }).join('');
    return `<div class="bz-sub qi-title">獲得アイコン別のクエスト成功率</div>
      <div class="qi-head"><span>アイコン</span><span>成功/回数</span><span>％</span><span>設1⇔設6</span></div>
      ${rows}
      <div class="hint" data-fold="no">結果アイコン未記録のBZ ${st.unrecorded}件、履歴のない累計分は含みません。</div>`;
  }
  function pastSection(ctx){
    const S=ctx.S,past=S.atLog.sessions.slice(0,-1).filter(s=>s.closed).reverse();
    if(!past.length)return '';
    const body=past.map((s,i)=>`<div class="at-past"><div class="at-past-h">${i+1}つ前のAT間</div>${atStartLine(s)?`<div class="bz-sub">${atStartLine(s)}</div>`:''}${atSummary(s,S)}<div class="cgrid">${atRows(s,false)}</div></div>`).join('');
    return foldSection('past','過去のAT間',past.length+'件',body);
  }
  function prefsSection(){
    const body=`<div class="crow at-pref"><div class="lbl"><div class="nm">AT間メモをテンプレに入れる</div></div><button type="button" class="cycle-btn${tplAtLogOn()?' win':''}" data-action="tplAtLog" role="switch" aria-checked="${tplAtLogOn()}" aria-label="AT間メモをテンプレに入れる">${tplAtLogOn()?'☑ 入れる':'☐ 入れない'}</button></div>
      <div class="hint">テンプレ（収支帳用コピーも）の最後に「■AT間メモ」として出します。入れたくないときは外してください（この設定は記録とは別に保存します）。</div>`;
    return foldSection('prefs','コピー設定','',body);
  }
  // 旧データ（10マス配列メモ）の移行。1個目のアイコンでテーブルを判定する（夢爽承認 2026/10/9）。
  // 旧ログの成功＝クエスト成功＝AT当選なので、新方式の成功と同じ意味。
  const LEGACY_FIRST_ICON={qBlue:'t1',qYellow:'t2',rai:'t3',sel:'t4',oro:'t5',teo:'t6',rush:'t7'};
  function bzQuestAction(ctx,ds){
    savedNote=null;
    const group=BZ_GROUPS.find(g=>g[0]===ds.d);
    if(!group||!TABLES.some(c=>c[0]===ds.q)||!['win','miss'].includes(ds.r))return false;
    const S=ctx.S,[dKey,nKey,title]=group,id=ds.q;
    const keys=ds.r==='win'?[dKey,nKey]:[dKey];
    if(ctx.mode<0){
      if(keys.some(key=>n(S.bzBase[key],id)<=0)||(ds.r==='miss'&&n(S.bzBase[dKey],id)<=n(S.bzBase[nKey],id)))return false;
      keys.forEach(key=>{S.bzBase[key][id]--;});
    }else{
      // テーブル⑦はAT濃厚で、結果アイコンは必ず位置1（配列の1個目がAT）なので既定で入れる
      const event={t:'bz',table:id,r:ds.r};
      if(!currentAt(S).start.known)event.g=dKey;
      if(id==='t7')event.pos=1;
      else if(Number.isInteger(pickPos)&&pickPos>=1&&pickPos<=ICON_POS_MAX)event.pos=pickPos;
      const session=currentAt(S);
      const at=insertTarget(S),index=at===null?currentAt(S).events.length:at;
      // 差し込み中はAT間を閉じる出来事を受け付けない（台帳 S02）。記録せず断りだけ出す
      if(at!==null&&closesAt(event))return rejectInsert();
      if(!atGroupAllowed(S,dKey)||!addAtEvent(S,event,at))return false;
      pickTable=null; pickPos=null; pickPosOpen=true;
      savedNote='記録しました：'+atEventText(session,index);
      afterRecord(S,event,at,index);
    }
    return `${title} ${TABLE_NAMES[id]} ${ds.r==='win'?'成功':'失敗'}${ctx.mode<0?'を減算':''}`;
  }
  // questN1 / questN2 は、そのグループのテーブル別のBZ成功（AT当選）数。
  // BZのグループ: [回数キー, 成功キー, 見出し]
  const BZ_GROUPS=[['bzT1','questN1','1回目'],['bzT2','questN2','2回目以降']];
  const BASE_KEYS=['bzT1','bzT2','questN1','questN2'];
  function emptyBase(){return Object.fromEntries(BASE_KEYS.map(k=>[k,zero(TABLES)]));}
  function addBase(base,extra){BASE_KEYS.forEach(k=>TABLES.forEach(([id])=>{base[k][id]+=n(extra[k],id);}));return base;}
  function derived(S){
    const out=emptyBase();
    for(const session of S.atLog.sessions)session.events.forEach((e,i)=>{
      if(e.t!=='bz'||!TABLES.some(([id])=>id===e.table))return;
      const d=session.start.known?(bzNoAt(session,i)===1?'bzT1':'bzT2'):e.g;
      if(d!=='bzT1'&&d!=='bzT2')return;
      out[d][e.table]++;
      if(e.r==='win'||e.table==='t7')out[d==='bzT1'?'questN1':'questN2'][e.table]++;
    });
    return out;
  }
  function totals(S){return addBase(addBase(emptyBase(),S.bzBase||{}),derived(S));}
  function questD(S,id,T=totals(S)){return n(T.bzT1,id)+n(T.bzT2,id);}
  // テンプレ・合算表示はグループをまたいだ合計を使う（出力はv02から不変）
  function questHit(S,id,T=totals(S)){return n(T.questN1,id)+n(T.questN2,id);}
  const zero=arr=>Object.fromEntries(arr.map(c=>[c[0],0]));
  // AT間（AT終了〜次のAT当選）ごとのメモ。順番を残すだけで、確率計算には使わない。
  const DEF={games:0,hits:[],counts:{at:0},bz:Object.fromEntries(BZ.flatMap(c=>[[c[0]+'D',0],[c[0]+'N',0]])),cycle:zero(CYCLE),czType:zero(CZ_TYPE),cycleD:zero(CYCLE),cycleBz:zero(CYCLE),cycleFuku:zero(CYCLE),czTenjo:0,rareBzBase:0,...Object.fromEntries(GROUPS.map(g=>[g[0],zero(g[2])])),img:null,iconChoice:null,bzBase:emptyBase(),atLog:{sessions:[newAtSession()]}};
  const MERGE_KEYS=['counts','bz','cycle','czType','cycleD','cycleBz','cycleFuku',...GROUPS.map(g=>g[0]),'bzBase'];
  function total(arr,state){return arr.reduce((a,c)=>a+n(state,c[0]),0);}
  // 規定リプレイ周期。cycle は旧記録（種別不明の当選）で、新しい入力では増やさない。
  // 当選＝旧＋BZ＋福引、到達＝旧＋cycleD（cycleD は新しい入力の到達で、BZ・福引・ハズレのどれでも+1）。
  function cycleWin(S,c){return n(S.cycle,c)+n(S.cycleBz,c)+n(S.cycleFuku,c);}
  function cycleReach(S,c){return n(S.cycle,c)+n(S.cycleD,c);}
  function cycleWins(S){return Object.fromEntries(CYCLE.map(([c])=>[c,cycleWin(S,c)]));}
  // レア役からのBZ。rareBzBase は移行時点の当選数の控えで、それより前の分は旧記録（czType）に含まれている扱い。
  function rareBzSum(S){return BZ.reduce((a,c)=>a+n(S.bz,c[0]+'N'),0);}
  function rareBzNew(S){return Math.max(0,rareBzSum(S)-(Number(S.rareBzBase)||0));}
  // CZ種別の合計（テンプレ・カード・詳細カードの値）
  function czValues(S){return {
    breakzone:n(S.czType,'breakzone')+total(CYCLE,S.cycleBz)+rareBzNew(S)+(Number(S.czTenjo)||0),
    airou:n(S.czType,'airou')+total(CYCLE,S.cycleFuku)
  };}
  function czTotal(S){return total(CZ_TYPE,czValues(S));}
  function normalizeState(out,src=out){
    backupPreExt();   // 拡張前の控え。保存し直すと schemaVersion が付くので実質1回だけ動く
    src=src&&typeof src==='object'?src:{};
    const migrate=!(src.bzBase&&typeof src.bzBase==='object'&&!Array.isArray(src.bzBase));
    const dropped=[];
    out.atLog=normalizeAtLog(out.atLog,dropped);
    const keptDerived=derived(out);
    const base=Object.assign({},src.bzBase||{},emptyBase());
    BASE_KEYS.forEach(k=>{base[k]=Object.assign({},src.bzBase?.[k]||{},base[k]);});
    BASE_KEYS.forEach(k=>TABLES.forEach(([id])=>{
      const value=n(migrate?src[k]:src.bzBase[k],id);
      base[k][id]=Math.max(0,(Number.isFinite(value)?Math.trunc(value):0)-(migrate?keptDerived[k][id]:0));
    }));
    // 旧累計から保持する履歴だけを引く。旧形式では破棄分は残差に含まれる。
    if(!migrate&&dropped.length)addBase(base,derived({atLog:{sessions:dropped}}));
    out.bzBase=base;
    out.games=Math.max(0,Number(out.games)||0);
    out.hits=Array.isArray(out.hits)?out.hits.map(v=>Math.max(0,parseInt(v,10)||0)).filter(v=>v>0):[];
    MERGE_KEYS.filter(key=>key!=='bzBase').forEach(key=>{
      out[key]=Object.assign({},DEF[key],out[key]||{});
      Object.keys(DEF[key]).forEach(k=>{out[key][k]=Math.max(0,Number(out[key][k])||0);});
    });
    BZ.forEach(c=>{out.bz[c[0]+'N']=Math.min(out.bz[c[0]+'N'],out.bz[c[0]+'D']);});
    out.czTenjo=Math.max(0,Number(out.czTenjo)||0);
    // 当選≦到達を保つ。入力では崩れないが、壊れた値は到達側を合わせる（当選はテンプレの値なので減らさない）
    CYCLE.forEach(([c])=>{out.cycleD[c]=Math.max(out.cycleD[c],out.cycleBz[c]+out.cycleFuku[c]);});
    // 控えは保存データに数値が無いときだけ、読み込んだ時点の当選数で作る。あれば上書きしない
    out.rareBzBase=typeof src.rareBzBase==='number'&&Number.isFinite(src.rareBzBase)?Math.max(0,src.rareBzBase):rareBzSum(out);
    for(const row of Array.isArray(src&&src.iconLog)?src.iconLog:[]){
      if(!row||!Array.isArray(row.icons)||!BZ_GROUPS.some(g=>g[0]===row.group))continue;
      const first=row.icons[0];
      if(!Object.prototype.hasOwnProperty.call(LEGACY_FIRST_ICON,first))continue;
      const id=LEGACY_FIRST_ICON[first],nKey=row.group==='bzT1'?'questN1':'questN2';
      out.bzBase[row.group][id]++;
      if(id==='t7'||row.result==='win'||row.quest==='at')out.bzBase[nKey][id]++;
    }
    delete out.iconLog;
    delete out.iconPending;
    delete out.questN;
    // n≦d をグループごとに保つ（§9-87）
    BZ_GROUPS.forEach(([dKey,nKey])=>{
      TABLES.forEach(([id])=>{out.bzBase[nKey][id]=Math.min(n(out.bzBase[nKey],id),n(out.bzBase[dKey],id));});
    });
    BASE_KEYS.forEach(k=>{delete out[k];});
    return out;
  }
  function pageInput(ctx){const S=ctx.S;return hitSection(S)+`
  <section class="sec">
    <div class="sec-h">レア役からのBZ当選</div>
    <style>${ND_STYLE}${ANALYSIS_STYLE}
      .bz-row .pct{min-width:48px;text-align:right}
      @media (max-width:339px){.bz-row .ct b{white-space:nowrap}.bz-row .ct small{font-size:12px;overflow-wrap:anywhere}.bz-row .ct small span{white-space:normal!important}}
      .bz-sub{font-size:11px;font-weight:800;color:var(--txt);letter-spacing:.06em;margin-bottom:6px}
    </style>
    ${[['弱レア',BZ.slice(0,3)],['強レア',BZ.slice(3)]].map(([title,rows])=>`
    <div class="bz-sub">${title}</div>
    <div class="cgrid">${rows.map(c=>ndRow(ctx,{cls:'bz-row',name:c[1],displayName:c[1].split(' ')[1],sub:guideSpan(BZ_GUIDE[c[0]]),dPath:'bz.'+c[0]+'D',nPath:'bz.'+c[0]+'N',d:n(S.bz,c[0]+'D'),n:n(S.bz,c[0]+'N'),winLabel:'当選',missLabel:'ハズレ'})).join('')}
      ${title==='強レア'?'<div class="crow"><div class="lbl"><div class="nm">超高確</div></div><div class="pct">CZ濃厚</div></div>':''}
    </div>`).join('')}
    <div class="hint">滞在ステージで状態を判断（砂原＝高確示唆、溶岩洞＝超高確示唆）。<details class="hint-fold"><summary>説明を見る</summary><div class="hint-body">設定差があります（目安）。レア役のあとは必ず3G以上の高確になるため、直前にレア役を引いたあとの当否は高確として記録します。状態がはっきりしないときは記録しません。${RARE_TABLE}${STRONG_TABLE}</div></details></div>
  </section>
  <section class="sec">
    <div class="sec-h">規定リプレイ周期</div>
    <div class="cgrid">${CYCLE.map(c=>cycleRow(ctx,c)).join('')}</div>
    <div class="hint">規定リプレイ到達ごとに、CZに当選したら種別を、当選しなければハズレを押します。<details class="hint-fold"><summary>説明を見る</summary><div class="hint-body">6設定の振り分けは下の表のとおりです。${CYCLE_TABLE}AT後も規定リプレイポイントは引き継がれます。</div></details></div>
  </section>
  <section class="sec">
    <div class="sec-h">CZ種別</div>
    ${czTypeSection(ctx)}
  </section>`;}
  // 規定リプレイ周期の1行。［BZ］［福引］［ハズレ］はどれも到達+1。減算は押したボタンのキーだけを1減らす。
  function cycleRow(ctx,[c,name]){
    const S=ctx.S,minus=ctx.mode<0,old=n(S.cycle,c),d=n(S.cycleD,c),bz=n(S.cycleBz,c),fuku=n(S.cycleFuku,c);
    const btn=(cls,attr,ok,label)=>`<button type="button" class="cycle-btn${cls}" ${minus&&!ok?'disabled aria-disabled="true"':attr} data-label="${name} ${label}" aria-label="${name} ${label}">${label}</button>`;
    // 減算は当選≦到達を崩さないものだけ。ハズレの減算は到達が当選より多いときだけ。
    const row=`<div class="crow cycle-row cyc3">
      <div class="ct"><b>${name}</b><small>${ctx.pct(cycleWin(S,c),cycleReach(S,c))}</small>${old>0?`<small class="cyc-old">うち種別未記録 ${old}</small>`:''}</div>
      <div class="cycle-actions">
        ${btn(' win',`data-bump-many="cycleD.${c},cycleBz.${c}"`,bz>0,'BZ')}
        ${btn(' win',`data-bump-many="cycleD.${c},cycleFuku.${c}"`,fuku>0,'福引')}
        ${btn('',`data-bump="cycleD.${c}"`,d>bz+fuku,'ハズレ')}
      </div>
    </div>`;
    // 旧記録（種別未記録）は減算モードでのみ減らせる
    const fix=minus&&old>0?`<div class="crow cycle-row cyc-fix"><div class="ct"><small>${name} 種別未記録（旧記録） ${old}</small></div><div class="cycle-actions"><button type="button" class="cycle-btn" data-bump="cycle.${c}" data-label="${name} 種別未記録" aria-label="${name} 種別未記録を1減らす">未記録 −1</button></div></div>`:'';
    return row+fix;
  }
  function czStaticRow(name,value,pctText,sub){
    return `<div class="crow cz-row"><div class="lbl"><div class="nm">${name}</div>${sub?`<div class="mn">${sub}</div>`:''}</div><div class="num">${value}</div>${pctText!==undefined?`<div class="pct">${pctText}</div>`:''}</div>`;
  }
  // CZ種別：契機ごとの内訳と合計。合計がテンプレ・カードの「ブレイクゾーン」「アイルー福引」の値。
  function czTypeSection(ctx){
    const S=ctx.S,minus=ctx.mode<0,cyBz=total(CYCLE,S.cycleBz),cyFuku=total(CYCLE,S.cycleFuku),all=czValues(S),allTotal=czTotal(S);
    const legacy=CZ_TYPE.filter(c=>n(S.czType,c[0])>0).map(c=>minus?ctx.crow('czType.'+c[0],c[1],'',false):czStaticRow(c[1],n(S.czType,c[0]))).join('');
    return `<style>
      .cz-row .num{min-width:38px}.cz-row .pct{min-width:92px}.cz-sub{margin-top:12px}
      .cyc3 .ct small{font-size:12px}.cyc3 .ct small.cyc-old{font-size:11px}
      #main .cyc3 .cycle-btn,#main .cyc-fix .cycle-btn{height:48px;min-height:48px}
      .cyc3 .cycle-actions{gap:5px;margin-left:4px}.cyc3 .cycle-btn{min-width:48px;padding:0 6px;font-size:13px}
      .cyc3 .ct b{font-size:15px}
    </style>
    <div class="bz-sub">規定周期から</div>
    <div class="cgrid">${czStaticRow('ブレイクゾーン',cyBz,ctx.pct(cyBz,cyBz+cyFuku))}${czStaticRow('アイルー福引',cyFuku,ctx.pct(cyFuku,cyBz+cyFuku),guideSpan('設1:20.0%⇔設6:39.5%'))}</div>
    <div class="hint" data-fold="no">規定周期の［BZ］［福引］から自動で数えます。福引の目安は、規定周期到達時のCZのうち福引が選ばれた割合です。合計のアイルー福引（設1:1/2290.1⇔設6:1/976.4）と同じ出来事を、別の形で見たものです。</div>
    <div class="bz-sub cz-sub">レア役から</div>
    <div class="cgrid">${czStaticRow('ブレイクゾーン',rareBzNew(S))}</div>
    <div class="hint" data-fold="no">「レア役からのBZ当選」の当選数から自動で数えます。超高確の強レア役（CZ濃厚）は含みません。${(Number(S.rareBzBase)||0)>0?'これより前のレア役BZは旧記録に含まれています。':''}</div>
    <div class="bz-sub cz-sub">天井（CZ間333G＋α）から</div>
    <div class="cgrid">${ctx.crow('czTenjo','ブレイクゾーン','',false)}</div>
    ${legacy?`<div class="bz-sub cz-sub">契機未記録（旧記録）</div><div class="cgrid">${legacy}</div><div class="hint" data-fold="no">契機を分ける前の記録です。増やせません。訂正は減算モードで行います。</div>`:''}
    <div class="bz-sub cz-sub">合計</div>
    <div class="cgrid">${CZ_TYPE.map(c=>czStaticRow(c[1],all[c[0]],ctx.pct(all[c[0]],allTotal),CZ_SETTING_DIFF[c[0]])).join('')}</div>
    <div class="hint">合計がテンプレ・カードの「ブレイクゾーン」「アイルー福引」の値です。<details class="hint-fold"><summary>説明を見る</summary><div class="hint-body">規定周期到達時の福引の期待度は約60%です（設定1。他の設定は未公表）。設定差の出典：一撃（数値等自社調査）。${CZ_TABLE}</div></details></div>`;
  }
  function pageShisa(ctx){return GROUPS.map(([key,title,arr,hint])=>`<section class="sec">
    <div class="sec-h">${title}<span class="sub">計${total(arr,ctx.S[key])}回</span></div>
    <div class="cgrid">${arr.map(c=>ctx.crow(key+'.'+c[0],c[1],c[2],c[3]>0)).join('')}</div>
    <div class="hint">${hint}</div>
  </section>`).join('');}
  function pageBZ(ctx){return `<style>${ND_STYLE}${ANALYSIS_STYLE}
/* 現在の状況（読む所。入力と見た目で分ける） */
.now-box{border:2px solid #2f5d72;background:linear-gradient(180deg,#131a22,#0f1319);border-radius:12px;padding:10px 10px 12px}
.now-h{font-size:19px;font-weight:800;color:var(--cyan);letter-spacing:.04em;margin-bottom:8px}
.now-sub{font-size:11px;font-weight:800;color:var(--muted);letter-spacing:.06em;margin:10px 0 6px}
.pct-mode-title{font-size:12px;font-weight:800;color:var(--txt);margin:10px 0 5px}
.pct-mode-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:6px}
.pct-mode-btn{min-width:0;min-height:44px;padding:8px 4px;border:1px solid var(--line);border-radius:10px;background:var(--panel);color:var(--muted);font:inherit;font-size:13px;font-weight:800}
.pct-mode-btn.on{border-color:var(--cyan);background:rgba(111,216,255,.14);color:var(--cyan)}
.pct-mode-warning{color:var(--gold)}
.now-last{font-size:13px;font-weight:700;margin-top:6px;overflow-wrap:anywhere}
.now-last.none{color:var(--muted);font-weight:500}
/* ここから記録（入力する所） */
.rec-h{font-size:18px;font-weight:800;color:var(--gold);letter-spacing:.04em;margin:2px 0 10px}
.entry{background:var(--panel2);border:1px solid var(--line);border-radius:12px;padding:10px;margin-bottom:12px}
.entry-h{font-size:17px;font-weight:800;line-height:1.3;margin-bottom:8px;overflow-wrap:anywhere;padding:2px 4px;margin-left:-4px;border-radius:6px;transition:background-color .35s,box-shadow .35s}
/* ジャンプで飛んだ入口の見出しを一瞬だけ光らせる */
.entry-h.flash{background:rgba(255,201,77,.22);box-shadow:0 0 0 4px rgba(255,201,77,.22)}
/* 入口へのジャンプ（1行・折り返し可） */
.jump-row{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}
.jump-btn{flex:1 1 auto;min-width:62px;min-height:44px;padding:6px 8px;border:1px solid var(--line);border-radius:10px;background:var(--panel);color:var(--cyan);font-family:var(--body);font-size:13px;font-weight:800}
/* 結果アイコンの帯と文字色（テーブルの帯色。＋G は中立色） */
@media (prefers-reduced-motion:reduce){.entry-h{transition:none}}
.step-h{font-size:12px;font-weight:800;color:var(--txt);letter-spacing:.06em;margin:10px 0 6px}
.pick-sum{font-size:13px;font-weight:800;color:var(--cyan);margin:0 0 6px;overflow-wrap:anywhere}
.saved-note{font-size:13px;font-weight:800;color:#8fe3b0;margin-bottom:8px;overflow-wrap:anywhere}
.pos-fixed{font-size:13px;font-weight:700;color:var(--muted);margin-bottom:6px}
.pos-done{display:flex;align-items:center;gap:8px;margin-bottom:6px}
.pos-done .nm{flex:1;min-width:0;font-size:14px;font-weight:800;overflow-wrap:anywhere}
.at-sc.cand{font-size:13px;font-weight:800;color:var(--cyan);margin:0 0 6px;overflow-wrap:anywhere}
.at-sc.unknown{font-size:12px;font-weight:700;color:var(--muted);margin:0 0 6px}
.at-next{font-size:13px;font-weight:800;color:var(--gold);margin:0 0 6px;line-height:1.45;overflow-wrap:anywhere}

    .bz-sub{font-size:11px;font-weight:800;color:var(--txt);letter-spacing:.06em;margin-bottom:6px}
    .quest-row .lbl .nm{font-size:16px;overflow-wrap:anywhere}
    .quest-row .lbl .pct{text-align:left;margin-top:4px}
    /* 色は見分けやすさのため。番号と名前の文字は必ず残す（色だけに頼らない） */
    .quest-row{border-left-width:4px;border-left-color:var(--c,var(--line))}
    .quest-row .lbl .nm{color:var(--c,var(--txt))}
    .at-btn.eye{border-left-width:4px;border-left-color:var(--c,var(--line))}
    .at-btn.eye b{color:var(--c,var(--txt))}
    .at-top{font-size:17px;font-weight:800;line-height:1.3;margin:2px 0 6px;color:var(--c,var(--txt))}
    .at-top.none{font-size:13px;font-weight:700;color:var(--muted)}
    .at-sc{font-size:13px;font-weight:800;color:var(--gold);margin:0 0 6px}
    .at-row{font-size:13px}
    .at-row .lbl{flex:1;min-width:0}
    .at-row .nm{overflow-wrap:anywhere}
    .at-pick{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px}
    .at-btn{min-height:48px;padding:6px 8px;border:1px solid var(--line);border-radius:10px;background:var(--panel);color:var(--txt);font:inherit;text-align:left}
    .at-btn b{display:block;font-size:14px;font-weight:800}
    .at-btn small{display:block;font-size:11px;color:var(--muted);line-height:1.3}
    .at-btn.on{border-color:var(--pink-dim);background:rgba(255,61,143,.14);color:var(--pink)}
    .at-btn:disabled{opacity:.4}
    .at-past{margin-top:8px}
    .at-past-h{font-size:11px;font-weight:800;color:var(--muted);margin:8px 0 4px}
    .at-pref{margin-top:8px}
    .at-pref .nm{font-size:13px}
    .at-pref .cycle-btn{min-width:96px}
    /* このAT間（常時表示） */
    .now-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
    .now-cell{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:6px 8px;min-height:52px}
    .now-cell small{display:block;font-size:10px;color:var(--muted);letter-spacing:.04em}
    .now-cell b{display:block;font-size:14px;font-weight:800;line-height:1.3;overflow-wrap:anywhere}
    .now-cell b.none{color:var(--muted)}
    .now-note{font-size:12px;font-weight:700;margin-top:6px}
    /* 経過（横並び） */
    .ev-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch;padding-bottom:4px}
    .ev-track{display:flex;gap:6px;width:max-content}
    .bz-round{flex:none;width:154px;border:1px solid var(--line);border-top:4px solid var(--round-color);border-radius:10px;background:var(--panel);padding:6px}
    .bz-round.waiting{border-color:var(--cyan);background:linear-gradient(rgba(0,229,255,.09),rgba(0,229,255,.03)),var(--panel);box-shadow:0 0 0 1px var(--cyan) inset}
    .bz-round .ev-card{width:100%;border-left:0;padding:4px;min-height:96px}
    .round-empty{min-height:96px;padding:4px;display:grid;gap:5px;font-size:13px;color:var(--muted)}
    .round-empty b{color:var(--cyan);font-size:14px}.round-empty span{display:block}
    .round-empty .round-current{padding:3px 5px;border-radius:5px;background:var(--cyan);color:#08232b;font-size:12px;font-weight:800;line-height:1.4;white-space:nowrap}
    .round-cue{display:block;width:100%;min-height:48px;padding:7px 5px;margin-top:4px;border:1px solid var(--line);border-left:3px solid var(--c,var(--muted));border-radius:7px;background:var(--panel2);color:var(--txt);font:inherit;text-align:left;overflow-wrap:anywhere}
    .round-cue b{display:block;font-size:13px;color:var(--c,var(--txt))}.round-cue small{display:block;font-size:12px;line-height:1.4;color:var(--muted)}
    .round-cue.on{border-color:var(--pink-dim)}.round-cue.target{border-style:dashed;border-color:var(--cyan)}
    .round-none{padding:6px 4px;font-size:11px;color:var(--muted)}.round-lamps{border-top:1px solid var(--line)}
    .round-other{margin-top:8px;font-size:12px}.round-other summary{min-height:44px;display:flex;align-items:center;color:var(--cyan);cursor:pointer}
    .round-other-items{display:grid;gap:4px}

    .ev-card{flex:none;width:96px;min-height:92px;padding:6px;border:1px solid var(--line);border-left:4px solid var(--c,var(--line));border-radius:10px;background:var(--panel);color:var(--txt);font:inherit;text-align:left}
    .ev-card b{display:block;font-size:14px;font-weight:800;line-height:1.25}
    .ev-card i{display:block;font-style:normal;font-size:14px;font-weight:800;color:var(--c,var(--txt));line-height:1.25}
    .ev-card small{display:block;font-size:12px;color:var(--muted);line-height:1.25;overflow-wrap:anywhere}
    .ev-card em{display:block;font-style:normal;font-size:14px;font-weight:800;margin-top:2px}
    .ev-card.on{border-color:var(--pink-dim);box-shadow:0 0 0 1px var(--pink-dim) inset}
    .ev-card.target{border-style:dashed;border-color:var(--cyan)}
    .ev-card u{display:block;text-decoration:none;font-size:11px;font-weight:700;color:var(--cyan);line-height:1.25;margin-top:2px;overflow-wrap:anywhere}
    /* 結果アイコンの位置（1〜10＋未記録） */
    .pos-pick{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:6px}
    /* engine の #main button{min-height:44px} はID優先で勝つので、同じ強さで48pxにする */
    #main .pos-btn,#main .lamp-pick .at-btn{min-height:48px}
    .pos-btn{padding:4px 6px;border:1px solid var(--line);border-left:4px solid var(--c,var(--line));border-radius:10px;background:var(--panel);color:var(--c,var(--txt));font:inherit;font-size:11px;font-weight:700;line-height:1.25;overflow-wrap:anywhere}
    .pos-btn.on{border-color:var(--pink-dim);border-left-color:var(--c,var(--pink-dim));background:rgba(255,61,143,.14);color:var(--pink)}
    .pos-btn:disabled{opacity:.4}
    .at-pick.one{grid-template-columns:1fr}
    .at-pick.lamp-pick{grid-template-columns:repeat(2,minmax(0,1fr))}
    .lamp-pick .at-btn{min-height:48px;border-left:4px solid var(--c,var(--line))}
    .lamp-pick .at-btn b{font-size:14px;color:var(--c,var(--txt))}
    .insert-bar{border-color:var(--cyan);margin-bottom:8px}
    .insert-bar .nm{color:var(--cyan)}
    .insert-warn{color:var(--danger);font-weight:700;margin-bottom:8px}
    /* BZ入口 */
    .t-pick{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-bottom:8px}
    .t-btn{min-height:56px;padding:4px;border:1px solid var(--line);border-left:4px solid var(--c,var(--line));border-radius:10px;background:var(--panel);color:var(--txt);font:inherit}
    .t-btn b{display:block;font-size:20px;font-weight:800;color:var(--c,var(--txt));line-height:1.1}
    .t-btn small{display:block;font-size:11px;color:var(--muted);line-height:1.2;overflow-wrap:anywhere}
    .t-btn.on{border-color:var(--pink-dim);background:rgba(255,61,143,.14)}
    .t-btn:disabled{opacity:.4}
    .calc{font-size:12px;font-weight:700;color:var(--cyan);margin-bottom:6px}
    .pick-row .nm{font-size:15px;font-weight:800}
    /* 集計 */
    .sum-head,.sum-row{display:grid;grid-template-columns:28px 1fr 62px 62px 96px;gap:4px;align-items:center;padding:6px 8px;border-radius:10px}
    .sum-head{font-size:10px;color:var(--muted);font-weight:800}
    .sum-row{background:var(--panel);border:1px solid var(--line);border-left:4px solid var(--c,var(--line));margin-bottom:4px;font-size:13px;font-weight:700}
    .sum-row b{font-size:18px;color:var(--c,var(--txt))}
    .sum-name{font-size:12px;color:var(--muted);overflow-wrap:anywhere}
    .sum-total{font-family:var(--seg);font-size:12px;color:var(--cyan);text-align:right}
    .sum-head .sum-total{font-family:var(--body)}
    .qi-title{margin-top:12px}
    .qi-head,.qi-row{display:grid;grid-template-columns:minmax(0,1fr) 52px 50px 82px;gap:4px;align-items:center;padding:6px 8px;border-radius:10px}
    .qi-head{font-size:10px;color:var(--muted);font-weight:800}
    .qi-row{background:var(--panel);border:1px solid var(--line);border-left:4px solid var(--c,var(--line));margin-bottom:4px;font-size:13px;font-weight:700}
    .qi-name{color:var(--c,var(--txt));overflow-wrap:anywhere}
    .qi-pct{font-family:var(--seg);font-size:12px;color:var(--cyan);text-align:right}
    .qi-diff{font-size:11px;color:var(--muted);text-align:right;white-space:nowrap}
    .qi-head span:nth-child(n+3){text-align:right}
    details.bz-fold{margin-bottom:12px;border:1px solid var(--line);border-radius:10px;background:var(--panel2);overflow:hidden}
    details.bz-fold>summary{display:flex;align-items:center;gap:8px;min-height:48px;padding:0 12px;cursor:pointer;list-style:none;font-size:12px;font-weight:800;color:var(--gold);letter-spacing:.1em}
    details.bz-fold>summary::-webkit-details-marker{display:none}
    details.bz-fold>summary::before{content:'▾ ';margin-right:2px}
    details.bz-fold[open]>summary::before{content:'▴ '}
    details.bz-fold>summary .sub{font-size:10px;font-weight:500;color:var(--muted);letter-spacing:0}
    details.bz-fold>*:not(summary){padding:0 12px 12px}
  .fuku-toggle{width:100%;min-height:44px;font-size:13px;text-align:left;margin-top:8px}.fuku-toggle[aria-checked="true"]{border-color:var(--cyan);color:var(--cyan)}
  </style>`+nowSection(ctx)+recordSection(ctx)+totalsSection(ctx)+pastSection(ctx)+prefsSection();}
  // サブラベルだけを段位表記の出典にする。強さの判定には数値rankを使う。
  function tierText(sub){
    const m=String(sub||'').match(/設定([0-9・]+(?:以上)?)濃厚/);
    if(!m)return '';
    return m[1]==='6'?'6濃厚':m[1];
  }
  function allCert(S){return GROUPS.flatMap((g,i)=>g[2].map((c,j)=>({label:c[1],sub:c[2],rank:c[3],oneL:c[5],value:n(S[g[0]],c[0]),order:i*100+j})).filter(c=>c.rank>0));}
  function certCount(S){return allCert(S).reduce((a,c)=>a+c.value,0);}
  function certTier(S,rank){return allCert(S).filter(c=>c.rank===rank).reduce((a,c)=>a+c.value,0);}
  function hintTotal(S){return GROUPS.reduce((a,g)=>a+total(g[2],S[g[0]]),0);}
  function deniedTotal(S){return n(S.atEnd,'fioreneRondine')+n(S.atEnd,'jayArloGaleas');}
  function bestCert(S){
    const hit=allCert(S).filter(c=>c.oneL===1&&c.value>0).sort((a,b)=>(b.rank-a.rank)||(a.order-b.order))[0];
    return hit?`確定 ${hit.label}(${tierText(hit.sub)}) ×${hit.value}`:'確定演出 なし';
  }
  function shown(title,arr,state){const hits=arr.filter(c=>n(state,c[0])>0).map(c=>(c[4]||c[1])+'×'+n(state,c[0]));return title+' '+(hits.length?hits.join('・'):'—');}
  function tplText(ctx){const S=ctx.S,T=totals(S),g=hitSum(S),e=S.atEnd;
    // 正本の空白・異体字セレクタ・改行を保持し、56箇所の値だけ置換する。
    const values=[
      ...TABLES.map(c=>n(T.bzT1,c[0])+'回'),
      ...TABLES.map(c=>n(T.bzT2,c[0])+'回'),
      ...TABLES.map(c=>questHit(S,c[0],T)+'/'+questD(S,c[0],T)),
      ...BZ.map(c=>n(S.bz,c[0]+'N')+'/'+n(S.bz,c[0]+'D')),
      ...CYCLE.map(c=>cycleWin(S,c[0])+'回'),
      ...CZ_TYPE.map(c=>n(czValues(S),c[0])+'回'),
      n(e,'rondine')+n(e,'luchika'),n(e,'rondine'),n(e,'luchika'),
      n(e,'jay')+n(e,'arlo')+n(e,'galeas'),n(e,'jay'),n(e,'arlo'),n(e,'galeas'),
      n(e,'fioreneAirou'),n(e,'chicheAirouGaruku'),n(e,'fioreneRondine'),n(e,'jayArloGaleas'),n(e,'hinoeMinoto'),n(e,'zenin'),n(e,'entalion'),n(S.kareCut,'entalion'),
      ...STAMP.map(c=>n(S.stamp,c[0])+'回')
    ];
    let i=0;
    const text=TEMPLATE.replace(/0\/0|0回|▶︎ (?=\r?\n)/g,m=>{
      const v=values[i++];
      const s=typeof v==='number'?v+'回':v;
      return m.startsWith('▶')?m+s:s;
    });
    return `設定判別メモ｜${TITLE}\n通常 ${g||0}G / AT${countRate(g,hitCount(S))}\n_______\n\n${text}${tplAtLogBlock(S)}\n\nby slot-tools.jp\n${ctx.nanaCreditText('text')}\n解析出典:ちょんぼりすた様`;
  }
  function detailItems(arr,state){return arr.map(c=>({label:c[1],value:n(state,c[0]),hot:c[3]>0}));}
  function detail(ctx){const S=ctx.S;return [
    initialDetail(S),
    {title:'レア役からのBZ当選',items:BZ.map(c=>({label:c[1],value:n(S.bz,c[0]+'N'),text:c[1]+' '+n(S.bz,c[0]+'N')+'/'+n(S.bz,c[0]+'D'),show:n(S.bz,c[0]+'D')>0,hot:false}))},
    {title:'規定リプレイ周期',items:detailItems(CYCLE,cycleWins(S))},
    {title:'CZ種別',items:detailItems(CZ_TYPE,czValues(S)),percent:true,denominator:czTotal(S)},
    ...GROUPS.map(g=>({title:g[1],items:detailItems(g[2],S[g[0]])}))
  ];}
  function pageReference(){
    const {render,table,panel,pair,signTables,freq}=window.checkerRefTools();
    const spec=panel('AT初当り・出玉率',table(['設定','AT','出玉率'],[
      [1,'1/349.9','97.5%'],[2,'1/337.0','98.8%'],[3,'1/319.8','100.8%'],
      [4,'1/283.6','105.2%'],[5,'1/264.0','108.4%'],[6,'1/242.3','112.4%']
    ]),true)+pair('天井と恩恵','区間','到達時の恩恵',[
      ['AT間999G＋α','AT当選'],['CZ間333G＋α','CZ当選'],['CZ6連続失敗','7回目で成功濃厚'],['オトモ潜水艇5周期目','CZ当選']
    ],'CZ間のG数とスルー回数はメニューで確認。設定変更で天井とAT間CZ回数はリセット。電源を入れ直しただけの場合、表示は1周期目に戻りますが、内部の周期は引き継ぎます。');
    const diff=panel('CZ初当り',freq(['ブレイクゾーン','アイルー福引'],[
      [111.4,2290.1],[108.8,2090.4],[105.6,1821.1],[99.3,1472.5],[97.2,1219.3],[95.8,976.4]
    ]),true)+panel('弱レア役・強レア役からのBZ当選率',RARE_TABLE+STRONG_TABLE)+
      panel('オトモ潜水艇の規定周期',CYCLE_TABLE+CZ_TABLE+'<p>3周期以内の合計は設定1で60.0%、設定6で80.5%。周期到達時はアイルー福引の割合にも注目。</p>')+
      panel('猛焔一閃',MOU_TABLE+MOU_SECOND+MOU_RATE);
    const signs=signTables(GROUPS.map(([,title,rows])=>[title,rows,{
      'AT終了画面':'デフォルト以外の画面を掲載しています。',
      'エンタトロフィー':'AT終了画面で確認。',
      'エンディング中スタンプ':'レア役成立時のスタンプを確認。'
    }[title]]));
    const play=pair('AT終了後と潜水艇','場面','確認点',[
      ['AT後1G目','エンタチャンスでレア役からAT復帰の可能性あり'],['その後数G','CZ前兆と高確示唆を確認。規定リプレイポイントはAT後も持ち越し'],['潜水艇通過時にガルク','3周期以内のCZ濃厚'],['設定変更後','規定リプレイ回数をランダムに加算。初回ATで盟勇クエスト当選時の約30%が傀異化']
    ],'BZのシナリオ候補と履歴はBZタブで確認できます。',true)+
      pair('ステージチェンジのアイキャッチ','キャラ・色','示唆',EYE.map(([,name,color,hint])=>[name+'（'+color+'）',hint]))+
      pair('チッチェのセリフ','聞き分ける言葉','示唆',SERIF.map(([,hint,word])=>[word,hint]));
    return render([spec,diff,signs,play],'<a href="'+window.CheckerConfigs.mhsunbreak.sourceUrl+'" target="_blank" rel="noopener">ちょんぼりすた様（12/22確認）</a>');
  }
  window.CheckerConfigs.mhsunbreak={
    uiV2:true,nanaCollab:true,storageKey:STORAGE_KEY,defaults:DEF,mergeKeys:MERGE_KEYS,sourceUrl:SOURCE,normalizeState,totals,
    share:{title:TITLE+' 設定判別メモ',hashtags:TAGS},
    // BZシナリオカードの内容（engine は読まない。検証で中身を固定するために出しておく）
    scenarioModel:scenarioCardModel,nextBz:nextBzOf,scenarioPct,nextBzPct:nextBzLevelPct,roundModel:bzRoundModel,
    actions:{
      replayCycleEdit:(ctx,ds)=>{
        if(ctx.mode<0||pendingLamp(ctx.S)||pendingReplayCycle(ctx.S))return false;
        const session=Number(ds.session),index=Number(ds.index),e=ctx.S.atLog.sessions[session]?.events[index];
        if(!e||e.t!=='submarine'||!shownEvent(e))return false;
        editingReplayCycle={session,index};return rerender();
      },
      replayCycleClose:()=>{editingReplayCycle=null;return rerender();},
      replayCycleChoose:(ctx,ds)=>{
        if(ctx.mode<0)return false;
        const value=ds.cycle==='unknown'?'unknown':Number(ds.cycle);
        if(value!=='unknown'&&(!Number.isInteger(value)||value<1||value>5))return false;
        const session=Number(ds.session),index=Number(ds.index),target=pendingReplayCycle(ctx.S)||editingReplayCycle,e=ctx.S.atLog.sessions[session]?.events[index];
        if(!target||target.session!==session||target.index!==index||e?.t!=='submarine')return false;
        if(!e.pendingReplayCycle&&e.replayCycle===value){editingReplayCycle=null;return rerender();}
        e.replayCycle=value;delete e.pendingReplayCycle;editingReplayCycle=null;
        if(historyView(ctx.S).index===session)openEvent=index;
        return '潜水艇・'+replayCycleText(e)+' を記録';
      },
      replayCycleCancel:ctx=>{
        const target=pendingReplayCycle(ctx.S);if(!target)return false;
        ctx.S.atLog.sessions[target.session].events.splice(target.index,1);
        editingReplayCycle=null;openEvent=null;insertBefore=null;
        return '潜水艇の入力を取り消し';
      },
      bzFailure:(ctx,ds)=>failureWithLamp(ctx,ds),
      fukuFailure:(ctx,ds)=>failureWithLamp(ctx,ds,true),
      lampEdit:(ctx,ds)=>{
        if(ctx.mode<0||pendingLamp(ctx.S))return false;
        const s=Number(ds.session),index=Number(ds.index),session=ctx.S.atLog.sessions[s];
        if(!session||!Number.isInteger(index)||!session.events[index]||session.events[index].t!=='lamp')return false;
        editingLamp={session:s,index};return rerender();
      },
      lampEditClose:()=>{editingLamp=null;return rerender();},
      lampChoose:(ctx,ds)=>{
        if(ctx.mode<0||!Object.prototype.hasOwnProperty.call(FAILURE_LAMPS,ds.c))return false;
        const s=Number(ds.session),index=Number(ds.index),session=ctx.S.atLog.sessions[s],e=session&&session.events[index];
        const pending=pendingLamp(ctx.S),target=pending||editingLamp;
        if(!target||target.session!==s||target.index!==index||!e||e.t!=='lamp')return false;
        e.c=ds.c;delete e.pendingChoice;editingLamp=null;
        if(historyView(ctx.S).index===s)openEvent=index;
        return 'ランプ '+LAMP_NAMES[e.c]+' を記録';
      },
      cancelFailure:ctx=>{
        const pending=pendingLamp(ctx.S);
        if(!pending)return false;
        const session=ctx.S.atLog.sessions[pending.session],lamp=session.events[pending.index];
        const source=session.events.findIndex(e=>e.failureInputId&&e.failureInputId===lamp.autoFailureId&&e.r==='miss'&&['bz','fuku'].includes(e.t));
        if(source<0)return false;
        session.events=session.events.filter((e,i)=>i!==source&&i!==pending.index);
        editingLamp=null;openEvent=null;insertBefore=null;
        return '失敗とランプの入力を取り消し';
      },
      fukuMode:()=>{savedNote=null;setFukuIncluded(!fukuIncluded());if(scenarioReady)scenarioReady=false;return rerender();},
      // 参考％の表示モード。prefs にだけ書き、記録と取消の履歴には触れない。
      // 作成済みのBZシナリオカードは、新しいモードの％と注記で描き直す。
      scenarioPctMode:(ctx,ds)=>{
        savedNote=null;
        if(PCT_MODES.indexOf(ds&&ds.value)<0||ds.value===scenarioPctMode())return false;
        setScenarioPctMode(ds.value);
        return rerender();
      },
      bzQuest:bzQuestAction,
      // 記録のキーには書かない。テンプレに入れるかだけを別キーに持つ。
      tplAtLog:()=>{savedNote=null;const on=!tplAtLogOn();setTplAtLog(on);return 'AT間メモをテンプレに'+(on?'入れます':'入れません');},
      // BZシナリオカード。状態は作ったかどうかだけで、記録には書かない。
      scenarioCard:()=>{savedNote=null;scenarioReady=true;return rerender();},
      // 画面だけの一時状態（保存しない）。取消で戻るものは無い。
      bzPick:(ctx,ds)=>{
        savedNote=null;
        if(ctx.mode<0||!TABLES.some(c=>c[0]===ds.q))return false;
        pickTable=pickTable===ds.q?null:ds.q;
        pickPos=null; pickPosOpen=true; openEvent=null; posEditOpen=false;
        return rerender();
      },
      bzPickPos:(ctx,ds)=>{
        savedNote=null;
        if(ctx.mode<0||!pickTable)return false;
        const pos=ds.pos===''?null:Number(ds.pos);
        if(pos!==null&&(!Number.isInteger(pos)||pos<1||pos>ICON_POS_MAX))return false;
        pickPos=pos; pickPosOpen=false;
        if(pos===11){
          const group=nextBzTarget(ctx.S).group,nKey=group==='bzT1'?'questN1':'questN2';
          const result=bzQuestAction(ctx,{d:group,n:nKey,q:pickTable,r:'win'});
          if(result===false){pickPos=null;pickPosOpen=true;}
          return result;
        }
        return rerender();
      },
      bzPickPosOpen:ctx=>{
        savedNote=null;
        if(ctx.mode<0)return false;
        pickPosOpen=true;
        return rerender();
      },
      bzPosOpen:ctx=>{
        savedNote=null;
        if(ctx.mode<0||openEvent===null||!shownEvent(historyView(ctx.S).session.events[openEvent]))return false;
        posEditOpen=true;
        return rerender();
      },
      // 入口へのジャンプ。画面を動かすだけで、描き直しも保存も取消の履歴もしない。
      // 押した入口の見出しを一瞬だけ光らせる（どこへ飛んだかが分かるように）。
      bzJump:(ctx,ds)=>{
        savedNote=null;
        const id=ENTRY_IDS[ds.k];
        if(!id||typeof document==='undefined')return false;
        const el=document.getElementById(id);
        if(!el)return false;
        if(typeof el.scrollIntoView==='function')el.scrollIntoView({block:'start',behavior:'smooth'});
        const head=typeof el.querySelector==='function'?el.querySelector('.entry-h'):null;
        if(head&&head.classList){
          head.classList.add('flash');
          if(typeof setTimeout==='function')setTimeout(()=>{try{head.classList.remove('flash');}catch(e){}},900);
        }
        return false;
      },
      bzGroup:(ctx,ds)=>{
        savedNote=null;
        if(!BZ_GROUPS.some(g=>g[0]===ds.d))return false;
        pickGroup=ds.d;
        return rerender();
      },
      atOpen:(ctx,ds)=>{
        savedNote=null;
        const index=Number(ds.index),session=historyView(ctx.S).session;
        if(!Number.isInteger(index)||index<0||index>=session.events.length)return false;
        openEvent=openEvent===index?null:index;
        posEditOpen=false;
        insertShifted=false;insertRejected=false;
        return rerender();
      },
      atInsert:(ctx,ds)=>{
        savedNote=null;
        const index=Number(ds.index),view=historyView(ctx.S);
        if(view.closed||!Number.isInteger(index)||index<0||index>=view.session.events.length)return false;
        insertBefore=index;insertShifted=false;insertRejected=false;
        return rerender();
      },
      atInsertCancel:()=>{savedNote=null;
        if(insertBefore===null&&!insertRejected)return false;
        insertBefore=null;insertShifted=false;insertRejected=false;
        return rerender();
      },
      bzFold:(ctx,ds)=>{
        savedNote=null;
        if(!Object.prototype.hasOwnProperty.call(bzFold,ds.k))return false;
        bzFold[ds.k]=!bzFold[ds.k];
        return rerender();
      },
      scenarioSave:ctx=>{
        if(!drawScenarioCard(ctx.S))return false;
        const d=new Date(),p=v=>String(v).padStart(2,'0');
        const stamp=d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'-'+p(d.getHours())+p(d.getMinutes())+p(d.getSeconds());
        const a=document.createElement('a');
        a.download='mhsunbreak_scenario_'+stamp+'.png';
        a.href=document.getElementById('scenarioCanvas').toDataURL('image/png');
        a.click();
        // 画像の保存も記録は変えないので、取消の履歴には積まない
        return false;
      },
      atStart:atStartAction,atEvent:atEventAction,atDel:atDelAction,
      // 結果アイコンの位置。保存を変えるので取消の履歴に積む（rerender ではない）。
      bzPos:(ctx,ds)=>{
        savedNote=null;
        if(ctx.mode<0)return false;
        const session=historyView(ctx.S).session,index=Number(ds.index);
        if(!Number.isInteger(index)||index<0||index>=session.events.length)return false;
        const e=session.events[index];
        if(!e||e.t!=='bz')return false;
        const head=atEventText(session,index)+' 結果アイコン ';
        const pos=ds.pos===''||ds.pos===undefined?null:Math.trunc(Number(ds.pos));
        // 同じ位置をもう一度押したら未記録に戻す
        if(pos===null||e.pos===pos){
          if(!e.pos)return false;
          delete e.pos;
          posEditOpen=false;
          insertShifted=false;
          return head+'未記録';
        }
        if(!Number.isInteger(pos)||pos<1||pos>ICON_POS_MAX||(pos===11&&e.r!=='win'))return false;
        e.pos=pos;
        posEditOpen=false;
        insertShifted=false;
        return head+pos+'：'+posIcon(e);
      },
      // 素の入力欄を直接読む。減算モードでも追加・削除の意味は変えない。
      addHit:(ctx)=>{
        const el=document.getElementById('hitIn');
        const v=Math.max(0,parseInt(el&&el.value,10)||0);
        if(!v)return false;
        ctx.S.hits=hitList(ctx.S).concat(v);
        if(el)el.value='';
        return `AT当選 ${v}G を追加`;
      },
      delHit:(ctx,ds)=>{
        const i=parseInt(ds.i,10),list=hitList(ctx.S);
        if(!(i>=0&&i<list.length))return false;
        const v=list[i];
        ctx.S.hits=list.slice(0,i).concat(list.slice(i+1));
        return `AT当選 ${v}G を削除`;
      }
    },
    pages:(ctx,pageCard)=>{syncGames(ctx.S);const dialogs=()=>lampDialog(ctx)+replayCycleDialog(ctx);return [()=>pageInput(ctx)+dialogs(),()=>pageShisa(ctx)+dialogs(),()=>pageBZ(ctx)+dialogs(),pageReference,()=>pageCard()+scenarioSection(ctx)+dialogs()];},template:tplText,compactTemplate:tplText,
    card:{title:TITLE,titleFitMax:680,gameLabel:'通常',footerTags:TAGS,downloadName:'mhsunbreak_check.png',detailDownloadName:'mhsunbreak_check_detail.png',detail,
      blocks:ctx=>[initialBlock(ctx.S,COUNTS[0]),['通常ゲーム数',hitSum(ctx.S)+'G'],['示唆の記録','計'+hintTotal(ctx.S)+'回'],['確定演出','計'+certCount(ctx.S)+'回']],
      chart:ctx=>({title:'示唆分布',x:150,step:160,width:80,items:[2,3,4,5,6].map(r=>({label:r===6?'6':r+'+',value:certTier(ctx.S,r)}))}),
      bottom:ctx=>{const S=ctx.S;return {title:'サマリー',startY:752,rowGap:36,fontSize:23,columns:[
        {x:70,items:[
          row(bestCert(S),certCount(S),undefined,'#ffc94d'),
          row('AT初当り '+countRate(hitSum(S),hitCount(S)),hitCount(S)),
          row('通常回転 '+hitSum(S)+'G',hitSum(S)),
          row(shown('周期',CYCLE,cycleWins(S)),total(CYCLE,cycleWins(S))),
          row(shown('CZ',[['breakzone','BZ'],['airou','アイルー']],czValues(S)),czTotal(S))
        ]},
        {x:560,items:[
          ...GROUPS.filter(g=>g[0]!=='kareCut').map(g=>row(shown(g[1],g[2],S[g[0]]),total(g[2],S[g[0]]))),
          row(deniedTotal(S)>0?'否定系 計'+deniedTotal(S)+'回':'否定系 —',deniedTotal(S))
        ]}
      ]};}
    }
  };

})();
