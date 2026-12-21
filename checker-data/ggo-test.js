// 出典: ちょんぼりすた様 https://chonborista.com/slot/kyoraku-slot/267264/
// 2026-11-18 参照表確認（第三者解析）。追加参照表: docs/specs/reference-20261118.md（既存仕様も維持）
// 初当り系カウント・示唆記録・参照表（推測タブなし）。
(function(){
  'use strict';
  window.CheckerConfigs=window.CheckerConfigs||{};
  const SETTINGS=[1,2,3,4,5,6];
  const TITLE="Lソードアート・オンライン オルタナティブ ガンゲイル・オンライン";
  // [path の末尾, 行名, 設定別の分母, 目安, カード用の短名]
  const COUNTS=[
    ["bonus","通常ボーナス初当り",{1:192.0,2:189.2,3:180.9,4:168.6,5:155.4,6:153.9},"設1:1/192.0⇔設6:1/153.9","通常ボーナス"],
    ["sj","SJ初当り",{1:521.7,2:510.4,3:486.6,4:445.3,5:405.0,6:392.6},"設1:1/521.7⇔設6:1/392.6","SJ初当り"]
  ];
  const PAYOUT={1:97.9,2:98.8,3:100.9,4:104.2,5:109.7,6:114.5};
  const HINTS={
    games:'当選するたびに、その当選までのG数（ホールのデータカウンターの当選G、または台メニューのAT間G）を入力して追加します。合計が設定推定の分母になります。今まわしている未当選区間のG数は分母に含めません。',
    counts:"SJ中の報酬ボーナスは通常初当りに数えない。"
  };
  const REF_NOTES=['当ページの解析値は第三者の独自調査値です。'];
  
  function rateBox(title, labels, data){
    return '<details class="hint"><summary>'+title+'（%）</summary><table style="width:100%;text-align:center;font-size:13px"><thead><tr><th>設定</th>'+
      labels.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+
      data.map((row,i)=>'<tr><th>'+(i+1)+'</th>'+row.map(v=>'<td>'+(v==null?'－':v.toFixed(1))+'</td>').join('')+'</tr>').join('')+'</tbody></table></details>';
  }
  const GROUPS={
    cardTeam:[
      ['z','白 ZEMAL','奇数示唆（弱）',0],['n','白 Narrow','奇数示唆（弱）',0],
      ['m','白 MMTM','奇数示唆（強）',0],['s1','白 SHINC（SJ1）','奇数示唆（強）',0],
      ['w','青 WNBR・RGB','偶数示唆（弱）',0],['k','青 結託チーム','偶数示唆（弱）',0],
      ['h','青 KKHC','偶数示唆（強）',0],['s2','青 SHINC（SJ2）','偶数示唆（強）',0],
      ['l','赤 LPFM','高設定示唆（弱）',0],['r','赤 REAL','高設定示唆（強）',0],
      ['o','OTHERS','調査中',0],['sp','Special','調査中',0],
      ['gold','金 Excellent','設定6濃厚（4種類共通）',6]
    ],
    complete:[
      ['z','ZEMAL','Narrowも揃うと設定1否定',0],['n','Narrow','ZEMALも揃うと設定1否定',0],
      ['m','MMTM','SHINC（SJ1）も揃うと設定1・3否定',0],['s1','SHINC（SJ1）','MMTMも揃うと設定1・3否定',0],
      ['w','WNBR・RGB','結託チームも揃うと設定1否定',0],['k','結託チーム','WNBR・RGBも揃うと設定1否定',0],
      ['h','KKHC','SHINC（SJ2）も揃うと設定2・4否定',0],['s2','SHINC（SJ2）','KKHCも揃うと設定2・4否定',0]
    ],
    renStart:[
      ['base','レン','基本',0],['vs','レン VS ピトフーイ','高設定示唆',0],
      ['karen','香蓮＆レン','設定4以上濃厚',4],['fuka','レン＆フカ次郎','設定5以上濃厚',5],['elsa','神崎エルザ','設定6濃厚',6]
    ],
    bonusCard:[
      ["zemalHuey","ZEMAL_ヒューイ","奇数示唆（弱）",0],
      ["ketakuB","結託チーム_B","偶数示唆（弱）",0],
      ["ren","レン","調査中",0]
    ]
  };
  const TITLES={cardTeam:'ボーナス終了カード',complete:'チームコンプリート',renStart:'イカれたレン｜セット開始',bonusCard:'旧カード記録'};
  const DETAIL_TITLES=TITLES;
  const SUGGEST_HINTS={
    cardTeam:'1枚につき該当する行を1回。メニューのコレクションでチームを確認できます。',
    complete:'同じチームの異なる3種類が揃ったら、そのチームを1回だけ記録。重複カードは除きます。',
    renStart:rateBox('開始画面の選択率',['レン','VS','香蓮','フカ','エルザ'],[
      ...Array(3).fill([99.7,0.3,null,null,null]),[95.8,2.4,1.8,null,null],[94.5,2.4,1.6,1.5,null],[94.5,2.4,1.6,1,0.5]]),
    bonusCard:'旧版の記録と訂正用です。新しいカード集計には入りません。'
  };
  const PERCENT_GROUPS=['cardTeam','renStart','bonusCard'];
  function completed(s){
    return [['z','n','3・5・6（中）','1否定、3・5・6（中）'],['m','s1','3・5・6（強）','1・3否定、5・6（強）'],
      ['w','k','2・4・6（中）','1否定、4・6（中）'],['h','s2','2・4・6（強）','2・4否定、6（強）']]
      .filter(([a,b])=>s[a]||s[b]).map(([a,b,one,both])=>GROUPS.complete.find(c=>c[0]===a)[1]+'組：設定'+(s[a]&&s[b]?both:one)+'に期待');
  }
  function levelInfo(){
    return '<section class="sec"><div class="sec-h">報酬レベルの設定差</div>'+
      '<div class="hint">初期Lv4は設定変更時のみ。昇格はLv5以上でバレットチェリー・バレットスイカを引いた場合。通常時・本前兆・ボーナス準備中が対象で、ボーナス当選ゲームは除外。Lv5到達までは共通50%。内部状態のため参考値です。</div>'+
      rateBox('報酬レベル',['初期Lv4','強レア役で昇格'],[[2.3,40.2],[2.7,42.2],[3.1,43],[5.9,44.5],[8.6,46.4],[9.8,50]])+
      '<div class="hint">エピソードブレイクはマガジンMAXごとにエピソードボーナス約0.8%、SAO失敗者約3.2%。設定別の値は未確認です。</div></section>';
  }
  const DEF={schemaVersion:2,gameLog:[],games:0,counts:Object.fromEntries(COUNTS.map(c=>[c[0],0])),...Object.fromEntries(Object.entries(GROUPS).map(([key,arr])=>[key,Object.fromEntries(arr.map(c=>[c[0],0]))])),img:null,iconChoice:null};
  function n(obj,key){return Number((obj||{})[key])||0;}
  // 分母＝当選ごとのG数の合計（§9-105）。今まわしている未当選区間は含めない。
  function gameLog(S){return Array.isArray(S.gameLog)?S.gameLog:[];}
  function freeGames(S){return gameLog(S).reduce((a,v)=>a+(Number(v)||0),0);}
  function freeText(S){return freeGames(S)+'G';}
  function logText(S){return freeText(S)+'（'+gameLog(S).length+'件）';}
  function oneIn(count,den){return den>0&&count>0?'1/'+(den/count).toFixed(1):'—';}
  function row(text,value,active,color){return {text,value,active:active===undefined?value>0:active,color};}
  function groupTotal(S,key){return GROUPS[key].reduce((sum,c)=>sum+n(S[key],c[0]),0);}
  function section(title,lines){return lines.length?'\n■'+title+'\n'+lines.join('\n')+'\n':'';}
  function pageSuggest(ctx){
    return pageStyle()+Object.entries(GROUPS).map(([key,arr])=>{
      const total=groupTotal(ctx.S,key);
      if(key==='bonusCard'&&!total)return '';
      const info=key==='complete'?completed(ctx.S.complete).join('<br>'):'';
      const rows=items=>'<div class="cgrid">'+items.map(c=>ctx.crow(key+'.'+c[0],c[1],c[2],c[3]>0,PERCENT_GROUPS.includes(key)?v=>ctx.pct(v,total):undefined)).join('')+'</div>';
      return '<section class="sec"><div class="sec-h">'+TITLES[key]+'<span class="sub">計'+total+'回</span></div>'+(key==='ending'?'<div class="sec-h">1体</div>'+rows(arr.slice(0,6))+'<div class="sec-h">2体以上</div>'+rows(arr.slice(6)):rows(arr))+'<div class="hint">'+info+(info?'<br>':'')+SUGGEST_HINTS[key]+'</div></section>';
    }).join('');
  }
  function pageStyle(){
    return `<style>
      .jump-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px}.jump-grid a{display:flex;align-items:center;justify-content:center;min-height:36px;border-radius:9px;border:1px solid var(--line);background:var(--panel2);color:var(--cyan);font-size:11px;font-weight:800;text-decoration:none;text-align:center;padding:6px}
      .ref-table{width:100%;border-collapse:collapse;font-size:11px;background:var(--panel);border:1px solid var(--line);border-radius:10px;overflow:hidden}.ref-table td{border-bottom:1px solid var(--line);padding:8px 10px;vertical-align:top}.ref-table tr:last-child td{border-bottom:0}.ref-table td:first-child{width:42%;color:var(--txt);font-weight:700}.ref-table td:last-child{color:var(--muted);line-height:1.45}
      .glog-btn{flex:none;min-height:44px;padding:0 14px;border-radius:9px;border:1px solid var(--line);background:var(--panel2);color:var(--cyan);font-family:var(--body);font-size:12px;font-weight:800}.glog-btn:disabled{opacity:.4}
      .glog-row{display:flex;align-items:center;gap:8px;margin-top:6px}.glog-last{flex:1;font-size:11px;color:var(--muted)}
    </style>`;
  }
  function pageCounts(ctx){
    const S=ctx.S,g=freeGames(S),log=gameLog(S);
    return pageStyle()+`<section class="sec">
      <div class="sec-h">当選ごとのG<span class="sub">累計通常G <b style="color:#6fd8ff" data-glog-sum>${g}G</b> ／ <span data-glog-count>${log.length}</span>件</span></div>
      <div class="inrow"><label>当選時のG数</label><input type="number" inputmode="numeric" id="gameLogIn" value="" placeholder="0"><button type="button" class="glog-btn" data-action="addGameLog" data-label="当選G追加">追加</button></div>
      <div class="glog-row"><span class="glog-last">${log.length?'最後に追加：'+log[log.length-1]+'G':'まだ登録がありません'}</span><button type="button" class="glog-btn" data-action="popGameLog" data-label="当選G取消" ${log.length?'':'disabled'}>最後の1件を取り消す</button></div>
      <div class="hint">${HINTS.games}</div>
    </section><section class="sec"><div class="sec-h">カウント系</div><div class="cgrid">${COUNTS.map(c=>ctx.crow('counts.'+c[0],c[1],c[3],0,v=>oneIn(v,g))).join('')}</div><div class="hint">${HINTS.counts}</div></section>`;
  }
  const REF_SECTIONS=[
    [COUNTS.map(c=>c[1]).join('・')+'・出玉率',SETTINGS.map(s=>['設定'+s,COUNTS.map(c=>c[1]+' 1/'+c[2][s].toFixed(1)).join(' ／ ')+' ／ 出玉率 '+PAYOUT[s].toFixed(1)+'%']).concat(REF_NOTES.map(t=>['補足',t]))],
    ['天国選択率',SETTINGS.map((s,i)=>['設定'+s,['21.9%','23.0%','24.6%','28.1%','31.3%','31.6%'][i]]).concat([['補足','抽選契機は初回有利区間移行時・通常時ボーナス終了時・SJ終了時です。天国に入ったかどうかは、毎回確かめられるとは限りません。']])],
    ["グレネードジャッジの報酬振り分け", [
      ["条件", "報酬を獲得した機会の内訳です。報酬を獲得できなかったジャッジは含みません。"],
      ["設定1", "ボーナス 14.8% ／ イエスマム 5.1%"],
      ["設定2", "ボーナス 15.2% ／ イエスマム 5.5%"],
      ["設定3", "ボーナス 15.6% ／ イエスマム 5.9%"],
      ["設定4", "ボーナス 19.9% ／ イエスマム 7.8%"],
      ["設定5", "ボーナス 23.4% ／ イエスマム 9.4%"],
      ["設定6", "ボーナス 25.0% ／ イエスマム 9.8%"]
    ]],
    ["設定変更時の初期報酬レベル（Lv4選択率）", [
      ["条件", "設定変更後の初期報酬レベルが、Lv4から始まる割合です。上のグレネードジャッジの報酬振り分けとは別の表です。"],
      ["設定1", "2.3%"],
      ["設定2", "2.7%"],
      ["設定3", "3.1%"],
      ["設定4", "5.9%"],
      ["設定5", "8.6%"],
      ["設定6", "9.8%"]
    ]],
    ["今回の参照表の出典", [
      ["確認日", "2026年11月18日（初期報酬レベルの表は2026年12月11日更新分）"],
      ["参考", "ちょんぼりすた（第三者解析）"]
    ]]
  ];
  function pageReference(){
    return pageStyle()+REF_SECTIONS.map((sec,i)=>`<section class="sec" id="ref${i+1}"><div class="sec-h">${sec[0]}</div><table class="ref-table"><tbody>${sec[1].map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</tbody></table></section>`).join('');
  }
  function tplText(ctx){
    const S=ctx.S,g=freeGames(S);
    const lines=COUNTS.filter(c=>n(S.counts,c[0])>0).map(c=>`${c[1]}▶${n(S.counts,c[0])}回（${oneIn(n(S.counts,c[0]),g)}）`);
    let t=`設定判別メモ｜${TITLE}\n累計通常G ${logText(S)}\n_______\n`+section('カウント系',lines);
    Object.entries(GROUPS).forEach(([key,arr])=>{
      const total=groupTotal(S,key);
      t+=section(TITLES[key],arr.filter(c=>n(S[key],c[0])>0).map(c=>`${c[1]}▶${n(S[key],c[0])}回${PERCENT_GROUPS.includes(key)?' ('+(100*n(S[key],c[0])/total).toFixed(0)+'%)':''}`));
    });
    t+=section('コンプリート示唆',completed(S.complete));
    return t+'\nby slot-tools.jp\n解析出典:ちょんぼりすた様';
  }
  function detail(ctx){
    const S=ctx.S,g=freeGames(S);
    return [{title:'カウント系',items:COUNTS.map(c=>({label:c[1],value:n(S.counts,c[0]),hot:false,text:c[1]+' ×'+n(S.counts,c[0])+' '+oneIn(n(S.counts,c[0]),g),show:n(S.counts,c[0])>0}))},
      ...Object.entries(GROUPS).map(([key,arr])=>({title:DETAIL_TITLES[key],percent:PERCENT_GROUPS.includes(key),denominator:PERCENT_GROUPS.includes(key)?groupTotal(S,key):undefined,items:arr.map(c=>({label:c[1],value:n(S[key],c[0]),hot:c[3]>0}))}))];
  }
  function normalizeState(out){
    const integer=v=>Number.isFinite(Number(v))?Math.max(0,Math.floor(Number(v))):0;
    out.schemaVersion=Math.max(2,integer(out.schemaVersion));
    out.games=integer(out.games);
    out.gameLog=Array.isArray(out.gameLog)?out.gameLog.map(integer).filter(v=>v>0):[];
    ['counts',...Object.keys(GROUPS)].forEach(key=>{
      // §9-108-4：知っている項目は検証（非負整数）、知らない項目は捨てずに保持。新しい項目は0で足す（保存キーは ggo-checker-v1-test のまま）。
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
  window.CheckerConfigs.ggo={
    uiV2:true,nanaCollab:false,storageKey:"ggo-checker-v1-test",defaults:DEF,
    mergeKeys:['counts',...Object.keys(GROUPS)],sourceUrl:"https://chonborista.com/slot/kyoraku-slot/267264/",normalizeState,
    actions:{addGameLog,popGameLog},
    share:{title:TITLE+' 設定判別メモ',hashtags:"#GGO #設定判別"},
    pages:(ctx,pageCard)=>[()=>pageCounts(ctx),()=>pageSuggest(ctx),()=>levelInfo()+pageReference(ctx),pageCard],
    template:tplText,compactTemplate:tplText,
    card:{title:TITLE,metaText:(ctx,date)=>date+'  累計通常G '+logText(ctx.S),titleFitMax:650,
      footerTags:"#GGO #設定判別",downloadName:"ggo_check.png",detailDownloadName:"ggo_check_detail.png",detail,
      blocks:ctx=>{const S=ctx.S,g=freeGames(S);return COUNTS.map(c=>[c[4],oneIn(n(S.counts,c[0]),g)]).concat([['通常G',freeText(S)]]);},
      chart:ctx=>({title:'カウント',x:130,step:200,width:80,items:COUNTS.map(c=>({label:c[4],value:n(ctx.S.counts,c[0])}))}),
      bottom:ctx=>{const S=ctx.S,g=freeGames(S);return {title:'サマリー',startY:760,rowGap:44,fontSize:22,columns:[
        {x:70,items:COUNTS.map(c=>row(c[1]+' '+n(S.counts,c[0])+'回 '+oneIn(n(S.counts,c[0]),g),n(S.counts,c[0])))},
        {x:560,items:[row('累計通常G '+logText(S),g)]}
      ]};}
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
})(window.CheckerConfigs.ggo);
