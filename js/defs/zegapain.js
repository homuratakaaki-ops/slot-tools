'use strict';
(function(root){
  const colorOptions=['白','青','黄','緑','桃','赤','紫','黒'];
  const characterKeyOrder=['キョウ','ルーシェン','クリス','シマ','カワグチ','ハヤセ','ウシオ','トミガイ','アビス','ハル','レムレス','タルボ','トガ','カミナギ','アーク','メイエン','メイユー','ミナト','シズノ','ミズキ','シン','ルーパ','ツクルナ','リチェルカ','フォセッタ','ディータ','メイヴェル','イゾラ','ミサキ','カノウ','ナツミ'];
  const characters=characterKeyOrder.slice().sort((a,b)=>a.localeCompare(b,'ja'));
  const frameKeys=Object.fromEntries(colorOptions.map((v,i)=>[v,'frame'+i]));
  const characterKeys=Object.fromEntries(characterKeyOrder.map((v,i)=>[v,'char'+i]));
  const rareEntries=[
    {key:'zegaRare0',label:'弱🍒チェリー',tone:'red'},
    {key:'zegaRare4',label:'ゼーガ目'},
    {key:'zegaRare1',label:'強🍒チェリー',tone:'red'},
    {key:'zegaRare2',label:'🍉スイカ',tone:'green'},
    {key:'zegaRare3',label:'チャンス目'},
    {key:'zegaRare6',label:'リプレイ',tone:'blue'},
    {key:'zegaRare5',label:'🍒是我チェリー',tone:'red'}
  ];
  const stageOptions=[
    {k:'school',l:'学校',tone:'blue'},
    {k:'maihama',l:'舞浜',tone:'blue'},
    {k:'satsuei',l:'偵察'},
    {k:'evening',l:'夕方',tone:'orange',hl:[['夕方','#efad54']]},
    {k:'deftera',l:'北極デフテラ',tone:'purple'},
    {k:'lastEntangle',l:'ラストエンタングル'}
  ];
  function record(api,kind,label,key){
    api.mark();
    api.push('extra',label,{extra:kind,sel:{kind,key,label}});
    api.closeSheet();
    api.toast(label);
    api.render();
  }
  function choose(api,title,items,kind){
    api.sheet(title,b=>{
      const row=api.optRow(items,it=>record(api,kind,title+'：'+it,kind==='subLcdFrame'?frameKeys[it]:kind==='subLcdChar'?characterKeys[it]:it));
      if(kind==='subLcdFrame'){
        const styles={白:['#f2f2f2','rgba(242,242,242,.16)'],青:['#8bbaf3','rgba(110,170,240,.18)'],黄:['#e6cf69','rgba(230,200,70,.18)'],緑:['#69c08a','rgba(105,192,138,.18)'],桃:['#e879c9','rgba(232,121,201,.18)'],赤:['#f08e8e','rgba(240,110,110,.18)'],紫:['#c5a2ea','rgba(180,140,224,.18)'],黒:['#aaa','rgba(130,130,130,.18)']};
        row.querySelectorAll('button').forEach((button,i)=>{const [color,bg]=styles[items[i]];button.style.color=color;button.style.borderColor=color;button.style.background=bg});
      }
      b.append(row);
    });
  }
  function rare(api){
    api.sheet('レア役',b=>{
      b.append(api.mk('div','lbl','引いた役'));
      const row=api.optRow(rareEntries.map(entry=>({l:entry.label,entry})),it=>{
        const entry=it.entry,c=api.S.cur;api.mark();
        const cell=c.rare[entry.key]||(c.rare[entry.key]={});cell.n=(cell.n||0)+1;
        api.push('rare',entry.label+'（'+cell.n+'回目）',{rareKey:entry.key,phase:'normal'});
        api.closeSheet();api.toast(entry.label);api.render();
      });
      row.style.cssText='display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px';
      row.querySelectorAll('button').forEach((button,i)=>{
        button.style.cssText='grid-column:span '+(i<3?2:3)+';min-width:0;width:100%;min-height:44px;padding:13px 3px';
        const tone=rareEntries[i].tone;if(tone)button.classList.add('tone-'+tone);
      });
      b.append(row);
    });
  }
  function toggleMoonlight(api){
    const c=api.S.cur;api.mark();c.zegapainMoonlightOn=!c.zegapainMoonlightOn;
    const on=c.zegapainMoonlightOn;
    api.push('extra',on?'月光ステージ ON':'月光ステージ OFF',{extra:'moonlightStage',sel:{on}});
    api.toast(on?'月光ステージ ON':'月光ステージ OFF');api.render();
  }
  function hint(api){
    api.sheet('示唆・サブ液晶',b=>{
      const options=[['サブ液晶 枠色','枠色'],['サブ液晶 キャラ','キャラ'],['ゼーガシステム 開始／終了','システム']];
      b.append(api.optRow(options.map(x=>({l:x[0],kind:x[1]})),it=>{
        api.closeSheet();
        if(it.kind==='枠色'){choose(api,'サブ液晶 枠色',colorOptions,'subLcdFrame');return}
        if(it.kind==='キャラ'){choose(api,'サブ液晶 キャラ',characters,'subLcdChar');return}
        const c=api.S.cur;api.mark();c.zegapainSystemOn=!c.zegapainSystemOn;
        api.push('extra',c.zegapainSystemOn?'ゼーガシステム開始':'ゼーガシステム終了',{extra:'zegapainSystem',sel:{on:c.zegapainSystemOn}});
        api.closeSheet();api.toast(c.zegapainSystemOn?'ゼーガシステム開始':'ゼーガシステム終了');api.render();
      }));
    });
  }
  function level(api){
    const items=['開始Lv 0','開始Lv 1','開始Lv 2','開始Lv 3','開始Lv 4','1段階上昇','2段階上昇','3段階上昇','4段階上昇','最終Lv 0','最終Lv 1','最終Lv 2','最終Lv 3','最終Lv 4','不明'];
    choose(api,'CZレベル',items,'zegaCzLevel');
  }
  const ext={
    // Shared recorder hooks are invoked whenever a machine has an extension object.
    fix(){},
    decorate(){
      if(document.getElementById('zegaRecToneStyles'))return;
      const style=document.createElement('style');style.id='zegaRecToneStyles';
      style.textContent='.opts button.tone-orange{background:rgba(236,150,56,.18);border-color:rgba(236,150,56,.65);color:#efad54;min-height:44px}';
      document.head.append(style);
    },
    onCounterEdit(){return false},onStep(){},undoStep(){return false},
    onRare(){},
    onHitStart(target,c){
      if(target.label!=='シズノ覚醒ゾーンEX'||!(c.c3>0))return;
      const current=c.c3;
      if(window.confirm('シズノ覚醒ゾーンEXに突入しました。CZスルー回数（'+current+'回）を0にしますか？'))c.c3=0;
    },
    endInputs(){},validateEnd(){return null},applyEnd(){},onStart(){},
    button(name,mkb,api){
      if(name==='hint')return mkb('示唆','',()=>hint(api));
      if(name==='rare')return mkb('レア役','pri',()=>rare(api));
      if(name==='moonlight'){const on=!!api.S.cur.zegapainMoonlightOn;return mkb('月光ステージ'+(on?' ON':' OFF'),on?'on':'',()=>toggleMoonlight(api))}
      if(name==='level')return mkb('CZレベル','',()=>level(api));
      if(name==='atEvent')return mkb('AT中の契機','',()=>choose(api,'AT中の契機',['ゼーガアタック','セブンインパクト','夢限進化ゾーン','ハル決戦','上乗せ','継続','終了','その他'],'zegaAtEvent'));
      return null;
    },
    counters(api){
      const c=api.S.cur,events=c.events||[];
      let panel=api.el('zegaSubLcdCounts');
      if(!panel){
        panel=document.createElement('details');panel.id='zegaSubLcdCounts';
        panel.style.cssText='margin:8px 0;padding:8px 10px;border:1px solid #332e25;border-radius:10px;background:#191713;color:#b8ae9f;font-size:12px';
        const row=api.el('cRealG').parentElement.closest('.cnts');
        if(row)row.after(panel);
      }
      panel.replaceChildren();
      const frames=Object.fromEntries(colorOptions.map(v=>[v,0]));
      const chars=Object.fromEntries(characters.map(v=>[v,0]));
      for(const e of events){
        if(e.type!=='extra'||!e.sel)continue;
        if(e.extra==='subLcdFrame'){const name=Object.keys(frameKeys).find(v=>frameKeys[v]===e.sel.key);if(name&&Object.hasOwn(frames,name))frames[name]++}
        if(e.extra==='subLcdChar'){const name=Object.keys(characterKeys).find(v=>characterKeys[v]===e.sel.key);if(name&&Object.hasOwn(chars,name))chars[name]++}
      }
      const total=Object.values(frames).reduce((a,b)=>a+b,0)+Object.values(chars).reduce((a,b)=>a+b,0);
      const summary=document.createElement('summary');
      summary.textContent='サブ液晶集計　枠色 '+Object.values(frames).reduce((a,b)=>a+b,0)+'回／キャラ '+Object.values(chars).reduce((a,b)=>a+b,0)+'回';
      panel.append(summary);
      const addRow=(title,data,colors)=>{
        const line=document.createElement('div');line.style.cssText='display:flex;gap:5px;overflow-x:auto;white-space:nowrap;padding-top:7px;align-items:center';
        const label=document.createElement('b');label.textContent=title;label.style.cssText='position:sticky;left:0;background:#191713;padding-right:4px;color:#d9a441';line.append(label);
        for(const [name,count] of Object.entries(data)){
          const pill=document.createElement('span');pill.textContent=name+' '+count;
          pill.style.cssText='padding:3px 7px;border:1px solid '+(colors[name]||'#453d30')+';border-radius:7px;color:#f2ece1;background:#221f19';
          line.append(pill);
        }
        panel.append(line);
      };
      addRow('枠色',frames,{白:'#c9c9c9',青:'#418df5',黄:'#e0c21c',緑:'#35c35a',桃:'#e451c6',赤:'#e84343',紫:'#9b52e8',黒:'#777'});
      addRow('キャラ',chars,{});
      if(c.zegapainSystemOn){const on=document.createElement('div');on.textContent='ゼーガシステム中';on.style.cssText='padding-top:6px;color:#69c08a';panel.append(on)}
      if(!total&&!c.zegapainSystemOn&&!c.zegapainMoonlightOn)panel.open=false;
    }
  };
  const group=(key,label,options)=>({key,label,options});
  const czEnd={groups:[]};
  const atEnd={groups:[
    group('endScreen','終了画面（10種）',['キョウ','シズノ①','シン＆アビス','カミナギ','シズノ②','キョウ＆カミナギ＆シズノ','全員集合','敵キャラ','ヒロイン','キョウ＆ハル＆シズノ','未確認']),
    group('medal','メダル表示色',['青','黄色','黒','なし']),
    group('trophy','ケロットトロフィー',['なし','銅','銀','金','ケロット柄','レインボー','未確認'])
  ]};
  root.SlotToolsDefs=root.SlotToolsDefs||{};
  root.SlotToolsDefs.zegapain={
    name:'ゼーガペインETR',ext,lcdG:true,setupEditable:true,recordToG:true,exportStructured:true,noteSeparate:true,
    snapKeysExtra:['zegapainSystemOn','zegapainMoonlightOn'],

    counter3:{label:'CZスルー',reset:'none',incOnCzFail:['シズノ覚醒ゾーン','シズノ覚醒ゾーンEX','シズノ覚醒ゾーン輪廻の絆']},
    rareFixHidden:true,
    setup:[{key:'c3',label:'CZスルー回数',type:'num',optional:true}],
    rares:rareEntries,
    stages:{options:stageOptions},

    hitTriggers:['ゼーガ目','弱チェリー','強チェリー','スイカ','チャンス目','是我チェリー','規定G・ゾーン','CZスルー天井','その他・不明'],
    hits:[
      {label:'シズノ覚醒ゾーン',kind:'cz',grid:[['x:level','hitEnd'],['x:rare','memo']],czEnd},
      {label:'シズノ覚醒ゾーンEX',kind:'cz',grid:[['x:level','hitEnd'],['x:rare','memo']],czEnd},
      {label:'シズノ覚醒ゾーン輪廻の絆',kind:'cz',grid:[['x:level','hitEnd'],['x:rare','memo']],czEnd},
      {label:'リザレクションボーナス',kind:'at',grid:[['x:atEvent','hitEnd'],['x:rare','memo']],atEnd},
      {label:'カミナギボーナス',kind:'at',grid:[['x:atEvent','hitEnd'],['x:rare','memo']],atEnd},
      {label:'シズノボーナス',kind:'at',grid:[['x:atEvent','hitEnd'],['x:rare','memo']],atEnd},
      {label:'エピソードボーナス',kind:'at',grid:[['x:atEvent','hitEnd'],['x:rare','memo']],atEnd},
      {label:'ゼーガバースト',kind:'at',grid:[['x:atEvent','hitEnd'],['x:rare','memo']],atEnd},
      {label:'ゼーガバースト是我',kind:'at',grid:[['x:atEvent','hitEnd'],['x:rare','memo']],atEnd}
    ],
    extras:[],parallel:[],atStart:{groups:[]},atEndStd:atEnd,czEndStd:czEnd,
    grids:{normal:[['stage','x:rare','hit'],['x:moonlight','x:hint','memo']],cz:[['x:level','hitEnd'],['x:rare','memo']],at:[['x:atEvent','hitEnd'],['x:rare','memo']]}
  };
})(window);
