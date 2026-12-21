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
  // データカウンタ・マイスロ上のボーナス合算の目安（サミー開発ボイス 2026/12/11、ちょんぼりすた 2026/12/10）。上の合算とは別の参考表。参照専用。
  const devVoice='https://www.develop-voice.sammy.co.jp/article/sp_twin2/577.html';
  const displayRef=[[1,178.1],[2,174.4],[3,170.9],[4,155.2],[5,152.7],[6,150.1]];
  const rows=[['bb','BB（SBB込み）','SBB・同色BB・異色BBはここに1回'],['mb','MB','ミドルボーナス']];
  // 当選契機。役名は出典の表記。カバン契機はBB以上のためMBには置かない。
  const triggers=[
    ['weak','弱チャンス目','弱チャンス目からの当選',true],['cherry','チェリー','チェリーからの当選',true],
    ['chance','チャンス目','チャンス目からの当選',true],['kaban','カバン','カバンからの当選（BB以上）',false],
    ['solo','単独','ベル・リプレイ・単独当選',true],['unknown','不明','契機が分からないとき',true]
  ];
  const trig=id=>triggers.filter(t=>id==='bb'||t[3]);
  const trophies=[['bronze','銅',2],['silver','銀',3],['gold','金',4],['kirin','キリン柄',5],['rainbow','レインボー',6]];
  const trophyHint=min=>'設定'+min+(min===6?'濃厚':'以上濃厚');
  const screens=[
    ['angel','ツインエンジェル','ツイン2'],['pair','テスラ＆ナイン','ツイン2'],['night','ミスティナイト','ツイン2'],
    ['mini','ミニキャラ集合','BREAK'],['twins','トゥニエイツ','BREAK'],['heart','犬のハート','BREAK']
  ];
  const seen=S=>screens.map(([key,label])=>({label,value:integer(S.confirm?.[key])})).filter(x=>x.value);
  const defaults={schemaVersion:2,confirm:Object.fromEntries(screens.map(([id])=>[id,0])),bb:Object.fromEntries(trig('bb').map(([id])=>[id,0])),mb:Object.fromEntries(trig('mb').map(([id])=>[id,0])),trophies:Object.fromEntries(trophies.map(([id])=>[id,0])),img:null,iconChoice:null};
  const integer=v=>Number.isSafeInteger(Number(v))&&Number(v)>=0?Number(v):0;
  const n=(S,id)=>trig(id).reduce((sum,[t])=>sum+integer(S[id]?.[t]),0);
  const byTrigger=(S,id)=>trig(id).map(([t,label])=>({label,value:integer(S[id]?.[t])}));
  const sum=S=>n(S,'bb')+n(S,'mb');
  const counts=S=>rows.map(([id,label])=>({label,value:n(S,id)}));
  function normalizeState(S,src=S){
    // 引数1つで呼ばれたときは S 自体が元データ。書き換える前に旧形式かどうかを控える。
    const old=src&&typeof src.counts==='object'&&src.counts?src.counts:null;
    const hadGroup=Object.fromEntries(rows.map(([id])=>[id,!!(src&&src[id])]));
    for(const [id] of rows){
      const given=S[id];
      S[id]=given&&typeof given==='object'&&!Array.isArray(given)?{...given}:{};
      for(const [t] of trig(id))S[id][t]=integer(S[id][t]);
      // 契機を分ける前の回数（counts.bb / counts.mb）は「不明」へ1回だけ移す。旧項目は捨てずに残す。
      if(!hadGroup[id]&&old)S[id].unknown+=integer(old[id]);
    }
    S.confirm={...S.confirm};
    for(const [id] of screens)S.confirm[id]=integer(S.confirm[id]);
    const oldTrophies=S.trophies;
    S.trophies=oldTrophies&&typeof oldTrophies==='object'&&!Array.isArray(oldTrophies)?{...oldTrophies}:{};
    for(const [id] of trophies)S.trophies[id]=integer(S.trophies[id]);
    S.schemaVersion=Math.max(2,integer(S.schemaVersion));
    return S;
  }
  const css='<style>.twin-table{width:100%;font-size:clamp(10px,3.2vw,12px);border-collapse:collapse}.twin-table td,.twin-table th{padding:7px 2px;border-bottom:1px solid var(--line);text-align:right;white-space:nowrap}.twin-table th:first-child{text-align:left}.twin-links a{color:var(--cyan);text-decoration:underline}</style>';
  function input(ctx){
    const S=ctx.S;
    return '<section class="sec"><div class="sec-h">ボーナス<span class="sub" data-twin-total>合計 '+sum(S)+'回</span></div>'+
      '<div class="hint">ボーナス1回につき、BBかMBの当選契機の行を1つだけ押します。BB・MBの回数と合計は自動で出ます。ARTの突入・継続だけでは数えません。</div></section>'+
      rows.map(([id,label])=>'<section class="sec"><div class="sec-h">'+label+'の当選契機<span class="sub" data-twin-sum="'+id+'">計 '+n(S,id)+'回</span></div><div class="cgrid">'+
        trig(id).map(([t,name,note])=>ctx.crow(id+'.'+t,name,note)).join('')+'</div></section>').join('')+
      '<div class="hint">カバン契機のボーナスはBB以上のため、MBにはカバンの行がありません。契機ごとの設定差は出典にまだ載っていないため、回数の記録だけです。</div>';
  }
  function trophyCounts(S){
    return trophies.map(([id,label])=>({label,value:integer(S.trophies?.[id])})).filter(r=>r.value>0);
  }
  function suggest(ctx){
    return css+'<section class="sec"><div class="sec-h">ボーナス確定画面<span class="sub">計'+seen(ctx.S).reduce((a,b)=>a+b.value,0)+'回</span></div>'+
      '<p class="hint">6種類とも高設定示唆。特定の設定は判明していません。終了時のエンドカードとは別で、BB・MB回数には加算されません。</p>'+
      ['ツイン2','BREAK'].map(mode=>'<h3 class="pair-mode">'+mode+'モード</h3><div class="cgrid">'+screens.filter(r=>r[2]===mode).map(([id,label])=>ctx.crow('confirm.'+id,label,'高設定示唆')).join('')+'</div>').join('')+
      '<p class="hint twin-links"><a href="'+source+'#:~:text=ボーナス確定画面" target="_blank" rel="noopener">ちょんぼりすたで画面を確認</a></p></section>'+
      '<section class="sec"><div class="sec-h">サミートロフィー</div><div class="cgrid">'+
      trophies.map(([id,label,min])=>ctx.crow('trophies.'+id,label,trophyHint(min))).join('')+'</div>'+
      '<p class="hint">ボーナス終了後に実際に出たトロフィーだけを記録します。キャラの装飾「トロフィーカスタム」とは別です。</p>'+
      '<p class="hint twin-links"><a href="'+source+'#:~:text=サミートロフィー" target="_blank" rel="noopener">ちょんぼりすた（本機の示唆）</a></p></section>'+'<section class="sec"><div class="sec-h">MB中のボイス</div>'+
      '<p class="hint">MB中に左リールでカバン・カバン・ベルを一度狙うと、成功時にボイスが出ます。ボイス別の意味は確認できていないため、ボイスから設定を絞らないでください。</p>'+
      '<p class="hint twin-links"><a href="'+source+'#:~:text=MB中は左リールに2連カバン" target="_blank" rel="noopener">確認手順の出典</a></p></section>';
  }
  function refs(){
    return css+'<section class="sec"><div class="sec-h">小役確率｜判明値と実戦値</div>'+
      '<p class="hint">マイスロの遊技結果と比較できます。ボーナスの当選契機を数えた回数とは別です。</p>'+
      '<table class="twin-table"><thead><tr><th>小役</th><th>設定1 判明値</th><th>設定6 実戦値</th></tr></thead><tbody>'+
      [['チェリー','83.6','68.9',482],['カバン','71.6','61.7',538],['チャンス目','107.8','107.5',309]].map(([role,a,b,n])=>'<tr><th>'+role+'</th><td>1/'+a+'</td><td>1/'+b+'（'+n+'回）</td></tr>').join('')+
      '</tbody></table><p class="hint" data-fold="no">設定6はちょんぼりすたの実戦4台、ボーナス中を除く33,213Gの参考値です。設定1のART中純ハズレは1/16384。</p>'+
      '<h3 class="pair-mode">設定2〜6の予想値（解析値未公表）</h3><table class="twin-table"><thead><tr><th>設定</th><th>チェリー</th><th>カバン</th></tr></thead><tbody>'+
      [[80.4,69.5],[77.5,67.6],[74.7,65.7],[72.2,64],[69.8,62.3]].map(([c,k],i)=>'<tr><th>'+(i+2)+'</th><td>1/'+c.toFixed(1)+'</td><td>1/'+k.toFixed(1)+'</td></tr>').join('')+
      '</tbody></table><p class="hint twin-links">予想値は設定6の実戦結果などをもとにした推定です。設定判別の計算には使いません。<a href="'+source+'#:~:text=小役確率" target="_blank" rel="noopener">出典：ちょんぼりすた</a></p></section>'+
      '<section class="sec"><div class="sec-h">設定別 ボーナス確率・出玉率</div><table class="twin-table"><thead><tr><th scope="col">設定</th><th scope="col">BB</th><th scope="col">MB</th><th scope="col">合算</th><th scope="col">出玉率</th></tr></thead><tbody>'+
       reference.map(([s,b,m,t,p])=>'<tr><th scope="row">'+s+'</th><td>1/'+b.toFixed(1)+'</td><td>1/'+m.toFixed(1)+'</td><td>1/'+t.toFixed(1)+'</td><td>'+p+'</td></tr>').join('')+
       '</tbody></table><p class="hint">BBの数値にはSBBを含みます。ARTは半完走型で、ボーナスの成立から告知・入賞まで間が空くことがあります。ホールの表示器の確率は上の掲載値と同じ条件で比較できないため、回数だけを記録します。</p><p class="hint twin-links">出典：<a href="'+source+'#:~:text=1%2F273.1" target="_blank" rel="noopener">ちょんぼりすた（掲載値）</a> · <a href="'+official+'" target="_blank" rel="noopener">サミー公式製品情報</a></p></section>'+
       '<section class="sec"><div class="sec-h">参考：データカウンタ・マイスロ上のボーナス合算</div><table class="twin-table twin-display"><thead><tr><th scope="col">設定</th><th scope="col">合算の目安</th></tr></thead><tbody>'+
       displayRef.map(([s,d])=>'<tr><th scope="row">'+s+'</th><td class="disp">1/'+d.toFixed(1)+'</td></tr>').join('')+
       '</tbody></table><p class="hint">上の「合算」（ボーナス成立ベースの公表値）とは別の数値です。半完走型のARTでは、リプレイなどでボーナスをすぐ揃えられないことがあるため、データカウンタやマイスロ上の合算は重くなります。消化ゲーム数など消化内容で変わる、大まかな目安です。データカウンタ・マイスロの数字と見比べるときだけ使ってください。このカウンターは表示器の確率を計算しません。</p><p class="hint twin-links">出典：<a href="'+devVoice+'" target="_blank" rel="noopener">サミー開発ボイス（2026/12/11）</a> · <a href="'+source+'" target="_blank" rel="noopener">ちょんぼりすた（2026/12/10更新）</a></p></section>';
  }
  function template({S}){
    const observed=trophyCounts(S);
    const detail=rows.map(([id,label])=>{const r=byTrigger(S,id).filter(x=>x.value>0);return r.length?'\n■'+label+'の当選契機\n'+r.map(x=>x.label+' ×'+x.value).join('\n'):'';}).join('');
    return '設定判別メモ｜'+title+'\nBB（SBB込み） '+n(S,'bb')+'回／MB '+n(S,'mb')+'回／ボーナス合計 '+sum(S)+'回'+detail+(seen(S).length?'\n■ボーナス確定画面\n'+seen(S).map(r=>r.label+' ×'+r.value).join('\n'):'')+(observed.length?'\nサミートロフィー：'+observed.map(({label,value})=>label+' '+value+'回').join('／'):'')+'\n\nby slot-tools.jp\n解析出典：ちょんぼりすた';
  }
  window.CheckerConfigs.twin2={
    uiV2:true,nanaCollab:false,storageKey:'twin2-checker-v1-test',defaults,mergeKeys:['bb','mb','trophies','confirm'],sourceUrl:source,normalizeState,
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
      detail:({S})=>[{title:'ボーナス',items:counts(S).filter(r=>r.value>0)},...rows.map(([id,label])=>({title:label+'の当選契機',items:byTrigger(S,id).filter(r=>r.value>0)})),{title:'サミートロフィー',items:trophyCounts(S)},{title:'ボーナス確定画面',items:seen(S)}]
    }
  };
})();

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
})(window.CheckerConfigs.twin2);
