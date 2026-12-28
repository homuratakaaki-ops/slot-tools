// スマスロゼーガペインETR。出典・採否の根拠：docs/specs/zegapainetr-checker-v01.md
(function(){
  'use strict';
  if(typeof window==='undefined')return;
  window.CheckerConfigs=window.CheckerConfigs||{};
  const title='スマスロゼーガペインETR';
  const source='https://chonborista.com/slot/yamasa-slot/268290/';
  const episodeSource='https://1geki.jp/slot/l_zegapain3/69/';
  const officialEpisodes='https://www.yamasa-next.co.jp/slp/model/07';
  const episodeHintsSource='https://nana-press.com/kaiseki/machine/1260/40337/';
  // 題名はスロプラNEXTの表記。示唆はちょんぼりすた・なな徹の掲載内容。
  const episodeHints=[
    ['01','エンタングル','基本'],['06','幻体','偶数期待度アップ'],
    ['09','ウェットダメージ','設定3・5期待度アップ'],['11','残るまぼろし','設定4・6期待度アップ'],
    ['20','イェル、シズノ','設定5期待度アップ'],['26','森羅万象 前編','設定6期待度アップ']
  ];
  // 設定、CZ初当り、ボーナス初当り、出玉率、通常時エピソード。参照のみ。
  const reference=[
    [1,159.4,323.9,97.5,28150],[2,156.8,313.6,98.8,18766],[3,150.1,296.0,100.7,18766],
    [4,144.9,276.8,104.5,9025],[5,138.9,256.9,109.4,7778],[6,136.0,248.8,112.5,6834]
  ];
  const groups={
    counts:{label:'CZ・ボーナス',rows:[
      ['cz','シズノ覚醒ゾーン','EX以外のシズノ覚醒ゾーン',0],
      ['czEx','シズノ覚醒ゾーンEX','EXに突入した場合はこちらだけを記録',0],
      ['czRinne','輪廻の絆','CZの突入時。ゼーガシステム輪廻とは別',0],
      ['bonus','ボーナス初当り','ゼーガシステムの連チャンは含めない',0],
      ['episode','通常時エピソード','通常時のボーナス初当りの内訳',0]
    ]},
    trophy:{label:'ケロットトロフィー',rows:[
      ['copper','銅','設定2以上濃厚',2],['silver','銀','設定3以上濃厚',3],
      ['gold','金','設定4以上濃厚',4],['kerot','ケロット柄','設定5または6濃厚',5],
      ['rainbow','レインボー','設定6濃厚',6]
    ]},
    // 12/7追補2：ボーナス終了画面10種（示唆は出典で調査中のため記録のみ）。1人・2人の画面は背景色を添える。
    endScreen:{label:'ボーナス終了画面',rows:[
      ['kyo','キョウ','背景が水色',0],['shizuno1','シズノ①','背景が緑（1人）',0],
      ['shinAbyss','シン＆アビス','背景が緑（2人）',0],['kaminagi','カミナギ','背景がピンク',0],
      ['shizuno2','シズノ②','背景が紫',0],['kyoKaminagiShizuno','キョウ＆カミナギ＆シズノ','示唆は調査中',0],
      ['all','全員集合','示唆は調査中',0],['enemy','敵キャラ集合','示唆は調査中',0],
      ['heroine','ヒロイン集合','示唆は調査中',0],['kyoHaruShizuno','キョウ＆ハル＆シズノ','次回ハル決戦濃厚',0]
    ]},
    // 12/7追補2：エピソードボーナスの種類。通常時の直撃かどうかに関係なく記録する（通常時エピソードの回数とは別）。
    episodeKind:{label:'エピソードボーナスの種類',rows:episodeHints.map(([no,name,hint])=>['ep'+no,no+' '+name,hint,0])}
  };
  const coinRows=[['blue','青','偶数設定 期待度UP',0],['yellow','黄','高設定 期待度UP（弱）',0],['black','黒','高設定 期待度UP（強）',0]];
  groups.atEndCoin={label:'AT終了時のコイン',rows:coinRows};
  const hints={
    counts:'CZは突入した種類を1つだけ記録。CZからボーナスに当たったら、CZとボーナス初当りを各1回数えます。',
    trophy:'ボーナス終了時にサブ液晶へ出たものを記録。リール右横のコイン（AT終了時）とは別です。',
    endScreen:'ボーナス終了時に出た画面を1回記録します。キョウ＆ハル＆シズノは次回ハル決戦濃厚。回数の記録だけで設定は推測しません。',
    atEndCoin:'ゼーガバースト終了画面で、リール右横のコイン色を確認できたときだけ記録。ボーナス終了時のトロフィーとは別です。いずれも期待度の示唆で設定確定ではありません。',
    episodeKind:'エピソードボーナスで流れた話を記録します。示唆は期待度アップで、確定ではありません。通常時に直撃したエピソードは、入力タブの「通常時エピソード」にも1回記録します（種類の記録は直撃以外でも構いません）。'
  };
  const keys=Object.keys(groups);
  const defaults={schemaVersion:1,gameLog:[],...Object.fromEntries(keys.map(k=>[k,Object.fromEntries(groups[k].rows.map(r=>[r[0],0]))])),img:null,iconChoice:null};
  const integer=v=>Number.isSafeInteger(Number(v))&&Number(v)>=0?Number(v):0;
  const n=(S,k,id)=>integer(S[k]?.[id]);
  const log=S=>Array.isArray(S.gameLog)?S.gameLog:[];
  const games=S=>log(S).reduce((a,b)=>a+b,0);
  const counts=S=>groups.counts.rows.map(([id,label])=>({label,value:n(S,'counts',id)}));
  const strong=S=>['trophy'].flatMap(k=>groups[k].rows.filter(r=>r[3]>0).map(r=>({rank:r[3],label:r[1],value:n(S,k,r[0])}))).filter(r=>r.value>0).sort((a,b)=>b.rank-a.rank);
  const strongCount=S=>strong(S).reduce((sum,r)=>sum+r.value,0);
  const best=S=>{const r=strong(S)[0];return r?'濃厚：設定'+r.rank+(r.rank===6?'':'以上')+' ×'+r.value:'設定濃厚 なし';};
  const normalizeState=S=>{
    S.schemaVersion=Math.max(1,integer(S.schemaVersion));
    S.gameLog=log(S).map(integer).filter(v=>v>0);
    for(const k of keys){
      const given=S[k];
      S[k]=given&&typeof given==='object'&&!Array.isArray(given)?{...given}:{};
      for(const [id] of groups[k].rows)S[k][id]=integer(S[k][id]);
    }
    return S;
  };
  const css='<style>.ban-actions{display:flex;gap:8px;flex-wrap:wrap;margin:7px 0}.ban-actions button,#gameLogIn+button{min-height:44px}.ban-card{width:100%;font-size:12px;border-collapse:collapse}.ban-card td,.ban-card th{padding:8px 3px;border-bottom:1px solid var(--line);text-align:right}.ban-card td:first-child,.ban-card th:first-child{text-align:left}.ban-links a{color:var(--cyan);text-decoration:underline}.ban-g-warning:not(:empty){margin-top:6px;font-size:13px;color:#ffc94d}</style>';
  const coinStyle='<style>.ban-links a{color:var(--cyan);text-decoration:underline}.zc-swatch{display:inline-block;width:.95em;height:.95em;border-radius:50%;border:1px solid #dce1ed;margin-right:.35em;vertical-align:-.06em}.zc-blue{background:#438cff}.zc-yellow{background:#ffd34d}.zc-black{background:#08080a}.crow[data-c^="atEndCoin."] .nm{font-size:16px}.crow[data-c^="atEndCoin."] .mn{font-size:13px}.crow[data-c^="atEndCoin."] .plus{width:44px;height:44px}</style>';
  const coinMark=(id,name)=>'<span class="zc-swatch zc-'+id+'" aria-hidden="true"></span>'+name;
  const coinSum=S=>coinRows.reduce((n0,[id])=>n0+n(S,'atEndCoin',id),0);
  const coinSummary=S=>coinRows.filter(([id])=>n(S,'atEndCoin',id)>0).map(([id,name])=>name+'×'+n(S,'atEndCoin',id)).join('・');
  const section=(ctx,k)=>'<section class="sec"><div class="sec-h">'+groups[k].label+'</div><div class="cgrid">'+groups[k].rows.map(([id,name,note,rank])=>(k==='atEndCoin'?ctx.crow(k+'.'+id,name,note,rank>0).replace('<div class="nm">'+name+'</div>','<div class="nm">'+coinMark(id,name)+'</div>'):ctx.crow(k+'.'+id,name,note,rank>0))).join('')+'</div>'+(hints[k]?'<div class="hint">'+hints[k]+'</div>':'')+'</section>';
  function input(ctx){
    const S=ctx.S;
    return css+'<section class="sec"><div class="sec-h">当選ごとのG<span class="sub" data-glog-sum>'+games(S)+'G ／ '+log(S).length+'件</span></div>'+
      '<div class="inrow"><label for="gameLogIn">通常時のG数</label><input type="number" min="1" step="1" inputmode="numeric" id="gameLogIn" aria-describedby="gameLogWarning" placeholder="0"><button type="button" class="hd-btn" data-action="addGameLog">追加</button></div><div id="gameLogWarning" class="ban-g-warning" role="alert"></div>'+
      '<div class="ban-actions"><button type="button" class="hd-btn" data-action="popGameLog" '+(log(S).length?'':'disabled')+'>最後の1件を取り消す</button></div>'+
      '<div class="hint">当選までの通常時のG数を、前に入力した区間と重ならないように記録します。ボーナスやATを含む総回転数は入れません。</div></section>'+
      section(ctx,'counts');
  }
  function suggest(ctx){
    return coinStyle+section(ctx,'trophy')+'<p class="hint ban-links"><a href="'+source+'#:~:text=ケロット柄" target="_blank" rel="noopener">トロフィーの出典を見る</a></p>'+
      section(ctx,'endScreen')+section(ctx,'episodeKind')+section(ctx,'atEndCoin')+'<p class="hint ban-links"><a href="'+source+'" target="_blank" rel="noopener">終了画面・エピソードの出典（ちょんぼりすた）</a></p>';
  }
  function refs(){
    const {render,table,panel,pair,signTables,odds,pct}=window.checkerRefTools();
    const spec=odds(['CZ','ボーナス'],reference.map(([,cz,b,p])=>[cz,b,p]))+
      pair('天井と短縮','区間','規定G数＋α',[
        ['CZ間','200・300・400Gでシズノ覚醒ゾーン'],['ボーナス間','831Gで成功濃厚のシズノ覚醒ゾーン'],
        ['設定変更後','CZ間最大200G／ボーナス間599G'],['ハル決戦敗北後にZS転落','次のボーナス間は200G＋αへの短縮濃厚']
      ],'液晶はCZ間。ボーナス間はデータカウンターで確認。変則押しでは天井までの残りG数が減りません。');
    const ratePanel=(label,headers,values,note='')=>panel(label,pct(headers,values)+(note?'<p>'+note+'</p>':''));
    const zsReset=[
      [30.5,27.3,20.3,12.5,6.3,2.3,0.8],[30.5,27.3,20.3,12.5,6.3,2.3,0.8],
      [28.9,27.3,20.3,13.3,7.0,2.3,0.8],[28.9,27.3,20.3,13.3,7.0,2.3,0.8],
      [23.4,27.3,20.3,14.1,11.7,2.3,0.8],[23.4,27.3,20.3,14.1,11.7,2.3,0.8]
    ];
    const newDiff=
      ratePanel('通常滞在時｜レア役別CZ当選率',['弱レア役','ゼーガ目','強レア役'],[
        [0.4,7.4,40.2],[0.4,8.2,41.4],[0.8,10.2,44.5],[1.2,11.3,46.9],[1.2,11.7,51.2],[1.6,12.5,52.3]
      ],'弱レア役：弱チェリー・スイカ。強レア役：強チェリー・チャンス目。通常と高確で当選率が大きく違うため、状態が分からないときは目安として見てください。')+
      ratePanel('高確滞在時｜レア役別CZ当選率',['弱レア役','ゼーガ目','強レア役'],[
        [1.2,25.0,66.4],[2.0,25.8,69.1],[3.1,28.1,74.2],[4.7,28.9,74.6],[7.4,33.6,81.3],[7.8,34.4,82.4]
      ],'夕方ステージは高確を示唆するだけで確定ではありません。超高確中や前兆中は区別してください。')+
      panel('CZ当選時｜初期レベルクリア',table(['設定','ゼーガ目','強レア役'],[
        [1,'なし','0.8%'],[2,'なし','0.8%'],[3,'なし','0.8%'],[4,'0.4%','1.2%'],[5,'0.4%','2.0%'],[6,'0.4%','2.3%']
      ])+'<p>当選時の抽選でLv1クリアから開始。EXはLv1・Lv2クリア、輪廻の絆なら成功濃厚。CZ本前兆中のレア役でのレベルアップとは別です。</p>')+
      ratePanel('通常時｜狙え高確率への移行',['リプレイ2連','リプレイ3連以上'],[
        [12.1,25.0],[12.9,28.1],[13.7,29.7],[14.8,33.2],[16.8,35.9],[18.0,37.5]
      ],'通常時のリプレイ連が契機。AT中のボーナス高確とは別です。')+
      ratePanel('弱チェリー｜高確・超高確への移行',['高確','超高確'],[
        [49.2,0.8],[50.0,0.8],[51.2,0.8],[51.6,3.1],[59.4,3.1],[60.2,3.1]
      ])+
      ratePanel('スイカ｜高確・超高確への移行',['高確','超高確'],[
        [10.2,4.7],[10.2,4.7],[10.2,4.7],[10.5,4.7],[13.3,5.9],[14.1,6.3]
      ],'100Gごとの超高確移行抽選もあるため、移行の契機が不明な回はレア役契機と扱いません。')+
      panel('リセット時のZSレベル',pct(['Lv1','Lv2','Lv3','Lv4'],zsReset.map(r=>r.slice(0,4)))+
        pct(['Lv5','Lv6','Lv7'],zsReset.map(r=>r.slice(4)))+
        '<p>設定変更時の振り分け。サブ液晶の枠色はZSレベルまたはCZスルー残り回数の示唆であり、一方を確定できません。</p>');
    const diff=panel('通常時エピソード当選率',table(['設定','通常時エピソード'],reference.map(([s,,,,e])=>[s,'1/'+e.toLocaleString('en-US')]))+
      '<p>ボーナス＋ゼーガバースト濃厚。ゼーガ目契機なら高設定濃厚。CZ・ボーナス初当りはAを参照。</p>',true)+
      pair('成功濃厚のシズノ覚醒ゾーン','契機','示唆',[['ボーナス間天井以外','高設定期待度UP'],['ゼーガ目','高設定濃厚']],'CZ本前兆中のレア役による内部レベルアップは除きます。')+newDiff;
    const signs=signTables([['ケロットトロフィー',groups.trophy.rows,'ボーナス終了時のサブ液晶で確認。']])+
      panel('エピソード番号と示唆',table(['番号','題名','示唆'],episodeHints)+'<p>番号だけで設定や成立契機は確定しません。通常時の直撃か分からない場合、スロプラNEXTの番号別回数を通常時エピソードへ足さないでください。</p>')+
      pair('サブ液晶','キャラ','示唆',[['カノウ・トオル','設定2以上濃厚']])+
      pair('AT終了時のコイン','色','示唆',coinRows.map(([id,name,hint])=>[coinMark(id,name),hint]),'ゼーガバースト終了画面のリール右横。ボーナス終了時のケロットトロフィーとは別です。');
    const play=panel('枠色で見るZSレベル・CZスルー残り回数',table(['色','ZSレベル','残り'],[
      ['白','基本','基本'],['青','2以上','6回以下'],['黄','3以上','5回以下'],['緑','4以上','4回以下'],['桃','5以上','3回以下'],['赤','6以上','1回以下'],['紫','7','次回上位CZ'],['黒','輪廻の絆濃厚','不明']
    ])+'<p>50G、150G、250G…が目安。ムービーでずれる場合あり。強い方の示唆が出るため、どちらを示すかは判別できません。紫はLv7または次回上位CZ濃厚。</p>',true)+
      pair('終了時に確認すること','場面','確認点',[
        ['CZ失敗','泣きの1Gと数Gのステージ移行演出'],['キョウ＆ハル＆シズノ','次回ハル決戦濃厚'],
        ['ボーナス後','ZSは20G＋αの後に転落抽選。通常画面でも潜伏あり'],['上位AT後','ゼーガシステム輪廻の終了を確認']
      ],'<a href="zegapain-etr-reset.html">設定変更後の実戦記事</a>')+
      pair('超高確中｜CZ当選率（全設定共通）','成立役','当選率',[
        ['リプレイ','12.5%'],['弱レア役','30.1%'],['ゼーガ目','55.5%'],['強レア役','100.0%']
      ],'高確は20G、超高確は25Gの保証。100Gごとの抽選もあり、北極デフテラステージは超高確を示唆。月光ステージ（前兆）中にも内部的に超高確へ移行する場合があります。')+
      panel('CZ失敗時のZS発動率（設定1のみ）',table(['ZSレベル','設定1'],['28.2','29.1','32.1','36.3','39.0','40.2','41.6'].map((v,i)=>['Lv'+(i+1),v+'%']))+
        '<p>設定2〜6は未公表。設定1の値しか判明していないため、設定間の比較はできません。</p>');
    return coinStyle+render([spec,diff,signs,play],'<a href="'+window.CheckerConfigs.zegapainetr.sourceUrl+'" target="_blank" rel="noopener">ちょんぼりすた様（12/28 追加解析確認）</a><br><a href="'+episodeSource+'" target="_blank" rel="noopener">一撃（通常時）</a><br><a href="'+officialEpisodes+'" target="_blank" rel="noopener">スロプラNEXT（題名）</a><br><a href="'+episodeHintsSource+'" target="_blank" rel="noopener">なな徹（示唆）</a>');
  }
  function template(ctx){
    const S=ctx.S;
    return '設定判別メモ｜'+title+'\n記録した通常G '+games(S)+'G／'+counts(S).map(({label,value})=>label+' '+value+'回').join('／')+'／確定演出 '+strongCount(S)+'回\n'+
      keys.map(k=>{const records=groups[k].rows.filter(r=>n(S,k,r[0])>0);return records.length?'\n■'+groups[k].label+'\n'+records.map(r=>r[1]+' ×'+n(S,k,r[0])).join('\n')+'\n':'';}).join('')+'\nby slot-tools.jp\n解析出典:ちょんぼりすた・一撃';
  }
  window.CheckerConfigs.zegapainetr={
    uiV2:true,nanaCollab:false,storageKey:'zegapainetr-checker-v1',defaults,mergeKeys:keys,sourceUrl:source,normalizeState,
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
    share:{title:title+' 設定判別メモ',hashtags:'#ゼーガペインETR #設定判別'},
    card:{title,metaText:(ctx,date)=>date+'  記録した通常G '+games(ctx.S)+'G',titleFitMax:650,
      footerTags:'#ゼーガペインETR #設定判別',downloadName:'zegapainetr_check.png',detailDownloadName:'zegapainetr_check_detail.png',
      blocks:({S})=>[['覚醒ゾーン',n(S,'counts','cz')+'回'],['覚醒ゾーンEX',n(S,'counts','czEx')+'回'],['輪廻の絆',n(S,'counts','czRinne')+'回'],['ボーナス初当り',n(S,'counts','bonus')+'回']],
      chart:({S})=>({title:'カウント',x:115,step:220,width:80,items:[
        {label:'覚醒ゾーン',value:n(S,'counts','cz')},{label:'覚醒ゾーンEX',value:n(S,'counts','czEx')},
        {label:'輪廻の絆',value:n(S,'counts','czRinne')},{label:'ボーナス初当り',value:n(S,'counts','bonus')}
      ]}),
      bottom:({S})=>({title:'サマリー',startY:760,rowGap:44,fontSize:22,columns:[
        {x:70,items:[{text:best(S),value:strongCount(S),active:strongCount(S)>0,color:'#ffc94d'},{text:'トロフィー '+strongCount(S)+'回',value:strongCount(S)}]},
        {x:560,items:[{text:'通常時エピソード '+n(S,'counts','episode')+'回',value:n(S,'counts','episode')},...(coinSum(S)>0?[{text:'AT終了コイン '+coinSummary(S),value:coinSum(S),color:'#6fd8ff'}]:[])]}
      ]}),
      detail:({S})=>keys.map(k=>({title:groups[k].label,items:groups[k].rows.filter(r=>n(S,k,r[0])>0).map(r=>({label:r[1],value:n(S,k,r[0]),hot:r[3]>0}))}))
    }
  };
})();
