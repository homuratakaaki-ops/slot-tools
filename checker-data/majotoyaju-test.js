// スマスロ 魔女と野獣：12/21導入予定検収用。出典・採否は docs/specs/dec21-three-checkers-v01.md。
(function(){
  'use strict';
  if(typeof window==='undefined')return;
  window.CheckerConfigs=window.CheckerConfigs||{};
  const title="スマスロ 魔女と野獣";
  const source="https://chonborista.com/slot/fuji-slot/270333/";
  const extraSources=[
  [
    "藤商事グループ公式",
    "https://www.fujimarukun.co.jp/products/machine/l_majo/sp/"
  ],
  [
    "遊技日本（CZ・STの説明）",
    "https://yugi-nippon.com/pachinko-new-machine/post-80481/"
  ]
];
  const headers=[
  "設定",
  "CZ確率",
  "AT（ST）初当り",
  "出玉率"
];
  const reference=[
  [
    2,
    229.2,
    383.2,
    97.9
  ],
  [
    3,
    226.5,
    381.6,
    99.1
  ],
  [
    4,
    216,
    372.2,
    104.1
  ],
  [
    5,
    206.5,
    360.7,
    109.2
  ],
  [
    6,
    197.1,
    353.3,
    113.7
  ]
];
  const refNote="設定は2〜6。解析表のAT初当りはSTへの初当りです。CZ合算の対象・通常Gの範囲・引き戻しの扱いは調査中です。";
  const extraRef="STの3の倍数セットでボーナスに当選した際のチャレンジボーナス選択率は設定2が約70%。設定3〜6は調査中です。";
  const groups={
  "cz": {
    "label": "CZの種類",
    "rows": [
      [
        "normal",
        "レゾナンスチャンス",
        "新規突入",
        0
      ],
      [
        "witch",
        "永遠なる魔女",
        "新規突入。上位抽選とST結果を別記録",
        0
      ]
    ],
    "hint": "同じCZの中で最初のパートに戻っても新規CZに数えません。"
  },
  "st": {
    "label": "ST初当り",
    "rows": [
      [
        "normal",
        "通常ST初当り",
        "通常時からの新規ST開始",
        0
      ],
      [
        "upper",
        "上位ST初当り",
        "通常時からの新規上位ST開始",
        0
      ],
      [
        "unknown",
        "ST種別不明",
        "新規STだけ確認できた場合",
        0
      ]
    ],
    "hint": "永遠なる魔女の上位抽選失敗でも、通常STに入ったら通常ST初当りを1回。1回の初当りに1行。"
  },
  "other": {
    "label": "初当りと区別する記録",
    "rows": [
      [
        "witchWin",
        "永遠なる魔女｜上位抽選成功",
        "結果の記録",
        0
      ],
      [
        "witchLose",
        "永遠なる魔女｜上位抽選失敗",
        "通常ST開始は別行",
        0
      ],
      [
        "upgrade",
        "ST中の上位ST昇格",
        "新規初当りに含めない",
        0
      ],
      [
        "return",
        "ST引き戻し・復帰",
        "既存STへの復帰",
        0
      ],
      [
        "unclear",
        "新規／復帰不明",
        "初当りに数えない",
        0
      ]
    ],
    "hint": "ST中のボーナス・チャレンジボーナス・エピソードを初当りとして加えません。"
  },
  "stEnd": {
    "label": "ST終了画面",
    "rows": [
      [
        "normal",
        "デフォルト",
        "選択した告知モードに対応",
        0
      ],
      [
        "weak",
        "ギド＆アシャフ",
        "高設定期待度UP（弱）",
        0
      ],
      [
        "strong",
        "ファノーラ＆ヨハン",
        "高設定期待度UP（強）",
        0
      ],
      [
        "hal",
        "ハルベル＆オーエント",
        "設定3以上濃厚",
        3
      ],
      [
        "helga",
        "ヘルガ",
        "設定4以上濃厚",
        4
      ],
      [
        "gido",
        "ギド（本体）",
        "設定5以上濃厚",
        5
      ],
      [
        "angela",
        "アンジェラ",
        "設定6濃厚",
        6
      ]
    ],
    "hint": "笑うギドは復活示唆であり設定示唆として数えません。"
  },
  "stFrame": {
    "label": "ST終了画面の枠色",
    "rows": [
      [
        "blue",
        "青",
        "高設定期待度UP",
        0
      ],
      [
        "green",
        "緑",
        "設定3以上濃厚",
        3
      ],
      [
        "red",
        "赤",
        "設定4以上濃厚",
        4
      ],
      [
        "gold",
        "金",
        "設定6濃厚",
        6
      ]
    ],
    "hint": "赤枠＋ギド本体なら設定5以上濃厚。ギド本体の画面行も記録してください。"
  },
  "bonusEnd": {
    "label": "ボーナス終了画面",
    "rows": [
      [
        "gido",
        "ギド",
        "高設定期待度UP（弱）",
        0
      ],
      [
        "ashaf",
        "アシャフ",
        "高設定期待度UP（強）",
        0
      ],
      [
        "helga",
        "ヘルガ",
        "設定3以上濃厚",
        3
      ],
      [
        "hal",
        "ハルベル",
        "設定4以上濃厚",
        4
      ],
      [
        "angela",
        "アンジェラ",
        "設定5以上濃厚",
        5
      ]
    ],
    "hint": "上位STのボーナスも対象。アンジェラはST終了画面の設定6濃厚と区別します。"
  },
  "bonusFrame": {
    "label": "ボーナス終了画面の枠色",
    "rows": [
      ["none","枠なし","デフォルト",0],
      [
        "blue",
        "青",
        "高設定期待度UP",
        0
      ],
      [
        "green",
        "緑",
        "設定3以上濃厚",
        3
      ],
      [
        "red",
        "赤",
        "設定4以上濃厚",
        4
      ],
      [
        "gold",
        "金",
        "設定5以上濃厚",
        5
      ]
    ],
    "hint": "ボーナス終了時の金枠は設定5以上濃厚。ST終了時の金枠とは別です。"
  },
  "coin": {
    "label": "ST終了時｜藤丸コイン",
    "rows": [
      [
        "silver",
        "銀",
        "設定3以上濃厚",
        3
      ],
      [
        "gold",
        "金",
        "設定4以上濃厚",
        4
      ],
      [
        "danger",
        "DANGER柄",
        "設定5以上濃厚",
        5
      ],
      [
        "rainbow",
        "虹",
        "設定6濃厚",
        6
      ]
    ],
    "hint": ""
  },
  "ed": {
    "label": "エンディング中｜ボイス・PUSH色",
    "rows": [
      [
        "white",
        "白",
        "デフォルト",
        0
      ],
      [
        "blue",
        "青",
        "高設定期待度UP",
        0
      ],
      [
        "yellow",
        "黄",
        "設定3以上濃厚",
        3
      ],
      [
        "green",
        "緑",
        "設定4以上濃厚",
        4
      ],
      [
        "red",
        "赤",
        "設定5以上濃厚",
        5
      ],
      [
        "purple",
        "紫",
        "設定5以上濃厚＋設定6期待度UP",
        5
      ],
      [
        "rainbow",
        "虹",
        "設定6濃厚",
        6
      ]
    ],
    "hint": "エンディング中のレア役成立時に光るPUSH色を記録。"
  },
  "letter": {
    "label": "手紙演出｜CZ・ST終了後50G目",
    "rows": [
      [
        "dream",
        "夢か現か幻か。",
        "設定4以上濃厚",
        4
      ]
    ],
    "hint": "モード示唆だけの手紙は設定示唆には含めません。"
  },
  "medals": {
    "label": "獲得枚数のOVER表示",
    "rows": [
      [
        "m333",
        "333枚OVER",
        "設定3以上濃厚",
        3
      ],
      [
        "m456",
        "456枚OVER",
        "設定4以上濃厚",
        4
      ],
      [
        "m810",
        "810枚OVER",
        "設定5以上濃厚",
        5
      ],
      [
        "m1129",
        "1129枚OVER",
        "設定5以上濃厚",
        5
      ]
    ],
    "hint": "実際のOVER表示を確認した時だけ。単なる獲得枚数とは区別します。"
  }
};
  const inputKeys=[
  "cz",
  "st",
  "other"
];
  const hintKeys=[
  "stEnd",
  "stFrame",
  "bonusEnd",
  "bonusFrame",
  "coin",
  "ed",
  "letter",
  "medals"
];
  const totalDefs=[
  [
    "通常CZ",
    [
      "cz.normal"
    ]
  ],
  [
    "永遠なる魔女",
    [
      "cz.witch"
    ]
  ],
  [
    "新規ST",
    [
      "st.normal",
      "st.upper",
      "st.unknown"
    ]
  ]
];
  const chartDefs=[
  [
    "通常CZ",
    "@0"
  ],
  [
    "永遠なる魔女",
    "@1"
  ],
  [
    "新規ST",
    "@2"
  ]
];
  const configId="majotoyajuTest";
  const storageKey="majotoyaju-checker-v1-test";
  const tags="#魔女と野獣 #設定判別";
  const creditExtra="";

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
      '<div class="hint">実際に確認できた通常時の区間だけを入力。連動アプリと通常Gの取得方法は導入後に確認。液晶Gの加算やAT中のG数、重複区間は含めません。減算モード時のG訂正は「最後の1件を取り消す」を使います。</div></section>'+
      '<section class="sec"><div class="sec-h">観測回数</div><div class="dec21-summary" data-observation-summary>'+totals(S).map(r=>html(r.label)+' '+r.value+'回').join('<br>')+'</div><p class="hint">確認できた当選・復帰の回数です。初当りと継続・復帰を区別して記録してください。</p></section>'+
      inputKeys.map(k=>section(ctx,k)).join('');
  }
  function suggest(ctx){
    const S=ctx.S;
    return css+'<section class="sec"><div class="sec-h">記録した確定演出</div><div class="dec21-best" data-strongest>'+html(best(S))+'</div><p class="hint">出現した示唆のうち、最も高い設定下限（濃厚）を表示します。画面と枠色は出た場面を確認してそれぞれ記録してください。</p></section>'+
      hintKeys.map(k=>section(ctx,k)).join('')+'<p class="hint dec21-links">出典：'+links()+'</p>';
  }
  function refs(){
    return css+'<section class="sec"><div class="sec-h">設定別確率・出玉率</div><table class="dec21-table"><thead><tr>'+headers.map(h=>'<th scope="col">'+html(h)+'</th>').join('')+'</tr></thead><tbody>'+
      reference.map(r=>'<tr><th scope="row">'+r[0]+'</th>'+r.slice(1).map((v,i)=>'<td>'+(i===2?v.toFixed(1)+'%':'1/'+v.toFixed(1))+'</td>').join('')+'</tr>').join('')+
      '</tbody></table><p class="hint">'+html(refNote)+'</p><p class="hint dec21-links">出典：'+links()+'</p></section>'+
      '<section class="sec"><div class="sec-h">追加解析</div><p class="hint">'+html(extraRef)+'</p></section>';
  }
  function template(ctx){
    const S=ctx.S;
    return '設定判別メモ｜'+title+'\n記録した通常G '+games(S)+'G／'+totals(S).map(({label,value})=>label+' '+value+'回').join('／')+'\n確定演出：'+best(S)+'\n'+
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
