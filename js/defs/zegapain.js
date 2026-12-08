'use strict';
(function(root){
  const colorOptions=['白','青','黄','緑','桃','赤','紫','黒'];
  const characters=['キョウ','ルーシェン','クリス','シマ','カワグチ','ハヤセ','ウシオ','トミガイ','アビス','ハル','レムレス','タルボ','トガ','カミナギ','アーク','メイエン','メイユー','ミナト','シズノ','ミズキ','シン','ルーパ','ツクルナ','リチェルカ','フォセッタ','ディータ','メイヴェル','イゾラ','ミサキ','カノウ','ナツミ'];
  const frameKeys=Object.fromEntries(colorOptions.map((v,i)=>[v,'frame'+i]));
  const characterKeys=Object.fromEntries(characters.map((v,i)=>[v,'char'+i]));
  const rareLabels=['弱チェリー','強チェリー','スイカ','チャンス目','ゼーガ目','是我チェリー','リプレイ'];
  const stageLabels=['学校','舞浜','夕方','北極デフテラ','偵察','ラストエンタングル','その他'];
  const cueColors=['白','青','緑','赤','紫','不明'];
  function record(api,kind,label,key){
    api.mark();
    api.push('extra',label,{extra:kind,sel:{kind,key,label}});
    api.closeSheet();
    api.toast(label);
    api.render();
  }
  function choose(api,title,items,kind){
    api.sheet(title,b=>{
      b.append(api.optRow(items,it=>record(api,kind,title+'：'+it,kind==='subLcdFrame'?frameKeys[it]:kind==='subLcdChar'?characterKeys[it]:it)));
    });
  }
  function hint(api){
    api.sheet('示唆・サブ液晶',b=>{
      const options=[
        ['サブ液晶 枠色','枠色'],
        ['サブ液晶 キャラ','キャラ'],
        ['CZ前兆エフェクト','前兆色'],
        ['ゼーガシステム 開始／終了','システム'],
        ['CZスルー回数リセット','スルーリセット']
      ];
      const row=api.optRow(options.map(x=>({l:x[0],kind:x[1]})),it=>{
        api.closeSheet();
        if(it.kind==='枠色'){choose(api,'サブ液晶 枠色',colorOptions,'subLcdFrame');return}
        if(it.kind==='キャラ'){choose(api,'サブ液晶 キャラ',characters,'subLcdChar');return}
        if(it.kind==='前兆色'){choose(api,'CZ前兆エフェクト',cueColors,'zegaCue');return}
        if(it.kind==='スルーリセット'){api.sheet('CZスルー回数のリセット',bb=>{bb.append(api.optRow(['規定回数の恩恵発動を確認','有利区間リセットを確認','キャンセル'],reason=>{api.closeSheet();if(reason==='キャンセル')return;const c=api.S.cur;api.mark();const previous=c.c3||0;c.c3=0;api.push('extra','CZスルー回数を0へ：'+reason,{extra:'czSkipReset',sel:{reason,previous}});api.toast('CZスルーをリセット');api.render()}))});return}
        const c=api.S.cur;api.mark();c.zegapainSystemOn=!c.zegapainSystemOn;api.push('extra',c.zegapainSystemOn?'ゼーガシステム開始':'ゼーガシステム終了',{extra:'zegapainSystem',sel:{on:c.zegapainSystemOn}});
        api.closeSheet();api.toast(c.zegapainSystemOn?'ゼーガシステム開始':'ゼーガシステム終了');api.render();
      });
      b.append(row);
    });
  }
  function level(api){
    const items=['開始Lv 0','開始Lv 1','開始Lv 2','開始Lv 3','開始Lv 4','1段階上昇','2段階上昇','3段階上昇','4段階上昇','最終Lv 0','最終Lv 1','最終Lv 2','最終Lv 3','最終Lv 4','不明'];
    choose(api,'CZレベル',items,'zegaCzLevel');
  }
  const ext={
    // Shared recorder hooks are invoked whenever a machine has an extension object.
    fix(){},decorate(){},onCounterEdit(){return false},onStep(){},undoStep(){return false},
    onRare(){},onHitStart(){},endInputs(){},validateEnd(){return null},applyEnd(){},onStart(){},
    button(name,mkb,api){
      if(name==='hint')return mkb('示唆','',()=>hint(api));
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
      let cueCount=0;
      for(const e of events){
        if(e.type!=='extra'||!e.sel)continue;
        if(e.extra==='subLcdFrame'){const name=Object.keys(frameKeys).find(v=>frameKeys[v]===e.sel.key);if(name&&Object.hasOwn(frames,name))frames[name]++}
        if(e.extra==='subLcdChar'){const name=Object.keys(characterKeys).find(v=>characterKeys[v]===e.sel.key);if(name&&Object.hasOwn(chars,name))chars[name]++}
        if(e.extra==='zegaCue')cueCount++;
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
      if(!total&&!cueCount&&!c.zegapainSystemOn)panel.open=false;
    }
  };
  const group=(key,label,options)=>({key,label,options});
  const czEnd={groups:[]};
  const atEnd={groups:[
    group('endScreen','終了画面（10種）',['キョウ','シズノ①','シン＆アビス','カミナギ','シズノ②','キョウ＆カミナギ＆シズノ','全員集合','敵キャラ','ヒロイン','キョウ＆ハル＆シズノ','未確認']),
    group('medal','メダル表示',['あり','なし','未確認']),
    group('trophy','ケロットトロフィー',['なし','銅','銀','金','ケロット柄','レインボー','未確認'])
  ]};
  root.SlotToolsDefs=root.SlotToolsDefs||{};
  root.SlotToolsDefs.zegapain={
    name:'ゼーガペインETR',ext,lcdG:true,setupEditable:true,recordToG:true,exportStructured:true,noteSeparate:true,
    snapKeysExtra:['zegapainSystemOn'],
    counter3:{label:'CZスルー',reset:'none',incOnCzFail:['シズノ覚醒ゾーン','シズノ覚醒ゾーンEX','シズノ覚醒ゾーン輪廻の絆']},
    rareFixHidden:true,
    setup:[{key:'c3',label:'CZスルー回数',type:'num',optional:true}],
    rares:rareLabels.map((label,i)=>({key:'zegaRare'+i,label})),
    stages:{options:stageLabels},
    zenchou:{stages:['月光ステージ'],stageIndex:0,stageLabel:'月光ステージ',endLabel:'月光ステージ 終了',cutLabel:'月光ステージ 終了',outGroups:[]},
    hitTriggers:['ゼーガ目','弱チェリー','強チェリー','スイカ','チャンス目','是我チェリー','規定G・ゾーン','CZスルー天井','その他・不明'],
    hits:[
      {label:'シズノ覚醒ゾーン',kind:'cz',grid:[['x:level','hitEnd'],['rare','memo']],czEnd},
      {label:'シズノ覚醒ゾーンEX',kind:'cz',grid:[['x:level','hitEnd'],['rare','memo']],czEnd},
      {label:'シズノ覚醒ゾーン輪廻の絆',kind:'cz',grid:[['x:level','hitEnd'],['rare','memo']],czEnd},
      {label:'リザレクションボーナス',kind:'at',grid:[['x:atEvent','hitEnd'],['rare','memo']],atEnd},
      {label:'カミナギボーナス',kind:'at',grid:[['x:atEvent','hitEnd'],['rare','memo']],atEnd},
      {label:'シズノボーナス',kind:'at',grid:[['x:atEvent','hitEnd'],['rare','memo']],atEnd},
      {label:'エピソードボーナス',kind:'at',grid:[['x:atEvent','hitEnd'],['rare','memo']],atEnd},
      {label:'ゼーガバースト',kind:'at',grid:[['x:atEvent','hitEnd'],['rare','memo']],atEnd},
      {label:'ゼーガバースト是我',kind:'at',grid:[['x:atEvent','hitEnd'],['rare','memo']],atEnd}
    ],
    extras:[],parallel:[],atStart:{groups:[]},atEndStd:atEnd,czEndStd:czEnd,
    grids:{normal:[['stage','rare','hit'],['zenchou','x:hint','memo']],cz:[['x:level','hitEnd'],['rare','memo']],at:[['x:atEvent','hitEnd'],['rare','memo']]}
  };
})(window);
