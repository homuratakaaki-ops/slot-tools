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
      ['heroine','ヒロイン集合','示唆は調査中',0],['kyoHaruShizuno','キョウ＆ハル＆シズノ','示唆は調査中',0]
    ]},
    // 12/7追補2：エピソードボーナスの種類。通常時の直撃かどうかに関係なく記録する（通常時エピソードの回数とは別）。
    episodeKind:{label:'エピソードボーナスの種類',rows:episodeHints.map(([no,name,hint])=>['ep'+no,no+' '+name,hint,0])}
  };
  const hints={
    counts:'CZは突入した種類を1つだけ記録。CZからボーナスに当たったら、CZとボーナス初当りを各1回数えます。',
    trophy:'ボーナス終了時にサブ液晶へ出たものを記録。リール右横のメダルとは別です。',
    endScreen:'ボーナス終了時に出た画面を1回記録します。10種類とも示唆内容は出典で調査中のため、回数の記録だけで設定は推測しません。',
    episodeKind:'エピソードボーナスで流れた話を記録します。示唆は期待度アップで、確定ではありません。通常時に直撃したエピソードは、入力タブの「通常時エピソード」にも1回記録します（種類の記録は直撃以外でも構いません）。'
  };
  const keys=Object.keys(groups);
  const defaults={gameLog:[],...Object.fromEntries(keys.map(k=>[k,Object.fromEntries(groups[k].rows.map(r=>[r[0],0]))])),img:null,iconChoice:null};
  const integer=v=>Number.isSafeInteger(Number(v))&&Number(v)>=0?Number(v):0;
  const n=(S,k,id)=>integer(S[k]?.[id]);
  const log=S=>Array.isArray(S.gameLog)?S.gameLog:[];
  const games=S=>log(S).reduce((a,b)=>a+b,0);
  const counts=S=>groups.counts.rows.map(([id,label])=>({label,value:n(S,'counts',id)}));
  const strong=S=>['trophy'].flatMap(k=>groups[k].rows.filter(r=>r[3]>0).map(r=>({rank:r[3],label:r[1],value:n(S,k,r[0])}))).filter(r=>r.value>0).sort((a,b)=>b.rank-a.rank);
  const strongCount=S=>strong(S).reduce((sum,r)=>sum+r.value,0);
  const best=S=>{const r=strong(S)[0];return r?'濃厚：設定'+r.rank+(r.rank===6?'':'以上')+' ×'+r.value:'設定濃厚 なし';};
  const normalizeState=S=>{
    S.gameLog=log(S).map(integer).filter(v=>v>0);
    for(const k of keys){
      const given=S[k];
      S[k]=given&&typeof given==='object'&&!Array.isArray(given)?{...given}:{};
      for(const [id] of groups[k].rows)S[k][id]=integer(S[k][id]);
    }
    return S;
  };
  const css='<style>.ban-actions{display:flex;gap:8px;flex-wrap:wrap;margin:7px 0}.ban-actions button,#gameLogIn+button{min-height:44px}.ban-card{width:100%;font-size:12px;border-collapse:collapse}.ban-card td,.ban-card th{padding:8px 3px;border-bottom:1px solid var(--line);text-align:right}.ban-card td:first-child,.ban-card th:first-child{text-align:left}.ban-links a{color:var(--cyan);text-decoration:underline}.ban-g-warning:not(:empty){margin-top:6px;font-size:13px;color:#ffc94d}</style>';
  const section=(ctx,k)=>'<section class="sec"><div class="sec-h">'+groups[k].label+'</div><div class="cgrid">'+groups[k].rows.map(([id,name,note,rank])=>ctx.crow(k+'.'+id,name,note,rank>0)).join('')+'</div>'+(hints[k]?'<div class="hint">'+hints[k]+'</div>':'')+'</section>';
  function input(ctx){
    const S=ctx.S;
    return css+'<section class="sec"><div class="sec-h">当選ごとのG<span class="sub" data-glog-sum>'+games(S)+'G ／ '+log(S).length+'件</span></div>'+
      '<div class="inrow"><label for="gameLogIn">通常時のG数</label><input type="number" min="1" step="1" inputmode="numeric" id="gameLogIn" aria-describedby="gameLogWarning" placeholder="0"><button type="button" class="hd-btn" data-action="addGameLog">追加</button></div><div id="gameLogWarning" class="ban-g-warning" role="alert"></div>'+
      '<div class="ban-actions"><button type="button" class="hd-btn" data-action="popGameLog" '+(log(S).length?'':'disabled')+'>最後の1件を取り消す</button></div>'+
      '<div class="hint">当選までの通常時のG数を、前に入力した区間と重ならないように記録します。ボーナスやATを含む総回転数は入れません。</div></section>'+
      section(ctx,'counts');
  }
  function suggest(ctx){
    return section(ctx,'trophy')+'<p class="hint ban-links"><a href="'+source+'#:~:text=ケロット柄" target="_blank" rel="noopener">トロフィーの出典を見る</a></p>'+
      section(ctx,'endScreen')+section(ctx,'episodeKind')+'<p class="hint ban-links"><a href="'+source+'" target="_blank" rel="noopener">終了画面・エピソードの出典（ちょんぼりすた）</a></p>';
  }
  function refs(){
    return css+'<section class="sec"><div class="sec-h">設定別 初当り・出玉率</div><table class="ban-card"><thead><tr><th scope="col">設定</th><th scope="col">CZ初当り</th><th scope="col">ボーナス<br>初当り</th><th scope="col">出玉率</th><th scope="col">通常時<br>エピソード</th></tr></thead><tbody>'+
      reference.map(([s,c,a,p,e])=>'<tr><th scope="row">'+s+'</th><td>1/'+c.toFixed(1)+'</td><td>1/'+a.toFixed(1)+'</td><td>'+p.toFixed(1)+'%</td><td>1/'+e.toLocaleString('en-US')+'</td></tr>').join('')+
      '</tbody></table><p class="hint ban-links">出典：<a href="'+source+'" target="_blank" rel="noopener">ちょんぼりすた</a>（スペック）、<a href="'+episodeSource+'" target="_blank" rel="noopener">一撃</a>（通常時のエピソード当選率）。いずれも第三者解析の掲載値です。</p></section>'+
      '<section class="sec" id="episode-hints"><div class="sec-h">エピソード番号と示唆</div><table class="ban-card"><thead><tr><th scope="col">番号</th><th scope="col">エピソード</th><th scope="col">示唆</th></tr></thead><tbody>'+
      episodeHints.map(([id,name,hint])=>'<tr><th scope="row">'+id+'</th><td>'+name+'</td><td>'+hint+'</td></tr>').join('')+
      '</tbody></table><p class="hint">番号だけで設定や成立契機は確定しません。通常時の直撃か分からない場合、スロプラNEXTの番号別回数を通常時エピソードへ足さないでください。</p><p class="hint ban-links">番号・題名：<a href="'+officialEpisodes+'" target="_blank" rel="noopener">山佐ネクスト（スロプラNEXT）</a>。示唆：<a href="'+source+'" target="_blank" rel="noopener">ちょんぼりすた</a>、<a href="'+episodeHintsSource+'" target="_blank" rel="noopener">なな徹</a>（第三者解析）。</p></section>';
  }
  function template(ctx){
    const S=ctx.S;
    return '設定判別メモ｜'+title+'\n記録した通常G '+games(S)+'G／'+counts(S).map(({label,value})=>label+' '+value+'回').join('／')+'／確定演出 '+strongCount(S)+'回\n'+
      keys.map(k=>{const records=groups[k].rows.filter(r=>n(S,k,r[0])>0);return records.length?'\n■'+groups[k].label+'\n'+records.map(r=>r[1]+' ×'+n(S,k,r[0])).join('\n')+'\n':'';}).join('')+'\nby slot-tools.jp\n解析出典:ちょんぼりすた・一撃';
  }
  window.CheckerConfigs.zegapainetr={
    uiV2:true,nanaCollab:false,storageKey:'zegapainetr-checker-v1-test',defaults,mergeKeys:keys,sourceUrl:source,normalizeState,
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
        {x:560,items:[{text:'通常時エピソード '+n(S,'counts','episode')+'回',value:n(S,'counts','episode')}]}
      ]}),
      detail:({S})=>keys.map(k=>({title:groups[k].label,items:groups[k].rows.filter(r=>n(S,k,r[0])>0).map(r=>({label:r[1],value:n(S,k,r[0]),hot:r[3]>0}))}))
    }
  };
})();
