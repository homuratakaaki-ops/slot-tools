// スマスロ 魔女と野獣：12/21導入。出典・採否は docs/specs/dec21-two-checkers.md。
(function(){
  'use strict';
  if(typeof window==='undefined')return;
  window.CheckerConfigs=window.CheckerConfigs||{};
  const title="スマスロ 魔女と野獣";
  const source="https://chonborista.com/slot/fuji-slot/270333/";
  const extraSources=[
  [
    "藤商事グループ公式",
    "https://www.fujimarukun.co.jp/products/l_majo/"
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
        "",
        0
      ],
      [
        "witch",
        "永遠なる魔女",
        "",
        0
      ]
    ],
    "hint": ""
  },
  "st": {
    "label": "ST初当たり",
    "rows": [
      [
        "normal",
        "ST初当たり",
        "",
        0
      ],
      [
        "upper",
        "上位ST初当たり",
        "通常時からの上位ST開始",
        0
      ],
      [
        "unknown",
        "ST初当たり（旧記録・種別なし）",
        "",
        0
      ]
    ],
    "hint": "1回の初当たりにつき、どちらか1つを記録します。"
  },
  "other": {
    "label": "初当たりと区別する記録",
    "rows": [
      [
        "witchWin",
        "永遠なる魔女｜成功",
        "",
        0
      ],
      [
        "witchLose",
        "永遠なる魔女｜失敗",
        "",
        0
      ],
      [
        "upgrade",
        "ST中の上位ST昇格",
        "",
        0
      ],
      [
        "return",
        "ST引き戻し・復帰",
        "",
        0
      ],
      [
        "unclear",
        "旧記録（開始・復帰の区分なし）",
        "",
        0
      ]
    ],
    "hint": ""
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
        "青枠｜高設定期待度UP（弱）",
        0
      ],
      [
        "strong",
        "ファノーラ＆ヨハン",
        "青枠｜高設定期待度UP（強）",
        0
      ],
      [
        "hal",
        "ハルベル＆オーエント",
        "緑枠｜設定3以上濃厚",
        3
      ],
      [
        "helga",
        "ヘルガ",
        "赤枠｜設定4以上濃厚",
        4
      ],
      [
        "gido",
        "ギド（本体）",
        "赤枠｜設定5以上濃厚",
        5
      ],
      [
        "angela",
        "アンジェラ",
        "金枠｜設定6濃厚",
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
        "青枠｜高設定期待度UP（弱）",
        0
      ],
      [
        "ashaf",
        "アシャフ",
        "青枠｜高設定期待度UP（強）",
        0
      ],
      [
        "helga",
        "ヘルガ",
        "緑枠｜設定3以上濃厚",
        3
      ],
      [
        "hal",
        "ハルベル",
        "赤枠｜設定4以上濃厚",
        4
      ],
      [
        "angela",
        "アンジェラ",
        "金枠｜設定5以上濃厚",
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
  const configId="majotoyaju";
  const storageKey="majotoyaju-checker-v1";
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
  const links=()=>[['ちょんぼりすた（12/22確認）',source],...extraSources].map(([label,url])=>'<a href="'+html(url)+'" target="_blank" rel="noopener">'+html(label)+'</a>').join('・');
  const css='<style>.dec21-actions{display:flex;gap:8px;flex-wrap:wrap;margin:7px 0}.dec21-actions button,#gameLogIn+button{min-height:44px}.dec21-table{width:100%;font-size:12px;border-collapse:collapse;table-layout:fixed}.dec21-table td,.dec21-table th{padding:8px 2px;border-bottom:1px solid var(--line);text-align:right;overflow-wrap:anywhere}.dec21-table td:first-child,.dec21-table th:first-child{text-align:left;width:40px}.dec21-links a{color:var(--cyan);text-decoration:underline}.dec21-warning:not(:empty){margin-top:6px;font-size:13px;color:#ffc94d}.dec21-summary{font-size:14px;line-height:1.8}.dec21-best{font-size:18px;color:var(--gold);font-weight:700}.dec21 .crow .nm{font-size:16px}.dec21 .crow .mn{font-size:13px}.dec21 .crow .plus{min-width:44px;min-height:44px}.dec21 .inrow{flex-wrap:wrap}.dec21 .inrow input{width:100px}.dec21 .sub{overflow-wrap:anywhere}</style>';
  const openSections=new Set();
  const foldCSS='<style>.witch-fold{border:1px solid var(--line);border-radius:12px;margin:8px 0;background:var(--panel,#181b25);overflow:hidden}.witch-fold summary{cursor:pointer;min-height:48px;padding:12px;line-height:1.55;overflow-wrap:anywhere;font-weight:700}.witch-fold summary .witch-count{font-weight:500;color:var(--cyan);font-size:13px;margin-left:.5em;white-space:nowrap}.witch-fold-body{padding:0 10px 10px}.witch-fold .mn:empty{display:none}.witch-fold .cgrid{min-width:0}.witch-fold [data-c="stEnd.weak"] .nm,.witch-fold [data-c="stEnd.strong"] .nm{color:#82bfff;font-weight:800}.witch-fold [data-c="stEnd.hal"] .nm{color:#83e2ad;font-weight:800}.witch-fold [data-c="stEnd.helga"] .nm,.witch-fold [data-c="stEnd.gido"] .nm{color:#ff9d9f;font-weight:800}.witch-fold [data-c="stEnd.angela"] .nm{color:#ffe091;font-weight:800}</style>';
  function keepFolds(){
    if(typeof document==='undefined')return;
    document.querySelectorAll('#main details[data-witch-fold]').forEach(d=>d.open?openSections.add(d.dataset.witchFold):openSections.delete(d.dataset.witchFold));
  }
  function fold(k,label,count,body){
    return '<details class="witch-fold dec21" data-witch-fold="'+k+'"'+(openSections.has(k)?' open':'')+'><summary>'+html(label)+(count?'<span class="witch-count">'+html(count)+'</span>':'')+'</summary><div class="witch-fold-body">'+body+'</div></details>';
  }
  const groupRows=(ctx,k,rows)=>'<div class="cgrid">'+rows.map(([id,name,note,rank])=>ctx.crow(k+'.'+id,html(name),html(note),rank>0)).join('')+'</div>';
  // 旧版の区分不明は新規入力から外す。既に入力された値は従来どおり集計・出力する。
  const hiddenInput=new Set(['st.unknown','other.unclear']);
  const section=(ctx,k)=>{
    const group=groups[k];
    const count=group.rows.reduce((a,[id])=>a+n(ctx.S,k,id),0);
    const rows=group.rows.filter(([id])=>!hiddenInput.has(k+'.'+id));
    const body=groupRows(ctx,k,rows)+(group.hint?'<div class="hint">'+html(group.hint)+'</div>':'');
    return fold(k,group.label,count+'回',body);
  };
  function input(ctx){
    const S=ctx.S;
    return css+foldCSS+'<section class="sec"><div class="sec-h">観測回数</div><div class="dec21-summary" data-observation-summary>'+totals(S).map(r=>html(r.label)+' '+r.value+'回').join('<br>')+'</div></section>'+
      fold('g','通常G',games(S)+'G','<div class="inrow"><label for="gameLogIn">通常時の実G</label><input type="number" min="1" step="1" inputmode="numeric" id="gameLogIn" aria-describedby="gameLogWarning" placeholder="0" '+(ctx.mode<0?'disabled':'')+'><button type="button" class="hd-btn" data-action="addGameLog" '+(ctx.mode<0?'disabled':'')+'>追加</button></div><div id="gameLogWarning" class="dec21-warning" role="alert"></div>'+
      '<div class="dec21-actions"><button type="button" class="hd-btn" data-action="popGameLog" '+(log(S).length?'':'disabled')+'>最後の1件を取り消す</button></div>'+
      '<div class="hint">実際に確認できた通常時の区間だけを入力。液晶Gの加算やST中のG数、重複区間は含めません。</div>')+
      inputKeys.map(k=>section(ctx,k)).join('');
  }
  function suggest(ctx){
    const S=ctx.S;
    return css+foldCSS+'<section class="sec"><div class="sec-h">記録した設定示唆</div><div class="dec21-best" data-strongest>'+html(best(S))+'</div><p class="hint">出現した示唆のうち、最も高い設定下限（濃厚）を表示します。画面と枠色は出た場面を確認してそれぞれ記録してください。</p></section>'+
      hintKeys.filter(k=>k!=='stFrame'&&k!=='bonusFrame').map(k=>section(ctx,k)).join('')+'<p class="hint dec21-links">出典：'+links()+'</p>';
  }
  function refs(){
    const {render,table,panel,hints}=window.CheckerReference;
    const spec=table(headers.slice(0,4),reference.map(([s,cz,at,pay])=>
      [s,'1/'+cz.toFixed(1),'1/'+at.toFixed(1),pay.toFixed(1)+'%']));
    const basic=panel('初当たり・出玉率',spec+'<p>'+html(refNote)+'</p>',true);
    const signs=hints(groups,hintKeys.filter(k=>k!=='stFrame'&&k!=='bonusFrame'),html);
    const ceiling=panel('CZ間・ST間の天井',table(['条件','CZ間','ST間'],[
      ['通常','600G＋α','999G'],['設定変更後','400G＋α','666G'],['ST駆け抜け後','600G＋α','666G']
    ])+'<p>ST駆け抜け後はST間だけ666Gに短縮され、CZ間は短縮されません（ちょんぼりすた12/24訂正、12/25確認）。</p><p>CZ間はCZ当選、ST間はエピソードボーナスからSTへ。電源の入れ直しだけでも液晶は0Gに戻り、内部の天井G数は引き継ぎます。</p><p>50枚で約29.9G、純増は約9.0枚/G。</p>');
    const rates=panel('ST継続率とボーナスの選択率',table(['項目','設定2','設定3〜6'],[
      ['ST継続率','約70%','調査中'],['チャレンジボーナス選択率','約70%','調査中']
    ])+'<p>'+html(extraRef)+'</p><p>後者の分母は3・6・9…セット目でボーナスに当選した回数です。設定別のCZ・ST初当たりは基本スペックを参照。</p>',true);
    const letter=panel('50G目の手紙｜モード・CZ天井・前兆',
      '<p>CZ・ST終了後50G目に開封。手紙は文面の一部を掲載。天井はCZ間の上限で、手紙を開いてからの残りG数ではありません。</p>'+
      table(['手紙の目印','モード示唆','CZ天井'],[
        ['問題はなさそう','デフォルト','最大600G＋α'],
        ['最悪の展開は','記載なし','600G＋αを否定'],
        ['踏ん張りどころ','B以上示唆','最大600G＋α'],
        ['可能性は','B以上濃厚・C以上の期待度UP','最大400G＋α'],
        ['道は示され','C以上濃厚','最大250G＋α'],
        ['すぐそば','D濃厚','100G＋α']
      ])+'<p>設定変更後は最大400G＋α。ST駆け抜け後はCZ間天井の短縮なし（最大600G＋α）。</p>'+
      table(['手紙の目印','アンジェラモード・本前兆'],[
        ['待ってるよ','モードB以上＋アンジェラモード示唆。モードAならアンジェラモード濃厚'],
        ['追ってきて道標は','アンジェラモード濃厚'],
        ['期待が持てそう','本前兆の期待度UP（魔響教団中のみ）'],
        ['間違いない','本前兆濃厚（魔響教団中のみ）']
      ])+'<p>「夢か現か幻か。」は設定4以上濃厚。</p>',true);
    const modes=panel('モード別CZ天井・前兆',table(['モード','CZ天井'],[
      ['A','600G＋α'],['B','400G＋α'],['C','250G＋α'],['D','100G＋α']
    ])+'<p>規定G数に達すると液晶のG数表示が変色。設定変更後は内部加算により、前兆開始が区切りのG数からずれることがあります。</p>');
    return css+render([basic+ceiling,rates,signs,letter+modes],links().replaceAll('</a>・<a','</a><a'));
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
