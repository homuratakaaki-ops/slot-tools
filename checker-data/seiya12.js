// 出典: ちょんぼりすた様 https://chonborista.com/slot/sanyo-slot/260304/
// 追加参照表（2026-11-23、第三者解析）: docs/specs/seiya12-reference-20261123.md
// 2026-11-18 参照表確認（第三者解析）。追加参照表: docs/specs/reference-20261118.md（既存仕様も維持）
(function(){
  'use strict';
  window.CheckerConfigs=window.CheckerConfigs||{};
  const SETTINGS=[1,2,3,4,5,6];
  const DENOMS={
    cz:{1:214.4,2:214.1,3:211.7,4:202.5,5:197.2,6:200.3},
    at:{1:364.2,2:356.1,3:345.6,4:322.3,5:313.7,6:310.5}
  };
  const PAYOUT={1:97.5,2:98.5,3:100.5,4:105.2,5:110.0,6:114.9};
  // 推測タブは作らない（夢爽決定：カウントのみ）。rank は確定演出の集計とカードの選定にだけ使う。
  const CZ_TYPES=[
    ['czWho','CZ フーアーユー'],
    ['czKage','CZ 影ノ襲来']
  ];
  const TROPHY=[
    ['bronze','銅','設定2以上濃厚',2],['silver','銀','設定3以上濃厚',3],['gold','金','設定4以上濃厚',4],
    ['clown','クマノミ柄','設定5以上濃厚',5],['rainbow','虹','設定6濃厚',6]
  ];
  const AT_END=[
    ['none','キャラなし','デフォルト',0],
    ['bronze3','青銅3人','奇数設定 期待度UP',0],
    ['bronze4','青銅4人','偶数設定 期待度UP',0],
    ['bronze4L','左向きの青銅4人','高設定 期待度UP',0],
    ['bronze5','青銅5人（正面に一輝）','高設定 期待度UP（強）',0],
    ['marin','魔鈴＆シャイナ','設定4以上濃厚',4],
    ['saori','沙織','設定6濃厚',6],
    ['ikki','一輝','復活濃厚（設定示唆ではない）',0]
  ];
  const ER_FIRST=[
    ['shaka','シャカ','高設定 期待度UP',0],['gemini','ジェミニ','設定4以上濃厚',4]
  ];
  const ER_SECOND=[
    ['mu','ムウ','高設定 期待度UP',0],['aiolos','アイオロス','高設定 期待度UP（強）',0]
  ];
  const CARD=[
    ['harisenbon','ハリセンボン座','設定2以上濃厚',2],['same','サメ座','設定4以上濃厚',4],
    ['ebi','エビ座','設定5以上濃厚',5],['ankou','アンコウ座','設定6濃厚',6]
  ];
  const GROUPS={trophy:TROPHY,atEnd:AT_END,erFirst:ER_FIRST,erSecond:ER_SECOND,card:CARD,gfLamp:[['white','白','デフォルト',0],['blue','青','奇数設定期待度UP',0],['yellow','黄','偶数設定期待度UP',0],['green','緑','設定2以上濃厚',2],['red','赤','設定4以上濃厚',4],['rainbow','虹','設定6濃厚',6]]};
  const TITLES={trophy:'トロフィー',atEnd:'AT終了画面',erFirst:'エクストララウンド キャラ紹介（1人目）',erSecond:'エクストララウンド キャラ紹介（2人目）',card:'カード演出の星座',gfLamp:'グランドフィナーレ中のランプ'};
  // 詳細カード・サマリー専用の短名（10文字以内）。画面・hint・テンプレは上の表示名のまま。
  const DETAIL_TITLES={trophy:'トロフィー',atEnd:'AT終了画面',erFirst:'ER 1人目',erSecond:'ER 2人目',card:'星座',gfLamp:'GFランプ'};
  const SHORT={
    atEnd:{bronze4L:'左向き青銅4',bronze5:'青銅5一輝',marin:'魔鈴シャイナ'},
    card:{harisenbon:'ハリセンボン',same:'サメ',ebi:'エビ',ankou:'アンコウ'}
  };
  const HINTS={
    gfLamp:'<details class="hint-fold"><summary>説明を見る</summary><div class="hint-body">グランドフィナーレ中にレア役が成立したときPUSHボタンを押すと、ペガサスランプとPUSHボタンが光ります。強レア役のときは強い示唆が出やすくなります。</div></details>',
    games:'当選するたびに、その当選までのG数（ホールのデータカウンターの当選G、または台メニューのAT間G）を入力して追加します。合計が設定推定の分母になります。今まわしている未当選区間のG数は分母に含めません。',
    cz:'通常CZ（フーアーユー・影ノ襲来）を突入のたびに1回押します。合計・種別の割合の母数はこの2種です。上位CZ「最終決戦サガバトル」は数えません。',
    at:'AT初当りは初当りだけを押します。セット継続・上位移行・千日戦争の引戻しは数えません。CZ成功からの自動加算はしません。',
    trophy:'黄金聖闘士バトル・千日戦争の継続バトル・サガバトル敗北時に出ることがあります。出現率はホール設定で変わります。',
    atEnd:'AT・上位ATの終了時（黄金聖闘士バトル敗北後など）に出ます。一輝は復活の示唆で設定とは無関係です。',
    er:'エクストララウンド中の黄金聖闘士バトルに勝利したときに発生します。1人目・2人目をそれぞれ記録します。割合は出しません。',
    card:'通常時のカード演出で出る星座です。設定示唆のある4種だけ記録します。'
  };
  const DEF={gameLog:[],games:0,counts:{czWho:0,czKage:0,at:0},
    ...Object.fromEntries(Object.entries(GROUPS).map(([key,arr])=>[key,Object.fromEntries(arr.map(c=>[c[0],0]))])),img:null,iconChoice:null};
  function n(obj,key){return Number((obj||{})[key])||0;}
  // 分母＝当選ごとのG数の合計（§9-105）。今まわしている未当選区間は含めない。
  function gameLog(S){return Array.isArray(S.gameLog)?S.gameLog:[];}
  function freeGames(S){return gameLog(S).reduce((a,v)=>a+(Number(v)||0),0);}
  function freeText(S){return freeGames(S)+'G';}
  function logText(S){return freeText(S)+'（'+gameLog(S).length+'件）';}
  function oneIn(count,den){return den>0&&count>0?'1/'+(den/count).toFixed(1):'—';}
  // 通常CZ合計と種別の割合の母数は同じ2種。
  function czTotal(S){return n(S.counts,'czWho')+n(S.counts,'czKage');}
  function knownTotal(S,key){return GROUPS[key].reduce((a,c)=>a+n(S[key],c[0]),0);}
  // トロフィーは5色の出現回数。
  function trophyTotal(S){return TROPHY.reduce((a,c)=>a+n(S.trophy,c[0]),0);}
  function hasPercent(key){return key==='atEnd';}
  function shortLabel(key,c){return (SHORT[key]||{})[c[0]]||c[1];}
  function row(text,value,active,color){return {text,value,active:active===undefined?value>0:active,color};}
  function section(title,lines){return lines.length?'\n■'+title+'\n'+lines.join('\n')+'\n':'';}
  // 確定演出＝濃厚系（rank>0）。期待度UP・一輝（復活）は数えない。
  function allStrong(S){
    return Object.entries(GROUPS).flatMap(([key,arr])=>arr.filter(c=>c[3]>0).map(c=>({label:(key==='gfLamp'?'GFランプ':'')+c[1],rank:c[3],value:n(S[key],c[0])})));
  }
  function strongCount(S){return allStrong(S).reduce((a,c)=>a+c.value,0);}
  function bestStrong(S){
    const hit=allStrong(S).filter(c=>c.value>0).sort((a,b)=>b.rank-a.rank)[0];
    return hit?'確定演出 '+hit.label+'('+(hit.rank===6?'6濃厚':hit.rank+'以上')+') ×'+hit.value:'確定演出 なし';
  }
  function pageStyle(){
    return `<style>
      .jump-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px}.jump-grid a{display:flex;align-items:center;justify-content:center;min-height:36px;border-radius:9px;border:1px solid var(--line);background:var(--panel2);color:var(--cyan);font-size:11px;font-weight:800;text-decoration:none;text-align:center;padding:6px}
      .ref-table{width:100%;border-collapse:collapse;font-size:11px;background:var(--panel);border:1px solid var(--line);border-radius:10px;overflow:hidden}.ref-table td{border-bottom:1px solid var(--line);padding:8px 10px;vertical-align:top}.ref-table tr:last-child td{border-bottom:0}.ref-table td:first-child{width:42%;color:var(--txt);font-weight:700}.ref-table td:last-child{color:var(--muted);line-height:1.45}
      .crow.total-row{border-style:dashed}.crow.total-row .num{color:var(--gold);text-shadow:none}
      .glog-btn{flex:none;min-height:44px;padding:0 14px;border-radius:9px;border:1px solid var(--line);background:var(--panel2);color:var(--cyan);font-family:var(--body);font-size:12px;font-weight:800}.glog-btn:disabled{opacity:.4}
      .glog-row{display:flex;align-items:center;gap:8px;margin-top:6px}.glog-last{flex:1;font-size:11px;color:var(--muted)}
    </style>`;
  }
  function groupRows(ctx,key){
    const total=knownTotal(ctx.S,key);
    return GROUPS[key].map(c=>ctx.crow(key+'.'+c[0],c[1],c[2],c[3],hasPercent(key)?v=>ctx.pct(v,total):undefined)).join('');
  }
  function groupSection(ctx,key){return `<section class="sec"><div class="sec-h">${TITLES[key]}</div><div class="cgrid">${groupRows(ctx,key)}</div><div class="hint">${HINTS[key]}</div></section>`;}
  function pageCounts(ctx){
    const S=ctx.S,g=freeGames(S),log=gameLog(S),known=czTotal(S);
    return pageStyle()+`<section class="sec">
      <div class="sec-h">当選ごとのG<span class="sub">累計通常G <b style="color:#6fd8ff" data-glog-sum>${g}G</b> ／ <span data-glog-count>${log.length}</span>件</span></div>
      <div class="inrow"><label>当選時のG数</label><input type="number" inputmode="numeric" id="gameLogIn" value="" placeholder="0"><button type="button" class="glog-btn" data-action="addGameLog" data-label="当選G追加">追加</button></div>
      <div class="glog-row"><span class="glog-last">${log.length?'最後に追加：'+log[log.length-1]+'G':'まだ登録がありません'}</span><button type="button" class="glog-btn" data-action="popGameLog" data-label="当選G取消" ${log.length?'':'disabled'}>最後の1件を取り消す</button></div>
      <div class="hint">${HINTS.games}</div>
    </section><section class="sec"><div class="sec-h">カウント系</div><div class="cgrid">
      ${CZ_TYPES.map(c=>ctx.crow('counts.'+c[0],c[1],'種別の割合',0,v=>ctx.pct(v,known))).join('')}
      <div class="crow total-row" data-total="cz"><div class="lbl"><div class="nm">通常CZ合計</div><div class="mn">設1:1/214.4⇔設6:1/200.3（設定差は小さい）</div></div><div class="num">${czTotal(S)}</div><div class="pct">${oneIn(czTotal(S),g)}</div></div>
      </div><div class="hint">${HINTS.cz}</div>
      <div class="cgrid" style="margin-top:6px">${ctx.crow('counts.at','AT初当り','設1:1/364.2⇔設6:1/310.5',0,v=>oneIn(v,g))}</div>
      <div class="hint">${HINTS.at}</div></section>`;
  }
  function pageSuggest(ctx){
    return pageStyle()+['trophy','atEnd'].map(k=>groupSection(ctx,k)).join('')+
      `<section class="sec"><div class="sec-h">エクストララウンド キャラ紹介</div>${['erFirst','erSecond'].map((k,i)=>`<div class="sec-h">${['1人目','2人目'][i]}</div><div class="cgrid">${groupRows(ctx,k)}</div>`).join('')}<div class="hint">${HINTS.er}</div></section>`+
      groupSection(ctx,'card')+groupSection(ctx,'gfLamp')+
      '<div class="hint">奇数・偶数・高設定の期待度UPは記録のみです。</div>';
  }
  const REF_SECTIONS=[
    ['CZ合算・AT初当り・出玉率',SETTINGS.map(s=>['設定'+s,'CZ合算 1/'+DENOMS.cz[s].toFixed(1)+' ／ AT初当り 1/'+DENOMS.at[s].toFixed(1)+' ／ 出玉率 '+PAYOUT[s].toFixed(1)+'%']).concat([['補足','CZ合算はフーアーユーと影ノ襲来の合算値。上位CZ「最終決戦サガバトル」は含みません。']])],
    ['小役確率（全設定共通の公表値）',[
      ['リプレイ','1/11.3'],['15枚ベル','1/131.1'],['弱チェリー','1/99.9'],['スイカ','1/99.9'],['チャンス目（合算）','1/266.4'],['強チェリー','1/399.6']
    ]],
    ['トロフィー',[['出現場面',HINTS.trophy],['示唆','銅＝設定2以上濃厚、銀＝設定3以上濃厚、金＝設定4以上濃厚、クマノミ柄＝設定5以上濃厚、虹＝設定6濃厚']]],
    ['調査中の項目',[
      ['液晶・メニューのG数','液晶G数は設定変更時と電源OFF→ON時に0Gへ戻ります（電源OFF→ONでは内部状態を引き継ぎます）。メニューのAT間G数も設定変更で0に戻ります。設定推定の分母には使わず、当選ごとのG数の合計を使います。'],
      ['規定周期の振り分け','調査中'],
      ['解析値について','当ページの解析値は第三者の独自調査値です。']
    ]],
    ["守護星座の加護（加護なし・星矢・氷河）", [
      ["条件", "設定変更時と、通常時・AT中の規定周期到達時の抽選です。示唆演出を見た回数の割合ではありません。"],
      ["設定1", "加護なし 60.9% ／ 星矢 5.9% ／ 氷河 14.8%"],
      ["設定2", "加護なし 57.8% ／ 星矢 6.3% ／ 氷河 14.8%"],
      ["設定3", "加護なし 54.3% ／ 星矢 7.8% ／ 氷河 14.8%"],
      ["設定4", "加護なし 49.2% ／ 星矢 7.8% ／ 氷河 14.8%"],
      ["設定5", "加護なし 49.2% ／ 星矢 7.8% ／ 氷河 14.8%"],
      ["設定6", "加護なし 49.2% ／ 星矢 7.8% ／ 氷河 14.8%"]
    ]],
    ["守護星座の加護（瞬・紫龍・一輝）", [
      ["条件", "加護が続いている間に同じ示唆を繰り返し見ても、新たに選ばれたとは限りません。加護を確認できない場合もあります。"],
      ["設定1", "瞬 11.7% ／ 紫龍 3.5% ／ 一輝 3.1%"],
      ["設定2", "瞬 11.7% ／ 紫龍 5.1% ／ 一輝 4.3%"],
      ["設定3", "瞬 11.7% ／ 紫龍 6.3% ／ 一輝 5.1%"],
      ["設定4", "瞬 11.7% ／ 紫龍 10.2% ／ 一輝 6.3%"],
      ["設定5", "瞬 11.7% ／ 紫龍 10.2% ／ 一輝 6.3%"],
      ["設定6", "瞬 11.7% ／ 紫龍 10.2% ／ 一輝 6.3%"]
    ]],
    ["規定周期到達時のAT直撃", [
      ["条件", "一輝の加護以外で、規定周期のCZがATに書き換わる割合です。一輝の加護によるAT直撃は含みません。"],
      ["設定1", "AT直撃 0.8%"],
      ["設定2", "AT直撃 1.6%"],
      ["設定3", "AT直撃 2.3%"],
      ["設定4", "AT直撃 3.9%"],
      ["設定5", "AT直撃 3.9%"],
      ["設定6", "AT直撃 6.3%"]
    ]],
    ["今回の参照表の出典", [
      ["確認日", "2026年11月18日"],
      ["参考", "ちょんぼりすた（第三者解析）"]
    ]],
    ["規定周期到達時のVゲットチャレンジEX移行率", [
      ["条件", "AT中の規定周期到達で獲得した通常のVゲットチャレンジに成功した場合の割合です。失敗、鳳凰Vゲットチャレンジ（一輝の加護を含む）、他の契機でのEX突入は含みません。"],
      ["設定1", "EX移行 2.73%"],
      ["設定2", "EX移行 2.73%"],
      ["設定3", "EX移行 3.52%"],
      ["設定4", "EX移行 3.52%"],
      ["設定5", "EX移行 3.52%"],
      ["設定6", "EX移行 3.91%"]
    ]],
    ["黄金降臨成功時の報酬ポイント", [
      ["条件", "千日戦争で黄金降臨に成功した1回ごとに予約する報酬ポイントの振り分けです。累計ポイントではありません。"],
      ["降臨キャラ", "黄金降臨でのミロは5pt以上、アイオリアは10pt以上、シャカは20ptです。エクストララウンドの対戦相手「シャカ」の高設定示唆とは別です。"],
      ["設定1", "5pt 80.47% ／ 10pt 10.94% ／ 15pt 1.95% ／ 20pt 6.64%"],
      ["設定2", "5pt 80.08% ／ 10pt 11.33% ／ 15pt 1.95% ／ 20pt 6.64%"],
      ["設定3", "5pt 80.08% ／ 10pt 11.33% ／ 15pt 1.95% ／ 20pt 6.64%"],
      ["設定4", "5pt 78.91% ／ 10pt 11.72% ／ 15pt 1.95% ／ 20pt 7.42%"],
      ["設定5", "5pt 75.40% ／ 10pt 13.67% ／ 15pt 2.34% ／ 20pt 8.59%"],
      ["設定6", "5pt 73.44% ／ 10pt 14.84% ／ 15pt 2.34% ／ 20pt 9.38%"]
    ]],
    ["追加参照表の出典", [
      ["確認日", "2026年11月23日"],
      ["参考", "なな徹、一撃、ちょんぼりすた（第三者解析）。リンクはガイドの出典欄に掲載しています。"]
    ]]
  ];
  function pageReference(){
    const {render,table,panel,pair,signTables,odds}=window.checkerRefTools();
    const spec=odds(['CZ合算','AT'],SETTINGS.map(s=>[DENOMS.cz[s],DENOMS.at[s],PAYOUT[s]]))+
      panel('G数と周期の天井',table(['条件','CZ間','AT間'],[['通常','600G＋α','1200G'],['短縮','300G＋α','900G']])+
        '<p>短縮は設定変更・サガバトル失敗・千日戦争終了後。通常は最大6周期でCZ。千日戦争終了後は3周期以内のCZ濃厚で、紫の引き戻し表示に注目。</p><p>'+REF_SECTIONS[3][1][0][1]+'</p>')+
      pair(REF_SECTIONS[1][0],'小役','確率',REF_SECTIONS[1][1]);
    const diff=[4,5,6,8,9].map((index,i)=>{
      const [label,rows]=REF_SECTIONS[index];
      return panel(label,table(['項目','内容'],rows,true),i===0);
    }).join('');
    const signs=signTables(Object.keys(GROUPS).map(k=>[TITLES[k],GROUPS[k],HINTS[k]]));
    const play=pair('火時計とCZ間の節目','タイミング','抽選・示唆',[
      ['火時計12pt','1周期。通常時とATの間で持ち越し。赤表示はチャンス'],['100G','超高確濃厚'],['200G','超高確25%'],['300G','ヒロインチャージのストック50%'],['400・500G','超高確12.5%']
    ],'周期数とCZ間のG数は別々に確認します。',true)+
      pair('周期進行時・CZ後・AT後のアイキャッチ','キャラ','規定周期の示唆',[
        ['青銅聖闘士4人','次の3回は6周期なし'],['魔鈴・シャイナ','次の3回は3周期以内濃厚'],['アフロディーテ・デスマスク','1周期目当選が1回以上に期待'],['サガ・ジェミニ','1周期目当選が1回以上濃厚'],['アルデバラン・ムウ','1周期目当選が1回以上濃厚。近い回に期待'],['アイオリア・カシオス','1周期目当選が2回以上濃厚'],['老師・天秤聖衣','1周期目当選が2回以上濃厚。近い回に期待'],['アイオロス・星矢','今の周期で当選＋1周期目当選が2回以上濃厚']
      ],'今の周期と次の5回分の規定周期が対象。')+
      pair('PUSHで加護を確認','色・キャラ','示唆',[['白・星矢（弱）','基本'],['白・魔鈴','いずれかの加護を示唆'],['青・星矢／黄・氷河／緑・紫龍／桃・瞬／赤・一輝','対応する加護濃厚']],'Vゲットチャレンジや鳳凰Vゲットチャレンジ失敗時、EX終了時にPUSH。');
    return render([spec,diff,signs,play],'<a href="'+window.CheckerConfigs.seiya12.sourceUrl+'" target="_blank" rel="noopener">ちょんぼりすた様（12/22確認）</a><br><a href="https://nana-press.com/kaiseki/machine/1193/39943/" target="_blank" rel="noopener">なな徹（EX）</a><br><a href="https://1geki.jp/slot/l_seiya_ougon/0/" target="_blank" rel="noopener">一撃</a><br><a href="https://nana-press.com/kaiseki/machine/1193/40123/" target="_blank" rel="noopener">なな徹（千日戦争）</a>');
  }
  function tplText(ctx){
    const S=ctx.S,g=freeGames(S),known=czTotal(S);
    let t=`設定判別メモ｜L聖闘士星矢 黄金十二宮\n累計通常G ${logText(S)} / 確定演出${strongCount(S)}回\n_______\n`;
    const lines=[];
    if(czTotal(S)>0)lines.push(`通常CZ合計▶${czTotal(S)}回（${oneIn(czTotal(S),g)}）`);
    CZ_TYPES.forEach(c=>{const v=n(S.counts,c[0]);if(v>0)lines.push(`${c[1]}▶${v}回${known>0?' ('+(100*v/known).toFixed(0)+'%)':''}`);});
    if(n(S.counts,'at')>0)lines.push(`AT初当り▶${n(S.counts,'at')}回（${oneIn(n(S.counts,'at'),g)}）`);
    t+=section('カウント系',lines);
    Object.entries(GROUPS).forEach(([key,arr])=>{
      const total=knownTotal(S,key);
      t+=section(TITLES[key],arr.filter(c=>n(S[key],c[0])>0).map(c=>`${c[1]}▶${n(S[key],c[0])}回${hasPercent(key)&&total>0?' ('+(100*n(S[key],c[0])/total).toFixed(0)+'%)':''}`));
    });
    return t+'\nby slot-tools.jp\n解析出典:ちょんぼりすた様';
  }
  function detail(ctx){
    const S=ctx.S,g=freeGames(S),known=czTotal(S);
    const item=(label,value,text)=>({label,value,hot:false,text,show:value>0});
    return [{title:'カウント系',items:[
      item('通常CZ合計',czTotal(S),'通常CZ合計 ×'+czTotal(S)+' '+oneIn(czTotal(S),g)),
      ...CZ_TYPES.map(c=>{const v=n(S.counts,c[0]);return item(c[1],v,c[1]+' ×'+v+(known>0?' ('+(100*v/known).toFixed(0)+'%)':''));}),
      item('AT初当り',n(S.counts,'at'),'AT初当り ×'+n(S.counts,'at')+' '+oneIn(n(S.counts,'at'),g))
    ]},
    ...Object.entries(GROUPS).map(([key,arr])=>({title:DETAIL_TITLES[key],percent:hasPercent(key),...(hasPercent(key)?{denominator:knownTotal(S,key)}:{}),
      items:arr.map(c=>({label:shortLabel(key,c),value:n(S[key],c[0]),hot:!!c[3]}))}))];
  }
  function summary(S,key,label,predicate){
    const hits=GROUPS[key].filter(c=>(!predicate||predicate(c))&&n(S[key],c[0])>0);
    return row(label+' '+(hits.map(c=>shortLabel(key,c)+'×'+n(S[key],c[0])).join('・')||'−'),hits.reduce((a,c)=>a+n(S[key],c[0]),0));
  }
  // カードのサマリー（§9-102：左右とも5行以内）。幅を超える行は、5行に収まる範囲で長い順に「・」の後ろで2行に折る。
  // 折っても収まらない行は engine が文字を縮めて描く。幅は engine と同じ書体で測る（canvas が無い環境では文字数で見積もる）。
  const SUMMARY_FONT=22,SUMMARY_GAP=44,SUMMARY_MAX_ROWS=5;
  let measureCtx=null;
  function textWidth(text){
    try{
      measureCtx=measureCtx||document.createElement('canvas').getContext('2d');
      measureCtx.font="800 "+SUMMARY_FONT+"px 'M PLUS 1p'";
      return measureCtx.measureText(text).width;
    }catch(e){return Array.from(text).reduce((a,ch)=>a+(ch.charCodeAt(0)<0x2000?0.6:1)*SUMMARY_FONT,0);}
  }
  function wrapRows(items,width){
    const out=items.slice();
    while(out.length<SUMMARY_MAX_ROWS){
      let at=-1,widest=width;
      out.forEach((r,i)=>{const w=textWidth(r.text);if(w>widest&&r.text.includes('・')){at=i;widest=w;}});
      if(at<0)break;
      const r=out[at],parts=r.text.split('・');
      let k=1;
      while(k<parts.length-1&&textWidth(parts.slice(0,k+1).join('・')+'・')<=width)k++;
      // 続きの行は全角1字下げ。色・強調は元の行と同じ。
      out.splice(at,1,Object.assign({},r,{text:parts.slice(0,k).join('・')+'・'}),Object.assign({},r,{text:'　'+parts.slice(k).join('・')}));
    }
    return out;
  }
  function normalizeState(out){
    const integer=v=>Number.isFinite(Number(v))?Math.max(0,Math.floor(Number(v))):0;
    out.games=integer(out.games);
    out.gameLog=Array.isArray(out.gameLog)?out.gameLog.map(integer).filter(v=>v>0):[];
    ['counts',...Object.keys(GROUPS)].forEach(key=>{
      // §9-108-4：知っている項目は検証（非負整数）、知らない項目は捨てずに型ごと保持。新しい項目は0で足す。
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
  window.CheckerConfigs.seiya12={
    uiV2:true,nanaCollab:false,storageKey:'seiya12-checker-v1',defaults:DEF,
    mergeKeys:['counts',...Object.keys(GROUPS)],sourceUrl:'https://chonborista.com/slot/sanyo-slot/260304/',normalizeState,
    actions:{addGameLog,popGameLog},
    share:{title:'L聖闘士星矢 黄金十二宮 設定判別メモ',hashtags:'#聖闘士星矢 #設定判別'},
    pages:(ctx,pageCard)=>[()=>pageCounts(ctx),()=>pageSuggest(ctx),()=>pageReference(ctx),pageCard],
    template:tplText,compactTemplate:tplText,
    card:{title:'L聖闘士星矢 黄金十二宮',metaText:(ctx,date)=>date+'  累計通常G '+logText(ctx.S),titleFitMax:650,
      footerTags:'#聖闘士星矢 #設定判別',downloadName:'seiya12_check.png',detailDownloadName:'seiya12_check_detail.png',detail,
      blocks:ctx=>{const S=ctx.S,g=freeGames(S);return [
        ['CZ合計',oneIn(czTotal(S),g)],['AT',oneIn(n(S.counts,'at'),g)],
        ['確定演出','計'+strongCount(S)+'回'],['トロフィー','計'+trophyTotal(S)+'回']
      ];},
      chart:ctx=>({title:'CZ種別',x:130,step:200,width:80,items:[
        {label:'フーアーユー',value:n(ctx.S.counts,'czWho')},{label:'影ノ襲来',value:n(ctx.S.counts,'czKage')}
      ]}),
      bottom:ctx=>{const S=ctx.S,g=freeGames(S),gf=summary(S,'gfLamp','GFランプ');return {title:'サマリー',startY:760,rowGap:SUMMARY_GAP,fontSize:SUMMARY_FONT,columns:[
        {x:70,items:wrapRows([row(bestStrong(S),strongCount(S),undefined,'#ffc94d'),summary(S,'trophy','トロフィー'),summary(S,'atEnd','終了画面',c=>c[3]>0),summary(S,'card','星座')],540-70)},
        // 空の列：engine は各行を右隣の列の x まで縮めて描くので、左列の行が右列に接しないよう 20px の間をあける。
        {x:540,items:[]},
        // GFランプは記録のある色をすべて出す（白・青・黄も）。記録0件なら行を出さない。
        {x:560,items:wrapRows([summary(S,'erFirst','ER1人目'),summary(S,'erSecond','ER2人目'),...(gf.value>0?[gf]:[]),row('AT初当り '+n(S.counts,'at')+'回 '+oneIn(n(S.counts,'at'),g),n(S.counts,'at'))],1010-560)}
      ]};}
    }
  };
})();
