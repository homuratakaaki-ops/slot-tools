// スマスロ バジリスク～甲賀忍法帖～Ⅳ：12/21導入予定検収用。出典・採否は docs/specs/dec21-three-checkers-v01.md。
(function(){
  'use strict';
  if(typeof window==='undefined')return;
  window.CheckerConfigs=window.CheckerConfigs||{};
  const title="スマスロ バジリスク～甲賀忍法帖～Ⅳ";
  const source="https://chonborista.com/slot/universal-slot/269375/";
  const extraSources=[
  [
    "メーカー公式",
    "https://universal-777.com/product/slot/basilisk4/"
  ],
  [
    "CZ合算の内訳（DMMぱちタウン）",
    "https://p-town.dmm.com/machines/5100"
  ]
];
  const headers=[
  "設定",
  "CZ確率",
  "BT初当り",
  "出玉率"
];
  const reference=[
  [
    1,
    285.5,
    334.7,
    97.8
  ],
  [
    2,
    256.9,
    299.4,
    98.7
  ],
  [
    3,
    282.4,
    329.4,
    101.4
  ],
  [
    4,
    229.7,
    264.6,
    106
  ],
  [
    5,
    238.4,
    274.1,
    109.8
  ],
  [
    6,
    220.1,
    251.7,
    114.2
  ]
];
  const refNote="CZ確率は開眼チャレンジと破幻チャレンジの合算です（DMMぱちタウン）。設定2は3より、設定4は5より初当りが軽い並びです。通常プレイ数と同じ期間に記録した新規CZ・BTの実測値を参照表と見比べられます。";
  const extraRef="巻物・強ベルからのCZ当選率、強チェリー・強ベルからのBT直撃率は設定1のみ判明。CZ失敗ボイスの設定別対応は調査中です。";
  const groups={
  "cz": {
    "label": "通常時のCZ",
    "rows": [
      [
        "kaigan",
        "開眼チャレンジ",
        "新規突入",
        0
      ],
      [
        "hagen",
        "破幻チャレンジ",
        "新規突入。追加抽選失敗でもBT開始を別記録",
        0
      ]
    ],
    "hint": "開眼の10G延長は同じCZとして数えます。新規の通常CZか復帰か不明ならBT終了後のCZ（未区分）で記録し、判明後に減算して適切な行に訂正してください。"
  },
  "bt": {
    "label": "BT初当りの経路",
    "rows": [
      [
        "kaigan",
        "開眼成功",
        "新しくBTが始まった時",
        0
      ],
      [
        "hagen",
        "破幻経由",
        "新しくBTが始まった時",
        0
      ],
      [
        "direct",
        "CZを経ないBT",
        "直撃・天井など",
        0
      ],
      [
        "unknown",
        "経路不明",
        "新規BTと確認できた場合のみ",
        0
      ]
    ],
    "hint": "1回の新規BTにつき1行。真BT・BT中BC・特化ゾーンそのものは初当りに含めません。"
  },
  "other": {
    "label": "初当りと区別する記録",
    "rows": [
      [
        "postBtCz",
        "BT終了後のCZ（未区分）",
        "同時当選や引き戻しの可能性を区別",
        0
      ],
      [
        "return",
        "BT引き戻し・復帰",
        "前回セット継続を確認",
        0
      ],
      [
        "unclear",
        "新規／復帰不明",
        "BT初当りには加えない",
        0
      ]
    ],
    "hint": "32G経過後の告知だけで新規と決めません。真眼の極からの復帰も新規BT・通常CZに含めません。"
  },
  "plate": {
    "label": "BT終了時｜ユニバプレート",
    "rows": [
      [
        "copper",
        "銅",
        "設定2以上濃厚",
        2
      ],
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
        "hanabi",
        "花火柄",
        "設定5以上濃厚",
        5
      ],
      [
        "rainbow",
        "レインボー",
        "設定6濃厚",
        6
      ]
    ],
    "hint": "BT終了時に出現したプレートを記録します。シリーズ前作の示唆は流用しません。"
  }
};
  const inputKeys=[
  "cz",
  "bt",
  "other"
];
  const hintKeys=[
  "plate"
];
  const totalDefs=[
  [
    "通常CZ",
    [
      "cz.kaigan",
      "cz.hagen"
    ]
  ],
  [
    "新規BT",
    [
      "bt.kaigan",
      "bt.hagen",
      "bt.direct",
      "bt.unknown"
    ]
  ],
  [
    "BT復帰",
    [
      "other.return"
    ]
  ]
];
  const chartDefs=[
  [
    "開眼CZ",
    "cz.kaigan"
  ],
  [
    "破幻CZ",
    "cz.hagen"
  ],
  [
    "新規BT",
    "@1"
  ]
];
  const configId="basilisk4Test";
  const storageKey="basilisk4-checker-v1-test";
  const tags="#バジリスク4 #設定判別";
  const creditExtra="";

  const keys=Object.keys(groups);
  const defaults={gameLog:[],normalPlays:null,...Object.fromEntries(keys.map(k=>[k,Object.fromEntries(groups[k].rows.map(r=>[r[0],0]))])),img:null,iconChoice:null};
  const integer=v=>Number.isSafeInteger(Number(v))&&Number(v)>=0?Number(v):0;
  const n=(S,k,id)=>integer(S[k]?.[id]);
  // v0.1 の gameLog は旧試験記録として保持し、ユニメモ累計に移し替えない。
  const normalPlays=S=>Number.isSafeInteger(S.normalPlays)&&S.normalPlays>=0?S.normalPlays:null;
  const games=S=>normalPlays(S);
  const gText=S=>games(S)===null?'未入力':games(S)+'G';
  const rate=(S,index)=>{
    const count=totals(S)[index].value,g=games(S);
    // 期間の不明な記録・新規/復帰不明・通常/BT後のCZ未区分は比較しない。
    if(g===null||g<=0||!Number.isSafeInteger(count)||count<=0||count>g||n(S,'other','unclear')>0||(index===0&&n(S,'other','postBtCz')>0))return '—';
    return '1/'+(g/count).toFixed(1);
  };
  const rateText=(S,index)=>'実測 '+rate(S,index);
  const readPath=(S,p)=>{const [k,id]=p.split('.');return n(S,k,id);};
  const totals=S=>totalDefs.map(([label,paths])=>({label,value:paths.reduce((sum,p)=>sum+readPath(S,p),0)}));
  const chartValue=(S,path)=>path.startsWith('@')?totals(S)[Number(path.slice(1))].value:path.split('+').reduce((sum,p)=>sum+readPath(S,p),0);
  const strongRank=S=>Math.max(0,...hintKeys.flatMap(k=>groups[k].rows.filter(r=>r[3]>0&&n(S,k,r[0])>0).map(r=>r[3])));
  const best=S=>{const rank=strongRank(S);return rank?'設定'+rank+(rank===6?'':'以上')+'濃厚':'まだ記録なし';};
  const normalizeState=S=>{
    S.normalPlays=normalPlays(S);
    if(!Array.isArray(S.gameLog))S.gameLog=[];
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
    return css+'<section class="sec dec21"><div class="sec-h">通常プレイ数<span class="sub" data-glog-sum>'+gText(S)+'</span></div>'+
      '<div class="inrow"><label for="gameLogIn">通常プレイ数</label><input type="number" min="0" step="1" inputmode="numeric" id="gameLogIn" aria-describedby="gameLogWarning" placeholder="未入力" value="'+(games(S)===null?'':games(S))+'" '+(ctx.mode<0?'disabled':'')+'><button type="button" class="hd-btn" data-action="setNormalPlays" '+(ctx.mode<0?'disabled':'')+'>更新</button></div><div id="gameLogWarning" class="dec21-warning" role="alert"></div>'+
      '<div class="dec21-actions"><button type="button" class="hd-btn" data-action="clearNormalPlays" '+(games(S)===null?'disabled':'')+'>未入力に戻す</button></div>'+
      '<div class="hint">ユニメモの「通常プレイ数」をそのまま入力して更新します。CZ・BTの回数も同じ集計期間で記録してください。総プレイ数ではありません。</div></section>'+
      '<section class="sec"><div class="sec-h">観測回数と実測確率</div><div class="dec21-summary" data-observation-summary>'+totals(S).map((r,i)=>html(r.label)+' '+r.value+'回'+(i<2?' ／ '+rateText(S,i):'')).join('<br>')+'</div><p class="hint">実測は通常プレイ数÷確認できた当選回数です。未入力・0回・通常プレイ数より回数が多い場合・新規／復帰不明があるときは「—」。BT終了後のCZが未区分の場合はCZ実測も「—」。同じ期間に漏れなく数えた回数で比較してください。</p></section>'+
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
    return '設定判別メモ｜'+title+'\n通常プレイ数 '+gText(S)+'／'+totals(S).map(({label,value},i)=>label+' '+value+'回'+(i<2?'（'+rateText(S,i)+'）':'')).join('／')+'\n確定演出：'+best(S)+'\n'+
      keys.map(k=>{const records=groups[k].rows.filter(r=>n(S,k,r[0])>0);return records.length?'\n■'+groups[k].label+'\n'+records.map(r=>r[1]+' ×'+n(S,k,r[0])).join('\n')+'\n':'';}).join('')+'\nby slot-tools.jp\n解析出典:ちょんぼりすた'+creditExtra;
  }
  window.CheckerConfigs[configId]={
    uiV2:true,nanaCollab:false,storageKey:storageKey,defaults,mergeKeys:keys,sourceUrl:source,normalizeState,
    actions:{
      setNormalPlays(ctx){
        if(ctx.mode<0)return false;
        const field=document.getElementById('gameLogIn'),warning=document.getElementById('gameLogWarning');
        const raw=String(field?.value??'').trim(),v=Number(raw);
        if(!/^\d+$/.test(raw)||!Number.isSafeInteger(v)||v<0){
          if(warning)warning.textContent='通常プレイ数は0以上の整数で入力してください。';
          field?.setAttribute('aria-invalid','true');
          return false;
        }
        if(v===games(ctx.S))return false;
        ctx.S.normalPlays=v;
        return '通常プレイ数 '+v+'G に更新';
      },
      clearNormalPlays(ctx){if(games(ctx.S)===null)return false;ctx.S.normalPlays=null;return '通常プレイ数を未入力に戻しました';}
    },
    pages:(ctx,card)=>[()=>input(ctx),()=>suggest(ctx),refs,card],
    template,compactTemplate:template,
    share:{title:title+' 設定判別メモ',hashtags:tags},
    card:{title,metaText:(ctx,date)=>date+'  通常プレイ数 '+gText(ctx.S),titleFitMax:650,footerTags:tags,
      downloadName:configId+'_check.png',detailDownloadName:configId+'_check_detail.png',
      blocks:({S})=>totals(S).map(({label,value})=>[label==='初当り合算（確認分）'?'合算確認分':label,value+'回']),
      chart:({S})=>({title:'観測回数（重複指標あり）',x:130,step:280,width:95,items:chartDefs.map(([label,p])=>({label,value:chartValue(S,p)}))}),
      bottom:({S})=>({title:'サマリー',startY:760,rowGap:44,fontSize:22,columns:[
        {x:70,items:[{text:best(S),value:strongRank(S),active:strongRank(S)>0,color:'#ffc94d'}]},
        {x:560,items:[{text:'通常プレイ数 '+gText(S),value:games(S)??0},{text:'CZ実測 '+rate(S,0),value:rate(S,0)==='—'?0:1},{text:'BT実測 '+rate(S,1),value:rate(S,1)==='—'?0:1}]}
      ]}),
      detail:({S})=>keys.map(k=>({title:groups[k].label,items:groups[k].rows.filter(r=>n(S,k,r[0])>0).map(r=>({label:r[1],value:n(S,k,r[0]),hot:r[3]>0}))}))
    }
  };
})();
