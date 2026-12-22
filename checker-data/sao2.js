(function(){
  'use strict';
  function detailItem(label,value,hot){return {label,value:Number(value)||0,hot:!!hot};}
  function detailItems(arr,state){return arr.map(c=>detailItem(c[1],state[c[0]],c[3]));}
  function detailRatio(label,n,d,hot){return {label,value:Number(n)||0,hot:!!hot,text:label+' '+(d>0?(n+'/'+d+' '+(100*n/d).toFixed(0)+'%'):'—'),show:d>0};}
  function detailRatioRate(label,n,d,hot){return {label,value:Number(n)||0,hot:!!hot,text:label+' '+ratioRate(n,d),show:d>0};}
  function detail(ctx){
    const S=ctx.S;
    const atEnd=S.atcz.atEnd||0;
    const over2=(S.atcz.set2||0)+(S.atcz.set3||0)+(S.atcz.set4||0);
    return [
      {title:heading,items:metrics(S.extra).map(x=>({label:x[0],text:result(...x),value:x[2],show:x[2]>0}))},
      {title:'初当り・小役',items:[detailItem('CZ当選',S.cz.cz,0),detailItem('AT当選',S.atCount,0),{label:'AT直撃',value:S.cz.atDirect,hot:false,text:S.cz.atDirect>0?'AT直撃 '+rateCount(S.games,S.cz.atDirect):'',show:S.cz.atDirect>0},detailItem('確定CZ',S.cz.end,1),{label:'共通ベル',value:appRate(S,'bellRate')>0?1:0,hot:false,text:'共通ベル '+appRateText(S,'bellRate'),show:appRate(S,'bellRate')>0},{label:'強チャンス目B',value:appRate(S,'chanceBRate')>0?1:0,hot:false,text:'強チャンス目B '+appRateText(S,'chanceBRate'),show:appRate(S,'chanceBRate')>0}]},
      {title:'CZ失敗後',items:[detailItem('CZ失敗',S.atcz.fail,0),detailRatio('CZ失敗後のアイテム獲得',S.atcz.item,S.atcz.fail,1),detailRatioRate('曠野の決闘',S.cz.duel,S.atcz.fail,1),detailItem('SC1・2戦目デスガン',S.atcz.deathgun,1)]},
      {title:'AT終了後・継続セット',items:[detailItem('AT終了',atEnd,0)].concat(SETS.map(c=>Object.assign(detailItem(c[1],S.atcz[c[0]],c[3]),{denominator:atEnd})),[detailRatio('AT後50G以内の引き戻し',S.atcz.return50,atEnd,1),detailRatio('2セット以上継続',over2,atEnd,0)])},
      {title:'AT終了画面',items:detailItems(SCREENS,S.screens),percent:true},
      {title:'コパンダトロフィー',items:detailItems(TROPHIES,S.coins)},
      {title:'ED中のミニキャラ',items:detailItems(ED,S.ed),percent:true},
      {title:'GGOモード示唆',items:detailItems(GGO,S.icons),percent:true},
      {title:'AT開始時のステージ',items:detailItems(START_STAGE,S.stage),percent:true}
    ];
  }
  window.CheckerConfigs=window.CheckerConfigs||{};

  const SETS=[
    ['set1','1セット','高設定ほど2セット以上継続しやすい',0,'1'],
    ['set2','2セット','高設定ほど2セット以上継続しやすい',0,'2'],
    ['set3','3セット','高設定ほど2セット以上継続しやすい',0,'3'],
    ['set4','4セット以上','高設定ほど2セット以上継続しやすい',0,'4+']
  ];
  const SCREENS=[
    ['kiritoSinon','キリト＆シノン','デフォルト',0],
    ['uniform','制服','奇数設定期待度UP',0],
    ['sofa','ソファー','偶数設定期待度UP',0],
    ['sunlight','木漏れ日','高設定期待度UP',0],
    ['festival','夏祭り','高設定期待度UP（強）',1],
    ['childhood','幼少期','設定5期待度UP（設定6より出やすい）',1],
    ['shirt','Yシャツ','設定2以上濃厚',1],
    ['bath','お風呂','設定3以上濃厚',1],
    ['swimsuit','水着','設定4以上濃厚',1],
    ['pajamas','パジャマ','設定6濃厚',1]
  ];
  const TROPHIES=[
    ['bronze','コパンダ銅','設定2以上濃厚',1],
    ['silver','コパンダ銀','設定3以上濃厚',1],
    ['gold','コパンダ金','設定4以上濃厚',1],
    ['thunder','コパンダイナズマ','設定5以上濃厚',1],
    ['rainbow','コパンダ虹','設定6濃厚',1]
  ];
  const ED=[
    ['kirito','キリト','奇数設定期待度UP',0],
    ['sinonYuuki','シノン・ユウキ','偶数設定期待度UP',0],
    ['liz','リズベット','奇数設定期待度UP（強）',0],
    ['silica','シリカ','偶数設定期待度UP（強）',0],
    ['gunnerLeafa','銃士X・リーファ','高設定期待度UP',0],
    ['asuna','アスナ','高設定期待度UP（強）',0],
    ['shinoYui','詩乃・ユイ','設定4以上濃厚',1],
    ['edRainbow','虹','設定6濃厚',1]
  ];
  const GGO=[
    ['sword','光剣','キリトモード示唆（天井500G短縮）',0],
    ['amusphere','アミュスフィア','詩乃モード示唆（CZ→AT直撃化）',0],
    ['hecate','ヘカートII','シノンモード示唆（AT中SC高確率）',0],
    ['blackStar','黒星','死銃モード示唆（1戦目デス・ガン）',0],
    ['buggy','バギー','GGOモード示唆（全モード対応）',0],
    ['histDeathGun','履歴画面：デス・ガン','死銃モード濃厚',1],
    ['histHost','履歴画面：司会者','モードアップ濃厚',0]
  ];
  const START_STAGE=[
    ['wilderness','荒野','奇数設定で選ばれやすい（奇:60%/偶:40%）',0,'odd'],
    ['buggy','バギー','偶数設定で選ばれやすい（偶:60%/奇:40%）',0,'even']
  ];

  function rateBox(title, labels, data){
    return '<details class="hint"><summary>'+title+'（%）</summary><table style="width:100%;text-align:center;font-size:13px"><thead><tr><th>設定</th>'+
      labels.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+
      data.map((row,i)=>'<tr><th>'+(i+1)+'</th>'+row.map(v=>'<td>'+(v==null?'－':v.toFixed(1))+'</td>').join('')+'</tr>').join('')+'</tbody></table></details>';
  }

  const heading='上位AT・次回ATの振り分け';
  const instructions='上位AT開始時は特化ゾーンを1つ選択。デス・ガンは前回ATでSC2戦突破・次回対戦濃厚示唆・死銃モードのいずれかで対戦予定となり、対戦前に終了した場合だけ。次のATのSC1・2戦での出現を1回記録。今回が死銃モード、または結果不明なら除外。従来の出現回数とは別集計です。';
  const choices=[
    ['zekken','絶剣','上位AT開始時'],['ultima','ウルティマナイトバトル','上位AT開始時'],
    ['yes','次回デス・ガンあり','条件を満たす次回ATのSC1・2戦目のどちらか'],
    ['no','次回デス・ガンなし','条件を満たし、2戦とも非出現を確認']
  ];
  function metrics(v){
    return [['絶剣',v.zekken,v.zekken+v.ultima],['未到達後デス・ガン',v.yes,v.yes+v.no]];
  }
  const choiceRates=[[5,12.5,8.2],[5.2,7.5,10.2],[5.4,15,8.6],[5.9,8,15.2],[8.2,25,9.4],[12.5,12,20.3]];
  const rates=rateBox('設定別の選択率・短縮率',['絶剣','デス・ガン','350G短縮'],choiceRates)+
    '<div class="hint">350G短縮はAT終了時に液晶天井が350G以上の場合の抽選。実際に350Gで当たっても短縮成功か分からないため、参考値です。</div>';

  function result(label,w,n){
    return label+' '+w+'/'+n+'回（'+(n?(100*w/n).toFixed(1)+'%':'－')+'）';
  }
  function newText(S){
    const lines=metrics(S.extra).filter(x=>x[2]).map(x=>result(...x));
    return lines.length?'\n'+lines.join('\n')+'\n':'';
  }
  function newSection(ctx){
    const v=ctx.S.extra;
    return '<section class="sec"><div class="sec-h">'+heading+'</div><div class="hint">'+instructions+'</div>'+
      '<div class="cgrid">'+choices.map(([id,label,hint])=>ctx.crow('extra.'+id,label,hint,0)).join('')+'</div>'+
      '<div class="hint">'+metrics(v).map(x=>result(...x)).join('<br>')+'</div>'+rates+'</section>';
  }
  const DEF={schemaVersion:2,extra:Object.fromEntries(choices.map(c=>[c[0],0])),
    games:0,
    zones:{},
    // bell / chanceB は旧方式（タップ回数）のキー。保存値は残すが表示・カード・テンプレでは使わない。
    // bellRate / chanceBRate がダイトモ入力（確率の分母）。0＝未入力。
    cz:{cz:0,atDirect:0,end:0,duel:0,bell:0,chanceB:0,bellRate:0,chanceBRate:0},
    atcz:{fail:0,item:0,deathgun:0,atEnd:0,set1:0,set2:0,set3:0,set4:0,return50:0},
    choku:0,
    atCount:0,
    screens:Object.fromEntries(SCREENS.map(s=>[s[0],0])),
    ed:Object.fromEntries(ED.map(e=>[e[0],0])),
    icons:Object.fromEntries(GGO.map(g=>[g[0],0])),
    coins:Object.fromEntries(TROPHIES.map(t=>[t[0],0])),
    stage:Object.fromEntries(START_STAGE.map(s=>[s[0],0])),
    img:null,
    iconChoice:null
  };

  // 強チャンス目B 全設定値（出典: ちょんぼりすた様「共通ベル・強チャンス目Bの出現率」2026/9/11確認）
  // 設1:1/1057.0 設2:1/993.0 設3:1/936.2 設4:1/885.6 設5:1/840.2 設6:1/799.2
  // 設6はこれまで実戦値(1/769)だったが、全設定判明により正式な解析値へ差し替えた。

  function escAttr(v){return String(v===0||v===undefined||v===null?'':v).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}

  // ---- ダイトモ入力（共通ベル・強チャンス目B）----
  // 小役はAT中も成立するため通常回転数を分母にすると一致しない。
  // ダイトモ（大都技研の公式アプリ）が集計した確率の分母をそのまま入力して使う。
  // 保持値は入力直後だけ文字列（エンジンの data-state-path が生値を入れるため）。
  // 読み出しはこの2関数に集約する（§9-84）。0＝未入力。
  function appRate(S,key){
    const v=Number(String(((S||{}).cz||{})[key]??'').trim());
    return Number.isFinite(v)&&v>0?v:0;
  }
  function appRateText(S,key){const d=appRate(S,key);return d>0?'1/'+d.toFixed(1):'';}

  function sum(obj){return Object.values(obj||{}).reduce((a,b)=>a+(Number(b)||0),0);}
  function rate(g,n){return n&&g?'1/'+(g/n).toFixed(1):'-';}
  function rateCount(g,n){return n&&g?rate(g,n)+'（'+n+'回）':(n||0)+'回';}
  function ratio(n,d){return d>0?`${n}/${d} ${(100*n/d).toFixed(0)}%`:'-';}
  // 曠野の決闘のような低頻度の事象は％より 1/x のほうが解析値（1/128〜1/64）と見比べやすい。
  // 曠野の決闘＝CZ失敗時のフリーズ。分母はCZ失敗回数（設1:1/128⇔設6:1/64、設2〜5は調査中）。
  // 出典: ちょんぼりすた様 https://chonborista.com/slot/daito-slot/256112/ ／
  //       パチセブン様 https://pachiseven.jp/articles/detail/26072（2026/9/12確認）
  function ratioRate(n,d){return d>0?(n>0?`${n}/${d} 1/${(d/n).toFixed(1)}`:`${n}/${d}`):'-';}
  function pctText(n,d){return d>0?`${n}回 (${(100*n/d).toFixed(0)}%)`:`${n}回 (-)`;}
  function shown(prefix,items){
    const out=items.filter(item=>item[1]>0).map(item=>`${item[0]}×${item[1]}`);
    return `${prefix} ${out.length?out.join('・'):'−'}`;
  }

  // ダイトモの確率を入力する行。タップカウントではないので data-c も ＋ボタンも持たせない。
  // 分母だけを入力させ（例: 47.6）、表示は「/ 入力 1/47.6」。未入力なら出さない。
  function rateRow(S,path,name,sub){
    const key=path.split('.')[1];
    const txt=appRateText(S,key);
    return `<div class="crow raterow">
      <div class="lbl"><div class="nm">${name}</div><div class="mn">${sub}${txt?` / 入力 ${txt}`:''}</div></div>
      <span class="unit">1/</span>
      <input type="number" inputmode="decimal" step="0.1" min="0" data-state-path="${path}" value="${escAttr((S.cz||{})[key])}" placeholder="47.6" aria-label="${name}の確率（分母）">
    </div>`;
  }
  function pageHatsu(ctx){
    const g=ctx.S.games;
    return `
  <section class="sec">
    <div class="sec-h">通常回転数</div>
    <div class="inrow"><label>通常回転数</label><input type="number" inputmode="numeric" id="gIn" value="${g||''}" placeholder="0"></div>
    <div class="hint">ダイトモの通常回転数を入力（AT中は含めない）</div>
    <div class="hint">⚠ 本機はCZ・AT確率だと設定5が設定4よりやや重い。設定5は確率ではなく優遇項目群（優遇タブ）で見抜く機種。</div>
  </section>
  <section class="sec">
    <div class="sec-h">初当り・小役</div>
    <div class="cgrid">
      ${ctx.crow('cz.cz','CZ当選',`設1:1/238.4⇔設6:1/191.7${g&&ctx.S.cz.cz?` / 現在 ${rate(g,ctx.S.cz.cz)}`:''}`,0)}
      ${ctx.crow('atCount','AT当選',`設1:1/386.2⇔設6:1/269.6${g&&ctx.S.atCount?` / 現在 ${rate(g,ctx.S.atCount)}`:''}`,0)}
      ${ctx.crow('cz.atDirect','AT直撃',`設1:1/18091.8⇔設6:1/3415.7${g&&ctx.S.cz.atDirect?` / 現在 ${rate(g,ctx.S.cz.atDirect)}`:''}`,0)}
      ${ctx.crow('cz.end','確定CZ','THE END状態スタート・設1:1/20178⇔設6:1/7077',1)}
      ${rateRow(ctx.S,'cz.bellRate','共通ベル（斜め揃い）','実戦値 設5:1/47.6・設6:1/45.4')}
      ${rateRow(ctx.S,'cz.chanceBRate','強チャンス目B','設1:1/1057.0⇔設6:1/799.2')}
    </div>
    <style>
      .raterow input{flex:none;width:96px;font-family:var(--seg);font-size:18px;text-align:right;color:var(--gold);background:#0d0a12;border:1px solid var(--line);border-radius:8px;padding:7px 8px;min-height:38px}
      .raterow .unit{flex:none;font-size:11px;font-weight:700;color:var(--muted);margin-left:2px}
    </style>
    <div class="hint">CZを経由せずAT直撃した回数。AT天井到達と引き戻しによる当選は除きます。AT直撃はGGOモード詩乃の滞在中にのみ発生するとされています。設定1で約1/18000、設定6で約1/3400と5倍以上の差がありますが、1日ではほとんど発生しないため、引けた場合の材料として使ってください。</div>
    <div class="hint">帯の表示で見分けられます。確定CZはCZ突入時に「THE ENDモード」の帯が表示されるので見分けられます。出現率が低いため1/x表示は行わず、引けた場合の判別材料として扱ってください。</div>
    <div class="hint">ダイトモの確率の分母をそのまま入れます。共通ベルと強チャンス目Bは、ダイトモ（大都技研の公式アプリ）の遊技履歴に表示される確率の数値をそのまま入力してください。小役はAT中も成立するため、アプリが集計した確率をそのまま使うのが正確です。</div>
  </section>`;
  }
  function pageYuugu(ctx){
    const fail=ctx.S.atcz.fail, atEnd=ctx.S.atcz.atEnd;
    return `
  <section class="sec">
    <div class="sec-h">CZ失敗後</div>
    <div class="cgrid">
      ${ctx.crow('atcz.fail','CZ失敗','アイテム獲得率の分母',0)}
      ${ctx.crow('atcz.item','CZ失敗後のアイテム獲得','獲得率 設1:20.3%⇔設5:25.0%⇔設6:30.1%',1,n=>ratio(n,fail))}
      ${ctx.crow('cz.duel','曠野の決闘','CZ失敗時のフリーズ・設1:1/128⇔設6:1/64（2〜5は調査中）',1,n=>ratioRate(n,fail))}
      ${ctx.crow('atcz.deathgun','SC1・2戦目デス・ガン','設定5で選択率優遇（GGO死銃モード時は1戦目確定なので除外）',1)}
    </div>
  </section>
  <section class="sec">
    <div class="sec-h">AT終了後・継続セット<span class="sub">分母＝AT終了 ${atEnd}回</span></div>
    <div class="cgrid">
      ${ctx.crow('atcz.atEnd','AT終了','継続セット・引き戻しの分母',0)}
      ${SETS.map(c=>ctx.crow('atcz.'+c[0],c[1],c[2],c[3],n=>ratio(n,atEnd))).join('')}
      ${ctx.crow('atcz.return50','AT後50G以内の引き戻し','設定差あり。50G目ちょうどのレア役引き戻しは除外',1,n=>ratio(n,atEnd))}
    </div>
    <div class="hint">この2項目の記録は任意です。通常時スイカのシューティングチャージ当選（設1:40.2%⇔設6:55.1%）と強チェリーのCZ当選にも設定差あり。counting負荷が高いため本ツールでは任意。共有テキストへ手書き追記推奨。</div>
  </section>`;
  }
  function pageShisa(ctx){
    const scN=sum(ctx.S.screens), edN=sum(ctx.S.ed), ggoN=sum(ctx.S.icons), stageN=sum(ctx.S.stage);
    return `
  <section class="sec"><div class="sec-h">AT終了画面<span class="sub">計${scN}回</span></div>
    <div class="cgrid">${SCREENS.map(c=>ctx.crow('screens.'+c[0],c[1],c[2],c[3],n=>ctx.pct(n,scN))).join('')}</div>
    <div class="hint">キャラ誕生日前後のお祝い画面は設定示唆と無関係（カウント不要）。幼少期は設定5のほうが6より出やすい本機の特徴的示唆。</div></section>
  <section class="sec"><div class="sec-h">コパンダトロフィー</div>
    <div class="cgrid">${TROPHIES.map(c=>ctx.crow('coins.'+c[0],c[1],c[2],c[3])).join('')}</div></section>
  <section class="sec"><div class="sec-h">ED中のミニキャラ<span class="sub">計${edN}回</span></div>
    <div class="cgrid">${ED.map(c=>ctx.crow('ed.'+c[0],c[1],c[2],c[3],n=>ctx.pct(n,edN))).join('')}</div>
    <div class="hint">EDとマザーズ・ロザリオ中のレア役で出現。</div></section>
  <section class="sec"><div class="sec-h">GGOモード示唆<span class="sub">計${ggoN}回</span></div>
    <div class="cgrid">${GGO.map(c=>ctx.crow('icons.'+c[0],c[1],c[2],c[3],n=>ctx.pct(n,ggoN))).join('')}</div>
    <div class="hint">アイテムは青＜緑＜赤。緑＝いずれかのGGOモード滞在期待度約50%、赤＝該当モード濃厚。いずれかのGGOモード滞在で機械割100%超＋高設定ほど滞在率優遇（設1:約20%）。色は共有テキストに手書き補足推奨。</div></section>
  <section class="sec"><div class="sec-h">AT開始時のステージ<span class="sub">計${stageN}回</span></div>
    <div class="cgrid">${START_STAGE.map(c=>ctx.crow('stage.'+c[0],c[1],c[2],c[3],n=>ctx.pct(n,stageN))).join('')}</div>
    <div class="hint">AT初当り時の開始ステージを記録します。高確率スタート時は抽選対象外のため記録しないでください。60%/40%の偏りなので、回数が溜まるほど参考になります。</div></section>`;
  }
  function pageReference(){
    const {render,table,panel}=window.CheckerReference;
    const hints=rows=>table(['表示','示唆'],rows.map(([,name,note])=>[name,note]),true);
    const pct=(labels,rows)=>table(['設定',...labels],rows.map((row,i)=>[i+1,...row.map(n=>n.toFixed(1)+'%')]));
    const freq=(labels,rows)=>table(['設定',...labels],rows.map((row,i)=>[i+1,...row.map(n=>'1/'+n.toFixed(1))]));
    const odds=(labels,rows)=>table(['設定',...labels,'出玉率'],rows.map(([a,b,p],i)=>[i+1,'1/'+a.toFixed(1),'1/'+b.toFixed(1),p.toFixed(1)+'%']));
    const spec=panel('CZ・AT初当りと出玉率',odds(['CZ','AT'],[
      [238.4,386.2,97.6],[232.3,364.3,98.8],[232.7,368.1,100.2],[218.9,326.8,105.3],[225.2,340.6,110.4],[191.7,269.6,114.9]
    ])+'<p>50枚で約31G。純増はAT約3.6枚/G、上位AT約7.2枚/G。</p>',true)+
      panel('天井｜実ゲーム数と液晶ゲーム数',table(['区間','天井'],[
        ['AT間','実1200G＋αでAT'],['CZ間','実499G＋αまたは液晶最大800G＋αの早い方でCZ'],
        ['設定変更後・初回上位CZ失敗後','CZ天井は実256G＋α']
      ],true)+'<p>AT間のゲーム数はCZを挟んでも引き継ぎます。メニュー下部で確認。上位AT後のデス・ガンバトル失敗は短縮対象外です。</p>');
    const diff=panel('上位AT・対戦相手・天井短縮',pct(['絶剣','デス・ガン','350G短縮'],choiceRates)+
      '<p>絶剣は上位AT開始時。デス・ガンは前回ATでデス・ガンバトルに到達しなかった場合のSC第1・2戦の合算で、死銃モードは除きます。</p>'+
      '<p>350G短縮はAT終了時に液晶天井が350G以上の場合に抽選。350Gでの当選だけでは短縮成功と判別できません。</p>',true)+
      panel('アイテム獲得・セット継続',pct(['CZ失敗時のアイテム','AT終了時のセット継続'],[
        [20.3,6],[21.1,6.5],[21.9,6.6],[22.7,7.7],[25,11.3],[30.1,13.1]
      ])+'<p>AT開始時のセットストック抽選は全設定共通。2セット目への継続だけでは終了時の抽選に当たったかは分かりません。</p>')+
      panel('AT直撃・確定CZ',freq(['AT直撃','確定CZ'],[
        [18091.8,20177.5],[14160.5,17579.1],[14390.8,17586.3],[8498,13784.5],[4723.3,11459],[3415.7,7077.2]
      ])+'<p>直撃はGGOモード詩乃によるAT直撃の出現率です。AT天井・AT後の引き戻し・ウルティマチェリー・シューティングチャージ中のサークル7停止・ロングフリーズは除きます。確定CZは突入時からTHE ENDの場合のみ。途中昇格は除きます。</p>')+
      panel('小役確率・曠野の決闘',freq(['強チャンス目B'],[[1057],[993],[936.2],[885.6],[840.2],[799.2]])+
        '<p>共通ベル（斜め揃い）は設定6で約1/45（実戦値）。設定1〜5は出典では調査中です。</p><p>CZ失敗時の曠野の決闘は設定1で1/128、設定6で1/64。設定2〜5の数値は出典では調査中です。</p>');
    const signs=panel('AT終了画面',hints(SCREENS),true)+
      panel('コパンダトロフィー',hints(TROPHIES)+'<p>色と設定の対応は解析サイトの推測です。</p>')+
      panel('エンディング中のミニキャラ',hints(ED)+'<p>レア役成立時に右リール上部を確認。シノンと詩乃は別の示唆です。虹はシノン＆キリト、アスナ＆ユウキです。</p>')+
      panel('開始ステージ',hints(START_STAGE)+'<p>AT終了後50G以内の引き戻しを含み、高確スタートは除きます。</p>');
    const play=panel('液晶G数別のチャンスと天井',table(['液晶','通常A','通常B','通常C','通常D','天国'],[
      [50,'△','△','△','△','○'],[100,'○','○','◎','◎','★'],[250,'○','△','○','○','－'],
      [350,'△','◎','◎','★','－'],[500,'○','△','○','－','－'],[650,'△','○','★','－','－'],[800,'★','★','－','－','－']
    ])+'<p>期待度は△＜○＜◎。★は天井（＋α）。CZ・AT後に昇格抽選があり、天国まで転落しません。</p>',true)+
      panel('履歴画面｜右上のキャラ',table(['キャラ','モード示唆'],[
        ['シノン／キリト','通常C以上の期待度約50%'],['菊岡','高モードに期待'],['女子4人','高モードに強く期待'],
        ['ナツキ','通常B以上濃厚'],['ゼクシード','通常C以上濃厚'],['ダイン','通常D以上濃厚'],['ペイルライダー','天国に期待'],
        ['闇風','キリトに期待'],['銃士X','キリト濃厚'],['司会者','モードアップ濃厚'],['シュピーゲル＆シノン','死銃に期待'],['デス・ガン','死銃濃厚']
      ],true))+
      panel('GGOモード｜アイテムと恩恵',table(['アイテム','対応モードと恩恵'],[
        ['光剣','キリト：液晶CZ天井が500G以内'],['アミュスフィア','詩乃：CZがAT直撃に変化'],['ヘカートⅡ','シノン：AT中は常にSC高確'],
        ['黒星','死銃：初戦がデス・ガン'],['バギー','全モード対応']
      ],true)+'<p>緑はGGOモード期待度約50%、赤は対応モード濃厚。</p>')+
      panel('アイキャッチ・ランプ・前兆',table(['演出','示唆'],[
        ['赤アイキャッチ','100G以内のCZ濃厚'],['CZ・AT終了時にPUSHで紫点灯','モードアップ濃厚'],
        ['リプレイ時の弱フラッシュ','SC第1・2戦のデス・ガン期待度約12.5%'],
        ['リプレイ時の強フラッシュ／総督府でVS銃士X失敗','死銃モード濃厚']
      ],true))+
      panel('AT後50G｜引き戻し','<p>AT後50Gは下パネルが点滅。残りG数は右のスコープで確認できます。50G目のレア役は引き戻し濃厚です。</p>');
    return render([spec,diff,signs,play],'<a href="https://chonborista.com/slot/daito-slot/256112/" target="_blank" rel="noopener">ちょんぼりすた様の解析ページ（12/22確認）</a>');
  }
  function tplText(ctx){
    const S=ctx.S, czN=S.cz.cz, atN=S.atCount, fail=S.atcz.fail, atEnd=S.atcz.atEnd;
    let t=`設定判別メモ｜L SAO2\n通常 ${S.games||0}G / CZ${czN}回 / AT${atN}回\n_______\n\n■GGOモード示唆\n`;
    GGO.forEach(c=>{t+=`${c[1]}▶︎ ${S.icons[c[0]]}回\n`;});
    t+='\n■AT継続セット数\n';
    SETS.forEach(c=>{t+=`${c[1]}▶︎ ${pctText(S.atcz[c[0]],atEnd)}\n`;});
    t+='\n■AT終了画面\n';
    const scN=sum(S.screens);
    SCREENS.forEach(c=>{t+=`${c[1]}▶︎ ${pctText(S.screens[c[0]],scN)}\n`;});
    t+='\n■コパンダトロフィー\n';
    TROPHIES.forEach(c=>{t+=`${c[1]}▶︎ ${S.coins[c[0]]}回\n`;});
    t+='\n■EDミニキャラ\n';
    const edN=sum(S.ed);
    ED.forEach(c=>{t+=`${c[1]}▶︎ ${pctText(S.ed[c[0]],edN)}\n`;});
    t+='\n■AT開始時のステージ\n';
    const stN=sum(S.stage);
    START_STAGE.forEach(c=>{t+=`${c[1]}▶︎ ${pctText(S.stage[c[0]],stN)}\n`;});
    t+=`\n■優遇項目\nAT直撃▶︎ ${rateCount(S.games,S.cz.atDirect)}\n確定CZ▶︎ ${S.cz.end}回\nCZ失敗→アイテム▶︎ ${ratio(S.atcz.item,fail)}\n曠野の決闘▶︎ ${ratioRate(S.cz.duel,fail)}\nSC1・2戦目デスガン▶︎ ${S.atcz.deathgun}回\nAT引き戻し▶︎ ${ratio(S.atcz.return50,atEnd)}\n`;
    // ダイトモ入力の2項目は未入力なら行ごと省略する
    if(appRate(S,'bellRate')>0)t+=`共通ベル▶︎ ${appRateText(S,'bellRate')}\n`;
    if(appRate(S,'chanceBRate')>0)t+=`強チャンス目B▶︎ ${appRateText(S,'chanceBRate')}\n`;
    t+=newText(S);
    t+=`\nby slot-tools.jp\n${ctx.nanaCreditText('text')?ctx.nanaCreditText('text')+'\n':''}解析出典:ちょんぼりすた様`;
    return t;
  }

  function tplTextCompact(ctx){
    const S=ctx.S, czN=S.cz.cz, atN=S.atCount, fail=S.atcz.fail, atEnd=S.atcz.atEnd;
    const sec=(title,lines)=>lines.length?`\n■${title}\n${lines.join('\n')}\n`:'';
    let t=`設定判別メモ｜L SAO2\n通常 ${S.games||0}G / CZ${czN}回 / AT${atN}回\n_______\n`;
    t+=sec('GGOモード示唆',GGO.filter(c=>S.icons[c[0]]>0).map(c=>`${c[1]}▶︎ ${S.icons[c[0]]}回`));
    t+=sec('AT継続セット数',atEnd>0?SETS.filter(c=>S.atcz[c[0]]>0).map(c=>`${c[1]}▶︎ ${pctText(S.atcz[c[0]],atEnd)}`):[]);
    const scN=sum(S.screens);
    t+=sec('AT終了画面',scN>0?SCREENS.filter(c=>S.screens[c[0]]>0).map(c=>`${c[1]}▶︎ ${pctText(S.screens[c[0]],scN)}`):[]);
    t+=sec('コパンダトロフィー',TROPHIES.filter(c=>S.coins[c[0]]>0).map(c=>`${c[1]}▶︎ ${S.coins[c[0]]}回`));
    const edN=sum(S.ed);
    t+=sec('EDミニキャラ',edN>0?ED.filter(c=>S.ed[c[0]]>0).map(c=>`${c[1]}▶︎ ${pctText(S.ed[c[0]],edN)}`):[]);
    const stN=sum(S.stage);
    t+=sec('AT開始時のステージ',stN>0?START_STAGE.filter(c=>S.stage[c[0]]>0).map(c=>`${c[1]}▶︎ ${pctText(S.stage[c[0]],stN)}`):[]);
    const yuugu=[];
    if(S.cz.atDirect>0)yuugu.push(`AT直撃▶︎ ${rateCount(S.games,S.cz.atDirect)}`);
    if(S.cz.end>0)yuugu.push(`確定CZ▶︎ ${S.cz.end}回`);
    if(fail>0)yuugu.push(`CZ失敗→アイテム▶︎ ${ratio(S.atcz.item,fail)}`);
    if(fail>0)yuugu.push(`曠野の決闘▶︎ ${ratioRate(S.cz.duel,fail)}`);
    if(S.atcz.deathgun>0)yuugu.push(`SC1・2戦目デスガン▶︎ ${S.atcz.deathgun}回`);
    if(atEnd>0)yuugu.push(`AT引き戻し▶︎ ${ratio(S.atcz.return50,atEnd)}`);
    if(appRate(S,'bellRate')>0)yuugu.push(`共通ベル▶︎ ${appRateText(S,'bellRate')}`);
    if(appRate(S,'chanceBRate')>0)yuugu.push(`強チャンス目B▶︎ ${appRateText(S,'chanceBRate')}`);
    t+=sec('優遇項目',yuugu);
    t+=newText(S);
    t+=`\nby slot-tools.jp\n${ctx.nanaCreditText('text')?ctx.nanaCreditText('text')+'\n':''}解析出典:ちょんぼりすた様`;
    return t;
  }

  window.CheckerConfigs.sao2={
    // 実戦中のUI（タブごとのスクロール位置・説明の折りたたみ・データリセット・
    // 44pxのタップ領域・入力欄のラベル）。2026-09-24 に全機種へ展開。
    uiV2:true,
    nanaCollab:true,
    storageKey:'sao2-checker-v1',
    defaults:DEF,
    mergeKeys:['extra','zones','cz','atcz','screens','ed','icons','coins','stage'],
    sourceUrl:'https://chonborista.com/slot/daito-slot/256112/',
    normalizeState:(out)=>{
      out.cz=Object.assign({},DEF.cz,out.cz||{});
      // ダイトモ入力は確率の分母。空欄・非数・0以下は 0（＝未入力）に倒す。
      ['bellRate','chanceBRate'].forEach(k=>{
        const v=Number(String(out.cz[k]??'').trim());
        out.cz[k]=Number.isFinite(v)&&v>0?v:0;
      });
      // 旧方式の回数は state に残すだけ（表示・カード・テンプレからは除外済み）。
      ['cz','atDirect','end','duel','bell','chanceB'].forEach(k=>{out.cz[k]=Math.max(0,Number(out.cz[k])||0);});
      out.schemaVersion=Math.max(2,Number(out.schemaVersion)||0);
      for(const [id] of choices){
        const n=Number(out.extra[id]);
        out.extra[id]=Number.isSafeInteger(n)&&n>=0?n:0;
      }
      return out;
    },
    share:{
      title:'L SAO2 設定判別メモ',
      hashtags:'#SAO2 #設定判別'
    },
    pages:(ctx,pageCard)=>[
      ()=>pageHatsu(ctx),
      ()=>newSection(ctx)+pageYuugu(ctx),
      ()=>pageShisa(ctx),
      ()=>pageReference(),
      pageCard
    ],
    template:tplText,
    compactTemplate:tplTextCompact,
    card:{
      title:'L SAO2',
      gameLabel:'通常',
      footerTags:'#SAO2 #設定判別',
      downloadName:'sao2_check.png',
      detailDownloadName:'sao2_check_detail.png',
      detail:detail,
      blocks:ctx=>{
        const S=ctx.S,g=S.games;
        return [
          ['CZ確率',rate(g,S.cz.cz)],
          ['AT確率',rate(g,S.atCount)],
          ['確定CZ',S.cz.end+'回'],
          ['SCデスガン',S.atcz.deathgun+'回']
        ];
      },
      chart:ctx=>({
        title:'AT継続セット数分布',
        x:165,
        step:180,
        width:78,
        items:SETS.map(s=>({label:s[4],value:ctx.S.atcz[s[0]]}))
      }),
      bottom:ctx=>{
        const S=ctx.S;
        const strongItems=[
          {tier:6,order:1,label:'虹コパンダ',value:S.coins.rainbow},
          {tier:6,order:2,label:'パジャマ',value:S.screens.pajamas},
          {tier:6,order:3,label:'ED虹',value:S.ed.edRainbow},
          {tier:5,order:1,label:'イナズマコパンダ',value:S.coins.thunder},
          {tier:4,order:1,label:'金コパンダ',value:S.coins.gold},
          {tier:4,order:2,label:'水着',value:S.screens.swimsuit},
          {tier:4,order:3,label:'ED詩乃・ユイ',value:S.ed.shinoYui},
          {tier:3,order:1,label:'銀コパンダ',value:S.coins.silver},
          {tier:3,order:2,label:'お風呂',value:S.screens.bath},
          {tier:2,order:1,label:'銅コパンダ',value:S.coins.bronze},
          {tier:2,order:2,label:'Yシャツ',value:S.screens.shirt}
        ];
        const strong=strongItems.reduce((a,b)=>a+b.value,0);
        const best=strongItems.filter(v=>v.value>0).sort((a,b)=>b.tier-a.tier||a.order-b.order)[0];
        const fail=S.atcz.fail, atEnd=S.atcz.atEnd;
        const over2=S.atcz.set2+S.atcz.set3+S.atcz.set4;
        const ggo=sum(S.icons);
        return {
          title:'サマリー',
          startY:760,
          rowGap:44,
          fontSize:24,
          columns:[
            {x:70,items:[
              {text:best?`確定演出 ${best.label} ×${best.value}`:'確定演出 なし',value:best?best.value:0,active:!!best},
              {text:`確定CZ ×${S.cz.end}`,value:S.cz.end},
              {text:`CZ失敗→アイテム ${ratio(S.atcz.item,fail)}`,value:S.atcz.item,active:fail>0&&S.atcz.item>0},
              {text:`2セット以上 ${ratio(over2,atEnd)}`,value:over2,active:atEnd>0&&over2>0},
              {text:`GGO示唆 計${ggo}`,value:ggo}
            ]},
            {x:560,items:[
              {text:`確定演出 計${strong}回`,value:strong},
              {text:`SC1・2戦デスガン ×${S.atcz.deathgun}`,value:S.atcz.deathgun},
              {text:`引き戻し ${ratio(S.atcz.return50,atEnd)}`,value:S.atcz.return50,active:atEnd>0&&S.atcz.return50>0},
              {text:shown('終了画面',[['幼',S.screens.childhood],['祭',S.screens.festival],['木',S.screens.sunlight]]),value:S.screens.childhood+S.screens.festival+S.screens.sunlight},
              {text:`共通ベル ${appRateText(S,'bellRate')||'—'}`,value:appRate(S,'bellRate')>0?1:0}
            ]}
          ]
        };
      }
    }
  };
})();


// バジリスクⅣと同様、開閉は画面内だけで保持する。
(function(config){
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
})(window.CheckerConfigs.sao2);
