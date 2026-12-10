// Lアサルトリリィ。出典・採否の根拠：docs/specs/assaultlily-checker-v01.md
(function(){
  'use strict';
  if(typeof window==='undefined')return;
  window.CheckerConfigs=window.CheckerConfigs||{};
  const title='Lアサルトリリィ';
  const source='https://1geki.jp/slot/l_assaultlily/0/';
  const media='https://www.redesign777.tokyo/Spec/SlotView?flag=True&amp;id=S2026091020353401';
  // 設定、ボーナス＋RUSH初当り分母、RUSH分母、出玉率。参照専用。
  const reference=[
    [1,273.4,417.7,97.5],[2,266.6,401.0,98.8],[3,257.0,377.4,100.5],
    [4,243.5,345.9,104.3],[5,232.3,320.4,107.8],[6,220.6,296.8,112.5]
  ];
  const groups={
    cz:{label:'通常時｜リリィチャレンジ',rows:[
      ['riri','梨璃CZ','突入ごとに1回'],
      ['yuyu','夢結CZ','突入ごとに1回'],
      ['schutz','シュッツエンゲルCZ','最初から突入したときに1回']
    ]},
    bonus:{label:'通常時のボーナス',rows:[
      ['bouquet','ボーナス','通常時の開始を1回']
    ]},
    rush:{label:'アサルトリリィRUSHの突入経路',rows:[
      ['direct','直行','通常時からの直行と確認できたとき'],
      ['cz','CZ経由','リリィチャレンジから直接RUSHへ'],
      ['garden','天上ノ庭経由','天上ノ庭チャレンジからRUSHへ'],
      ['bonus','ボーナス経由','ボーナス消化中のRUSH当選'],
      ['return','引き戻し','ボーナス・AT終了後にソメイヨシノステージを経てRUSH当選'],
      ['unknown','経路不明','RUSH突入は確認したが、経路は不明']
    ]},
    superRush:{label:'上位AT終了後',rows:[
      ['return','RUSH SUPER復帰','終了後に復帰したことを確認できたとき']
    ]}
  };
  const hints={
    cz:'RUSH中のボスヒュージ襲来（報酬CZ）とラストバレットジャッジメントは、通常時のCZに含めません。梨璃・夢結CZからシュッツエンゲルに昇格したときは、最初に入ったCZだけ数えます。天上ノ庭チャレンジは通常CZに足しません。',
    bonus:'RUSH中のエピソードボーナスなどは含めません。',
    rush:'1回のRUSH突入につき経路は1つ。ボーナス中にRUSHへ入っても、ボーナスとRUSHは別々に記録します。RUSH中の継続やSUPERへの昇格は、ここに足しません。',
    superRush:'ゲーム数や白7だけでは判定せず、SUPERへの復帰を見たときに記録します。'
  };
  const keys=Object.keys(groups);
  const defaults={gameLog:[],...Object.fromEntries(keys.map(k=>[k,Object.fromEntries(groups[k].rows.map(r=>[r[0],0]))])),img:null,iconChoice:null};
  const integer=v=>Number.isSafeInteger(Number(v))&&Number(v)>=0?Number(v):0;
  const n=(S,k,id)=>integer(S[k]?.[id]);
  const log=S=>Array.isArray(S.gameLog)?S.gameLog:[];
  const games=S=>log(S).reduce((a,b)=>a+b,0);
  const rows=(S,k)=>groups[k].rows.map(([id,label])=>({label,value:n(S,k,id)}));
  const total=(S,k)=>rows(S,k).reduce((sum,r)=>sum+r.value,0);
  const totals=S=>[
    {label:'通常CZ',value:total(S,'cz')},
    {label:'ボーナス',value:total(S,'bonus')},
    {label:'RUSH突入',value:total(S,'rush')}
  ];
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
  const section=(ctx,k)=>'<section class="sec"><div class="sec-h">'+groups[k].label+'</div><div class="cgrid">'+groups[k].rows.map(([id,name,note])=>ctx.crow(k+'.'+id,name,note,false)).join('')+'</div>'+(hints[k]?'<div class="hint">'+hints[k]+'</div>':'')+'</section>';
  function input(ctx){
    const S=ctx.S;
    return css+'<section class="sec"><div class="sec-h">当選ごとのG<span class="sub" data-glog-sum>'+games(S)+'G ／ '+log(S).length+'件</span></div>'+
      '<div class="inrow"><label for="gameLogIn">通常時のG数</label><input type="number" min="1" step="1" inputmode="numeric" id="gameLogIn" aria-describedby="gameLogWarning" placeholder="0"><button type="button" class="hd-btn" data-action="addGameLog">追加</button></div><div id="gameLogWarning" class="ban-g-warning" role="alert"></div>'+
      '<div class="ban-actions"><button type="button" class="hd-btn" data-action="popGameLog" '+(log(S).length?'':'disabled')+'>最後の1件を取り消す</button></div>'+
      '<div class="hint">確認できた通常時のG数だけを、区間が重ならないように記録します。RUSH中のG数や一日の総ゲーム数は足しません。</div></section>'+
      keys.map(k=>section(ctx,k)).join('');
  }
  // 示唆は開発元の開発トリビア 039〜043（2026/12/10）の表記のまま。参照表示のみで、入力・保存・カードには使わない。
  const trivia='https://spiky-crossalpha-trivia.jp/l-assaultlily/';
  const scenes=[
    {title:'AT終了時｜AT終了画面',url:trivia+'10991/',no:'042',head:['画面','示唆'],rows:[
      ['パターン1','デフォルト'],['パターン2','奇数示唆'],['パターン3','偶数示唆'],
      ['パターン4','高設定示唆（弱）'],['パターン5','高設定示唆（中）'],['パターン6','高設定示唆（強）'],
      ['パターン7','設定2以上!?'],['パターン8','設定4以上!?'],['パターン9','設定5以上!?'],['パターン10','設定6!?']],
      note:'画面の絵柄とパターン番号の対応は、開発元の記事の画像で確認してください。'},
    {title:'AT中｜獲得枚数のover表示',url:trivia+'11006/',no:'043',head:['表示','示唆'],rows:[
      ['246枚','設定2,4,6濃厚!?'],['456枚','設定4,5,6濃厚!?'],['555枚','設定5,6濃厚!?'],['666枚','設定6濃厚!?']]},
    {title:'ボーナス終了時｜ボーナス終了画面',url:trivia+'10983/',no:'041',head:['画面','示唆'],rows:[
      ['パターンA','デフォルト'],['パターンB','高設定示唆（弱）'],['パターンC','高設定示唆（強）']],
      note:'梨璃と夢結の画面は、AT確定の「赤ずきんエピソード」発生時専用の終了画面です。AT終了画面（パターン1〜10）とは別の表です。'},
    {title:'通常時｜チケット（50Gごと）',url:trivia+'10953/',no:'039',head:['色','示唆'],rows:[
      ['白','デフォルト'],['青','規定ゲーム数最大を否定（弱）'],['黄','規定ゲーム数最大を否定（強）'],
      ['緑','残り300G以内！？'],['赤','残り200G以内！？'],['紫','残り100G以内！？'],
      ['黒','設定1否定！？'],['虹','最高設定！？']],
      note:'規定ゲーム数最大は800G＋α。'},
    {title:'通常時｜アイキャッチ',url:trivia+'10965/',no:'040',head:['キャラ','示唆'],rows:[
      ['梨璃','デフォルト'],['楓','偶数設定示唆(弱)'],['二水（ふみ）','奇数設定示唆(弱)'],
      ['神琳（しぇんりん）','偶数且つ高設定示唆(弱)'],['雨嘉（ゆーじあ）','奇数且つ高設定示唆(弱)'],
      ['梅（まい）','本前兆期待度UP 中'],['夢結','本前兆期待度UP 大'],
      ['鶴紗（たづさ）','リフレインモード示唆or高設定示唆(中)'],['ミリアム','リフレインモード示唆or高設定示唆(強)'],
      ['美鈴','次回確定ボーナス示唆']],
      note:'通常時のアイキャッチです。エンディング中にレア役を引いたあとのPUSHとは別の演出です。'}
  ];
  const sceneHtml=s=>'<section class="sec"><div class="sec-h">'+s.title+'</div><table class="ban-card ban-hint"><thead><tr><th scope="col">'+s.head[0]+'</th><th scope="col">'+s.head[1]+'</th></tr></thead><tbody>'+
    s.rows.map(([a,b])=>'<tr><th scope="row">'+a+'</th><td>'+b+'</td></tr>').join('')+'</tbody></table>'+
    (s.note?'<p class="hint">'+s.note+'</p>':'')+'<p class="hint ban-links">出典：<a href="'+s.url+'" target="_blank" rel="noopener">開発元 開発トリビア '+s.no+'</a></p></section>';
  function suggest(){
    return css+'<style>.ban-hint td,.ban-hint th{text-align:left}</style>'+scenes.map(sceneHtml).join('')+
      '<section class="sec"><div class="sec-h">エンディング中｜レア役後のPUSH</div>'+
      '<div class="hint">エンディング中にレア役を引いたあとPUSHで出るボイス・ボタン色は、上の通常時アイキャッチやAT終了画面とは別の演出です。設定ごとの対応が確認できたものは現在掲載していません。</div>'+
      '<p class="hint"><a href="'+source+'" target="_blank" rel="noopener">参考：確認できる場面（一撃）</a></p></section>';
  }
  function refs(){
    return css+'<section class="sec"><div class="sec-h">設定別確率・出玉率</div><table class="ban-card"><thead><tr><th scope="col">設定</th><th scope="col">初当り合算</th><th scope="col">RUSH</th><th scope="col">出玉率</th></tr></thead><tbody>'+
      reference.map(([s,c,a,p])=>'<tr><th scope="row">'+s+'</th><td>1/'+c.toFixed(1)+'</td><td>1/'+a.toFixed(1)+'</td><td>'+p.toFixed(1)+'%</td></tr>').join('')+
      '</tbody></table><p class="hint">初当り合算＝ボーナス＋アサルトリリィRUSH。RUSH列は単独の掲載値です。記録欄の回数を足した数は、参照表の初当り合算として扱いません。</p><p class="hint ban-links">出典：<a href="'+source+'" target="_blank" rel="noopener">一撃</a>・<a href="'+media+'" target="_blank" rel="noopener">Re.design</a>（解析・業界資料）。</p></section>'+
      '<section class="sec"><div class="sec-h">天上ノ庭チャレンジ</div><p class="hint">天上ノ庭で梨璃・夢結の両方がMAXになると突入。その時点を追加0回とし、以後どちらかが500ptになるごとに報酬が上がります。追加1回は青エフェクトの白7でRUSH、追加2回は赤エフェクトの白7で初回200枚以上!?、追加3回は金7で初回300枚以上!?（いずれもRUSH）。通常時の500pt到達時のランプはCZ期待度の示唆で、別の場面です。</p><p class="hint ban-links">出典：<a href="https://spiky-crossalpha-trivia.jp/l-assaultlily/10807/" target="_blank" rel="noopener">開発記事 #030</a>・<a href="https://spiky-crossalpha-trivia.jp/l-assaultlily/10815/" target="_blank" rel="noopener">#031</a>・<a href="https://spiky-crossalpha-trivia.jp/category/l-assaultlily/" target="_blank" rel="noopener">#027・#028</a></p></section>';
  }
  function template(ctx){
    const S=ctx.S;
    return '設定判別メモ｜'+title+'\n記録した通常G '+games(S)+'G／'+totals(S).map(({label,value})=>label+' '+value+'回').join('／')+'\n'+
      keys.map(k=>{const records=rows(S,k).filter(r=>r.value>0);return records.length?'\n■'+groups[k].label+'\n'+records.map(r=>r.label+' ×'+r.value).join('\n')+'\n':'';}).join('')+'\nby slot-tools.jp\n解析出典:一撃・Re.design';
  }
  window.CheckerConfigs.assaultlily={
    uiV2:true,nanaCollab:false,storageKey:'assaultlily-checker-v1',defaults,mergeKeys:keys,sourceUrl:source,normalizeState,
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
    share:{title:title+' 設定判別メモ',hashtags:'#アサルトリリィ #設定判別'},
    card:{title,metaText:(ctx,date)=>date+'  記録した通常G '+games(ctx.S)+'G',titleFitMax:650,
      footerTags:'#アサルトリリィ #設定判別',downloadName:'assaultlily_check.png',detailDownloadName:'assaultlily_check_detail.png',
      blocks:({S})=>totals(S).map(({label,value})=>[label,value+'回']),
      chart:({S})=>({title:'通常時のCZ',x:130,step:240,width:80,items:rows(S,'cz').map(r=>({...r,label:r.label.replace('シュッツエンゲルCZ','シュッツエンゲル')}))}),
      bottom:({S})=>{
        const [cz,bonus,rush]=totals(S).map(({label,value})=>({text:label+' '+value+'回',value}));
        const value=total(S,'superRush');
        return {title:'サマリー',startY:760,rowGap:44,fontSize:22,columns:[
          {x:70,items:[cz,bonus]},
          {x:560,items:[rush,{text:'SUPER復帰 '+value+'回',value}]}
        ]};
      },
      detail:({S})=>keys.map(k=>({title:groups[k].label,items:rows(S,k).filter(r=>r.value>0).map(r=>({label:r.label,value:r.value,hot:false}))}))
    }
  };
})();
