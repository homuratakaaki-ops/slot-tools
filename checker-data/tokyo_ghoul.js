(function(){
  'use strict';
  window.CheckerConfigs=window.CheckerConfigs||{};

  const SCREENS=[
    ['kaneki','金木研','デフォルト',0],
    ['amonMado','亜門＆真戸','奇数設定期待度UP',0],
    ['suzuyaShinohara','鈴屋＆篠原','偶数設定期待度UP',0],
    ['rize','神代利世','設定1否定',0],
    ['fueguchi','笛口親子','高設定期待度UP(弱)',0],
    ['yomoItoriUta','四方＆イトリ＆ウタ','高設定期待度UP(強)',0],
    ['kanekiKirishima','金木＆霧嶋','設定4以上濃厚',4],
    ['anteiku','あんていく全員集合','設定6濃厚',6]
  ];
  const TROPHIES=[
    ['bronze','銅トロフィー','設定2以上濃厚',2],
    ['silver','銀トロフィー','設定3以上濃厚',3],
    ['gold','金トロフィー','設定4以上濃厚',4],
    ['ghoul','喰柄トロフィー','設定5以上濃厚',5],
    ['rainbow','虹トロフィー','設定6濃厚',6]
  ];
  const INVITES=[
    ['evenDinner','偶にはディナーでもどうだい','偶数設定期待度UP',0],
    ['strangeScent','不思議な香りだ','設定1否定',0],
    ['bookworm','君はなかなかの活字中毒らしいね','設定2否定',0],
    ['booksGood','本は良いよね…','設定3否定',0],
    ['sorry','僕としたことがすまない','設定4否定',0],
    ['enjoy','存分に楽しもうじゃないか','設定4以上濃厚',4],
    ['specialNight','特別な夜を楽しもうじゃないか','設定6濃厚',6]
  ];
  const CZ_CARDS=[
    ['suzuya','鈴屋什造','偶数設定濃厚',0],
    ['owl','梟','設定4以上濃厚',4],
    ['arima','有馬貴将','設定6濃厚',6]
  ];
  const OVER=[
    ['o456','456OVER','設定4以上濃厚',4],
    ['o666','666OVER','設定6濃厚',6],
    ['o1000m7','1000-7OVER','設定6濃厚（993枚獲得時に出現）',6]
  ];
  const ED_NAMES={
    "edWhiteW": "金木・霧嶋・笛口・永近・西尾・月山",
    "edWhiteS": "芳村・四方・ウタ・イトリ・古間・入見",
    "edBlueW": "金木・霧嶋・笛口・ナキ・西尾・月山",
    "edBlueS": "亜門・篠原・滝澤・真戸（暁・呉緒）・丸手",
    "edRedW": "金木・霧嶋（董香）・ヤモリ・霧嶋（絢都）",
    "edRedS": "鯱・亜門・篠原・鈴屋"
};
  const ED_CARDS=[
    ['edWhiteW','白・弱','奇数設定示唆(弱)',0],
    ['edWhiteS','白・強','奇数設定示唆(強)',0],
    ['edBlueW','青・弱','偶数設定示唆(弱)',0],
    ['edBlueS','青・強','偶数設定示唆(強)',0],
    ['edRedW','赤・弱','高設定示唆(弱)',0],
    ['edRedS','赤・強','高設定示唆(強)',0],
    ['edBrz1','銅・鈴屋什造','設定1否定',0],
    ['edBrz2','銅・高槻泉','設定2否定',0],
    ['edBrz3','銅・梟','設定3否定',0],
    ['edBrz4','銅・エト','設定4否定',0],
    ['edSilver','銀・金木研','設定3以上濃厚',3],
    ['edGold4','金・神代利世','設定4以上濃厚',4],
    ['edGold5','金・隻眼の梟','設定5以上濃厚',5],
    ['edRainbow','虹・有馬貴将','設定6濃厚',6]
  ];
  const RATES=[
    ['weakCherryCz','超高確中の弱チェリーからのCZ当選率','精神世界中の弱チェリーからCZ当選','設1:40.3%⇔設6:64.4%',1],
    ['spirit33','超高確(精神世界)の残りG数 残り30の割合','残り30 ÷ 残り10/20/30合計','設1:3.1%⇔設6:12.5%',1],
    ['atReturn','AT引き戻し当選率','AT終了後の引き戻し当選','設1:7.8%⇔設6:15.2%',1],
    ['cz100','100G以内のCZ以上当選率','通常時スタートから100G+前兆以内','設1:19.6%⇔設6:36.0%',1]
  ];
  const RATE_COUNTERS=RATES.filter(v=>v[0]!=='spirit33');
  const SUMMARY_RATES=[
    ['weakCherryCz','弱チェCZ'],
    ['spirit33','残り30'],
    ['atReturn','引き戻し'],
    ['cz100','100G以内']
  ];
  const AT_HITS=[
    ['hitCz','CZ経由'],
    ['hitHighCz','上位CZ経由'],
    ['hitDirect','AT直撃'],
    ['hitEpisode','EPボーナス経由']
  ];
  const INVITE_GAMES=[
      ['今夜ディナーを楽しもう','デフォルト'],
      ['パーティの時間は未定だ','デフォルト'],
      ['1時35分に…','残り100G or 300G or 500G以内を示唆'],
      ['2時46分に…','残り200G or 400G or 600G以内を示唆'],
      ['最悪の事態にはならないだろう','600G否定'],
      ['喰うか喰われるかは君次第だ','残り200G以内 or 500G以上を示唆'],
      ['3時までに…','残り300G以内濃厚'],
      ['2時までに…','残り200G以内濃厚'],
      ['今すぐ…','残り100G以内濃厚']
  ];
  const CZ_MODES=[
      ['金木研① / 金木研②','デフォルト'],
      ['霧嶋董香 / 笛口雛実','モードB以上期待度UP'],
      ['亜門鋼太朗','モードB以上濃厚'],
      ['真戸呉緒','モードC以上濃厚'],
      ['金木研(喰種) / 霧嶋董香(喰種)','チャンスモード以上濃厚'],
      ['月山習','天国準備モード以上濃厚'],
      ['神代利世','天国モード濃厚']
  ];
  const EYECATCH=[
      ['金木研','デフォルト'],
      ['霧嶋董香','通常B以上期待度UP'],
      ['笛口雛実','通常C以上期待度UP'],
      ['月山習','本前兆期待度UP'],
      ['神代利世','本前兆期待度大幅UP'],
      ['赫眼キャラ(金木・董香・雛実・月山)','規定ゲームまで残り100G以内濃厚'],
      ['神代利世(赫眼)','連続演出復活濃厚']
  ];
  const ED_CHARACTERS=[
      ['白・奇数弱','金木研・霧嶋董香・笛口雛実・永近英良・西尾錦・月山習'],
      ['白・奇数強','芳村・四方蓮示・ウタ・イトリ・古間円児・入見カヤ'],
      ['青・偶数弱','金木研・霧嶋董香・笛口雛実・ナキ・西尾錦・月山習'],
      ['青・偶数強','亜門鋼太朗・篠原幸紀・滝澤政道・真戸暁・真戸呉緒・丸手斎'],
      ['赤・高設定弱','金木研・霧嶋董香・ヤモリ・霧嶋絢都'],
      ['赤・高設定強','鯱・亜門鋼太朗・篠原幸紀・鈴屋什造'],
      ['銅','鈴屋什造=設定1否定・高槻泉=設定2否定・梟=設定3否定・エト=設定4否定'],
      ['銀','金木研=設定3以上濃厚'],
      ['金','神代利世=設定4以上濃厚・隻眼の梟=設定5以上濃厚'],
      ['虹','有馬貴将=設定6濃厚']
  ];
  function rateBox(title, labels, data){
    return '<details class="hint"><summary>'+title+'（%）</summary><table style="width:100%;text-align:center;font-size:13px"><thead><tr><th>設定</th>'+
      labels.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+
      data.map((row,i)=>'<tr><th>'+(i+1)+'</th>'+row.map(v=>'<td>'+(v==null?'－':v.toFixed(1))+'</td>').join('')+'</tr>').join('')+'</tbody></table></details>';
  }

  const heading='有馬貴将ジャッジメント';
  const instructions='1回につき1行だけ入力。最終Gでリプレイ・斜めベル・レア役以外なら「その他」。成立役が不明なら全体のみへ。';
  const choices=[
    ['lastWin','最終G その他・突破','全体と最終Gに反映'],
    ['lastLose','最終G その他・失敗','全体と最終Gに反映'],
    ['win','ほかの突破','1〜4G・最終Gの対象外・役不明'],
    ['lose','ほかの失敗','成立役不明など。全体のみ']
  ];
  function metrics(v){
    const wins=v.lastWin+v.win;
    return [['有馬 全体',wins,wins+v.lastLose+v.lose],['最終G その他',v.lastWin,v.lastWin+v.lastLose]];
  }
  const arimaRates=[[61.2,14.1],[61.7,15.6],[63.2,18.8],[67.5,28.1],[69.4,32.8],[71.9,37.5]];
  const rates=rateBox('成功期待度と突破率',['全体','最終G その他'],arimaRates);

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
    screens:Object.fromEntries(SCREENS.map(v=>[v[0],0])),
    trophies:Object.fromEntries(TROPHIES.map(v=>[v[0],0])),
    invites:Object.fromEntries(INVITES.map(v=>[v[0],0])),
    czCards:Object.fromEntries(CZ_CARDS.map(v=>[v[0],0])),
    over:Object.fromEntries(OVER.map(v=>[v[0],0])),
    edCards:Object.fromEntries(ED_CARDS.map(v=>[v[0],0])),
    rates:Object.fromEntries(RATE_COUNTERS.flatMap(v=>[[v[0]+'r',0],[v[0]+'w',0]])),
    spirit:{g13:0,g23:0,g33:0},
    hits:Object.fromEntries(AT_HITS.map(v=>[v[0],0])),
    img:null,
    iconChoice:null
  };

  function sum(obj){return Object.values(obj||{}).reduce((a,b)=>a+(Number(b)||0),0);}
  function n(obj,key){return Number((obj||{})[key])||0;}
  function ratio(a,b){return b>0?`${a}/${b} ${(100*a/b).toFixed(0)}%`:'—';}
  function pctLine(a,b){return b>0?`${a}回 (${(100*a/b).toFixed(0)}%)`:`${a}回`;}
  function detailItem(label,value,hot){return {label,value:Number(value)||0,hot:!!hot};}
  function detailItems(arr,state){return arr.map(c=>detailItem(c[1],state[c[0]],c[3]));}
  function detailRatio(label,a,b,hot){return {label,value:Number(a)||0,hot:!!hot,text:label+' '+(b>0?ratio(a,b):'—'),show:b>0};}
  function nonZeroParts(parts){const out=parts.filter(p=>p.v>0).map(p=>p.t+'×'+p.v);return out.length?out.join('・'):'−';}
  function shown(prefix,parts){return `${prefix} ${nonZeroParts(parts)}`;}
  function row(text,value,active,color){return {text,value:Number(value)||0,active:active!==undefined?active:(Number(value)||0)>0,color};}
  function section(title,lines){const out=lines.filter(Boolean);return out.length?`\n■${title}\n${out.join('\n')}\n`:'';}
  function rateWin(S,id){return id==='spirit33'?n(S.spirit,'g33'):n(S.rates,id+'w');}
  function rateReach(S,id){return id==='spirit33'?sum(S.spirit):n(S.rates,id+'r');}
  function rateText(S,id){return ratio(rateWin(S,id),rateReach(S,id));}
  function hitTotal(S){return sum(S.hits);}
  function edColorTotal(S,color){return Object.keys(S.edCards||{}).filter(k=>k.startsWith(color)).reduce((a,k)=>a+n(S.edCards,k),0);}
  function allStrong(S){
    return [
      ...SCREENS.filter(c=>c[3]).map(c=>({label:c[1],value:n(S.screens,c[0]),rank:c[3]})),
      ...TROPHIES.filter(c=>c[3]).map(c=>({label:c[1],value:n(S.trophies,c[0]),rank:c[3]})),
      ...INVITES.filter(c=>c[3]).map(c=>({label:c[1],value:n(S.invites,c[0]),rank:c[3]})),
      ...CZ_CARDS.filter(c=>c[3]).map(c=>({label:c[1],value:n(S.czCards,c[0]),rank:c[3]})),
      ...OVER.filter(c=>c[3]).map(c=>({label:c[1],value:n(S.over,c[0]),rank:c[3]})),
      ...ED_CARDS.filter(c=>c[3]).map(c=>({label:c[1],value:n(S.edCards,c[0]),rank:c[3]}))
    ];
  }
  function strongCount(S){return allStrong(S).reduce((a,b)=>a+b.value,0);}
  function bestStrong(S){
    const hit=allStrong(S).filter(x=>x.value>0).sort((a,b)=>(b.rank-a.rank))[0];
    return hit?`確定演出 ${hit.label} ×${hit.value}`:'確定演出 なし';
  }

  function cycleRow(ctx,id,name,sub){
    const S=ctx.S;
    return `<div class="crow cycle-row hot">
      <div class="ct"><b>${name}</b><small>${sub}</small></div>
      <div class="pct">${rateText(S,id)}</div>
      <div class="cycle-actions">
        <button type="button" class="cycle-btn win" data-bump-many="rates.${id}r,rates.${id}w" data-label="${name} 当選" aria-label="${name} 当選">当選</button>
        <button type="button" class="cycle-btn" data-bump="rates.${id}r" data-label="${name} ハズレ" aria-label="${name} ハズレ">ハズレ</button>
      </div>
    </div>`;
  }
  function countRow(ctx,path,name,sub,hot){
    const value=path.split('.').reduce((obj,key)=>obj&&obj[key],ctx.S);
    return `<div class="crow count-row ${hot?'hot':''}">
      <div class="ct"><b>${name}</b><small>${sub}</small></div>
      <div class="num">${Number(value)||0}</div>
      <button type="button" class="cycle-btn" data-bump="${path}" data-label="${name}" aria-label="${name}を1回${ctx.mode<0?'減算':'追加'}">${ctx.mode<0?'−':'＋'}</button>
    </div>`;
  }
  function hitRow(ctx,key,name,total){
    return `<div class="crow count-row">
      <div class="ct"><b>${name}</b><small></small></div>
      <div class="num">${n(ctx.S.hits,key)}</div>
      <div class="pct">${ctx.pct(n(ctx.S.hits,key),total)}</div>
      <button type="button" class="cycle-btn" data-bump="hits.${key}" data-label="${name}" aria-label="${name}を1回${ctx.mode<0?'減算':'追加'}">${ctx.mode<0?'−':'＋'}</button>
    </div>`;
  }
  function pageStyle(){
    return `<style>
      .cycle-row .ct,.count-row .ct{flex:1;min-width:0}
      /* 文字サイズは明示して固定する（ブラウザ既定に依存させない）。
         現状と同じ16pxを明示するだけで、見た目は変わらない。 */
      .cycle-row .ct b,.count-row .ct b{font-size:16px}.cycle-row .ct b,.cycle-row .ct small,.count-row .ct b,.count-row .ct small{display:block}.cycle-row .ct small,.count-row .ct small{font-size:9.5px;color:var(--muted);line-height:1.35}
      .cycle-row .pct{min-width:78px;text-align:right;color:var(--cyan);font-family:var(--seg);font-size:11px;white-space:nowrap}
      .cycle-actions{display:flex;gap:6px;margin-left:4px;flex:none}.cycle-btn{height:44px;min-width:54px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.08);color:#fff;font-weight:900;font-size:12px;padding:0 8px;white-space:nowrap;writing-mode:horizontal-tb;line-height:1;display:flex;align-items:center;justify-content:center}.cycle-btn.win{color:var(--gold)}.minus .cycle-btn{border-color:rgba(255,91,91,.55);color:#ff9b9b}
      .ref-table{width:100%;border-collapse:collapse;font-size:11px;background:var(--panel);border:1px solid var(--line);border-radius:10px;overflow:hidden}.ref-table td{border-bottom:1px solid var(--line);padding:8px 10px;vertical-align:top}.ref-table tr:last-child td{border-bottom:0}.ref-table td:first-child{width:42%;color:var(--txt);font-weight:700}.ref-table td:last-child{color:var(--muted);line-height:1.45}
    </style>`;
  }

  function pageSuggest(ctx){
    const S=ctx.S;
    return pageStyle()+`
  <section class="sec"><div class="sec-h">AT終了画面<span class="sub">計${sum(S.screens)}回</span></div>
    <div class="cgrid">${SCREENS.map(c=>ctx.crow('screens.'+c[0],c[1],c[2],c[3],v=>ctx.pct(v,sum(S.screens)))).join('')}</div>
    <div class="hint">AT終了画面で設定を示唆。</div></section>
  <section class="sec"><div class="sec-h">トロフィー<span class="sub">計${sum(S.trophies)}回</span></div>
    <div class="cgrid">${TROPHIES.map(c=>ctx.crow('trophies.'+c[0],c[1],c[2],c[3],v=>ctx.pct(v,sum(S.trophies)))).join('')}</div>
    <div class="hint">AT終了画面のトロフィーで設定を示唆。示唆内容は解析上の予想値。未確定パターンは未収録。</div></section>
  <section class="sec"><div class="sec-h">招待状（設定示唆）<span class="sub">計${sum(S.invites)}回</span></div>
    <div class="cgrid">${INVITES.map(c=>ctx.crow('invites.'+c[0],c[1],c[2],c[3],v=>ctx.pct(v,sum(S.invites)))).join('')}</div>
    <div class="hint">◯50G消化時に出現する招待状のうち、設定を示唆するパターン。</div></section>
  <section class="sec"><div class="sec-h">CZ終了画面のカード（設定示唆）<span class="sub">計${sum(S.czCards)}回</span></div>
    <div class="cgrid">${CZ_CARDS.map(c=>ctx.crow('czCards.'+c[0],c[1],c[2],c[3],v=>ctx.pct(v,sum(S.czCards)))).join('')}</div>
    <div class="hint">CZ失敗時のPUSHで出現するカードのうち、設定を示唆するパターン。</div></section>
  <section class="sec"><div class="sec-h">獲得枚数表示</div>
    <div class="cgrid">${OVER.map(c=>ctx.crow('over.'+c[0],c[1],c[2],c[3])).join('')}</div>
    <div class="hint">AT中の特定の獲得枚数表示で設定を示唆。</div></section>
  <section class="sec"><div class="sec-h">エンディングカード（示唆）<span class="sub">計${sum(S.edCards)}回</span></div>
    <div class="cgrid">${ED_CARDS.map(c=>ctx.crow('edCards.'+c[0],c[1],(ED_NAMES[c[0]]?'<span class="ed-names">'+ED_NAMES[c[0]].replace(/・(?!呉緒)/g,'・<wbr>')+'</span>':'')+c[2],c[3],v=>ctx.pct(v,sum(S.edCards)))).join('')}</div>
    <div class="hint">カードの色とキャラで示唆が決まります。どのキャラがどの強さかは参照タブの一覧を確認。白・青・赤はキャラが多いため強弱でまとめています。</div></section>`;
  }
  function pageCounts(ctx){
    const S=ctx.S;
    const hits=hitTotal(S);
    return pageStyle()+`<section class="sec"><div class="sec-h">カウント系</div>
    <div class="cgrid">
      ${cycleRow(ctx,'weakCherryCz','超高確中の弱チェリーからのCZ当選率','設1:40.3%⇔設6:64.4%')}
      <div class="crow cycle-row hot">
        <div class="ct"><b>超高確(精神世界)の残りG数</b><small>残り30の割合: ${rateText(S,'spirit33')} / 設1:3.1%⇔設6:12.5%</small></div>
        <div class="pct">${sum(S.spirit)}回</div>
      </div>
      ${countRow(ctx,'spirit.g13','残り10','',0)}
      ${countRow(ctx,'spirit.g23','残り20','',0)}
      ${countRow(ctx,'spirit.g33','残り30','判定対象',1)}
      ${cycleRow(ctx,'atReturn','AT引き戻し当選率','設1:7.8%⇔設6:15.2%')}
      ${cycleRow(ctx,'cz100','100G以内のCZ以上当選率','設1:19.6%⇔設6:36.0%')}
    </div>
    <div class="hint">当選=d+1,n+1／ハズレ=d+1。行タップでは加算されません。精神世界中の弱チェリーは滞在が目視できる場合のみ、前兆中の内部超高確は対象外です。精神世界に突入すると画面に残りゲーム数が表示されるので、その数字の欄を押してください。設定6は設定1より残り30の選択率が4倍以上高いです。</div>
  </section>
  <section class="sec"><div class="sec-h">AT初当たりの内訳<span class="sub">計${hits}回</span></div>
    <div class="cgrid">${AT_HITS.map(c=>hitRow(ctx,c[0],c[1],hits)).join('')}</div>
    <div class="hint">AT初当たりの契機を記録します。AT直撃は、引き戻し・天井到達・EPボーナス経由を除いたAT当選。上位CZやAT直撃の比率は設定判別の補助として見てください。</div>
  </section>`;
  }
  function pageReference(){
    const {render,table,panel}=window.CheckerReference;
    const hints=rows=>table(['表示','示唆'],rows.map(([,name,note])=>[name,note]),true);
    const pct=(labels,rows)=>table(['設定',...labels],rows.map((row,i)=>[i+1,...row.map(n=>n.toFixed(1)+'%')]));
    const freq=(labels,rows)=>table(['設定',...labels],rows.map((row,i)=>[i+1,...row.map(n=>'1/'+n.toFixed(1))]));
    const odds=(labels,rows)=>table(['設定',...labels,'出玉率'],rows.map(([a,b,p],i)=>[i+1,'1/'+a.toFixed(1),'1/'+b.toFixed(1),p.toFixed(1)+'%']));
    const spec=panel('CZ・AT初当りと出玉率',odds(['CZ','AT'],[
      [262.6,394.4,97.5],[255.6,380.5,99],[246.5,357,101.6],[233.1,325.9,105.6],[216.4,291.2,110.3],[203.7,261.3,114.9]
    ])+'<p>AT純増は約4.0枚/G。CZはレミニセンスと大喰いの利世の合算です。</p>',true)+
      panel('天井・設定変更',table(['区間','上限・恩恵'],[
        ['CZ間','液晶600G＋αでCZ以上'],['設定変更後','特殊モード。液晶200G＋αでCZ以上'],
        ['有馬貴将ジャッジメント失敗後','100G＋α以内にCZ以上濃厚'],['AT間','1200G＋αでAT']
      ],true)+'<p>CZは液晶右下のスイカ加算込みのG数、AT間はメニューで確認。電源を入れ直すだけでも液晶は0Gに戻り、内部のG数は引き継ぎます。</p>');
    const diff=panel('100G以内のCZ以上・AT引き戻し',pct(['100G以内','引き戻し','裏AT'],[
      [19.6,7.8,1.1],[21,7.8,1.3],[23.2,9.4,1.6],[26.4,10.9,2.2],[32,12.5,2.9],[36,15.2,3.3]
    ])+'<p>100G以内は前兆分を含み、設定変更時を除く平均です。引き戻し抽選は有馬貴将ジャッジメント失敗後を除きます。裏ATは有馬貴将ジャッジメントを経由しない場合の突入率です。</p>',true)+
      panel('CZの種類別出現率',freq(['レミニセンス','大喰いの利世'],[
        [300.5,2079.1],[295.1,1906.5],[287.6,1722.8],[276.7,1478.9],[262.7,1226.6],[251.2,1074.9]
      ]))+
      panel('AT直撃・エピソードボーナス',freq(['AT直撃','エピソード'],[
        [28460.6,6620.2],[24453.5,5879.7],[18093,5114.5],[12019.5,4062.5],[8615.4,3166.7],[7036.8,2639.5]
      ])+'<p>直撃には天井・引き戻し・エピソード経由を含めません。エピソードは通常時が対象で、中段チェリー契機を除きます。</p>')+
      panel('精神世界｜突入時の残りG数',pct(['残り10','残り20','残り30'],[
        [81.3,15.6,3.1],[81.3,15.6,3.1],[75,18.8,6.3],[71.9,18.8,9.4],[67.2,21.9,10.9],[65.6,21.9,12.5]
      ])+'<p>実機の表示に合わせて記録します。解析上の保証13G・23G・33Gが順に残り10・20・30に対応します。</p>')+
      panel('超高確中のCZ当選率',pct(['弱チェリー','スイカ'],[
        [40.3,13.8],[43.8,15],[47.2,16],[50.7,17.2],[56.4,19.4],[64.4,22]
      ])+'<p>強レア役は全設定100%です。</p>')+
      panel('有馬貴将ジャッジメント',pct(['全体の成功期待度','最終G「その他」'],arimaRates)+
        '<p>「その他」は最終Gがリプレイ・斜めベル・レア役以外のときの突破率です。</p>');
    const signs=panel('AT終了画面',hints(SCREENS),true)+
      panel('ナミちゃんトロフィー',hints(TROPHIES)+'<p>色と設定の対応は当サイトのガイドと同じく推定として扱ってください。黒は次のAT終了時にトロフィー出現濃厚。色による設定示唆とは別です。</p>')+
      panel('獲得枚数表示',hints(OVER))+
      panel('招待状｜設定',hints(INVITES)+'<p>残りゲーム数の示唆はDで確認できます。</p>')+
      panel('CZ終了カード｜設定',hints(CZ_CARDS)+'<p>モードを示すカードはDに掲載しています。</p>')+
      panel('エンディングカードのキャラ一覧',table(['色・示唆','キャラ'],ED_CHARACTERS,true)+
        '<p>CZ終了カードとは別です。エンディング中に出たカードだけを記録します。</p>');
    const play=panel('モード別｜規定ゲーム数の上限',table(['モード','液晶G数'],[
      ['通常A・通常B','600G＋α'],['通常C','500G＋α'],['チャンス','600G＋α'],['天国準備','300G＋α'],['天国','100G＋α']
    ],true)+'<p>300Gまでは50G刻み、以降は100G刻み。CZ失敗後は天国まで転落せず、AT後は再抽選です。</p>',true)+
      panel('招待状｜残りゲーム数','<p>50G・150G・250G…で液晶左下を確認。青・緑・赤文字は残りG数の示唆です。</p>'+table(['文面の目印','示唆'],INVITE_GAMES,true))+
      panel('CZ終了カード｜次のモード',table(['キャラ','示唆'],CZ_MODES,true))+
      panel('アイキャッチ',table(['キャラ','示唆'],EYECATCH,true))+
      panel('前兆発生ゲームの法則','<p>「煽り」は東京上空への移行煽りです。煽りが出なかった場合と、煽りが出て東京上空へ移行しなかった場合を分けて確認します。</p>'+
        table(['G数','煽りなし','煽りあり<br>移行あり','煽りあり<br>移行なし'],[
          ['50','基本','CZ以上の好機。ハズレで天国濃厚','チャンス以上濃厚'],
          ['100','－','基本','天国準備濃厚'],['150','基本','本前兆濃厚','通常B以上濃厚'],
          ['200','天国準備濃厚','基本','通常B以上に期待'],['250','基本','本前兆濃厚','通常C以上濃厚'],
          ['300','－','基本','チャンス濃厚'],['400','通常C濃厚','基本','基本'],
          ['500','－','基本','チャンス濃厚'],['600','－','本前兆濃厚','本前兆濃厚']
        ].map(([games,...notes])=>['<span style="white-space:nowrap">'+games+'</span>',...notes]))+'<p>当サイトの実戦では100Gで煽りが出て移行せず、600Gで当選した例があります。レア役の前兆が重なると法則が外れる場合があります。前兆は通常30〜34G。煽り開始から東京上空へ移るまでが8〜15Gの範囲外ならCZ以上に大きく期待できます。</p>')+
      panel('AT終了後の確認','<p>東京上空に移行しない場合は約14Gが前兆確認の目安。履歴で34GのAT当選は引き戻しの可能性が高いです。有馬貴将ジャッジメント失敗後は100G＋α以内のCZ以上が濃厚です。</p>');
    return render([spec,diff,signs,play],'<a href="https://chonborista.com/slot/spiky/226073/" target="_blank" rel="noopener">ちょんぼりすた様の解析ページ（12/22確認）</a><a href="tokyo-ghoul-100g.html">実戦記事｜100Gで東京上空へ移行せず600Gで当選</a>');
  }
  function tplText(ctx){
    const S=ctx.S;
    let t=`設定判別メモ｜L東京喰種\n確定演出${strongCount(S)}回 / 主要率 ${SUMMARY_RATES.map(r=>`${r[1]}:${rateText(S,r[0])}`).join(' / ')}\n_______\n`;
    t+=section('AT終了画面',sum(S.screens)>0?SCREENS.filter(c=>n(S.screens,c[0])>0).map(c=>`${c[1]}▶${pctLine(n(S.screens,c[0]),sum(S.screens))}`):[]);
    t+=section('トロフィー',sum(S.trophies)>0?TROPHIES.filter(c=>n(S.trophies,c[0])>0).map(c=>`${c[1]}▶${pctLine(n(S.trophies,c[0]),sum(S.trophies))}`):[]);
    t+=section('招待状（設定示唆）',sum(S.invites)>0?INVITES.filter(c=>n(S.invites,c[0])>0).map(c=>`${c[1]}▶${pctLine(n(S.invites,c[0]),sum(S.invites))}`):[]);
    t+=section('CZ終了カード',sum(S.czCards)>0?CZ_CARDS.filter(c=>n(S.czCards,c[0])>0).map(c=>`${c[1]}▶${pctLine(n(S.czCards,c[0]),sum(S.czCards))}`):[]);
    t+=section('獲得枚数',OVER.filter(c=>n(S.over,c[0])>0).map(c=>`${c[1]}▶${n(S.over,c[0])}回`));
    t+=section('EDカード（示唆）',sum(S.edCards)>0?ED_CARDS.filter(c=>n(S.edCards,c[0])>0).map(c=>`${c[1]}▶${pctLine(n(S.edCards,c[0]),sum(S.edCards))}`):[]);
    t+=section('カウント系',RATES.map(c=>`${c[1]}▶${rateText(S,c[0])}`));
    t+=section('AT初当たりの内訳',hitTotal(S)>0?AT_HITS.filter(c=>n(S.hits,c[0])>0).map(c=>`${c[1]}▶${pctLine(n(S.hits,c[0]),hitTotal(S))}`):[]);
    t+=newText(S);
    t+=`\nby slot-tools.jp\n解析出典:ちょんぼりすた様`;
    return t;
  }
  function detail(ctx){
    const S=ctx.S;
    return [
      {title:heading,items:metrics(S.extra).map(x=>({label:x[0],text:result(...x),value:x[2],show:x[2]>0}))},
      {title:'AT終了画面',items:detailItems(SCREENS,S.screens),percent:true},
      {title:'トロフィー',items:detailItems(TROPHIES,S.trophies),percent:true},
      {title:'招待状（設定示唆）',items:detailItems(INVITES,S.invites),percent:true},
      {title:'CZ終了カード（設定示唆）',items:detailItems(CZ_CARDS,S.czCards),percent:true},
      {title:'獲得枚数表示',items:detailItems(OVER,S.over)},
      {title:'EDカード（示唆）',items:detailItems(ED_CARDS,S.edCards),percent:true},
      {title:'カウント系',items:RATES.map(c=>detailRatio(c[1],rateWin(S,c[0]),rateReach(S,c[0]),c[4]))},
      {title:'AT初当たりの内訳',items:AT_HITS.map(c=>detailItem(c[1],n(S.hits,c[0]),0)),percent:true}
    ];
  }

  window.CheckerConfigs.tokyo_ghoul={
    // 実戦中のUI（タブごとのスクロール位置・説明の折りたたみ・データリセット・
    // 44pxのタップ領域・入力欄のラベル）。2026-09-24 に全機種へ展開。
    uiV2:true,
    nanaCollab:false,
    storageKey:'tokyo-ghoul-checker-v1',
    defaults:DEF,
    mergeKeys:['extra','screens','trophies','invites','czCards','over','edCards','rates','spirit','hits'],
    normalizeState:out=>{
      out.rates=Object.assign({},DEF.rates,out.rates||{});
      out.spirit=Object.assign({},DEF.spirit,out.spirit||{});
      out.edCards=Object.assign({},DEF.edCards,out.edCards||{});
      out.hits=Object.assign({},DEF.hits,out.hits||{});
      delete out.rates.spirit33r;
      delete out.rates.spirit33w;
      delete out.edCards.gold;
      delete out.edCards.rainbow;
      delete out.records;
      Object.keys(out.rates||{}).forEach(k=>{out.rates[k]=Math.max(0,Number(out.rates[k])||0);});
      ['weakCherryCz','atReturn','cz100'].forEach(id=>{if(out.rates[id+'w']>out.rates[id+'r'])out.rates[id+'r']=out.rates[id+'w'];});
      ['g13','g23','g33'].forEach(k=>{out.spirit[k]=Math.max(0,Number(out.spirit[k])||0);});
      Object.keys(out.hits||{}).forEach(k=>{out.hits[k]=Math.max(0,Number(out.hits[k])||0);});
      out.schemaVersion=Math.max(2,Number(out.schemaVersion)||0);
      for(const [id] of choices){
        const n=Number(out.extra[id]);
        out.extra[id]=Number.isSafeInteger(n)&&n>=0?n:0;
      }
      return out;
    },
    sourceUrl:'https://chonborista.com/slot/spiky/226073/',
    share:{title:'L東京喰種 設定判別メモ',hashtags:'#東京喰種 #設定判別'},
    pages:(ctx,pageCard)=>[
      ()=>pageSuggest(ctx),
      ()=>newSection(ctx)+pageCounts(ctx),
      ()=>pageReference(),
      pageCard
    ],
    template:tplText,
    refRates:RATES.map(([key,label,desc,ref])=>({key,label,desc,ref})),
    compactTemplate:tplText,
    card:{
      title:'L東京喰種',
      hideGames:true,
      footerTags:'#東京喰種 #設定判別',
      downloadName:'tokyo_ghoul_check.png',
      detailDownloadName:'tokyo_ghoul_check_detail.png',
      detail:detail,
      blocks:ctx=>[
        ['確定演出',strongCount(ctx.S)+'回'],
        ['弱チェCZ',rateText(ctx.S,'weakCherryCz')],
        ['残り30',rateText(ctx.S,'spirit33')],
        ['100G以内',rateText(ctx.S,'cz100')]
      ],
      chart:ctx=>({
        title:'主要カウント率',
        type:'percentGroups',
        groups:[{
          title:'設定差項目',
          titleText:'設定差項目（率）',
          titleX:540,
          x:170,
          step:185,
          width:86,
          total:100,
          color:'#ff3d8f',
          items:[
            {label:'弱CZ',value:rateReach(ctx.S,'weakCherryCz')>0?100*rateWin(ctx.S,'weakCherryCz')/rateReach(ctx.S,'weakCherryCz'):0},
            {label:'残30',value:rateReach(ctx.S,'spirit33')>0?100*rateWin(ctx.S,'spirit33')/rateReach(ctx.S,'spirit33'):0},
            {label:'引戻',value:rateReach(ctx.S,'atReturn')>0?100*rateWin(ctx.S,'atReturn')/rateReach(ctx.S,'atReturn'):0},
            {label:'100G',value:rateReach(ctx.S,'cz100')>0?100*rateWin(ctx.S,'cz100')/rateReach(ctx.S,'cz100'):0}
          ]
        }]
      }),
      bottom:ctx=>{
        const S=ctx.S;
        return {
          title:'サマリー',
          startY:760,
          rowGap:44,
          fontSize:23,
          columns:[
            {x:70,items:[
              row(bestStrong(S),strongCount(S),strongCount(S)>0,'#ffc94d'),
              row(shown('トロ',[{t:'銅',v:n(S.trophies,'bronze')},{t:'銀',v:n(S.trophies,'silver')},{t:'金',v:n(S.trophies,'gold')},{t:'喰',v:n(S.trophies,'ghoul')},{t:'虹',v:n(S.trophies,'rainbow')}]),sum(S.trophies)),
              row(shown('AT画面',[{t:'4+',v:n(S.screens,'kanekiKirishima')},{t:'6',v:n(S.screens,'anteiku')}]),n(S.screens,'kanekiKirishima')+n(S.screens,'anteiku')),
              row(shown('招待状',[{t:'4+',v:n(S.invites,'enjoy')},{t:'6',v:n(S.invites,'specialNight')}]),n(S.invites,'enjoy')+n(S.invites,'specialNight')),
              row(shown('CZカード',[{t:'4+',v:n(S.czCards,'owl')},{t:'6',v:n(S.czCards,'arima')}]),n(S.czCards,'owl')+n(S.czCards,'arima'))
            ]},
            {x:560,items:[
              row(`確定演出 計${strongCount(S)}回`,strongCount(S),strongCount(S)>0,'#ffc94d'),
              row(shown('枚数',[{t:'456',v:n(S.over,'o456')},{t:'666',v:n(S.over,'o666')},{t:'1000-7',v:n(S.over,'o1000m7')}]),sum(S.over)),
              row(shown('ED色',[{t:'白',v:edColorTotal(S,'edWhite')},{t:'青',v:edColorTotal(S,'edBlue')},{t:'赤',v:edColorTotal(S,'edRed')}]),edColorTotal(S,'edWhite')+edColorTotal(S,'edBlue')+edColorTotal(S,'edRed')),
              row(shown('ED濃厚',[{t:'3+',v:n(S.edCards,'edSilver')},{t:'4+',v:n(S.edCards,'edGold4')},{t:'5+',v:n(S.edCards,'edGold5')},{t:'6',v:n(S.edCards,'edRainbow')}]),n(S.edCards,'edSilver')+n(S.edCards,'edGold4')+n(S.edCards,'edGold5')+n(S.edCards,'edRainbow')),
              row(shown('初当り',[{t:'CZ',v:n(S.hits,'hitCz')},{t:'上位',v:n(S.hits,'hitHighCz')},{t:'直撃',v:n(S.hits,'hitDirect')},{t:'EP',v:n(S.hits,'hitEpisode')}]),hitTotal(S))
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
})(window.CheckerConfigs.tokyo_ghoul);
