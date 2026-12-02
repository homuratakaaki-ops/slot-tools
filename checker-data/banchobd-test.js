// 押忍！番長番付。出典・採否の根拠：docs/specs/banchobd-checker-v01.md
(function(){
  'use strict';
  if(typeof window==='undefined')return;
  window.CheckerConfigs=window.CheckerConfigs||{};
  const title='押忍！番長番付';
  const source='https://chonborista.com/slot/daito-slot/268978/';
  const media='https://p-town.dmm.com/machines/5127';
  // 設定、CZ初当り分母、AT初当り分母、出玉率。参照専用。
  const reference=[
    [1,224.7,365.1,97.6],[2,207.4,315.6,98.6],[3,223.4,359.7,100.1],
    [4,199.6,282.1,105.0],[5,220.8,344.1,113.0],[6,194.8,272.3,114.0]
  ];
  // 行ID、表示名、説明、濃厚の下限（0は設定を絞らない）
  const groups={
    counts:{label:'初当り',rows:[
      ['czChallenge','漢磨きチャレンジ','通常時のCZ',0],
      ['czBattle','漢磨きバトル','通常時のCZ',0],
      ['at','AT初当り','轟チャンスの初当り',0]
    ]},
    atEnd:{label:'AT終了画面',rows:[
      ['day','昼','基本',0],['evening','夕方','偶数設定期待度UP',0],
      ['cheer','応援団','高設定期待度UP',0],
      ['botan','牡丹とサキの舎弟','設定4以上濃厚',4],
      ['maiBotan','舞衣と牡丹','設定5期待度UP',0],
      ['misaoShizuku','操と雫','設定6濃厚',6]
    ]},
    zoneVoice:{label:'番番ゾーン終了ボイス',rows:[
      ['copanda','コパンダ','設定2以上濃厚／漢磨きバトル本前兆濃厚',2],
      ['mai','舞衣','設定5期待度UP',0],
      ['misao','操','設定4以上濃厚／CZ本前兆濃厚',4],
      ['kongou','鋼鉄','設定6濃厚／CZ本前兆濃厚',6]
    ]}
  };
  const hints={
    counts:'通常時のCZとAT初当りを別々に数えます。CZからATに当たったらそれぞれ1回。CZから直接「轟チャンス絶」に入った場合もAT初当り1回。その後の昇格・継続や確認できた引き戻しは含めません。',
    zoneVoice:'番番ゾーン終了時、獲得pt表示中にPUSH。ATの終了ボイスではありません。'
  };
  const keys=Object.keys(groups);
  const defaults={gameLog:[],...Object.fromEntries(keys.map(k=>[k,Object.fromEntries(groups[k].rows.map(r=>[r[0],0]))])),img:null,iconChoice:null};
  const integer=v=>Number.isSafeInteger(Number(v))&&Number(v)>=0?Number(v):0;
  const n=(S,k,id)=>integer(S[k]?.[id]);
  const log=S=>Array.isArray(S.gameLog)?S.gameLog:[];
  const games=S=>log(S).reduce((a,b)=>a+b,0);
  const counts=S=>groups.counts.rows.map(([id,label])=>({label,value:n(S,'counts',id)}));
  const strong=S=>['atEnd','zoneVoice'].flatMap(k=>groups[k].rows.filter(r=>r[3]>0).map(r=>({rank:r[3],label:r[1],value:n(S,k,r[0])}))).filter(r=>r.value>0).sort((a,b)=>b.rank-a.rank);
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
      '<div class="hint">当選までの通常時だけのG数を、前に入力した区間と重ならないように記録。総回転数や区間不明のG数は入力しません。集計条件が未確認のため、実戦の1/xは表示しません。</div></section>'+
      section(ctx,'counts');
  }
  function suggest(ctx){
    return section(ctx,'atEnd')+section(ctx,'zoneVoice')+'<p class="hint ban-links"><a href="'+source+'#:~:text=牡丹とサキの舎弟" target="_blank" rel="noopener">AT終了画面を画像で確認</a></p>';
  }
  function refs(){
    return css+'<section class="sec"><div class="sec-h">設定別 初当り・出玉率</div><table class="ban-card"><thead><tr><th scope="col">設定</th><th scope="col">CZ初当り</th><th scope="col">AT初当り</th><th scope="col">出玉率</th></tr></thead><tbody>'+
      reference.map(([s,c,a,p])=>'<tr><th scope="row">'+s+'</th><td>1/'+c.toFixed(1)+'</td><td>1/'+a.toFixed(1)+'</td><td>'+p.toFixed(1)+'%</td></tr>').join('')+
      '</tbody></table><p class="hint ban-links">出典：<a href="'+source+'" target="_blank" rel="noopener">ちょんぼりすた</a>（第三者解析）。<a href="'+media+'" target="_blank" rel="noopener">DMMぱちタウン</a>は番番ゾーン終了ボイスのみ照合。リセット・引き戻し等の集計条件は未確認です。</p></section>';
  }
  function template(ctx){
    const S=ctx.S;
    return '設定判別メモ｜'+title+'\n記録した通常G '+games(S)+'G／'+counts(S).map(({label,value})=>label+' '+value+'回').join('／')+'／確定演出 '+strongCount(S)+'回\n'+
      keys.map(k=>{const records=groups[k].rows.filter(r=>n(S,k,r[0])>0);return records.length?'\n■'+groups[k].label+'\n'+records.map(r=>r[1]+' ×'+n(S,k,r[0])).join('\n')+'\n':'';}).join('')+'\nby slot-tools.jp\n解析出典:ちょんぼりすた（番番ゾーン終了ボイスはDMMぱちタウンも照合）';
  }
  window.CheckerConfigs.banchobd={
    uiV2:true,nanaCollab:false,storageKey:'banchobd-checker-v1-test',defaults,mergeKeys:keys,sourceUrl:source,normalizeState,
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
    share:{title:title+' 設定判別メモ',hashtags:'#番長番付 #設定判別'},
    card:{title,metaText:(ctx,date)=>date+'  記録した通常G '+games(ctx.S)+'G',titleFitMax:650,
      footerTags:'#番長番付 #設定判別',downloadName:'banchobd_check.png',detailDownloadName:'banchobd_check_detail.png',
      blocks:({S})=>[...counts(S).map(({label,value})=>[label,value+'回']),['確定演出','計'+strongCount(S)+'回']],
      chart:({S})=>({title:'カウント',x:130,step:240,width:80,items:counts(S)}),
      bottom:({S})=>{
        const [challenge,battle,at]=counts(S).map(({label,value})=>({text:label+' '+value+'回',value}));
        return {title:'サマリー',startY:760,rowGap:44,fontSize:22,columns:[
          {x:70,items:[{text:best(S),value:strongCount(S),active:strongCount(S)>0,color:'#ffc94d'},at]},
          {x:560,items:[challenge,battle]}
        ]};
      },
      detail:({S})=>keys.map(k=>({title:groups[k].label,items:groups[k].rows.filter(r=>n(S,k,r[0])>0).map(r=>({label:r[1],value:n(S,k,r[0]),hot:r[3]>0}))}))
    }
  };
})();
