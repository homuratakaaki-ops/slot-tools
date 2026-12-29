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
  const css='<style>checker-reference details>a{margin-inline:12px}.twin-table{width:100%;font-size:clamp(10px,3.2vw,12px);border-collapse:collapse}.twin-table td,.twin-table th{padding:7px 2px;border-bottom:1px solid var(--line);text-align:right;white-space:nowrap}.twin-table th:first-child{text-align:left}.twin-links a{color:var(--cyan);text-decoration:underline}</style>';
  function input(ctx){
    const S=ctx.S;
    return '<section class="sec"><div class="sec-h">ボーナス<span class="sub" data-twin-total>合計 '+sum(S)+'回</span></div>'+
      '<div class="hint">ボーナス1回につき、BBかMBの当選契機の行を1つだけ押します。BB・MBの回数と合計は自動で出ます。ARTの突入・継続だけでは数えません。</div></section>'+
      rows.map(([id,label])=>'<section class="sec"><div class="sec-h">'+label+'の当選契機<span class="sub" data-twin-sum="'+id+'">計 '+n(S,id)+'回</span></div><div class="cgrid">'+
        trig(id).map(([t,name,note])=>ctx.crow(id+'.'+t,name,note)).join('')+'</div></section>').join('')+
      '<div class="hint">カバン契機のボーナスはBB以上のため、MBにはカバンの行がありません。設定差のある組み合わせは「参照」→「設定差」で確認できます。ここではBB・MBごとに契機の回数を記録します。</div>';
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
    const {render,table,panel}=window.CheckerReference;
    const link=(url,label)=>'<a target="_blank" rel="noopener" href="'+url+'">'+label+'</a>';
    const rate=x=>'1/'+x.toFixed(1);
    const spec=panel('ボーナス確率・出玉率',table(['設定','BB','MB','合算'],
      reference.map(([s,b,m,t])=>[s,rate(b),rate(m),rate(t)]))+
      '<p>BBはSBB込み。合算はボーナス成立ベースです。天井は非搭載。50枚で約35G、ART純増は約0.5枚/G。</p>'+
      table(['設定','出玉率'],reference.map(r=>[r[0],r[4]]),true),true);
    const display=panel('データカウンタ・マイスロの合算',
      table(['設定','表示上の目安'],displayRef.map(([s,d])=>[s,rate(d)]),true)+
      '<p>半完走型ARTでは成立から入賞までに間が空く場合があります。表示器の合算は成立ベースより重くなるため、こちらが比較の目安です。</p>'+link(devVoice,'サミー開発ボイス ↗'));
    const roles=panel('チェリー・カバンの出現率',table(['設定','チェリー','カバン','2役合算'],
      [[83.6,71.6,38.6],[81.2,70.6,37.8],[79,69.6,37],[75.2,68.6,35.9],[73.3,67.6,35.2],[71.5,66.6,34.5]]
        .map((r,i)=>[i+1,...r.map(rate)]))+
      '<p>マイスロの遊技結果と比較。ボーナス当選時だけの記録からは小役の出現率を求められません。</p>'+
      '<p>設定1のチャンス目は1/107.8、ART中の純ハズレは1/16384。設定2〜6は調査中。</p>',true);
    const promote=panel('通常時｜特殊ボーナス昇格率',table(['設定','異色BBから<br>ロリロリBIG','MBから<br>超MB'],
      [[1.6,0.4],[1.6,0.8],[2.3,0.8],[2.3,0.8],[2.3,2.3],[3.1,3.1]].map(([a,b],i)=>[i+1,a+'%',b+'%']))+
      '<p>左列の分母は通常時の異色BB、右列は通常時のMB。設定変更後はロリロリBIGへの昇格が優遇されるため、通常の比較から除きます。</p>');
    const keep=v=>'<span style="white-space:nowrap">'+v+'</span>';
    const bonusKinds=panel('ボーナス種別の確率',
      table(['設定','SBB','赤同色・青同色BB（各）','赤異色BB','青異色BB'],
        [[3276.8,1638.4,1213.6,762.0],[3120.8,1598.4,1191.6,753.3],[2978.9,1560.4,1170.3,744.7],[2849.4,1524.1,1110.8,720.2],[2730.7,1489.5,1092.3,712.3],[2621.4,1456.4,1074.4,704.7]]
          .map((r,i)=>[i+1,...r.map(v=>keep(rate(v)))]))+
      table(['設定','赤MB・青MB（各）'],[897.8,873.8,851.1,689.9,675.6,662.0].map((r,i)=>[i+1,rate(r)]))+
      '<p>BB・MBの内訳です。合算とは足しません。</p>');
    const triggersRef=panel('設定差のある同時成立役',table(['成立役','ボーナス'],[
      ['カバン','SBB'],['共通3枚ベル','赤同色BB'],['共通10枚ベル','青同色BB'],['チェリー','赤異色BB・赤MB'],['弱チャンス目','青異色BB・青MB']
    ])+'<p>組み合わせごとの設定別数値は調査中。チェリー・弱チャンス目はボーナスを揃えた直後のPUSHでも確認できます。</p>');
    const trophy=panel('ボーナス後｜サミートロフィー',
      table(['種類','示唆'],trophies.map(([,label,min])=>[label,trophyHint(min)]),true)+
      '<p>出現率はゲーム数帯によって変わります。キャラの装飾とは別です。</p>',true);
    const trophyRates=panel('サミートロフィー｜ゲーム数帯別の出現率',
      table(['ゲーム数帯','設定2','設定3','設定4','設定5','設定6'],[
        ['1〜1000G','2.7%','3.8%','4.4%<br>(0.5%)','4.6%<br>(0.8%)','4.7%<br>(0.9%)'],
        ['1001〜2000G','2.0%','2.7%','3.0%<br>(0.4%)','3.2%<br>(0.5%)','3.2%<br>(0.6%)'],
        ['2001〜3000G','2.1%','2.7%','3.0%<br>(0.3%)','3.1%<br>(0.5%)','3.3%<br>(0.6%)'],
        ['3001〜4000G','1.3%','2.3%','2.6%<br>(0.3%)','3.1%<br>(0.6%)','3.3%<br>(0.8%)'],
        ['4001〜5000G','1.3%','2.3%','2.7%<br>(0.3%)','3.0%<br>(0.6%)','3.1%<br>(0.8%)'],
        ['5001〜6000G','2.7%','3.1%','3.4%<br>(1.1%)','3.7%<br>(1.6%)','4.0%<br>(1.7%)'],
        ['6001〜7000G','2.5%','2.9%','3.0%<br>(0.5%)','3.4%<br>(1.0%)','3.6%<br>(1.2%)'],
        ['7001〜8000G','3.8%','4.5%','4.6%<br>(3.4%)','5.0%<br>(4.5%)','5.1%<br>(4.4%)'],
        ['8001G〜','1.0%','1.4%','1.5%<br>(0.2%)','1.6%<br>(0.3%)','1.7%<br>(0.3%)']
      ].map(r=>r.map((v,i)=>i?keep(v):v)))+'<p>銅以上の合算、かっこ内は金以上の合算。ゲーム数の区間・抽選の分母の詳細は未公表です。</p><p>店がトロフィーの設定を変えていない場合の値です。変更の有無は客側では分からないため、出ないことを低設定の根拠にしません。</p>');
    const confirm=panel('ボーナス確定画面｜特殊6種',table(['モード','画面'],screens.map(([,label,mode])=>[mode,label]),true)+
      '<p>上の6種は高設定期待度アップ。さらにMBなら特定設定以上濃厚!? 対象設定は調査中です。ボーナス終了時のエンドカードとは別です。</p>');
    const voice=panel('MB中・ボーナス終了後のボイス',
      '<p>MB中は左リールのカバン・カバン・ベルで1度だけボイスが発生。5種の意味は調査中です。</p>'+
      '<p>ボーナス後のサブ液晶タッチは、キャラ未選択時に限り下表の組み合わせです。セリフは冒頭だけを掲載。</p>'+
      table(['モード','奇数示唆','偶数示唆'],[['ツイン2','遥「るんらら」','葵「はりきって」'],['BREAK','めぐる「バッチリ」','すみれ「あなたって」']]));
    const stages=panel('通常時のステージ・高確',table(['場面','見方'],[
      ['四季','基本ステージ'],['夕方','高確を示唆'],['チェリー・カバン','高確への移行契機'],
      ['高確でボーナス','BB・SBBはART期待度アップ。MBはARTの大チャンス']
    ],true),true);
    const stock=panel('ARTストック｜ボイス・MB中の楽曲',
      '<p>ボーナス後のサブ液晶タッチ（キャラ未選択）</p>'+
      table(['目印','ストック示唆'],[['クルミ「何ニヤニヤ」','1個以上'],['遥「しましま」／めぐる「キタキタ」','2個以上']])+
      '<p>MB中の楽曲はモードによって示唆が変わります。ツイン2モードでは赤MBでツイン版、青MBでテスナイ版が基本。逆ならストック5個以上濃厚です。</p>'+
      table(['MB中の楽曲','ツイン2','BREAK'],[
        ['うらやま☆羨む?うらやまCP～!!','1個以上濃厚','基本'],
        ['イイなぁ☆FEVERたいむ!!（ツイン版）<br>同曲の「2」（テスナイ版）','MB色で判別','1個以上濃厚']
      ])+
      table(['MB中の楽曲（両モード共通）','示唆'],[
        ['テンまで届け☆当てたMORE!!','ストック3個以上濃厚'],
        ['ガチ恋AGEてょ☆てんてけ天テン!!<br>ユーロビート版','ストック7個以上濃厚'],
        ['初代ツインエンジェルのレギュラーボーナス曲','ストック10個以上濃厚'],
        ['ガチ恋AGEてょ☆てんてけ天テン!!<br>8BIT版','超MB濃厚']
      ]));
    const challenge=panel('チャンスとチャレンジの見分け方',
      '<p>エンジェルチャンスは66G到達でARTストック5個以上濃厚。途中でボーナスに当選した場合は、当選ゲームの直前までの消化G数を次回のエンジェルチャンスに引き継ぎます。10G目に当選した場合は9G（当選ゲーム・ボーナス入賞待ちのG数は除く、サミー開発ボイス12/29訂正）。</p>'+
      '<p>BB中にすべてベルが成立した場合はARTストック3個以上濃厚。いずれもストックの示唆で、設定別の出現率は未公表です（12/28 ちょんぼりすた）。</p>'+
      '<p>次のエンジェルチャレンジではリプレイの停止形を確認します。</p>'+
      table(['停止形','移行先'],[['リプレイ揃い','継続'],['リプレイ・リプレイ・羽','ARTへ'],['リプレイ・リプレイ・ベル','通常時へ']])+
      '<p>押し順ベルのナビはストックがなくても出ます。</p>');
    const flash=panel('弱チャンス目・BB中の演出',
      '<p>レッスン1から発展する弱チャンス目のリールフラッシュを確認します。</p>'+
      table(['光り方','ボーナス示唆'],[['左→右','基本'],['右→左','期待度約50%'],['光らずレッスンが進む','濃厚']],true)+
      '<p>ほかにも3種類の光り方があり、内容は未公表です。非当選でも光る場合があります。発光だけでボーナスや契機を記録しません。SBB・同色BB中の中段チェリー停止は白7揃い濃厚。ちょんぼりすたでは複数ARTストックにも期待と記載されています。設定別の数値は未公表です。</p>'+
      link('https://www.develop-voice.sammy.co.jp/article/sp_twin2/613.html','サミー開発ボイス（12/29） ↗'));
    return css+render([spec+display,roles+promote+triggersRef+bonusKinds,trophy+trophyRates+confirm+voice,stages+stock+challenge+flash],
      link(source,'ちょんぼりすた｜解析・演出')+link('https://pachimaga.com/free/article/20261222/068902.php','パチマガスロマガ｜小役・昇格率')+
      link(devVoice,'サミー開発ボイス｜表示上の合算')+link(official,'サミー公式製品情報'));
  }
  function template({S}){
    const observed=trophyCounts(S);
    const detail=rows.map(([id,label])=>{const r=byTrigger(S,id).filter(x=>x.value>0);return r.length?'\n■'+label+'の当選契機\n'+r.map(x=>x.label+' ×'+x.value).join('\n'):'';}).join('');
    return '設定判別メモ｜'+title+'\nBB（SBB込み） '+n(S,'bb')+'回／MB '+n(S,'mb')+'回／ボーナス合計 '+sum(S)+'回'+detail+(seen(S).length?'\n■ボーナス確定画面\n'+seen(S).map(r=>r.label+' ×'+r.value).join('\n'):'')+(observed.length?'\nサミートロフィー：'+observed.map(({label,value})=>label+' '+value+'回').join('／'):'')+'\n\nby slot-tools.jp\n解析出典：ちょんぼりすた';
  }
  window.CheckerConfigs.twin2={
    uiV2:true,nanaCollab:false,storageKey:'twin2-checker-v1',defaults,mergeKeys:['bb','mb','trophies','confirm'],sourceUrl:source,normalizeState,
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
