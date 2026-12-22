(function(){
  'use strict';
  window.CheckerConfigs=window.CheckerConfigs||{};

  // テンプレ表記（tpl* の列）は、なな様完成版テンプレの原文どおり。
  // 半角カナ・全角スペースの詰め物・絵文字はテンプレ出力専用で、UIには持ち込まない（§9-64）。

  // [id, 表示名, サブラベル, rank(確定設定/0=なし), カード略号, 示唆系統, テンプレ表記]
  const SCREENS=[
    ['sakuta','梓川咲太','デフォルト',0,'咲',null,'デフォルト'],
    ['tomoe','古賀朋絵','偶数設定示唆',0,'朋','even','🩷古賀朋絵(偶数)'],
    ['nodoka','豊浜のどか','奇数設定示唆',0,'の','odd','🟡豊浜のどか(奇数)'],
    ['rio','双葉理央','高設定示唆（弱）',0,'理','weak','🏮双葉理央(弱)'],
    ['mai','桜島麻衣','高設定示唆（強）',0,'麻','strong','🍳桜島麻衣(強)'],
    ['kaede','かえで(吉)','設定3以上濃厚',3,'吉',null,'吉'],
    ['shoko','翔子(良)','設定4以上濃厚',4,'良',null,'良'],
    ['maiBunny','麻衣バニー(優)','設定5以上濃厚',5,'優',null,'優'],
    ['all','全員集合(極)','設定6濃厚',6,'極',null,'極']
  ];

  // 規定ポイント [id, 表示名, サブラベル]
  const POINTS=[
    ['p300','300pt',''],
    ['p400','400pt','前兆移行率1.0〜2.8%（設定差あり）'],
    ['p500','500pt','']
  ];
  // アオハルチャンス（報酬獲得ゾーン）[id, 表示名, サブラベル, テンプレ表記]
  const AOHAL=[
    ['cherry','チェリー','成功30〜40%','ﾁｪﾘｰ'],
    ['chance','チャンス目','成功50〜60%','ﾁｬﾝｽ目']
  ];
  // 咲太クエスト（単カウント）[id, 表示名, サブラベル, rank, カード略号, テンプレ表記]
  const QUEST=[
    ['suika','スイカ','',0,'ス','スイカ'],
    ['chance','チャンス目','',0,'チ','ﾁｬﾝｽ目']
  ];
  // 不可思議モード（単カウント・サブは当該モードの効果）
  // [id, 表示名, サブラベル, rank, カード略号, テンプレ表記, テンプレ効果行]
  const FUSHIGI=[
    ['tomoe','古賀朋絵','次回規定ポイントが100pt',0,'朋','💚古賀朋絵　','↪︎次回100pt'],
    ['nodoka','豊浜のどか','アオハルCHANCE報酬優遇',0,'の','🩵豊浜のどか','↪︎ｱｵﾊﾙﾁｬﾝｽ報酬↑'],
    ['rio','双葉理央','常にアオハルCHANCE高確率',0,'理','❤️双葉理央　','↪︎ｱｵﾊﾙﾁｬﾝｽ高確'],
    ['mai','桜島麻衣','規定ポイント500pt以内',0,'麻','💙桜島麻衣　','↪︎当該500pt以内'],
    ['kaede','梓川かえで','次回CZに梓川かえで出現',0,'か','🧡梓川かえで','↪︎次回CZ'],
    ['shoko','牧之原翔子','次回CZに牧之原翔子出現',0,'翔','💜牧之原翔子','↪︎次回CZ']
  ];
  // CZエピソードチャンス 最終ゲームの特殊抽選（キャラ別・成立役別）
  // [id, 表示名, [行id, UI表示名, テンプレ表記], テンプレ見出し]
  const CZ_CHARS=[
    ['tomoe','古賀朋絵',[['t1','リプレイ・チェリー','ﾘﾌﾟ/ﾁｪﾘｰ'],['t2','ベル','ﾍﾞﾙ'],['t3','チャンス目','ﾁｬﾝｽ目']],'💚古賀朋絵'],
    ['nodoka','豊浜のどか',[['n1','リプレイ','ﾘﾌﾟ'],['n2','ベル・スイカ・チェリー','ﾍﾞﾙ/ｽｲｶ/ﾁｪﾘｰ'],['n3','チャンス目','ﾁｬﾝｽ目']],'🩵豊浜のどか'],
    ['rio','双葉理央',[['r1','リプレイ・スイカ','ﾘﾌﾟ/ｽｲｶ'],['r2','ベル','ﾍﾞﾙ'],['r3','チャンス目','ﾁｬﾝｽ目']],'❤️双葉理央'],
    ['mai','桜島麻衣',[['m1','リプレイ','ﾘﾌﾟ'],['m2','ベル','ﾍﾞﾙ'],['m3','チャンス目','ﾁｬﾝｽ目']],'💙桜島麻衣'],
    ['kaede','梓川かえで',[['k1','リプレイ','ﾘﾌﾟ'],['k2','ベル','ﾍﾞﾙ']],'🧡梓川かえで'],
    ['shoko','牧之原翔子',[['s1','リプレイ','ﾘﾌﾟ'],['s2','ベル','ﾍﾞﾙ']],'💜牧之原翔子']
  ];
  const CZ_ROWS=CZ_CHARS.flatMap(c=>c[2].map(r=>[r[0],c[1]+' '+r[1]]));

  function pairKeys(list){return Object.fromEntries(list.flatMap(v=>[[v[0]+'d',0],[v[0]+'c',0]]));}

  const DEF={
    games:0,
    counts:{first:0},
    points:pairKeys(POINTS),
    aohal:pairKeys(AOHAL),
    quest:Object.fromEntries(QUEST.map(v=>[v[0],0])),
    fushigi:Object.fromEntries(FUSHIGI.map(v=>[v[0],0])),
    czr:pairKeys(CZ_ROWS),
    screens:Object.fromEntries(SCREENS.map(v=>[v[0],0])),
    img:null,
    iconChoice:null
  };

  function sum(obj){return Object.values(obj||{}).reduce((a,b)=>a+(Number(b)||0),0);}
  function n(obj,key){return Number((obj||{})[key])||0;}
  function countLine(v){return `${Number(v)||0}回`;}
  function detailItem(label,value,hot,text){
    const item={label,value:Number(value)||0,hot:!!hot};
    if(text)item.text=text;
    return item;
  }
  function detailItems(arr,state){return arr.map(c=>detailItem(c[1],n(state,c[0]),c[3]>0));}
  function shown(prefix,items){
    const out=items.filter(item=>item[1]>0).map(item=>`${item[0]}×${item[1]}`);
    return `${prefix} ${out.length?out.join('・'):'−'}`;
  }
  function row(text,value,active,color){return {text,value:Number(value)||0,active:active!==undefined?active:(Number(value)||0)>0,color};}
  function rankText(rank){return rank===6?'6濃厚':rank+'以上';}
  function allCert(S){
    return SCREENS.filter(c=>c[3]>0).map(c=>({label:c[1],value:n(S.screens,c[0]),rank:c[3],order:10+c[3]}));
  }
  function certCount(S){return allCert(S).reduce((a,b)=>a+b.value,0);}
  function certTier(S,rank){return allCert(S).filter(v=>v.rank===rank).reduce((a,b)=>a+b.value,0);}
  function bestCert(S){
    const hit=allCert(S).filter(x=>x.value>0).sort((a,b)=>(b.rank-a.rank)||(a.order-b.order))[0];
    return hit?`確定 ${hit.label}(${rankText(hit.rank)}) ×${hit.value}`:'確定演出 なし';
  }
  function tierCount(S,tier){
    return SCREENS.filter(c=>c[5]===tier).reduce((a,c)=>a+n(S.screens,c[0]),0);
  }

  // ---- n/d 型（到達を分母、当選を分子として数える行） ----
  function den(S,key,id){return n(S[key],id+'d');}
  function hit(S,key,id){return n(S[key],id+'c');}
  function ndText(S,key,id){return `${hit(S,key,id)}/${den(S,key,id)}`;}
  function ndRow(ctx,key,id,name,sub,winLabel,missLabel){
    const S=ctx.S;
    // 減算モードで「外れ側」を押すと分母だけが減り、当選回数を下回りうる。
    // n<=d を壊さないよう、減らせる外れが残っていない場合はボタンを無効化する。
    const canMinus=den(S,key,id)>hit(S,key,id);
    const missAttrs=ctx.mode<0&&!canMinus?'disabled aria-disabled="true"':`data-bump="${key}.${id}d"`;
    return `<div class="crow cycle-row nd-row">
      <div class="ct"><b>${name}</b>${sub?`<small>${sub}</small>`:''}</div>
      <div class="num">${hit(S,key,id)}</div>
      <div class="pct">${ndText(S,key,id)}</div>
      <div class="cycle-actions">
        <button type="button" class="cycle-btn win" data-bump-many="${key}.${id}d,${key}.${id}c" data-label="${name} ${winLabel}" aria-label="${name} ${winLabel}">${winLabel}</button>
        <button type="button" class="cycle-btn" ${missAttrs} data-label="${name} ${missLabel}" aria-label="${name} ${missLabel}">${missLabel}</button>
      </div>
    </div>`;
  }
  const ND_STYLE=`<style>
      .cycle-row .num{min-width:34px}
      .cycle-row .ct{flex:1;min-width:0}
      .cycle-row .ct b{display:block;font-size:12px;font-weight:700;line-height:1.25}
      .cycle-row .ct small{display:block;font-size:9.5px;color:var(--muted);line-height:1.3}
      .cycle-row .pct{min-width:50px;text-align:right}
      .cycle-actions{display:flex;gap:6px;margin-left:6px;flex:none}
      .cycle-btn{height:44px;min-width:50px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.08);color:#fff;font-weight:900;font-size:12px;padding:0 7px;white-space:nowrap;writing-mode:horizontal-tb;line-height:1;display:flex;align-items:center;justify-content:center}
      .cycle-btn.win{color:#ffc94d}
      .cycle-btn[disabled]{opacity:.4}
      .minus .cycle-btn{border-color:rgba(255,91,91,.55);color:#ff9b9b}
    </style>`;

  function normalizeState(out){
    out.games=Math.max(0,Number(out.games)||0);
    ['counts','quest','fushigi','screens'].forEach(key=>{
      out[key]=Object.assign({},DEF[key],out[key]||{});
      Object.keys(out[key]).forEach(k=>{out[key][k]=Math.max(0,Number(out[key][k])||0);});
    });
    [['points',POINTS],['aohal',AOHAL],['czr',CZ_ROWS]].forEach(entry=>{
      const key=entry[0];
      out[key]=Object.assign({},DEF[key],out[key]||{});
      Object.keys(out[key]).forEach(k=>{out[key][k]=Math.max(0,Number(out[key][k])||0);});
      entry[1].forEach(v=>{if(out[key][v[0]+'c']>out[key][v[0]+'d'])out[key][v[0]+'d']=out[key][v[0]+'c'];});
    });
    return out;
  }

  function pageHatsu(ctx){
    const S=ctx.S,g=S.games;
    return `<section class="sec">
    <div class="sec-h">通常回転数</div>
    <div class="inrow"><label>通常回転数</label><input type="number" inputmode="numeric" id="gIn" value="${g||''}" placeholder="0"></div>
    <div class="hint">通常時のゲーム数を入力してください。確認手段（アプリ等）と分母条件が未確認のため、現時点で1/x表示は行いません。</div>
  </section>
  <section class="sec">
    <div class="sec-h">初当り<span class="sub">通常 ${g||0}G</span></div>
    <div class="cgrid">
      ${ctx.crow('counts.first','初当り（青春BONUS）','設2:1/350.8⇔設6:1/207.8',1)}
    </div>
    <div class="hint">本機は設定1非搭載（設定L搭載）です。設定6の初当りは1/207.8と突出して軽いため、初当り確率が最重要の判別材料になります。</div>
  </section>
  <section class="sec">
    <div class="sec-h">規定ポイント当選<span class="sub">到達 ${POINTS.reduce((a,p)=>a+den(S,'points',p[0]),0)}回</span></div>
    ${ND_STYLE}
    <div class="cgrid">${POINTS.map(p=>ndRow(ctx,'points',p[0],p[1],p[2],'当選','スルー')).join('')}</div>
    <div class="hint">規定ポイント到達時に記録します。当選したら当選側、スルーしたらスルー側を押してください。減算モードでは「当選」が分母と当選回数の両方を、「スルー」が分母だけを1つ戻します。</div>
  </section>`;
  }

  function pageNormal(ctx){
    const S=ctx.S;
    return `<section class="sec">
    <div class="sec-h">アオハルチャンス（報酬獲得ゾーン）<span class="sub">発生 ${AOHAL.reduce((a,v)=>a+den(S,'aohal',v[0]),0)}回</span></div>
    ${ND_STYLE}
    <div class="cgrid">${AOHAL.map(v=>ndRow(ctx,'aohal',v[0],v[1],v[2],'成功','失敗')).join('')}</div>
    <div class="hint">アオハルチャンスの契機役ごとに、成功・失敗を記録します。</div>
  </section>
  <section class="sec">
    <div class="sec-h">咲太クエスト<span class="sub">計${sum(S.quest)}回</span></div>
    <div class="cgrid">${QUEST.map(c=>ctx.crow('quest.'+c[0],c[1],c[2],0,n=>ctx.pct(n,sum(S.quest)))).join('')}</div>
    <div class="hint">咲太クエストの発生契機となった小役を記録します。</div>
  </section>
  <section class="sec">
    <div class="sec-h">不可思議モード<span class="sub">計${sum(S.fushigi)}回</span></div>
    <div class="cgrid">${FUSHIGI.map(c=>ctx.crow('fushigi.'+c[0],c[1],c[2],0,n=>ctx.pct(n,sum(S.fushigi)))).join('')}</div>
    <div class="hint">不可思議モード移行時のキャラを記録します。サブの表記は、そのキャラが示すモードの効果です。設定示唆ではありません。</div>
  </section>`;
  }

  function pageCz(ctx){
    const S=ctx.S;
    return `<section class="sec">
    <div class="sec-h">CZエピソードチャンス 最終ゲーム特殊抽選<span class="sub">計${CZ_ROWS.reduce((a,r)=>a+den(S,'czr',r[0]),0)}回</span></div>
    ${ND_STYLE}
    <div class="hint">CZ最終ゲームで成立した小役と、その結果を記録します。キャラごとに当選率が異なるため、キャラ別・小役別に分けています。当選率が同じ小役は1行にまとめ、当選が確定する小役は判別材料にならないため行を設けていません。</div>
  </section>
  ${CZ_CHARS.map(c=>`<section class="sec">
    <div class="sec-h">${c[1]}<span class="sub">${c[2].reduce((a,r)=>a+hit(S,'czr',r[0]),0)}/${c[2].reduce((a,r)=>a+den(S,'czr',r[0]),0)}</span></div>
    <div class="cgrid">${c[2].map(r=>ndRow(ctx,'czr',r[0],r[1],'','当選','ハズレ')).join('')}</div>
  </section>`).join('')}`;
  }

  function pageScreens(ctx){
    const total=sum(ctx.S.screens);
    return `<section class="sec">
    <div class="sec-h">ST（青ブタJUDGE）終了画面<span class="sub">計${total}回</span></div>
    <div class="cgrid">${SCREENS.map(c=>ctx.crow('screens.'+c[0],c[1],c[2],c[3]>0,n=>ctx.pct(n,total))).join('')}</div>
    <div class="hint">偶奇・高設定示唆は確定演出と別枠です。確定演出系の画面にはスタンプ（吉/良/優/極）が併記されます。偶数・奇数示唆と高設定示唆は上下関係を持たないため、確定演出とは別枠で集計します。</div>
  </section>`;
  }

  // なな様完成版テンプレの行構成・表記・絵文字に一致させる。原文は記入枠として
  // 全行が並ぶ形式のため、未記録でも全行を出す。セクション間に空行は入れない。
  // 初当りは見出し行（通常 xG / 初当り n回）が担うため、原文どおり専用セクションは持たない。
  function tplText(ctx){
    const S=ctx.S,g=S.games,first=n(S.counts,'first');
    const L=['設定判別メモ｜L青春ブタ野郎はバニーガール先輩の夢を見ない',
      `通常 ${g||0}G / 初当り${first}回`,'_______','',
      '■規定ﾎﾟｲﾝﾄ当選率'];
    POINTS.forEach(p=>L.push(`${p[1]}▶︎ ${ndText(S,'points',p[0])}`));
    L.push('↪︎400pt前兆移行率1.0〜2.8％');
    L.push('■通常時ｱｵﾊﾙﾁｬﾝｽ(報酬獲得ｿﾞｰﾝ)',
      AOHAL.map(v=>`${v[3]}▶︎ ${ndText(S,'aohal',v[0])}`).join(' ・'),
      '↪︎30〜40％・50〜60％');
    L.push('■咲太ｸｴｽﾄ');
    QUEST.forEach(c=>L.push(`${c[5]}▶︎ ${countLine(n(S.quest,c[0]))}`));
    L.push('■不可思議ﾓｰﾄﾞ');
    FUSHIGI.forEach(c=>{
      L.push(`${c[5]}▶︎ ${countLine(n(S.fushigi,c[0]))}`);
      L.push(c[6]);
    });
    L.push('■CZｴﾋﾟｿｰﾄﾞﾁｬﾝｽ最終ｹﾞｰﾑ特殊抽選');
    CZ_CHARS.forEach(c=>{
      L.push(c[3]);
      c[2].forEach(r=>L.push(`${r[2]}▶︎ ${ndText(S,'czr',r[0])}`));
    });
    L.push('■ST終了画面');
    SCREENS.forEach(c=>L.push(`${c[6]}▶︎ ${countLine(n(S.screens,c[0]))}`));
    L.push('','by slot-tools.jp');
    const credit=ctx.nanaCreditText('text');
    if(credit)L.push(credit);
    L.push('解析出典:ちょんぼりすた様');
    return L.join('\n');
  }

  function detail(ctx){
    const S=ctx.S;
    return [
      {title:'初当り',items:[
        detailItem('初当り（青春BONUS）',n(S.counts,'first'),0)
      ]},
      {title:'規定ポイント当選',items:POINTS.map(p=>({
        label:p[1],value:hit(S,'points',p[0]),hot:false,
        text:`${p[1]} ${ndText(S,'points',p[0])}`,show:den(S,'points',p[0])>0}))},
      {title:'アオハルチャンス',items:AOHAL.map(v=>({
        label:v[1],value:hit(S,'aohal',v[0]),hot:false,
        text:`${v[1]} ${ndText(S,'aohal',v[0])}`,show:den(S,'aohal',v[0])>0}))},
      {title:'咲太クエスト',items:detailItems(QUEST,S.quest),percent:true},
      {title:'不可思議モード',items:detailItems(FUSHIGI,S.fushigi),percent:true},
      {title:'CZ最終G特殊抽選',items:CZ_ROWS.map(r=>({
        label:r[1],value:hit(S,'czr',r[0]),hot:false,
        text:`${r[1]} ${ndText(S,'czr',r[0])}`,show:den(S,'czr',r[0])>0}))},
      {title:'ST（青ブタJUDGE）終了画面',items:detailItems(SCREENS,S.screens),percent:true}
    ];
  }

  function pageReference(){
    const {render,table,panel,pair,signTables}=window.checkerRefTools();
    const spec=panel('青春BONUS初当り・出玉率',table(['設定','初当り','出玉率'],[
      [2,'1/350.8','98.1%'],[3,'1/336.5','99.3%'],[4,'1/295.1','105.3%'],[5,'1/274.6','108.4%'],[6,'1/207.8','110.3%']
    ])+'<p>設定1は非搭載。設定Lあり。</p>',true)+
      pair('天井と短縮条件','区間','条件・恩恵',[['CZ間','560G＋αでCZ'],['思春期ポイント','最大1000ptでCZ'],['CZ6スルー後','7回目のCZ成功濃厚'],['ボーナス間','899G＋αでボーナス'],['設定変更・ST駆け抜け後','ボーナス天井が699G＋αに短縮']],'ボーナス間は液晶右上のゲーム数を確認。');
    const finalRates=[
      ['約41%','約42%','50%以上'],['約8%','約10%','16%以上'],['約61%','約62%','66%以上'],
      ['約8%','約10%','20%以上'],['約67%','約68%','70%以上'],['約51%','約52%','55%以上'],
      ['約8%','約10%','10%以上'],['濃厚','濃厚','濃厚']
    ];
    const finalCz=(name,rows,note='')=>panel('CZ最終G｜'+name,
      table(['成立役','設定2','設定3','設定4〜6'],rows.map(([role,id])=>[role,...finalRates[id]]))+
      (note?'<p>'+note+'</p>':''));
    const diff=panel('思春期ポイント別のCZ以上期待度',table(['設定','300pt','400pt※','500pt'],[
      [2,'約30%','1.0%','約25%'],[3,'約34%','1.0%','約27%'],[4,'40%以上','1.2%','33%以上'],[5,'40%以上','1.3%','33%以上'],[6,'40%以上','2.8%','33%以上']
    ])+'<p>※400ptのみ前兆ステージへの移行率。移行すればCZ以上濃厚です。</p>',true)+
      panel('通常状態｜アオハルチャンス当選率',table(['設定','チェリー','チャンス目'],[
        [2,'30.1%','50.0%'],[3,'30.9%','53.5%'],[4,'36.3%','57.8%'],[5,'37.5%','59.0%'],[6,'40.2%','60.2%']
      ])+'<p>通常のスイカは0.4%。高確・リラックスでは設定共通でスイカ30.1%、チェリー50.0%、チャンス目85.2%。</p>')+
      finalCz('古賀朋絵・双葉理央',[['リプレイ',0],['ベル',1],['チャンス目',2],['古賀のチェリー',0],['双葉のスイカ',0]],'青春ジャッジメント最終Gの成功率。古賀のスイカと双葉のチェリーは成功濃厚。')+
      finalCz('豊浜のどか',[['リプレイ',3],['ベル・スイカ・チェリー',0],['チャンス目',2]])+
      finalCz('桜島麻衣',[['リプレイ',4],['ベル',1],['チェリー・スイカ',0],['チャンス目',7]])+
      finalCz('梓川かえで・牧之原翔子',[['かえでのベル・リプレイ',5],['翔子のリプレイ',0],['翔子のベル',6]],'どちらもチェリー・スイカ・チャンス目で成功濃厚。');
    const signs=signTables([['ST終了画面',SCREENS]]);
    const play=pair('CZ・ST終了時のアイキャッチ','演出','示唆',[['梓川咲太','デフォルト'],['かえで・翔子','対応する不可思議モード濃厚'],['青ワイプ','次回500pt以下に期待'],['赤ワイプ','次回100pt以下濃厚'],['ヒロイン集合','逆転濃厚']],'有利区間が切れなければ余った思春期ポイントを持ち越します。',true)+
      pair('液晶左下のクリスタル','色','示唆',[['白','デフォルト'],['緑','規定500pt以内濃厚'],['赤','規定100pt濃厚'],['紫','思春期症候群ストック濃厚']])+
      signTables([['不可思議モードのキャラ',FUSHIGI.map(row=>row[0]==='mai'?['mai',row[1],'今回の規定は300ptまたは500pt']:row)]])+
      pair('ドリームコレクション終了時にPUSH','ボイスの目印','残りポイントなど',[['咲太・張り切って','デフォルト'],['咲太・調子','残りわずかに期待'],['麻衣・未来','300pt以下に期待'],['麻衣・そろそろ','300pt以下濃厚'],['かえで・明日','100pt以下濃厚'],['翔子','21セット到達、または規定pt到達＋翔子CZ濃厚']])+
      pair('思春期ポイントの前兆','到達点','CZ期待度・法則',[['100pt','約33%'],['200pt','約15%'],['400・600・800pt','前兆ステージ移行でCZ以上濃厚'],['700・900pt','約25%']],'300・400・500ptの設定差はBで確認できます。');
    return render([spec,diff,signs,play],'<a href="'+window.CheckerConfigs.aobuta.sourceUrl+'" target="_blank" rel="noopener">ちょんぼりすた様（12/22確認）</a>');
  }
  window.CheckerConfigs.aobuta={
    // 実戦中のUI（タブごとのスクロール位置・説明の折りたたみ・データリセット・
    // 44pxのタップ領域・入力欄のラベル）。2026-09-24 に全機種へ展開。
    uiV2:true,
    nanaCollab:true,
    storageKey:'aobuta-checker-v1',
    defaults:DEF,
    mergeKeys:['counts','points','aohal','quest','fushigi','czr','screens'],
    sourceUrl:'https://chonborista.com/slot/orinpia-slot/261018/',
    normalizeState:normalizeState,
    share:{
      title:'L青春ブタ野郎はバニーガール先輩の夢を見ない 設定判別メモ',
      hashtags:'#青ブタ #設定判別'
    },
    pages:(ctx,pageCard)=>[()=>pageHatsu(ctx),()=>pageNormal(ctx),()=>pageCz(ctx),()=>pageScreens(ctx),pageReference,pageCard],
    template:tplText,
    compactTemplate:tplText,
    card:{
      title:'L青春ブタ野郎はバニーガール先輩の夢を見ない',
      titleFitMax:680,
      gameLabel:'通常',
      footerTags:'#青ブタ #設定判別',
      downloadName:'aobuta_check.png',
      detailDownloadName:'aobuta_check_detail.png',
      detail:detail,
      blocks:ctx=>{
        const S=ctx.S;
        return [
          ['初当り',n(S.counts,'first')+'回'],
          ['通常回転',(S.games||0)+'G'],
          ['終了画面',sum(S.screens)+'回'],
          ['確定演出','計'+certCount(S)+'回']
        ];
      },
      chart:ctx=>({
        title:'示唆分布',
        x:190,
        step:200,
        width:90,
        items:[
          {label:'3+',value:certTier(ctx.S,3)},
          {label:'4+',value:certTier(ctx.S,4)},
          {label:'5+',value:certTier(ctx.S,5)},
          {label:'6',value:certTier(ctx.S,6)}
        ]
      }),
      bottom:ctx=>{
        const S=ctx.S;
        const ptHit=POINTS.reduce((a,p)=>a+hit(S,'points',p[0]),0);
        const ptDen=POINTS.reduce((a,p)=>a+den(S,'points',p[0]),0);
        const tiers=tierCount(S,'even')+tierCount(S,'odd')+tierCount(S,'weak')+tierCount(S,'strong');
        return {
          title:'サマリー',
          startY:760,
          rowGap:44,
          fontSize:23,
          columns:[
            {x:70,items:[
              row(bestCert(S),certCount(S),certCount(S)>0,'#ffc94d'),
              row(`初当り ${n(S.counts,'first')}回`,n(S.counts,'first')),
              row(`通常回転 ${S.games||0}G`,S.games||0),
              row(`規定ポイント当選 ${ptHit}/${ptDen}`,ptDen),
              row(shown('示唆',[['偶',tierCount(S,'even')],['奇',tierCount(S,'odd')],['高弱',tierCount(S,'weak')],['高強',tierCount(S,'strong')]]),tiers)
            ]},
            {x:560,items:[
              row(`確定演出 計${certCount(S)}回`,certCount(S),certCount(S)>0,'#ffc94d'),
              row(`かえで(吉) ${n(S.screens,'kaede')}回`,n(S.screens,'kaede')),
              row(`翔子(良) ${n(S.screens,'shoko')}回`,n(S.screens,'shoko')),
              row(`麻衣バニー(優) ${n(S.screens,'maiBunny')}回`,n(S.screens,'maiBunny')),
              row(`全員集合(極) ${n(S.screens,'all')}回`,n(S.screens,'all'))
            ]}
          ]
        };
      }
    }
  };
})();
