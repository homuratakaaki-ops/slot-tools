// 出典: ちょんぼりすた様 https://chonborista.com/slot/kyoraku-slot/267264/
// 2026-11-18 参照表確認（第三者解析）。追加参照表: docs/specs/reference-20261118.md（既存仕様も維持）
// 初当り系カウント・示唆記録・参照表（推測タブなし）。
(function(){
  'use strict';
  window.CheckerConfigs=window.CheckerConfigs||{};
  const SETTINGS=[1,2,3,4,5,6];
  const TITLE="Lソードアート・オンライン オルタナティブ ガンゲイル・オンライン";
  // [path の末尾, 行名, 設定別の分母, 目安, カード用の短名]
  const COUNTS=[
    ["bonus","通常ボーナス初当り",{1:192.0,2:189.2,3:180.9,4:168.6,5:155.4,6:153.9},"設1:1/192.0⇔設6:1/153.9","通常ボーナス"],
    ["sj","SJ初当り",{1:521.7,2:510.4,3:486.6,4:445.3,5:405.0,6:392.6},"設1:1/521.7⇔設6:1/392.6","SJ初当り"]
  ];
  const PAYOUT={1:97.9,2:98.8,3:100.9,4:104.2,5:109.7,6:114.5};
  const HINTS={
    games:'当選するたびに、その当選までのG数（ホールのデータカウンターの当選G、または台メニューのAT間G）を入力して追加します。合計が設定推定の分母になります。今まわしている未当選区間のG数は分母に含めません。',
    counts:"SJ中の報酬ボーナスは通常初当りに数えない。"
  };
  function rateBox(title, labels, data){
    return '<details class="hint"><summary>'+title+'（%）</summary><table style="width:100%;text-align:center;font-size:13px"><thead><tr><th>設定</th>'+
      labels.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+
      data.map((row,i)=>'<tr><th>'+(i+1)+'</th>'+row.map(v=>'<td>'+(v==null?'－':v.toFixed(1))+'</td>').join('')+'</tr>').join('')+'</tbody></table></details>';
  }
  const GROUPS={
    cardTeam:[
      ['z','白 ZEMAL','奇数示唆（弱）',0],['n','白 Narrow','奇数示唆（弱）',0],
      ['m','白 MMTM','奇数示唆（強）',0],['s1','白 SHINC（SJ1）','奇数示唆（強）',0],
      ['w','青 WNBR・RGB','偶数示唆（弱）',0],['k','青 結託チーム','偶数示唆（弱）',0],
      ['h','青 KKHC','偶数示唆（強）',0],['s2','青 SHINC（SJ2）','偶数示唆（強）',0],
      ['l','赤 LPFM','高設定示唆（弱）',0],['r','赤 REAL','高設定示唆（強）',0],
      ['o','OTHERS','調査中',0],['sp','Special','調査中',0],
      ['gold','金 Excellent','設定6濃厚（4種類共通）',6]
    ],
    complete:[
      ['z','ZEMAL','Narrowも揃うと設定1否定',0],['n','Narrow','ZEMALも揃うと設定1否定',0],
      ['m','MMTM','SHINC（SJ1）も揃うと設定1・3否定',0],['s1','SHINC（SJ1）','MMTMも揃うと設定1・3否定',0],
      ['w','WNBR・RGB','結託チームも揃うと設定1否定',0],['k','結託チーム','WNBR・RGBも揃うと設定1否定',0],
      ['h','KKHC','SHINC（SJ2）も揃うと設定2・4否定',0],['s2','SHINC（SJ2）','KKHCも揃うと設定2・4否定',0]
    ],
    renStart:[
      ['base','レン','基本',0],['vs','レン VS ピトフーイ','高設定示唆',0],
      ['karen','香蓮＆レン','設定4以上濃厚',4],['fuka','レン＆フカ次郎','設定5以上濃厚',5],['elsa','神崎エルザ','設定6濃厚',6]
    ],
    bonusCard:[
      ["zemalHuey","ZEMAL_ヒューイ","奇数示唆（弱）",0],
      ["ketakuB","結託チーム_B","偶数示唆（弱）",0],
      ["ren","レン","調査中",0]
    ]
  };
  const TITLES={cardTeam:'ボーナス終了カード',complete:'チームコンプリート',renStart:'イカれたレン｜セット開始',bonusCard:'旧カード記録'};
  const DETAIL_TITLES=TITLES;
  const SUGGEST_HINTS={
    cardTeam:'1枚につき該当する行を1回。メニューのコレクションでチームを確認できます。',
    complete:'同じチームの異なる3種類が揃ったら、そのチームを1回だけ記録。重複カードは除きます。',
    renStart:rateBox('開始画面の選択率',['レン','VS','香蓮','フカ','エルザ'],[
      ...Array(3).fill([99.7,0.3,null,null,null]),[95.8,2.4,1.8,null,null],[94.5,2.4,1.6,1.5,null],[94.5,2.4,1.6,1,0.5]]),
    bonusCard:'旧版の記録と訂正用です。新しいカード集計には入りません。'
  };
  const PERCENT_GROUPS=['cardTeam','renStart','bonusCard'];
  function completed(s){
    return [['z','n','3・5・6（中）','1否定、3・5・6（中）'],['m','s1','3・5・6（強）','1・3否定、5・6（強）'],
      ['w','k','2・4・6（中）','1否定、4・6（中）'],['h','s2','2・4・6（強）','2・4否定、6（強）']]
      .filter(([a,b])=>s[a]||s[b]).map(([a,b,one,both])=>GROUPS.complete.find(c=>c[0]===a)[1]+'組：設定'+(s[a]&&s[b]?both:one)+'に期待');
  }
  const DEF={schemaVersion:2,gameLog:[],games:0,counts:Object.fromEntries(COUNTS.map(c=>[c[0],0])),...Object.fromEntries(Object.entries(GROUPS).map(([key,arr])=>[key,Object.fromEntries(arr.map(c=>[c[0],0]))])),img:null,iconChoice:null};
  function n(obj,key){return Number((obj||{})[key])||0;}
  // 分母＝当選ごとのG数の合計（§9-105）。今まわしている未当選区間は含めない。
  function gameLog(S){return Array.isArray(S.gameLog)?S.gameLog:[];}
  function freeGames(S){return gameLog(S).reduce((a,v)=>a+(Number(v)||0),0);}
  function freeText(S){return freeGames(S)+'G';}
  function logText(S){return freeText(S)+'（'+gameLog(S).length+'件）';}
  function oneIn(count,den){return den>0&&count>0?'1/'+(den/count).toFixed(1):'—';}
  function row(text,value,active,color){return {text,value,active:active===undefined?value>0:active,color};}
  function groupTotal(S,key){return GROUPS[key].reduce((sum,c)=>sum+n(S[key],c[0]),0);}
  function section(title,lines){return lines.length?'\n■'+title+'\n'+lines.join('\n')+'\n':'';}
  function pageSuggest(ctx){
    return pageStyle()+Object.entries(GROUPS).map(([key,arr])=>{
      const total=groupTotal(ctx.S,key);
      if(key==='bonusCard'&&!total)return '';
      const info=key==='complete'?completed(ctx.S.complete).join('<br>'):'';
      const rows=items=>'<div class="cgrid">'+items.map(c=>ctx.crow(key+'.'+c[0],c[1],c[2],c[3]>0,PERCENT_GROUPS.includes(key)?v=>ctx.pct(v,total):undefined)).join('')+'</div>';
      return '<section class="sec"><div class="sec-h">'+TITLES[key]+'<span class="sub">計'+total+'回</span></div>'+(key==='ending'?'<div class="sec-h">1体</div>'+rows(arr.slice(0,6))+'<div class="sec-h">2体以上</div>'+rows(arr.slice(6)):rows(arr))+'<div class="hint">'+info+(info?'<br>':'')+SUGGEST_HINTS[key]+'</div></section>';
    }).join('');
  }
  function pageStyle(){
    return `<style>
      .jump-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px}.jump-grid a{display:flex;align-items:center;justify-content:center;min-height:36px;border-radius:9px;border:1px solid var(--line);background:var(--panel2);color:var(--cyan);font-size:11px;font-weight:800;text-decoration:none;text-align:center;padding:6px}
      .ref-table{width:100%;border-collapse:collapse;font-size:11px;background:var(--panel);border:1px solid var(--line);border-radius:10px;overflow:hidden}.ref-table td{border-bottom:1px solid var(--line);padding:8px 10px;vertical-align:top}.ref-table tr:last-child td{border-bottom:0}.ref-table td:first-child{width:42%;color:var(--txt);font-weight:700}.ref-table td:last-child{color:var(--muted);line-height:1.45}
      .glog-btn{flex:none;min-height:44px;padding:0 14px;border-radius:9px;border:1px solid var(--line);background:var(--panel2);color:var(--cyan);font-family:var(--body);font-size:12px;font-weight:800}.glog-btn:disabled{opacity:.4}
      .glog-row{display:flex;align-items:center;gap:8px;margin-top:6px}.glog-last{flex:1;font-size:11px;color:var(--muted)}
    </style>`;
  }
  function pageCounts(ctx){
    const S=ctx.S,g=freeGames(S),log=gameLog(S);
    return pageStyle()+`<section class="sec">
      <div class="sec-h">当選ごとのG<span class="sub">累計通常G <b style="color:#6fd8ff" data-glog-sum>${g}G</b> ／ <span data-glog-count>${log.length}</span>件</span></div>
      <div class="inrow"><label>当選時のG数</label><input type="number" inputmode="numeric" id="gameLogIn" value="" placeholder="0"><button type="button" class="glog-btn" data-action="addGameLog" data-label="当選G追加">追加</button></div>
      <div class="glog-row"><span class="glog-last">${log.length?'最後に追加：'+log[log.length-1]+'G':'まだ登録がありません'}</span><button type="button" class="glog-btn" data-action="popGameLog" data-label="当選G取消" ${log.length?'':'disabled'}>最後の1件を取り消す</button></div>
      <div class="hint">${HINTS.games}</div>
    </section><section class="sec"><div class="sec-h">カウント系</div><div class="cgrid">${COUNTS.map(c=>ctx.crow('counts.'+c[0],c[1],c[3],0,v=>oneIn(v,g))).join('')}</div><div class="hint">${HINTS.counts}</div></section>`;
  }
  function pageReference(){
    const {render,table,panel}=window.CheckerReference;
    const hints=rows=>table(['表示','示唆'],rows.map(([,name,note])=>[name,note]),true);
    const pct=(labels,rows)=>table(['設定',...labels],rows.map((row,i)=>[i+1,...row.map(n=>n.toFixed(1)+'%')]));
    const spec=panel('ボーナス・SJ初当りと出玉率',table(['設定','ボーナス','SJ','出玉率'],
      SETTINGS.map(s=>[s,...COUNTS.map(c=>'1/'+c[2][s].toFixed(1)),PAYOUT[s].toFixed(1)+'%']))+
      '<p>50枚で約31G。BIG・REGは純増約3.4枚/G、エピソードボーナスは約7.1枚/G。</p>',true)+
      panel('天井・設定変更',table(['条件','到達時の恩恵'],[
        ['通常時','最大975G＋αでボーナス'],['設定変更後','300G＋αでボーナス'],
        ['SJ非当選が6回','7回目のボーナスでSJ以上'],['設定変更後・SJ駆け抜け後','2回スルー後、3回目のボーナスでSJ以上']
      ],true)+'<p>駆け抜けは引き戻しを含むSJ中に一度もボーナスに当選しなかった場合です。電源の入れ直しでは両天井を引き継ぎます。</p>');
    const diff=panel('天国選択率・報酬レベル',pct(['天国','初期Lv4','Lv5〜昇格'],[
      [21.9,2.3,40.2],[23,2.7,42.2],[24.6,3.1,43],[28.1,5.9,44.5],[31.3,8.6,46.4],[31.6,9.8,50]
    ])+'<p>天国は初回の有利区間移行時、通常時のボーナス終了時、SJ終了時に抽選。初期Lv4は設定変更時のみです。</p>'+
      '<p>昇格率はLv5以上でバレットチェリー・バレットスイカが成立したとき。通常時・本前兆・ボーナス準備中が対象で、ボーナス当選ゲームは除きます。Lv5到達までは全設定50%です。</p>',true)+
      panel('グレネードジャッジ｜獲得報酬の内訳',pct(['ボーナス','イエスマム','左の合算'],[
        [14.8,5.1,19.9],[15.2,5.5,20.7],[15.6,5.9,21.5],[19.9,7.8,27.7],[23.4,9.4,32.8],[25,9.8,34.8]
      ])+'<p>分母は報酬を獲得した回数です。報酬なしのジャッジは除きます。</p>');
    const specialReturn=panel('特殊引き戻しゾーン移行率（ST終了時）',pct(['移行率'],[[2.0],[2.3],[2.7],[3.1],[4.3],[5.1]])+
      '<p>ST終了時に特殊引き戻しゾーンへ移行する割合です。移行しているとCZ「イエスマム」成功濃厚!?。通常の引き戻しCZ成功もあるため、CZ成功回数だけで移行率は分かりません。</p><p><a href="https://www.kyoraku.co.jp/dev-letter/articles/g3i16hujm8xynrisz6s2" target="_blank" rel="noopener">KYORAKU開発便り Q&amp;A No.14（1/1）</a></p>');
    const signs=panel('玉ちゃんトロフィー',table(['表示','設定示唆'],[
      ['銅','設定2以上濃厚'],['銀','設定3以上濃厚'],['金','設定4以上濃厚'],['ゼブラ柄','設定5以上濃厚'],['虹','設定6濃厚']
    ],true),true)+
      panel('ボーナス終了カード｜1枚ごとの示唆',hints(GROUPS.cardTeam)+'<p>メニューのコレクションでチームを確認できます。白・青のコンプリートは別の表で確認してください。</p>')+
      panel('チームコンプリート｜白・青','<p>同じチームの異なる3種類でコンプリート。重複は除き、完成したチームごとに1回記録します。</p>'+
        table(['組み合わせ','片方が完成','両方が完成'],[
          ['白 ZEMAL／Narrow','設定3・5・6に期待（中）','設定1否定。3・5・6に期待（中）'],
          ['白 MMTM／SHINC（SJ1）','設定3・5・6に期待（強）','設定1・3否定。5・6に期待（強）'],
          ['青 WNBR・RGB／結託チーム','設定2・4・6に期待（中）','設定1否定。4・6に期待（中）'],
          ['青 KKHC／SHINC（SJ2）','設定2・4・6に期待（強）','設定2・4否定。6に期待（強）']
        ]))+
      panel('イカれたレン｜セット開始画面',hints(GROUPS.renStart)+'<p>設定別の選択率は「示唆」の同じ項目で確認できます。</p>');
    const play=panel('SJ・上位ST後｜引き戻し','<p>雪原に固定され、液晶の帯は50G目に消えます。特殊引き戻しゾーンで50G間CZ非当選なら、50G経過時にCZに当選し、前兆を経て告知されます。50Gを過ぎても前兆が発生している場合の確認目安は最大59G（メーカー1/1公表）。イエスマム成功で直前のSTに復帰します。</p>',true)+
      panel('モード別｜無限ボーナス超高確の開始',table(['モード','開始G数'],[
        ['通常A・チャンスC','951G'],['通常B','801G'],['チャンスA','701G'],['チャンスB','501G'],['天国','101G']
      ],true)+'<p>ここから次回ボーナスまで超高確が続きます。表の数字は当選告知のゲーム数とは異なります。</p>')+
      panel('ボーナス・SJ終了画面',table(['画面','次回モード'],[
        ['レンA／レンB','ボーナス後／SJ後の基本'],['レンC','通常B以上に期待'],['レン＆フカ次郎','天国期待度50%'],['シルエット','チャンスA以上濃厚'],['目を閉じたレン','天国濃厚']
      ],true)+'<p>通常時のボーナスは報酬未獲得時のみ対象です。</p>')+
      panel('雪原・流星への移行',table(['場面','モード示唆'],[
        ['0〜50Gで契機なしに雪原へ','引き戻し区間を除き天国濃厚'],['50Gで雪原に移行せず','チャンス系に期待'],
        ['50・150Gの煽りから約10G後に雪原へ','通常B・チャンスB・天国のいずれか濃厚'],
        ['100Gで雪原に移行せず','通常BかチャンスB濃厚'],['100G〜・150G〜で流星へ','天国濃厚'],['200Gで雪原へ','チャンス系に期待']
      ],true)+'<p>煽り中にレア役が重なると、ステージが移行しない場合があります。</p><p>高確・超高確でも、雪原・流星に移行しないことがあります。200GはチャンスA・Cで特に移行しにくく、移行しても落ちやすいゾーンです。移行しなかっただけで高確を否定しないでください。割合は公表されていません。</p>')+
      panel('末尾70G｜サテライトスキャン端末','<p>70G・170G・270G…でリール左を確認。前兆中は終了後に表示されます。</p>'+
        table(['武器','示唆'],[['白 ハンドガン','基本'],['青 ライフル','通常B以上に期待'],['青 サブマシンガン','200G以内の超高確に期待'],
        ['緑 グレネードランチャー','チャンスA以上に期待'],['緑 スナイパーライフル','通常B以上濃厚'],['緑 ピーちゃん','チャンスA以上濃厚'],
        ['緑 ナイフ','200G以内に超高確以上濃厚'],['赤 ピーちゃん／ムラマサF9','天国濃厚']],true))+
      panel('端末メッセージ｜報酬レベル',table(['表示の目印','示唆'],[
        ['本日武器入荷','基本'],['在庫切れもうすぐ','Lv3以上に期待'],['在庫切れ近い','Lv3以上濃厚'],['SJ締め切り間近','Lv4以上濃厚'],['本日SJ開催','Lv5以上濃厚。エピソードボーナスにも期待']
      ],true)+'<p>エピソードブレイクはマガジンMAXごとにエピソードボーナス約0.8%、SAO失敗者約3.2%です。</p>');
    const stacks=panel('積み上がり演出｜設定別ではなく報酬レベル別',
      table(['演出','Lv1・2','Lv3・4','Lv5以上'],[
        ['イカジャム','1/6532.9','1/1683.3','1/1040.5'],
        ['積み上がり（タル・雪だるま・クッキー）','1/6798.8','1/1729.3','1/1229.5'],
        ['会話「積みあがってる？」','1/599.9','1/334.7','1/359.8'],
        ['会話「積みあがってる！」','出現なし','1/1785.1','1/1199.2'],
        ['合算','1/508.4','1/211.9','1/185.4']
      ].map(r=>r.map((v,i)=>i?'<span style="white-space:nowrap">'+v+'</span>':v)))+'<p>タル・雪だるま・会話「？」はLv3以上に期待、クッキー・会話「！」はLv3以上濃厚。イカジャム大はLv5以上濃厚、小は基本です。</p>');
    const quick=panel('速バレット｜報酬レベルのランプ',
      table(['点灯の向き','報酬Lvの示唆'],[
        ['左から','基本'],['右から','Lv3以上濃厚!?'],['中央から','Lv5以上濃厚!?'],
        ['全点灯（2回目以降）','Lv3以上濃厚!?＋Lv5以上に大きく期待']
      ],true)+'<p>通常時の速バレットをカスタムで有効にしたときの示唆です。左以外は本前兆濃厚!?。前兆中の再発生はフェイクから本前兆に変わったとき、または本前兆中のレア役の一部。本前兆中のレア役で再発生した後は、その前兆ではもう鳴りません。両方で最大3回、2回鳴ってもBIGへの書き換えとは限りません。設定そのものを示す演出ではありません。</p><p><a href="https://www.kyoraku.co.jp/dev-letter/articles/teb5u9eqw11vogalogyk" target="_blank" rel="noopener">KYORAKU開発便り Q&amp;A No.13（12/29）</a></p>');
    return render([spec,diff+specialReturn,signs,play+stacks+quick],'<a href="https://chonborista.com/slot/kyoraku-slot/267264/" target="_blank" rel="noopener">ちょんぼりすた様の解析ページ（12/22確認）</a>');
  }
  function tplText(ctx){
    const S=ctx.S,g=freeGames(S);
    const lines=COUNTS.filter(c=>n(S.counts,c[0])>0).map(c=>`${c[1]}▶${n(S.counts,c[0])}回（${oneIn(n(S.counts,c[0]),g)}）`);
    let t=`設定判別メモ｜${TITLE}\n累計通常G ${logText(S)}\n_______\n`+section('カウント系',lines);
    Object.entries(GROUPS).forEach(([key,arr])=>{
      const total=groupTotal(S,key);
      t+=section(TITLES[key],arr.filter(c=>n(S[key],c[0])>0).map(c=>`${c[1]}▶${n(S[key],c[0])}回${PERCENT_GROUPS.includes(key)?' ('+(100*n(S[key],c[0])/total).toFixed(0)+'%)':''}`));
    });
    t+=section('コンプリート示唆',completed(S.complete));
    return t+'\nby slot-tools.jp\n解析出典:ちょんぼりすた様';
  }
  function detail(ctx){
    const S=ctx.S,g=freeGames(S);
    return [{title:'カウント系',items:COUNTS.map(c=>({label:c[1],value:n(S.counts,c[0]),hot:false,text:c[1]+' ×'+n(S.counts,c[0])+' '+oneIn(n(S.counts,c[0]),g),show:n(S.counts,c[0])>0}))},
      ...Object.entries(GROUPS).map(([key,arr])=>({title:DETAIL_TITLES[key],percent:PERCENT_GROUPS.includes(key),denominator:PERCENT_GROUPS.includes(key)?groupTotal(S,key):undefined,items:arr.map(c=>({label:c[1],value:n(S[key],c[0]),hot:c[3]>0}))}))];
  }
  function normalizeState(out){
    const integer=v=>Number.isFinite(Number(v))?Math.max(0,Math.floor(Number(v))):0;
    out.schemaVersion=Math.max(2,integer(out.schemaVersion));
    out.games=integer(out.games);
    out.gameLog=Array.isArray(out.gameLog)?out.gameLog.map(integer).filter(v=>v>0):[];
    ['counts',...Object.keys(GROUPS)].forEach(key=>{
      // §9-108-4：知っている項目は検証（非負整数）、知らない項目は捨てずに保持。新しい項目は0で足す（保存キーは ggo-checker-v1 のまま）。
      out[key]=Object.assign({},DEF[key],out[key]||{});
      Object.keys(DEF[key]).forEach(k=>{out[key][k]=integer(out[key][k]);});
    });
    if(out.img===undefined)out.img=DEF.img;
    if(out.iconChoice===undefined)out.iconChoice=DEF.iconChoice;
    return out;
  }
  // 当選G数の追加・最後の1件の取消。入力欄は data-number-key を付けない（blur で再描画されて押下が消えないように）。
  function addGameLog(ctx){
    const el=document.getElementById('gameLogIn');
    const v=Math.floor(Number(el&&el.value));
    if(!(v>0))return false;
    ctx.S.gameLog=gameLog(ctx.S).concat([v]);
    return '当選G '+v+'G を追加';
  }
  function popGameLog(ctx){
    const log=gameLog(ctx.S);
    if(!log.length)return false;
    ctx.S.gameLog=log.slice(0,-1);
    return '当選G '+log[log.length-1]+'G を取り消し';
  }
  window.CheckerConfigs.ggo={
    uiV2:true,nanaCollab:false,storageKey:"ggo-checker-v1",defaults:DEF,
    mergeKeys:['counts',...Object.keys(GROUPS)],sourceUrl:"https://chonborista.com/slot/kyoraku-slot/267264/",normalizeState,
    actions:{addGameLog,popGameLog},
    share:{title:TITLE+' 設定判別メモ',hashtags:"#GGO #設定判別"},
    pages:(ctx,pageCard)=>[()=>pageCounts(ctx),()=>pageSuggest(ctx),()=>pageReference(),pageCard],
    template:tplText,compactTemplate:tplText,
    card:{title:TITLE,metaText:(ctx,date)=>date+'  累計通常G '+logText(ctx.S),titleFitMax:650,
      footerTags:"#GGO #設定判別",downloadName:"ggo_check.png",detailDownloadName:"ggo_check_detail.png",detail,
      blocks:ctx=>{const S=ctx.S,g=freeGames(S);return COUNTS.map(c=>[c[4],oneIn(n(S.counts,c[0]),g)]).concat([['通常G',freeText(S)]]);},
      chart:ctx=>({title:'カウント',x:130,step:200,width:80,items:COUNTS.map(c=>({label:c[4],value:n(ctx.S.counts,c[0])}))}),
      bottom:ctx=>{const S=ctx.S,g=freeGames(S);return {title:'サマリー',startY:760,rowGap:44,fontSize:22,columns:[
        {x:70,items:COUNTS.map(c=>row(c[1]+' '+n(S.counts,c[0])+'回 '+oneIn(n(S.counts,c[0]),g),n(S.counts,c[0])))},
        {x:560,items:[row('累計通常G '+logText(S),g)]}
      ]};}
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
})(window.CheckerConfigs.ggo);
