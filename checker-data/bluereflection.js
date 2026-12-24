// Lブルーリフレクション帝：12/21導入。出典・採否は docs/specs/dec21-two-checkers.md。
(function(){
  'use strict';
  if(typeof window==='undefined')return;
  window.CheckerConfigs=window.CheckerConfigs||{};
  const title="Lブルーリフレクション帝";
  const source="https://chonborista.com/slot/orinpia-slot/270496/";
  const extraSources=[
  [
    "平和公式",
    "https://www.heiwanet.co.jp/products/pachislot/sbr1/"
  ],
  [
    "必勝本（AT初当たり）",
    "https://p.hisshobon.jp/machine/4856/1/1"
  ]
];
  const lockRef='<table class="dec21-table" data-blue-lock-reference><thead><tr><th scope="col">段階</th><th scope="col">スイカ</th><th scope="col">チャンス目</th></tr></thead><tbody><tr><th scope="row">なし</th><td>87.1%</td><td>73.9%</td></tr><tr><th scope="row">1段階</th><td>12.9%</td><td>16.8%</td></tr><tr><th scope="row">2段階</th><td>—</td><td>6.9%</td></tr><tr><th scope="row">3段階</th><td>—</td><td>2.5%</td></tr></tbody></table>';
  const headers=[
  "設定",
  "CZ＋直AT",
  "AT",
  "出玉率",
  "リプレイ直撃"
];
  const reference=[
  [
    1,
    162.6,
    363.8,
    97.8,
    29393.1
  ],
  [
    2,
    161,
    353.6,
    98.8,
    22363.2
  ],
  [
    3,
    158.1,
    335.3,
    100.8,
    17024
  ],
  [
    4,
    154.8,
    311,
    103.5,
    13778.6
  ],
  [
    5,
    152,
    298.6,
    106.4,
    9315.3
  ],
  [
    6,
    150.1,
    280.3,
    110.6,
    8003.8
  ]
];
  const refNote="公表初当りはCZ＋直ATの合算で、通常CZ単独とは異なります。AT列はちょんぼりすた・必勝本の掲載値です。通常Gの範囲と引き戻しの扱いは調査中です。";
  const blueRefTable="<table class=\"dec21-table\" data-blue-reference><thead><tr><th scope=\"col\">設定</th><th scope=\"col\">変身チャレンジ<br>高確以外</th><th scope=\"col\">AT引き戻し<br>平均期待度</th></tr></thead><tbody><tr><th scope=\"row\">1</th><td>1/341.5</td><td>11.3%</td></tr><tr><th scope=\"row\">2</th><td>1/333.2</td><td>12.9%</td></tr><tr><th scope=\"row\">3</th><td>1/333.2</td><td>15.9%</td></tr><tr><th scope=\"row\">4</th><td>1/325.3</td><td>20.1%</td></tr><tr><th scope=\"row\">5</th><td>1/325.3</td><td>21.4%</td></tr><tr><th scope=\"row\">6</th><td>1/317.8</td><td>22.8%</td></tr></tbody></table>";
  const extraRef="通常CZは全設定共通で1/177.1。変身チャレンジ突入率は高確以外の値です。AT引き戻しの平均期待度とは、対象区間が異なります。液晶Gはワープするので実消化Gとは区別してください。";
  const groups={
  "cz": {
    "label": "通常CZ",
    "rows": [
      [
        "crack",
        "クラック警戒モード",
        "実際に通常CZへ突入した時だけ",
        0
      ]
    ],
    "hint": "変身チャレンジ開始・途中の成功、チャージ後の前兆だけではCZを足しません。"
  },
  "at": {
    "label": "AT初当りの経路",
    "rows": [
      [
        "cz",
        "通常CZから",
        "",
        0
      ],
      [
        "transform",
        "変身チャレンジから",
        "",
        0
      ],
      [
        "replay",
        "リプレイからの直撃",
        "",
        0
      ],
      [
        "rare",
        "レア役からの直撃",
        "",
        0
      ],
      [
        "ceiling",
        "CZスルー天井から",
        "",
        0
      ],
      [
        "directOther",
        "内訳未登録（以前の記録）",
        "",
        0
      ],
      [
        "unknown",
        "経路不明",
        "新規ATは確認、経路が分からない",
        0
      ]
    ],
    "hint": "新規AT1回につき1行。スルー天井でCZに入った場合は、通常CZの突入も記録します。リールロックからCZを経ずにATに入った場合はレア役からの直撃です。"
  },
  "transformEntry": {
    "label": "変身チャレンジ",
    "rows": [["entry","当選","チャレンジ1回につき1回",0]]
  },
  "lock": {
    "label": "リールロック",
    "rows": [
      ["melonNone","スイカ：なし","",0],["melon1","スイカ：1段階","",0],
      ["chanceNone","チャンス目：なし","",0],["chance1","チャンス目：1段階","",0],
      ["chance2","チャンス目：2段階","",0],["chance3","チャンス目：3段階","",0]
    ],
    "hint": "ゲーム数前兆中・引き戻し区間中を除く通常時のみ。成立役ごとに、最終段階を1回だけ記録します。"
  },
  "other": {
    "label": "初当りと区別する記録",
    "rows": [
      [
        "charge",
        "リフレクションチャージ",
        "通常CZ失敗後",
        0
      ],
      [
        "return",
        "AT引き戻し・復帰",
        "新規ATに数えない",
        0
      ],
      [
        "unclear",
        "新規／復帰不明",
        "新規ATに数えない",
        0
      ]
    ],
    "hint": "AT上位移行やラスボス撃破からのAT復帰は通常の新規ATではありません。"
  },
  "end": {
    "label": "AT終了画面",
    "rows": [
      [
        "default",
        "① デフォルト",
        "基本",
        0
      ],
      [
        "weak",
        "② 特殊（弱）",
        "制服・高設定期待度UP（弱）",
        0
      ],
      [
        "strong",
        "③ 特殊（強）",
        "水着・高設定期待度UP（強）",
        0
      ],
      [
        "ka",
        "④ 可（青）",
        "設定2以上濃厚",
        2
      ],
      [
        "kichi",
        "⑤ 吉（緑）",
        "設定3以上濃厚",
        3
      ],
      [
        "ryo",
        "⑥ 良（赤）",
        "設定4以上濃厚",
        4
      ],
      [
        "yu",
        "⑦ 優（銀）",
        "設定5以上濃厚",
        5
      ],
      [
        "kyoku",
        "⑧ 極（金）",
        "設定6濃厚",
        6
      ]
    ],
    "hint": "画面左下のアイコンを確認。1画面につき1種類。"
  },
  "message": {
    "label": "フリスペ!メッセージ",
    "rows": [
      ["odd","奇数示唆","「奇」を含むメッセージ",0],
      ["even","偶数示唆","「偶」を含むメッセージ",0],
      [
        "ka",
        "紫｜据え膳食わぬはってね",
        "設定2以上濃厚",
        2
      ],
      [
        "kichi",
        "紫｜信じて。想いの可能性を",
        "設定3以上濃厚",
        3
      ],
      [
        "ryo",
        "紫｜託したよ。私たちの想い",
        "設定4以上濃厚",
        4
      ],
      [
        "yu",
        "金｜希望の方舟―雫世界",
        "設定5以上濃厚",
        5
      ]
    ],
    "hint": "紫は文言で区別。前回のメッセージはメニューからも確認できます。「極」はメッセージに出現しません。奇・偶を含むメッセージは黒が基本、青はチャンス（弱）!?、赤はチャンス（弱）!?に加え次回CZ期待大。"
  }
};
  const inputKeys=[
  "cz",
  "at",
  "transformEntry",
  "lock",
  "other"
];
  const hintKeys=[
  "end",
  "message"
];
  const totalDefs=[
  [
    "通常CZ",
    [
      "cz.crack"
    ]
  ],
  [
    "初当り合算（確認分）",
    [
      "cz.crack",
      "at.transform",
      "at.replay",
      "at.rare",
      "at.directOther"
    ]
  ],
  [
    "新規AT",
    [
      "at.cz",
      "at.transform",
      "at.replay",
      "at.rare",
      "at.ceiling",
      "at.directOther",
      "at.unknown"
    ]
  ],
  [
    "リプレイ直撃",
    [
      "at.replay"
    ]
  ]
];
  const chartDefs=[
  [
    "通常CZ",
    "@0"
  ],
  [
    "直AT",
    "at.transform+at.replay+at.rare+at.directOther"
  ],
  [
    "新規AT",
    "@2"
  ]
];
  const configId="bluereflection";
  const storageKey="bluereflection-checker-v1";
  const tags="#ブルリフ #設定判別";
  const creditExtra="・必勝本";

  const keys=Object.keys(groups);
  const defaults={gameLog:[],...Object.fromEntries(keys.map(k=>[k,Object.fromEntries(groups[k].rows.map(r=>[r[0],0]))])),img:null,iconChoice:null};
  const integer=v=>Number.isSafeInteger(Number(v))&&Number(v)>=0?Number(v):0;
  const n=(S,k,id)=>integer(S[k]?.[id]);
  const log=S=>Array.isArray(S.gameLog)?S.gameLog:[];
  const games=S=>log(S).reduce((a,b)=>a+b,0);
  const readPath=(S,p)=>{const [k,id]=p.split('.');return n(S,k,id);};
  const totals=S=>totalDefs.map(([label,paths])=>({label,value:paths.reduce((sum,p)=>sum+readPath(S,p),0)}));
  const chartValue=(S,path)=>path.startsWith('@')?totals(S)[Number(path.slice(1))].value:path.split('+').reduce((sum,p)=>sum+readPath(S,p),0);
  const strongRank=S=>Math.max(0,...hintKeys.flatMap(k=>groups[k].rows.filter(r=>r[3]>0&&n(S,k,r[0])>0).map(r=>r[3])));
  const best=S=>{const rank=strongRank(S);return rank?'設定'+rank+(rank===6?'':'以上')+'濃厚':(n(S,'message','odd')||n(S,'message','even')?'奇偶示唆あり・設定下限の示唆なし':'まだ記録なし');};
  const normalizeState=S=>{
    let sum=0;
    S.gameLog=log(S).map(integer).filter(v=>{if(v<=0||!Number.isSafeInteger(sum+v))return false;sum+=v;return true;});
    for(const k of keys){
      const given=S[k];
      S[k]=given&&typeof given==='object'&&!Array.isArray(given)?{...given}:{};
      for(const [id] of groups[k].rows)S[k][id]=integer(S[k][id]);
    }
    return S;
  };
  const html=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const links=()=>[['ちょんぼりすた（12/22確認）',source],...extraSources].map(([label,url])=>'<a href="'+html(url)+'" target="_blank" rel="noopener">'+html(label)+'</a>').join('・');
  const css='<style>.dec21-actions{display:flex;gap:8px;flex-wrap:wrap;margin:7px 0}.dec21-actions button,#gameLogIn+button{min-height:44px}.dec21-table{width:100%;font-size:12px;border-collapse:collapse;table-layout:fixed}.dec21-table td,.dec21-table th{padding:8px 2px;border-bottom:1px solid var(--line);text-align:right;overflow-wrap:anywhere}.dec21-table td:first-child,.dec21-table th:first-child{text-align:left;width:40px}.dec21-links a{color:var(--cyan);text-decoration:underline}.dec21-warning:not(:empty){margin-top:6px;font-size:13px;color:#ffc94d}.dec21-summary{font-size:14px;line-height:1.8}.dec21-best{font-size:18px;color:var(--gold);font-weight:700}.dec21 .crow .nm{font-size:16px}.dec21 .crow .mn{font-size:13px}.dec21 .crow .plus{min-width:44px;min-height:44px}.dec21 .inrow{flex-wrap:wrap}.dec21 .inrow input{width:100px}.dec21 .sub{overflow-wrap:anywhere}</style>';
  const openSections=new Set();
  const foldCSS='<style>.blue-fold{border:1px solid var(--line);border-radius:12px;margin:8px 0;background:var(--panel,#181b25);overflow:hidden}.blue-fold summary{cursor:pointer;min-height:48px;padding:12px;line-height:1.55;overflow-wrap:anywhere;font-weight:700}.blue-fold summary .blue-count{font-weight:500;color:var(--cyan);font-size:13px;margin-left:.5em;white-space:nowrap}.blue-fold-body{padding:0 10px 10px}.blue-fold .mn:empty{display:none}.blue-lock-role{margin:12px 0 6px;font-size:14px;color:var(--cyan)}.blue-fold .cgrid{min-width:0}</style>';
  function keepFolds(){
    if(typeof document==='undefined')return;
    document.querySelectorAll('#main details[data-blue-fold]').forEach(d=>d.open?openSections.add(d.dataset.blueFold):openSections.delete(d.dataset.blueFold));
  }
  function fold(k,label,count,body){
    return '<details class="blue-fold dec21" data-blue-fold="'+k+'"'+(openSections.has(k)?' open':'')+'><summary>'+html(label)+(count?'<span class="blue-count">'+html(count)+'</span>':'')+'</summary><div class="blue-fold-body">'+body+'</div></details>';
  }
  const groupRows=(ctx,k,rows)=>'<div class="cgrid">'+rows.map(([id,name,note,rank])=>ctx.crow(k+'.'+id,html(name),html(note),rank>0)).join('')+'</div>';
  const section=(ctx,k)=>{
    const group=groups[k], rows=group.rows.filter(([id])=>id!=='directOther'||ctx.mode<0&&n(ctx.S,k,id)>0), count=group.rows.reduce((a,[id])=>a+n(ctx.S,k,id),0);
    const legacy=k==='at'&&n(ctx.S,k,'directOther')>0&&ctx.mode>=0?'<p class="hint">内訳未登録（以前の記録）：'+n(ctx.S,k,'directOther')+'回</p>':'';
    const body=k==='lock'?'<h3 class="blue-lock-role">スイカ</h3>'+groupRows(ctx,k,rows.slice(0,2))+'<h3 class="blue-lock-role">チャンス目</h3>'+groupRows(ctx,k,rows.slice(2)):groupRows(ctx,k,rows);
    return fold(k,group.label,count+'回',body+legacy+(group.hint?'<div class="hint">'+html(group.hint)+'</div>':''));
  };
  function input(ctx){
    const S=ctx.S;
    return css+foldCSS+'<section class="sec"><div class="sec-h">観測回数</div><div class="dec21-summary" data-observation-summary>'+totals(S).map(r=>html(r.label)+' '+r.value+'回').join('<br>')+'</div></section>'+
      fold('g','通常G',games(S)+'G','<div class="inrow"><label for="gameLogIn">通常時の実G</label><input type="number" min="1" step="1" inputmode="numeric" id="gameLogIn" aria-describedby="gameLogWarning" placeholder="0" '+(ctx.mode<0?'disabled':'')+'><button type="button" class="hd-btn" data-action="addGameLog" '+(ctx.mode<0?'disabled':'')+'>追加</button></div><div id="gameLogWarning" class="dec21-warning" role="alert"></div>'+
      '<div class="dec21-actions"><button type="button" class="hd-btn" data-action="popGameLog" '+(log(S).length?'':'disabled')+'>最後の1件を取り消す</button></div>'+
      '<div class="hint">実際に確認できた通常時の区間だけを入力。液晶Gの加算やAT中のG数、重複区間は含めません。</div>')+
      inputKeys.map(k=>section(ctx,k)).join('');
  }
  function suggest(ctx){
    const S=ctx.S;
    return css+foldCSS+'<section class="sec"><div class="sec-h">記録した設定示唆</div><div class="dec21-best" data-strongest>'+html(best(S))+'</div><p class="hint">出現した示唆のうち、最も高い設定下限（濃厚）を表示します。奇数・偶数の示唆は設定の下限に含めません。</p></section>'+
      hintKeys.map(k=>section(ctx,k)).join('')+'<p class="hint dec21-links">出典：'+links()+'</p>';
  }
  function refs(){
    const {render,table,panel,hints}=window.CheckerReference;
    const spec=table(headers.slice(0,4),reference.map(([s,cz,at,pay])=>
      [s,'1/'+cz.toFixed(1),'1/'+at.toFixed(1),pay.toFixed(1)+'%']));
    const basic=panel('初当たり・出玉率',spec+'<p>'+html(refNote)+'</p>',true);
    const signs=hints(groups,hintKeys,html);
    const ceiling=panel('天井・設定変更',table(['条件','CZ間','AT濃厚のCZ'],[
      ['通常','300G＋α','7回目'],['設定変更後','200G＋α','5回目']
    ])+'<p>CZ間天井の恩恵はCZ。通常は最大6回、設定変更後は最大4回スルー。50枚で約25.3G、純増は約4.0枚または約7.5枚/G。</p>');
    const rewrite=['19.8','22.6','30.8','34.1','47.6','48.5'];
    const rates=panel('リプレイ直撃・駆け抜け後',table(['設定',headers[4],'天国A書き換え'],reference.map(r=>
      [r[0],'1/'+r[4].toFixed(1),rewrite[r[0]-1]+'%']))+
      '<p>通常リプレイからのAT直撃は打-WIN LITEで契機を確認。右列は帝乗せ0回でATが終わった場合の書き換え率です。</p>',true);
    const transform=panel('変身チャレンジ・AT引き戻し',blueRefTable+'<p>'+html(extraRef)+'</p>');
    const pct=(headers,rows)=>table(['設定',...headers],rows.map((r,i)=>[i+1,...r.map(v=>v.toFixed(1)+'%')]));
    const returnRoles=panel('AT終了後60G｜ココロトープ移行率',
      pct(['リプレイ','スイカ'],[[1.0,7.3],[1.3,8.0],[1.6,9.0],[2.4,11.6],[2.9,13.5],[3.3,13.8]])+
      '<p>成立役1回ごとの移行率。60G全体のAT引き戻し平均期待度とは別です。</p>');
    const normalMelon=panel('通常状態｜スイカから変身チャレンジ',
      pct(['当選率'],[[0.8],[1.2],[1.2],[1.6],[1.6],[2.0]])+'<p>高確を除く通常状態でスイカが成立したときの当選率です。</p>');
    const lockOutcome=panel('リールロック3段階｜当選の振り分け',
      pct(['AT＋屍神法則','CZ'],[[12.5,87.5],[12.9,87.1],[13.3,86.7],[14.1,85.9],[14.5,85.5],[15.2,84.8]])+
      '<p>3段階が発生した後の振り分け。チャンス目の3段階発生率2.5%とは別です。1日の回数では判別しにくい差です。</p>');
    const modeRate=panel('平均モード選択率',
      pct(['通常A','通常B','通常C','天国A','天国B'],[[30.4,5.3,10.5,52.6,1.1],[30.3,5.2,10.4,53.0,1.1],[29.7,5.1,10.1,54.0,1.1],[29.4,5.0,10.0,54.5,1.1],[28.3,4.7,9.5,56.5,1.1],[28.0,4.7,9.3,56.9,1.1]])+
      '<p>CZ失敗・AT終了・上位CZ失敗時の平均です。現在のモードを決めるものではなく、1日の回数では判別しにくい差です。</p>');
    const modes=panel('液晶G数と次回モード',table(['モード','最大規定G数','次回の特徴'],[
      ['通常A','300G＋α','全モードに移行可能'],['通常B','200G＋α','通常B以上'],
      ['通常C','300G＋α','天国へ'],['天国A','100G＋α','約56%で天国A'],['天国B','100G＋α','約80%で天国B']
    ])+'<p>液晶左下のG数が基準です。ワープを含むため実消化Gとは異なります。設定変更後は「???」表示で内部加算があります。</p>',true);
    const message=panel('フリスペ！の文字色・チャージ中の背景',
      table(['「奇」「偶」の文字色','次回CZの示唆'],[['黒','基本'],['青','チャンス（弱）!?'],['赤','チャンス（弱）!?＋次回CZ期待大']])+
      '<p>奇偶の意味は「設定示唆」で確認できます。</p>'+
      '<p>リフレクションチャージの赤背景は通常B以上の可能性。ココロトープなら即前兆へ。</p>');
    const locks=panel('リールロック発生率',lockRef+'<p>ゲーム数前兆中・引き戻し区間中を除く通常時の値。</p>');
    return css+render([basic+ceiling,rates+transform+returnRoles+normalMelon+lockOutcome+modeRate,signs,modes+message+locks],links().replaceAll('</a>・<a','</a><a'));
  }
  function template(ctx){
    const S=ctx.S;
    return '設定判別メモ｜'+title+'\n記録した通常G '+games(S)+'G／'+totals(S).map(({label,value})=>label+' '+value+'回').join('／')+'\n設定示唆：'+best(S)+'\n'+
      keys.map(k=>{const records=groups[k].rows.filter(r=>n(S,k,r[0])>0);return records.length?'\n■'+groups[k].label+'\n'+records.map(r=>r[1]+' ×'+n(S,k,r[0])).join('\n')+'\n':'';}).join('')+'\nby slot-tools.jp\n解析出典:ちょんぼりすた'+creditExtra;
  }
  window.CheckerConfigs[configId]={
    uiV2:true,nanaCollab:false,storageKey:storageKey,defaults,mergeKeys:keys,sourceUrl:source,normalizeState,
    actions:{
      addGameLog(ctx){
        if(ctx.mode<0)return false;
        const field=document.getElementById('gameLogIn'),warning=document.getElementById('gameLogWarning');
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
    pages:(ctx,card)=>{keepFolds();return [()=>input(ctx),()=>suggest(ctx),refs,card];},
    template,compactTemplate:template,
    share:{title:title+' 設定判別メモ',hashtags:tags},
    card:{title,metaText:(ctx,date)=>date+'  記録した通常G '+games(ctx.S)+'G',titleFitMax:650,footerTags:tags,
      downloadName:configId+'_check.png',detailDownloadName:configId+'_check_detail.png',
      blocks:({S})=>totals(S).map(({label,value})=>[label==='初当り合算（確認分）'?'合算確認分':label,value+'回']),
      chart:({S})=>({title:'観測回数（重複指標あり）',x:130,step:280,width:95,items:chartDefs.map(([label,p])=>({label,value:chartValue(S,p)}))}),
      bottom:({S})=>({title:'サマリー',startY:760,rowGap:44,fontSize:22,columns:[
        {x:70,items:[{text:best(S),value:strongRank(S),active:strongRank(S)>0,color:'#ffc94d'}]},
        {x:560,items:[{text:'記録した通常G '+games(S)+'G',value:games(S)}]}
      ]}),
      detail:({S})=>keys.map(k=>({title:groups[k].label,items:groups[k].rows.filter(r=>n(S,k,r[0])>0).map(r=>({label:r[1],value:n(S,k,r[0]),hot:r[3]>0}))}))
    }
  };
})();
