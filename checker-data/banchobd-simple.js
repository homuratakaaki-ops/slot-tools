// 仕様: docs/specs/banchobd-simple-checker-v01.md。共通エンジン専用の2階層保存。
(function(){
  'use strict';
  if(typeof window==='undefined')return;
  window.CheckerConfigs=window.CheckerConfigs||{};
  const title='押忍！番長番付（簡易型）';
  const source='https://chonborista.com/slot/daito-slot/268978/';
  const reference=[[1,224.7,365.1,97.6],[2,207.4,315.6,98.6],[3,223.4,359.7,100.1],[4,199.6,282.1,105.0],[5,220.8,344.1,113.0],[6,194.8,272.3,114.0]];
  const bands=[50,100,200,300,400,500,600,700,800,900];
  const colors=[['White','白'],['Blue','青'],['Yellow','黄'],['Green','緑'],['Red','赤'],['Rainbow','虹']];
  const voices=[['copanda','コパンダ（キュー！）','設定2以上濃厚',2],['mai','舞衣（ゴーゴー！その調子だよ！）','設定5期待度UP',0],['misao','操（応援するね！）','設定4以上濃厚',4],['kongou','鋼鉄（ぐわ〜っはっはっは！）','設定6濃厚',6]];
  const cards=[['shatei','舎弟'],['botan','牡丹'],['mai','舞衣'],['rival','轟＆ライバル'],['todoroking','トドロキング'],['cheer','チアリーダー'],['kongou','鋼鉄']];
  const screens=[['day','昼（デフォルト）','基本',0],['evening','夕方','偶数設定期待度UP',0],['cheer','応援団','高設定期待度UP',0],['botan','牡丹とサキの舎弟','設定4以上濃厚',4],['maiBotan','舞衣と牡丹','設定5期待度UP',0],['misaoShizuku','操と雫','設定6濃厚',6],['lightning','稲妻','残り250pt以内・引き戻しの示唆',0]];
  const direct=[['banzone','番番ゾーン強レア役'],['special','特殊契機'],['unknown','不明']];
  const pair=[['success','成功'],['failure','失敗']];
  const zoneOptions=[['hit','当選'],['miss','ハズレ'],['unknown','不明']];
  const levelOptions=[['success','継続'],['failure','終了']];
  const goldOptions=[['yes','金あり'],['no','金なし']];
  const groups={at:['total'],direct:direct.map(r=>r[0]),returnAt:['success','failure'],cz:['challenge','battle'],voice:voices.map(r=>r[0]),card:cards.map(r=>r[0]),screen:screens.map(r=>r[0]),ccc:['yes','no'],match:['kagami','strong']};
  for(const scope of ['Usual','Opening'])for(const pt of bands)groups['zone'+scope+pt]=['hit','miss','unknown'];
  for(const [id] of colors)groups['color'+id]=['success','failure'];
  for(const id of [1,2,3,4])groups['level'+id]=['success','failure'];
  for(const id of ['Shodo','Robo'])groups['gold'+id]=['yes','no'];
  const defaults={games:0,impact:0,level5:0,...Object.fromEntries(Object.entries(groups).map(([k,ids])=>[k,Object.fromEntries(ids.map(id=>[id,0]))])),img:null,iconChoice:null};
  const integer=v=>Number.isSafeInteger(Number(v))&&Number(v)>=0?Number(v):0;
  const n=(S,path)=>{const [k,id]=path.split('.');return integer(id?S[k]?.[id]:S[k]);};
  function normalizeState(S){
    for(const k of ['games','impact','level5'])S[k]=integer(S[k]);
    for(const [k,ids] of Object.entries(groups)){
      S[k]=S[k]&&typeof S[k]==='object'&&!Array.isArray(S[k])?{...S[k]}:{};
      for(const id of ids)S[k][id]=integer(S[k][id]);
    }
    return S;
  }
  const ratio=(S,k,a,b)=>n(S,k+'.'+a)+'/'+(n(S,k+'.'+a)+n(S,k+'.'+b));
  const directTotal=S=>direct.reduce((v,[id])=>v+n(S,'direct.'+id),0);
  const strong=S=>[['voice',voices],['screen',screens]].flatMap(([k,rows])=>rows.filter(r=>r[3]>0).map(([id,label,,rank])=>({label,rank,value:n(S,k+'.'+id)}))).filter(r=>r.value>0).sort((a,b)=>b.rank-a.rank);
  const section=(label,body,hint='')=>'<section class="sec"><div class="sec-h">'+label+'</div>'+(hint?'<p class="hint">'+hint+'</p>':'')+'<div class="cgrid">'+body+'</div></section>';
  function row(ctx,k,label,options,summary='',many=false){
    return '<div class="bs-row"><div class="bs-label">'+label+(summary?'<small>'+summary+'</small>':'')+'</div><div class="bs-buttons">'+options.map(([id,text])=>'<button type="button" data-'+(many?'bump-many':'bump')+'="'+k+'.'+id+(many?',at.total':'')+'" data-label="'+label+' '+text+'">'+text+'<span>'+n(ctx.S,k+'.'+id)+'</span></button>').join('')+'</div></div>';
  }
  const singles=(ctx,k,rows)=>rows.map(([id,label,note='',rank=0])=>ctx.crow(k+'.'+id,label,note,rank>0)).join('');
  function input(ctx){
    return section('通常時','<div class="inrow"><label for="gIn">通常G</label><input id="gIn" type="number" min="0" step="1" value="'+n(ctx.S,'games')+'"></div>'+ctx.crow('at.total','AT初当り','通常時からのAT当選。CZ経由・直撃・天井すべて1回'),'データカウンターの通常時のG数。やめるときに入れればOK')+
      section('AT直撃',row(ctx,'direct','直撃の契機',direct,'',true),'AT天井は含めない。直撃は内訳のボタンだけ押す（AT初当りも自動で＋1）')+
      section('AT引き戻し',row(ctx,'returnAt','引き戻し',pair),'失敗＝70Gまで見届けて引き戻しなし。成功はAT初当りに数えない')+
      section('CZ 漢磨きチャレンジ',ctx.crow('cz.challenge','漢磨きチャレンジ',''))+
      section('後半開始時の色',colors.map(([id,label])=>row(ctx,'color'+id,label,pair)).join(''),'色の成否だけ数える。チャレンジ回数は上のボタンで別に1回')+
      section('上位CZ',ctx.crow('cz.battle','漢磨きバトル',''))+
      section('設定別 CZ初当り・AT初当り・出玉率','<table class="bs-table"><thead><tr><th>設定</th><th>CZ初当り</th><th>AT初当り</th><th>出玉率</th></tr></thead><tbody>'+reference.map(([s,c,a,p])=>'<tr><th>'+s+'</th><td>1/'+c.toFixed(1)+'</td><td>1/'+a.toFixed(1)+'</td><td>'+p.toFixed(1)+'%</td></tr>').join('')+'</tbody></table>');
  }
  function zones(ctx){
    const rows=scope=>bands.map(pt=>{const k='zone'+scope+pt;return row(ctx,k,pt+'pt',zoneOptions,ratio(ctx.S,k,'hit','miss')+'（不明 '+n(ctx.S,k+'.unknown')+'）');}).join('');
    const open=typeof document!=='undefined'&&document.getElementById('bs-opening')?.open;
    return section('規定ポイント（押忍ポイント）ゾーン','','その帯を通過したら1回。前兆がなくても通過は数える。見ていない帯は押さない。不明は記録に残すが、当選率（当選/確認）には含めない')+
      section('通常時（設定変更・AT後以外）',rows('Usual'))+'<details id="bs-opening" class="sec"'+(open?' open':'')+'><summary>設定変更・AT後</summary><div class="cgrid">'+rows('Opening')+'</div></details>';
  }
  function hints(ctx){return section('番番ゾーン終了ボイス（設定示唆のみ）',singles(ctx,'voice',voices))+section('番長カード（設定示唆カード）',singles(ctx,'card',cards),'個別の示唆内容は調査中')+section('AT終了画面',singles(ctx,'screen',screens),'星空・花火は復活・エンディング専用の画面');}
  function during(ctx){return section('CCCジャッジメント突入抽選（500枚）',row(ctx,'ccc','500枚',[['yes','突入'],['no','突入せず']]),'伍王像を突破して500枚に到達したときの抽選。設定1で約33%')+
    section('伍王像 継続',[1,2,3,4].map(id=>row(ctx,'level'+id,'レベル'+['①','②','③','④'][id-1],levelOptions)).join('')+ctx.crow('level5','レベル⑤',''))+
    section('ビクトリーチャージ 金パネル（初期パネル）',[['Shodo','書道'],['Robo','ロボコン']].map(([id,label])=>row(ctx,'gold'+id,label,goldOptions)).join(''),'昇格後ではなく、開始時の初期パネル')+
    section('鏡対決選択率（上位ATの2戦目以降）',row(ctx,'match','対決',[['kagami','鏡'],['strong','強対決']]),'上位ATの初戦は鏡で確定するため数えない。2戦目以降だけ。設定1で約40%')+section('絶拳インパクト',ctx.crow('impact','絶拳インパクト',''));}
  const ORIGINAL="番長番付\n\n■AT初当たり▶︎ 0/0\n■AT直撃🌈  ▶︎ 0回\n■AT引き戻し▶︎ 0/0\n\n■通常時のモード(変更/AT後以外)\n50pt▶︎   0/0 ・100pt▶︎ 0/0\n200pt▶︎ 0/0 ・300pt▶︎ 0/0\n400pt▶︎ 0/0 ・500pt▶︎ 0/0\n600pt▶︎ 0/0 ・700pt▶︎ 0/0\n800pt▶︎ 0/0 ・900pt▶︎ 0/0\n\n■設定変更/AT後\n50pt▶︎   0/0 ・100pt▶︎ 0/0\n200pt▶︎ 0/0 ・300pt▶︎ 0/0\n400pt▶︎ 0/0 ・500pt▶︎ 0/0\n600pt▶︎ 0/0 ・700pt▶︎ 0/0\n800pt▶︎ 0/0 ・900pt▶︎ 0/0\n\n■番番ゾーン終了セリフ(設定示唆のみ)\n\n🐼キュー！             ▶ 0回\n↪︎2以上\nゴーゴー！その調子▶︎ 0回\n↪︎設定5期待度up\n応援するね！            ▶ 0回\n↪︎4以上\nぐわ〜はっは            ▶︎ 0回\n↪︎設定6\n\n■CZ漢磨きﾁｬﾚﾝｼﾞ▶︎ 0回\n⚪️▶︎ 0/0・🔵▶︎ 0/0・🟡▶︎ 0/0\n🟢▶︎ 0/0・🔴▶︎ 0/0・🌈▶︎ 0/0\n↪︎後半3gﾚｱ役成立は成功濃厚\n\n■上位CZ漢磨きﾊﾞﾄﾙ▶︎ 0回\n\n■番長カード\n舎弟       ▶︎ 0回・牡丹  ▶︎ 0回\n舞衣       ▶︎ 0回・ﾗｲﾊﾞﾙ▶︎ 0回\nﾄﾄﾞﾛｷﾝｸﾞ▶︎ 0回・ﾁｱ     ▶︎ 0回\n🌈鋼鉄  ▶︎ 0回\n\n■番記者モード\nろっきー\n↪︎番番ｿﾞｰﾝ当選率up\nパンダ\n↪︎CZ当選時1/2 漢磨きﾊﾞﾄﾙ\n宗次郎\n↪︎規定ﾎﾟｲﾝﾄ450以内短縮\n鏡\n↪︎初当たりCCCｼﾞｬｯｼﾞﾒﾝﾄ\n仁王\n↪︎初当たり青V揃い\n\n■CCCｼﾞｬｯｼﾞﾒﾝﾄ突入抽選\n500枚▶︎ 0/0\n↪︎設定1約33%\n\n■伍王像 継続期待度\nﾚﾍﾞﾙ①▶︎ 0/0回・ﾚﾍﾞﾙ②▶︎ 0/0回\nﾚﾍﾞﾙ③▶︎ 0/0回・ﾚﾍﾞﾙ④▶︎ 0/0回\nﾚﾍﾞﾙ⑤▶︎ 0回\n\n■ﾋﾞｸﾄﾘｰﾁｬｰｼﾞ金ﾊﾟﾈﾙ\n書道▶︎ 0/0・ﾛﾎﾞｺﾝ▶︎ 0/0\n↪︎昇格ではなく初期ﾊﾟﾈﾙ\n\n■鏡対決選択率▶︎ 0/0\n↪︎上位AT初戦は鏡確定/設定1約40%\n■絶拳ｲﾝﾊﾟｸﾄ▶︎ 0回\n\n■AT終了画面\nデフォルト　　　　　▶︎ 0回\n夕方(偶数)                   ▶︎ 0回\n応援団(高設定)            ▶︎ 0回\n牡丹サキ舎弟(456)     ▶︎ 0回\n舞衣 牡丹(設定5期待)▶︎ 0回\n操と雫(6確)                ▶︎ 0回\n\n⚡️稲妻(256pt or戻し)▶︎ 0回\n他、星空/花火(復活/ED専用)\n";
  function template({S}){
    const count=path=>n(S,path)+'回',total=directTotal(S);
    const values=[n(S,'at.total')+'/'+n(S,'games'),total?total+'回(番番'+n(S,'direct.banzone')+'/特殊'+n(S,'direct.special')+'/不明'+n(S,'direct.unknown')+')':'0回',ratio(S,'returnAt','success','failure'),
      ...['Usual','Opening'].flatMap(scope=>bands.map(pt=>ratio(S,'zone'+scope+pt,'hit','miss'))),
      ...voices.map(([id])=>count('voice.'+id)),count('cz.challenge'),...colors.map(([id])=>ratio(S,'color'+id,'success','failure')),count('cz.battle'),...cards.map(([id])=>count('card.'+id)),ratio(S,'ccc','yes','no'),
      ...[1,2,3,4].map(id=>ratio(S,'level'+id,'success','failure')+'回'),count('level5'),...['Shodo','Robo'].map(id=>ratio(S,'gold'+id,'yes','no')),ratio(S,'match','kagami','strong'),count('impact'),...screens.map(([id])=>count('screen.'+id))];
    let i=0;
    return ORIGINAL.replace(/0\/0回|0\/0|0回/g,()=>values[i++]);
  }
  function detail({S}){
    const result=[],add=(title,rows)=>result.push({title,items:rows.map(([path,label])=>({label,value:n(S,path)})).filter(r=>r.value>0)});
    const pairs=(k,label,options)=>options.map(([id,t])=>[k+'.'+id,label+' '+t]);
    add('入力',[['games','通常G'],['at.total','AT初当り'],...pairs('direct','直撃',direct),...pairs('returnAt','引き戻し',pair),['cz.challenge','漢磨きチャレンジ'],['cz.battle','漢磨きバトル'],...colors.flatMap(([id,label])=>pairs('color'+id,label,pair))]);
    for(const [scope,label] of [['Usual','通常時'],['Opening','設定変更・AT後']])add('ゾーン '+label,bands.flatMap(pt=>pairs('zone'+scope+pt,pt+'pt',zoneOptions)));
    for(const [k,label,rows] of [['voice','番番ゾーン終了ボイス',voices],['card','番長カード',cards],['screen','AT終了画面',screens]])add(label,rows.map(([id,t])=>[k+'.'+id,t]));
    add('AT中',[['ccc.yes','CCC 突入'],['ccc.no','CCC 突入せず'],...[1,2,3,4].flatMap(id=>pairs('level'+id,'レベル'+id,levelOptions)),['level5','レベル⑤'],...['Shodo','Robo'].flatMap((id,i)=>pairs('gold'+id,['書道','ロボコン'][i],goldOptions)),['match.kagami','鏡対決'],['match.strong','強対決'],['impact','絶拳インパクト']]);
    return result;
  }
  const counts=S=>[{label:'AT初当り',value:n(S,'at.total')},{label:'チャレンジ',value:n(S,'cz.challenge')},{label:'バトル',value:n(S,'cz.battle')}];
  window.CheckerConfigs.banchobdSimple={uiV2:true,nanaCollab:true,storageKey:'banchobd-simple-checker-v1',defaults,mergeKeys:Object.keys(groups),normalizeState,sourceUrl:source,
    pages:(ctx,card)=>[()=>input(ctx),()=>zones(ctx),()=>hints(ctx),()=>during(ctx),card],template,compactTemplate:template,
    share:{title,hashtags:'#番長番付 #設定判別'},
    card:{title,titleFitMax:650,footerTags:'#番長番付 #設定判別',downloadName:'banchobd_simple_check.png',detailDownloadName:'banchobd_simple_check_detail.png',
      blocks:({S})=>[['AT初当り',n(S,'at.total')+'回'+(n(S,'games')&&n(S,'at.total')?' 1/'+(n(S,'games')/n(S,'at.total')).toFixed(1):'')],['CZ',n(S,'cz.challenge')+n(S,'cz.battle')+'回'],['直撃',directTotal(S)+'回'],['確定演出',strong(S).reduce((v,r)=>v+r.value,0)+'回']],
      chart:({S})=>({title:'初当り回数',x:130,step:280,width:80,items:counts(S)}),
      bottom:({S})=>({title:'サマリー',startY:760,rowGap:44,fontSize:22,columns:[{x:70,items:[{text:strong(S)[0]?'設定'+strong(S)[0].rank+(strong(S)[0].rank===6?'濃厚':'以上濃厚'):'設定濃厚 なし',value:strong(S).length}]}]}),detail}
  };
})();
