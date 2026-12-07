// スマスロ 快盗天使ツインエンジェル2。原典・採否は docs/specs/twin2-checker-v01.md。
(function(){
  'use strict';
  if(typeof window==='undefined')return;
  window.CheckerConfigs=window.CheckerConfigs||{};
  const title='快盗天使ツインエンジェル2';
  const source='https://chonborista.com/slot/sammy-slot/270149/';
  const official='https://www.sammy.co.jp/japanese/product/pachislot/sp_twi_an_p2/';
  // 設定、BB（SBB込み）・MB・合算の分母、出玉率の範囲。参照専用。
  const reference=[
    [1,273.1,448.9,169.8,'97.9〜99.4%'],[2,267.5,436.9,165.9,'99.0〜100.5%'],
    [3,262.1,425.6,162.2,'101.3〜102.8%'],[4,253.0,344.9,146.0,'105.0〜106.6%'],
    [5,248.2,337.8,143.1,'107.0〜108.7%'],[6,243.6,331.0,140.3,'109.0〜110.8%']
  ];
  const rows=[['bb','BB（SBB込み）','SBB・同色BB・異色BBはここに1回'],['mb','MB','ミドルボーナス']];
  const trophies=[['bronze','銅',2],['silver','銀',3],['gold','金',4],['kirin','キリン柄',5],['rainbow','レインボー',6]];
  const trophyHint=min=>'設定'+min+(min===6?'濃厚':'以上濃厚');
  const defaults={counts:{bb:0,mb:0},trophies:Object.fromEntries(trophies.map(([id])=>[id,0])),img:null,iconChoice:null};
  const integer=v=>Number.isSafeInteger(Number(v))&&Number(v)>=0?Number(v):0;
  const n=(S,id)=>integer(S.counts?.[id]);
  const sum=S=>n(S,'bb')+n(S,'mb');
  const counts=S=>rows.map(([id,label])=>({label,value:n(S,id)}));
  function normalizeState(S){
    const old=S.counts;
    S.counts=old&&typeof old==='object'&&!Array.isArray(old)?{...old}:{};
    for(const [id] of rows)S.counts[id]=integer(S.counts[id]);
    const oldTrophies=S.trophies;
    S.trophies=oldTrophies&&typeof oldTrophies==='object'&&!Array.isArray(oldTrophies)?{...oldTrophies}:{};
    for(const [id] of trophies)S.trophies[id]=integer(S.trophies[id]);
    return S;
  }
  const css='<style>.twin-table{width:100%;font-size:clamp(10px,3.2vw,12px);border-collapse:collapse}.twin-table td,.twin-table th{padding:7px 2px;border-bottom:1px solid var(--line);text-align:right;white-space:nowrap}.twin-table th:first-child{text-align:left}.twin-links a{color:var(--cyan);text-decoration:underline}</style>';
  function input(ctx){
    return '<section class="sec"><div class="sec-h">ボーナス<span class="sub" data-twin-total>合計 '+sum(ctx.S)+'回</span></div><div class="cgrid">'+
      rows.map(([id,label,note])=>ctx.crow('counts.'+id,label,note)).join('')+'</div>'+
      '<div class="hint">ARTの突入・継続だけでは数えません。ボーナス1回につき、BBかMBのどちらか一方を押します。</div></section>';
  }
  function trophyCounts(S){
    return trophies.map(([id,label])=>({label,value:integer(S.trophies?.[id])})).filter(r=>r.value>0);
  }
  function suggest(ctx){
    return css+'<section class="sec"><div class="sec-h">サミートロフィー</div><div class="cgrid">'+
      trophies.map(([id,label,min])=>ctx.crow('trophies.'+id,label,trophyHint(min))).join('')+'</div>'+
      '<p class="hint">ボーナス終了後に実際に出たトロフィーだけを記録します。キャラの装飾「トロフィーカスタム」とは別です。</p>'+
      '<p class="hint twin-links"><a href="'+source+'#:~:text=サミートロフィー" target="_blank" rel="noopener">ちょんぼりすた（本機の示唆）</a></p></section>'+'<section class="sec"><div class="sec-h">MB中のボイス</div>'+
      '<p class="hint">MB中に左リールでカバン・カバン・ベルを一度狙うと、成功時にボイスが出ます。ボイス別の意味は確認できていないため、ボイスから設定を絞らないでください。</p>'+
      '<p class="hint twin-links"><a href="'+source+'#:~:text=MB中は左リールに2連カバン" target="_blank" rel="noopener">確認手順の出典</a></p></section>';
  }
  function refs(){
    return css+'<section class="sec"><div class="sec-h">設定別 ボーナス確率・出玉率</div><table class="twin-table"><thead><tr><th scope="col">設定</th><th scope="col">BB</th><th scope="col">MB</th><th scope="col">合算</th><th scope="col">出玉率</th></tr></thead><tbody>'+
       reference.map(([s,b,m,t,p])=>'<tr><th scope="row">'+s+'</th><td>1/'+b.toFixed(1)+'</td><td>1/'+m.toFixed(1)+'</td><td>1/'+t.toFixed(1)+'</td><td>'+p+'</td></tr>').join('')+
       '</tbody></table><p class="hint">BBの数値にはSBBを含みます。ARTは半完走型で、ボーナスの成立から告知・入賞まで間が空くことがあります。ホールの表示器の確率は掲載値と同じ条件で比較できないため、回数だけを記録します。</p><p class="hint twin-links">出典：<a href="'+source+'#:~:text=1%2F273.1" target="_blank" rel="noopener">ちょんぼりすた（掲載値）</a> · <a href="'+official+'" target="_blank" rel="noopener">サミー公式製品情報</a></p></section>';
  }
  function template({S}){
    const observed=trophyCounts(S);
    return '設定判別メモ｜'+title+'\nBB（SBB込み） '+n(S,'bb')+'回／MB '+n(S,'mb')+'回／ボーナス合計 '+sum(S)+'回'+(observed.length?'\nサミートロフィー：'+observed.map(({label,value})=>label+' '+value+'回').join('／'):'')+'\n\nby slot-tools.jp\n解析出典：ちょんぼりすた';
  }
  window.CheckerConfigs.twin2={
    uiV2:true,nanaCollab:false,storageKey:'twin2-checker-v1-test',defaults,mergeKeys:['counts','trophies'],sourceUrl:source,normalizeState,
    pages:(ctx,card)=>[()=>input(ctx),()=>suggest(ctx),refs,card],
    template,compactTemplate:template,
    share:{title:title+' 設定判別メモ',hashtags:'#ツインエンジェル2 #設定判別'},
    card:{title,hideGames:true,titleFitMax:650,
      footerTags:'#ツインエンジェル2 #設定判別',downloadName:'twin2_check.png',detailDownloadName:'twin2_check_detail.png',
      blocks:({S})=>[...counts(S).map(({label,value})=>[label,value+'回']),['ボーナス合計',sum(S)+'回']],
      chart:({S})=>({title:'ボーナス回数',x:130,step:230,width:80,items:counts(S)}),
      bottom:({S})=>({title:'サマリー',startY:760,rowGap:44,fontSize:22,columns:[
        {x:70,items:[{text:'BB（SBB込み） '+n(S,'bb')+'回',value:n(S,'bb')}]},
        {x:560,items:[{text:'MB '+n(S,'mb')+'回',value:n(S,'mb')} ]}
      ]}),
      detail:({S})=>[{title:'ボーナス',items:counts(S).filter(r=>r.value>0)},{title:'サミートロフィー',items:trophyCounts(S)}]
    }
  };
})();
