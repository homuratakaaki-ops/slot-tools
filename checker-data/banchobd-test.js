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
      ['at','AT初当り','轟チャンスの初当り',0],
      ['returnAt','AT引き戻し','引き戻しと確認できた回のみ',0]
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
  const defaults={gameLog:[],pointObservations:[],atRoutes:{},challengeNotes:{},...Object.fromEntries(keys.map(k=>[k,Object.fromEntries(groups[k].rows.map(r=>[r[0],0]))])),img:null,iconChoice:null};
  const integer=v=>Number.isSafeInteger(Number(v))&&Number(v)>=0?Number(v):0;
  const n=(S,k,id)=>integer(S[k]?.[id]);
  const log=S=>Array.isArray(S.gameLog)?S.gameLog:[];
  const games=S=>log(S).reduce((a,b)=>a+b,0);
  const counts=S=>groups.counts.rows.slice(0,3).map(([id,label])=>({label,value:n(S,'counts',id)}));
  const strong=S=>['atEnd','zoneVoice'].flatMap(k=>groups[k].rows.filter(r=>r[3]>0).map(r=>({rank:r[3],label:r[1],value:n(S,k,r[0])}))).filter(r=>r.value>0).sort((a,b)=>b.rank-a.rank);
  const strongCount=S=>strong(S).reduce((sum,r)=>sum+r.value,0);
  const best=S=>{const r=strong(S)[0];return r?'濃厚：設定'+r.rank+(r.rank===6?'':'以上')+' ×'+r.value:'設定濃厚 なし';};
  const bands=[50,100,200,300,400,500,600,700,800,900];
  const scopes={usual:'通常時（設定変更・AT後以外）',opening:'設定変更・AT後'};
  const pointOutcomes={pending:'未確定',hit:'CZあり',miss:'CZなし'};
  const routes={cz:'CZ経由',direct:'直撃'};
  const colors={white:'白',blue:'青',yellow:'黄',green:'緑',red:'赤',rainbow:'虹'};
  const czOutcomes={pending:'未確定',success:'成功',failure:'失敗'};
  const has=(table,v)=>typeof v==='string'&&Object.hasOwn(table,v);
  const pts=S=>Array.isArray(S.pointObservations)?S.pointObservations:[];
  const notes=(value,max,valid)=>Object.fromEntries(Object.entries(value||{}).filter(([k,v])=>/^[1-9][0-9]*$/.test(k)&&+k<=max&&valid(v)));
  const normalizeState=S=>{
    S.gameLog=log(S).map(integer).filter(v=>v>0);
    for(const k of keys){
      const given=S[k];
      S[k]=given&&typeof given==='object'&&!Array.isArray(given)?{...given}:{};
      for(const [id] of groups[k].rows)S[k][id]=integer(S[k][id]);
    }
    S.pointObservations=pts(S).filter(r=>r&&has(scopes,r.scope)&&bands.includes(r.pt)&&has(pointOutcomes,r.result))
      .map(({scope,pt,result})=>({scope,pt,result}));
    S.atRoutes=notes(S.atRoutes,n(S,'counts','at'),v=>has(routes,v));
    S.challengeNotes=notes(S.challengeNotes,n(S,'counts','czChallenge'),v=>v&&
      (has(colors,v.color)||v.color==='')&&has(czOutcomes,v.result));
    return S;
  };
  const css='<style>.ban-actions{display:flex;gap:8px;flex-wrap:wrap;margin:7px 0}.ban-actions button,#gameLogIn+button{min-height:44px}.ban-card{width:100%;font-size:12px;border-collapse:collapse}.ban-card td,.ban-card th{padding:8px 3px;border-bottom:1px solid var(--line);text-align:right}.ban-card td:first-child,.ban-card th:first-child{text-align:left}.ban-links a{color:var(--cyan);text-decoration:underline}.ban-advanced summary{font-weight:800;min-height:44px;padding:10px 0;cursor:pointer}.ban-advanced select{min-height:44px;max-width:100%;color:var(--txt);background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:6px;font-size:14px}.ban-advanced label{display:grid;gap:3px;min-width:0;font-size:12px}.ban-fields{display:flex;flex-wrap:wrap;gap:8px;align-items:end}.ban-history{padding-top:8px;border-top:1px solid var(--line);margin-top:8px;font-size:12px}.ban-advanced h3{font-size:13px;margin:10px 0 5px}.ban-g-warning:not(:empty){margin-top:6px;font-size:13px;color:#ffc94d}</style>';
  const linked={at:'atRoutes',czChallenge:'challengeNotes'};
  const btn=(action,label,extra='')=>'<button type="button" class="hd-btn" data-action="'+action+'" '+extra+'>'+label+'</button>';
  const section=(ctx,k)=>'<section class="sec"><div class="sec-h">'+groups[k].label+'</div><div class="cgrid">'+groups[k].rows.map(([id,name,note,rank])=>{
    if(k!=='counts'||!has(linked,id))return ctx.crow(k+'.'+id,name,note,rank>0);
    return '<div class="crow" data-action="banBump" data-kind="'+id+'"><div class="lbl"><div class="nm">'+name+'</div><div class="mn">'+note+'</div></div>'+
      '<div class="num" data-ban-total="'+id+'">'+n(ctx.S,k,id)+'</div>'+
      '<button type="button" class="ban-count-button" aria-label="'+name+'を1回'+(ctx.mode<0?'減算':'追加')+'">'+(ctx.mode<0?'−':'＋')+'</button></div>';
  }).join('')+'</div>'+(hints[k]?'<div class="hint">'+hints[k]+'</div>':'')+'</section>';
  const selected=id=>typeof document==='undefined'?'':document.getElementById(id)?.value||'';
  const opt=(v,label,current)=>'<option value="'+v+'"'+(String(v)===String(current)?' selected':'')+'>'+label+'</option>';
  const sel=(id,label,table,current,placeholder)=>'<label>'+label+'<select id="'+id+'">'+
    (placeholder?opt('',placeholder,current):'')+Object.entries(table).map(([v,t])=>opt(v,t,current)).join('')+'</select></label>';
  const pointStats=S=>{
    const stats=Object.fromEntries(Object.keys(scopes).map(scope=>[scope,Object.fromEntries(bands.map(pt=>[pt,{hit:0,total:0,pending:0}]))]));
    for(const r of pts(S)){const x=stats[r.scope][r.pt];x.total++;if(r.result==='hit')x.hit++;if(r.result==='pending')x.pending++;}
    return stats;
  };
  function details(S){
    const open=typeof document!=='undefined'&&document.getElementById('ban-advanced')?.open;
    const idx=n(S,'counts','at'), cz=n(S,'counts','czChallenge');
    const at=S.atRoutes?.[idx]||'', note=S.challengeNotes?.[cz]||{};
    const direct=Object.values(S.atRoutes||{}).filter(v=>v==='direct').length;
    const records=Object.values(S.challengeNotes||{}), stats=pointStats(S);
    return '<details id="ban-advanced" class="sec ban-advanced"'+(open?' open':'')+'><summary>詳しい実戦記録</summary>'+
      '<p class="hint">回数は上で先に追加。下のボタンは加算・減算スイッチに関係なく記録や訂正をします。直前の操作は画面上の「取消」で戻せます。</p>'+
      '<h3>AT初当りの契機 <span id="ban-direct">直撃 '+direct+'回</span></h3>'+
      (idx?'<div class="ban-fields">'+sel('ban-route','直近のAT（'+idx+'回目）',routes,at,'不明')+btn('banAt','契機を保存')+'</div>':'<p class="hint">先にAT初当りを追加してください。</p>')+
      '<h3>漢磨きチャレンジの色別成績</h3>'+
      (cz?'<div class="ban-fields">'+sel('ban-color','直近のCZ（'+cz+'回目）の後半開始色',colors,note.color||'','不明')+
      sel('ban-cz-result','結果',czOutcomes,note.result||'pending')+btn('banCz','色と結果を保存')+'</div>':'<p class="hint">先に漢磨きチャレンジの回数を追加してください。</p>')+
      '<p class="hint" id="ban-color-totals">'+Object.entries(colors).map(([color,label])=>{const eligible=records.filter(r=>r.color===color&&r.result!=='pending');return label+' '+eligible.filter(r=>r.result==='success').length+'/'+eligible.length;}).join(' ／ ')+'</p>'+
      '<h3>押忍ポイント：CZ当選 / 通過</h3><p class="hint">該当pt帯を通過したら、前兆がなくても1回。まだ結果が分からなければ「未確定」で追加。見ていない過去の通過は入力しません。</p>'+
      '<div class="ban-fields">'+sel('ban-scope','区分',scopes,selected('ban-scope')||'usual')+
      sel('ban-point','通過した帯',Object.fromEntries(bands.map(v=>[v,v+'pt'])),'','選択')+
      sel('ban-point-result','その帯の結果',pointOutcomes,'pending')+btn('banAddPt','通過を追加')+'</div>'+
      '<div id="ban-pt-warning" class="ban-g-warning" role="alert"></div>'+
      '<table class="ban-card"><thead><tr><th scope="col">pt</th><th scope="col">通常時</th><th scope="col">設定変更・AT後</th></tr></thead><tbody>'+
      bands.map(pt=>'<tr><th scope="row">'+pt+'</th>'+Object.keys(scopes).map(scope=>{const x=stats[scope][pt];return '<td data-ban-stat="'+scope+'-'+pt+'">'+x.hit+'/'+x.total+(x.pending?'（未確定 '+x.pending+'）':'')+'</td>';}).join('')+'</tr>').join('')+
      '</tbody></table>'+pts(S).map((r,i)=>({r,i})).reverse().map(({r,i})=>
      '<div class="ban-history">'+scopes[r.scope]+' '+r.pt+'pt <div class="ban-fields">'+
      sel('ban-pt-'+i,'結果',pointOutcomes,r.result)+btn('banEditPt','訂正','data-index="'+i+'"')+
      btn('banDeletePt','この通過を削除','data-index="'+i+'"')+'</div></div>').join('')+'</details>';
  }
  function input(ctx){
    const S=ctx.S;
    return css+'<section class="sec"><div class="sec-h">当選ごとのG<span class="sub" data-glog-sum>'+games(S)+'G ／ '+log(S).length+'件</span></div>'+
      '<div class="inrow"><label for="gameLogIn">通常時のG数</label><input type="number" min="1" step="1" inputmode="numeric" id="gameLogIn" aria-describedby="gameLogWarning" placeholder="0"><button type="button" class="hd-btn" data-action="addGameLog">追加</button></div><div id="gameLogWarning" class="ban-g-warning" role="alert"></div>'+
      '<div class="ban-actions"><button type="button" class="hd-btn" data-action="popGameLog" '+(log(S).length?'':'disabled')+'>最後の1件を取り消す</button></div>'+
      '<div class="hint">当選までの通常時だけのG数を、前に入力した区間と重ならないように記録。総回転数や区間不明のG数は入力しません。通常Gの記録と、ポイント帯の通過・当選は別に集計します。</div></section>'+
      section(ctx,'counts')+details(S);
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
    uiV2:true,nanaCollab:false,storageKey:'banchobd-checker-v3-review',defaults,mergeKeys:keys,sourceUrl:source,normalizeState,
    actions:{
      banBump(ctx,{kind}){
        if(!has(linked,kind))return false;
        const old=n(ctx.S,'counts',kind), step=ctx.mode<0?-1:1, next=old+step;
        if(next<0||!Number.isSafeInteger(next))return false;
        ctx.S.counts[kind]=next;
        if(step<0){const copy={...ctx.S[linked[kind]]};delete copy[old];ctx.S[linked[kind]]=copy;}
        const name=groups.counts.rows.find(r=>r[0]===kind)[1];
        return name+' '+(step<0?'−':'＋')+'1';
      },
      banAt({S}){
        const pos=n(S,'counts','at'), value=selected('ban-route'), map={...S.atRoutes};
        if(!pos||(!has(routes,value)&&value!==''))return false;
        if((map[pos]||'')===value)return false;
        if(value)map[pos]=value;else delete map[pos];
        S.atRoutes=map;return 'AT契機を保存';
      },
      banCz({S}){
        const pos=n(S,'counts','czChallenge'), color=selected('ban-color'), result=selected('ban-cz-result'), map={...S.challengeNotes};
        if(!pos||(!has(colors,color)&&color!=='')||!has(czOutcomes,result))return false;
        const previous=map[pos]||{color:'',result:'pending'};
        if(previous.color===color&&previous.result===result)return false;
        if(!color&&result==='pending')delete map[pos];else map[pos]={color,result};
        S.challengeNotes=map;return 'CZの色と結果を保存';
      },
      banAddPt({S}){
        const scope=selected('ban-scope'), pt=Number(selected('ban-point')), result=selected('ban-point-result');
        if(!has(scopes,scope)||!bands.includes(pt)||!has(pointOutcomes,result)){
          const el=document.getElementById('ban-pt-warning');if(el)el.textContent='通過したpt帯を選んでください。';return false;
        }
        S.pointObservations=pts(S).concat({scope,pt,result});return scopes[scope]+' '+pt+'ptの通過を追加';
      },
      banEditPt({S},{index}){
        if(typeof index!=='string'||!/^(0|[1-9][0-9]*)$/.test(index))return false;
        const i=Number(index), prev=pts(S)[i], result=selected('ban-pt-'+i);
        if(!prev||!has(pointOutcomes,result)||prev.result===result)return false;
        S.pointObservations=pts(S).map((r,j)=>i===j?{...r,result}:r);return 'pt帯の結果を訂正';
      },
      banDeletePt({S},{index}){
        if(typeof index!=='string'||!/^(0|[1-9][0-9]*)$/.test(index)||!pts(S)[Number(index)])return false;
        S.pointObservations=pts(S).filter((_,i)=>i!==Number(index));return 'pt帯の通過を削除';
      },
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
