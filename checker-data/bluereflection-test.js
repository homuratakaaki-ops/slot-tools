// Lブルーリフレクション帝：12/21導入予定検収用。出典・採否は docs/specs/dec21-two-checkers.md。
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
    "AT設定別表（Re.design）",
    "https://www.redesign777.tokyo/Spec/SlotView?flag=True&id=S2026090315094301"
  ]
];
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
    353,
    98.8,
    22363.2
  ],
  [
    3,
    158.1,
    335,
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
    298,
    106.4,
    9315.3
  ],
  [
    6,
    150.1,
    280,
    110.6,
    8003.8
  ]
];
  const refNote="公表初当りはCZ＋直ATの合算で、通常CZ単独とは異なります。AT列はRe.design掲載値、リプレイ直撃は12/18時点の解析掲載値です。通常Gの範囲と引き戻しの扱いは調査中です。";
  const blueRefTable="<table class=\"dec21-table\" data-blue-reference><thead><tr><th scope=\"col\">設定</th><th scope=\"col\">変身チャレンジ<br>高確以外</th><th scope=\"col\">AT引き戻し<br>平均期待度</th></tr></thead><tbody><tr><th scope=\"row\">1</th><td>1/341.5</td><td>11.3%</td></tr><tr><th scope=\"row\">2</th><td>1/333.2</td><td>12.9%</td></tr><tr><th scope=\"row\">3</th><td>1/333.2</td><td>15.9%</td></tr><tr><th scope=\"row\">4</th><td>1/325.3</td><td>20.1%</td></tr><tr><th scope=\"row\">5</th><td>1/325.3</td><td>21.4%</td></tr><tr><th scope=\"row\">6</th><td>1/317.8</td><td>22.8%</td></tr></tbody></table>";
  const extraRef="打-WIN LITEの当選契機はリプレイ直撃を確認する材料になります。通常CZは全設定共通で1/177.1。変身チャレンジ突入率は高確以外の値です。AT引き戻しの平均期待度とは、対象区間が異なります。液晶Gはワープするので実消化Gとは区別してください。";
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
        "通常CZ経由",
        "CZ成功後に新規AT開始",
        0
      ],
      [
        "transform",
        "変身チャレンジ直AT",
        "2回成功して直接AT開始",
        0
      ],
      [
        "replay",
        "リプレイ直撃",
        "打-WIN LITEなどで契機を確認",
        0
      ],
      [
        "directOther",
        "その他の直AT",
        "通常CZを経ないと確認",
        0
      ],
      [
        "unknown",
        "経路不明",
        "新規ATは確認、経路が分からない",
        0
      ]
    ],
    "hint": "新規AT1回につき1行。初当り合算（確認分）は通常CZ＋確認できた直ATだけです。経路不明は合算に含めません。"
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
    "hint": "紫は文言で区別。メニューの前回分を読み返した時は二重記録しないでください。「極」はメッセージに出現しません。奇・偶を含むメッセージは黒が基本、青はチャンス（弱）!?、赤はチャンス（弱）!?に加え次回CZ期待大。"
  }
};
  const inputKeys=[
  "cz",
  "at",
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
      "at.directOther"
    ]
  ],
  [
    "新規AT",
    [
      "at.cz",
      "at.transform",
      "at.replay",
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
    "at.transform+at.replay+at.directOther"
  ],
  [
    "新規AT",
    "@2"
  ]
];
  const configId="bluereflectionTest";
  const storageKey="bluereflection-checker-v1-test";
  const tags="#ブルリフ #設定判別";
  const creditExtra="・Re.design";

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
  const best=S=>{const rank=strongRank(S);return rank?'設定'+rank+(rank===6?'':'以上')+'濃厚':'まだ記録なし';};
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
  const links=()=>[['ちょんぼりすた（12/18解析）',source],...extraSources].map(([label,url])=>'<a href="'+html(url)+'" target="_blank" rel="noopener">'+html(label)+'</a>').join('・');
  const css='<style>.dec21-actions{display:flex;gap:8px;flex-wrap:wrap;margin:7px 0}.dec21-actions button,#gameLogIn+button{min-height:44px}.dec21-table{width:100%;font-size:12px;border-collapse:collapse;table-layout:fixed}.dec21-table td,.dec21-table th{padding:8px 2px;border-bottom:1px solid var(--line);text-align:right;overflow-wrap:anywhere}.dec21-table td:first-child,.dec21-table th:first-child{text-align:left;width:40px}.dec21-links a{color:var(--cyan);text-decoration:underline}.dec21-warning:not(:empty){margin-top:6px;font-size:13px;color:#ffc94d}.dec21-summary{font-size:14px;line-height:1.8}.dec21-best{font-size:18px;color:var(--gold);font-weight:700}.dec21 .crow .nm{font-size:16px}.dec21 .crow .mn{font-size:13px}.dec21 .crow .plus{min-width:44px;min-height:44px}.dec21 .inrow{flex-wrap:wrap}.dec21 .inrow input{width:100px}.dec21 .sub{overflow-wrap:anywhere}</style>';
  const section=(ctx,k)=>'<section class="sec dec21"><div class="sec-h">'+html(groups[k].label)+'</div><div class="cgrid">'+groups[k].rows.map(([id,name,note,rank])=>ctx.crow(k+'.'+id,html(name),html(note),rank>0)).join('')+'</div>'+(groups[k].hint?'<div class="hint">'+html(groups[k].hint)+'</div>':'')+'</section>';
  function input(ctx){
    const S=ctx.S;
    return css+'<section class="sec dec21"><div class="sec-h">記録した通常G<span class="sub" data-glog-sum>'+games(S)+'G ／ '+log(S).length+'件</span></div>'+
      '<div class="inrow"><label for="gameLogIn">通常時の実G</label><input type="number" min="1" step="1" inputmode="numeric" id="gameLogIn" aria-describedby="gameLogWarning" placeholder="0" '+(ctx.mode<0?'disabled':'')+'><button type="button" class="hd-btn" data-action="addGameLog" '+(ctx.mode<0?'disabled':'')+'>追加</button></div><div id="gameLogWarning" class="dec21-warning" role="alert"></div>'+
      '<div class="dec21-actions"><button type="button" class="hd-btn" data-action="popGameLog" '+(log(S).length?'':'disabled')+'>最後の1件を取り消す</button></div>'+
      '<div class="hint">実際に確認できた通常時の区間だけを入力。打-WIN LITEの通常G項目は導入後に確認。液晶Gの加算やAT中のG数、重複区間は含めません。減算モード時のG訂正は「最後の1件を取り消す」を使います。</div></section>'+
      '<section class="sec"><div class="sec-h">観測回数</div><div class="dec21-summary" data-observation-summary>'+totals(S).map(r=>html(r.label)+' '+r.value+'回').join('<br>')+'</div><p class="hint">確認できた当選・復帰の回数です。初当りと継続・復帰を区別して記録してください。</p></section>'+
      inputKeys.map(k=>section(ctx,k)).join('');
  }
  function suggest(ctx){
    const S=ctx.S;
    return css+'<section class="sec"><div class="sec-h">記録した設定示唆</div><div class="dec21-best" data-strongest>'+html(best(S))+'</div><p class="hint">出現した示唆のうち、最も高い設定下限（濃厚）を表示します。画面と枠色は出た場面を確認してそれぞれ記録してください。</p></section>'+
      hintKeys.map(k=>section(ctx,k)).join('')+'<p class="hint dec21-links">出典：'+links()+'</p>';
  }
  function refs(){
    return css+'<section class="sec"><div class="sec-h">設定別確率・出玉率</div><table class="dec21-table"><thead><tr>'+headers.map(h=>'<th scope="col">'+html(h)+'</th>').join('')+'</tr></thead><tbody>'+
      reference.map(r=>'<tr><th scope="row">'+r[0]+'</th>'+r.slice(1).map((v,i)=>'<td>'+(i===2?v.toFixed(1)+'%':'1/'+(i===1?String(v):v.toFixed(1)))+'</td>').join('')+'</tr>').join('')+
      '</tbody></table><p class="hint">'+html(refNote)+'</p><p class="hint dec21-links">出典：'+links()+'</p></section>'+
      '<section class="sec"><div class="sec-h">追加解析</div><p class="hint">'+html(extraRef)+'</p>'+blueRefTable+'<p class="hint">フリスペ!の奇・偶を含むメッセージ：黒＝基本、青＝チャンス（弱）!?、赤＝チャンス（弱）!?＋次回CZ期待大。</p></section>';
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
    pages:(ctx,card)=>[()=>input(ctx),()=>suggest(ctx),refs,card],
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
